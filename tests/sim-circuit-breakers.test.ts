import { describe, expect, it } from 'vitest';
import sim from '../src/sims/circuit-breakers';
import type { ControlValues } from '../src/engine/types';

const defaults = (): ControlValues => Object.fromEntries(sim.controls.map((c) => [c.id, c.default]));
const run = (over: ControlValues = {}) => sim.run({ ...defaults(), ...over });
const readout = (r: ReturnType<typeof run>, label: string) => r.readouts.find((x) => x.label === label)?.value;
const num = (r: ReturnType<typeof run>, label: string) => Number(readout(r, label));

describe('circuit breaker sim', () => {
  it('healthy dependency: nothing fails', () => {
    const r = run({ failing: 0 });
    expect(readout(r, 'Failed fast')).toBe('0');
    expect(readout(r, 'Timed out')).toBe('0');
    expect(r.states.service.status).toBe('ok');
  });

  it('no traffic: all zero and the service and breaker stay ok', () => {
    const r = run({ traffic: 0, failing: 100 });
    for (const label of ['Succeeded', 'Failed fast', 'Timed out']) expect(readout(r, label)).toBe('0');
    expect(readout(r, 'Threads busy')).toBe('0%');
    expect(r.states.service.status).toBe('ok');
    expect(r.states.breaker.status).toBe('ok');
  });

  it('down dependency without breaker saturates the service', () => {
    const r = run({ failing: 100, breaker: false, traffic: 100 });
    expect(num(r, 'Timed out')).toBeGreaterThan(0);
    expect(readout(r, 'Failed fast')).toBe('0');
    expect(readout(r, 'Threads busy')).toBe('100%');
    expect(r.states.service.status).toBe('down');
  });

  it('down dependency with breaker fails fast and keeps service up', () => {
    const off = run({ failing: 100, breaker: false, traffic: 100 });
    const on = run({ failing: 100, breaker: true, traffic: 100 });
    expect(num(on, 'Failed fast')).toBeGreaterThan(0);
    expect(num(on, 'Timed out')).toBeLessThan(num(off, 'Timed out'));
    expect(on.states.service.status).not.toBe('down');
    expect(on.states.breaker.label).toBe('open');
  });

  it('partial failure below threshold keeps breaker closed', () => {
    const r = run({ failing: 10, breaker: true });
    expect(r.states.breaker.label).toBe('closed');
    expect(num(r, 'Succeeded')).toBeGreaterThan(0);
  });

  it('trips on dependency failures, not on the service running out of threads', () => {
    const off = run({ failing: 20, breaker: false, traffic: 100 });
    const on = run({ failing: 20, breaker: true, traffic: 100 });
    expect(on.states.breaker.label).toBe('closed');
    expect(readout(on, 'Succeeded')).toBe(readout(off, 'Succeeded'));
  });
});
