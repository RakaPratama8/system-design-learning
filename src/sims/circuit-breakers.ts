import type { ControlValues, NodeStatus, Sim, SimResult } from '../engine/types';

const TICKS = 10; // one tick is one second
const THREADS = 20; // service worker threads
const OK_HOLD = 0.1; // seconds a successful call holds a thread
const TIMEOUT = 2; // seconds a failing call holds a thread before it times out
const TRIP = 0.5; // the breaker opens after a second in which at least half the calls to the dependency failed

const statusFor = (busy: number): NodeStatus => (busy >= 1 ? 'down' : busy >= 0.7 ? 'hot' : 'ok');

const sim: Sim = {
  controls: [
    { id: 'failing', label: 'Dependency failing (%)', kind: 'slider', min: 0, max: 100, step: 10, default: 0 },
    { id: 'traffic', label: 'Traffic (req/s)', kind: 'slider', min: 0, max: 100, step: 10, default: 40 },
    { id: 'breaker', label: 'Circuit breaker', kind: 'toggle', default: true },
  ],
  run(values: ControlValues): SimResult {
    const failing = Math.min(1, Math.max(0, Number(values.failing) || 0) / 100);
    const traffic = Math.max(0, Number(values.traffic) || 0);
    const breakerOn = values.breaker === true;
    let succeeded = 0;
    let failedFast = 0;
    let timedOut = 0;
    let open = false;
    let busy = 0;
    for (let t = 0; t < TICKS; t++) {
      if (open) {
        // An open breaker rejects every call at once, so no thread waits on the dependency.
        failedFast += traffic;
        busy = 0;
        continue;
      }
      const demand = traffic * ((1 - failing) * OK_HOLD + failing * TIMEOUT);
      const served = demand <= THREADS ? 1 : THREADS / demand; // share of calls that get a thread
      const ok = traffic * served * (1 - failing);
      succeeded += ok;
      timedOut += traffic - ok; // failing calls, plus calls left waiting for a thread
      busy = Math.min(1, demand / THREADS);
      // A breaker sees only calls that reached the dependency; calls stuck waiting for a thread are the service's own overload.
      if (breakerOn && traffic > 0 && failing >= TRIP) open = true;
    }
    const round = (x: number) => String(Math.round(x));
    const depStatus: NodeStatus = failing >= 1 ? 'down' : failing > 0 ? 'hot' : 'ok';
    return {
      states: {
        client: { status: 'ok' },
        service: { status: statusFor(busy), fill: busy, label: `${Math.round(busy * 100)}% busy` },
        breaker: breakerOn ? { status: open ? 'hot' : 'ok', label: open ? 'open' : 'closed' } : { status: 'ok', label: 'off' },
        dep: { status: depStatus, label: `${Math.round(failing * 100)}% failing` },
      },
      readouts: [
        { label: 'Succeeded', value: round(succeeded) },
        { label: 'Failed fast', value: round(failedFast) },
        { label: 'Timed out', value: round(timedOut) },
        { label: 'Threads busy', value: `${Math.round(busy * 100)}%` },
      ],
      routes: [
        { path: ['client', 'service', 'breaker', 'dep'], weight: succeeded, outcome: 'ok' },
        { path: ['client', 'service', 'breaker'], weight: failedFast, outcome: 'fail' },
        { path: ['client', 'service', 'breaker', 'dep'], weight: timedOut, outcome: 'fail' },
      ],
      trafficRate: traffic,
    };
  },
};

export default sim;
