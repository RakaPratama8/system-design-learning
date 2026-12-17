import type { Scene } from '../engine/types';

const scene: Scene = {
  type: 'compare',
  leftTitle: 'Batch',
  rightTitle: 'Stream',
  left: {
    nodes: [
      { id: 'logs', label: 'Day of logs', x: 40, y: 100, icon: 'document' },
      { id: 'map', label: 'Map', x: 170, y: 42, icon: 'service' },
      { id: 'reduce', label: 'Reduce', x: 170, y: 158, icon: 'service' },
      { id: 'report', label: 'Report', x: 320, y: 100, icon: 'table' },
    ],
    edges: [
      { from: 'logs', to: 'map' },
      { from: 'map', to: 'reduce' },
      { from: 'reduce', to: 'report' },
    ],
  },
  right: {
    nodes: [
      { id: 'events', label: 'Events', x: 40, y: 100, icon: 'queue' },
      { id: 'proc', label: 'Processor', x: 170, y: 100, icon: 'service' },
      { id: 'counts', label: 'Live counts', x: 320, y: 100, icon: 'analytics' },
    ],
    edges: [
      { from: 'events', to: 'proc' },
      { from: 'proc', to: 'counts' },
    ],
  },
  steps: [
    {
      caption: 'Batch works on a bounded set of data, such as yesterday\'s logs. Stream works on data that never ends.',
      left: { highlight: ['logs'], states: { logs: { status: 'ok', label: 'bounded' } } },
      right: { highlight: ['events'], states: { events: { status: 'ok', label: 'unbounded' } } },
    },
    {
      caption: 'Batch, map phase: many workers read chunks of the input in parallel and emit (page, 1) pairs.',
      left: { marker: ['logs', 'map'], states: { map: { status: 'ok', label: 'page, 1' } } },
    },
    {
      caption: 'Shuffle and reduce: pairs with the same key meet on one worker, which sums them. The report is complete, hours later.',
      left: { marker: ['map', 'reduce', 'report'], states: { report: { status: 'ok', label: 'ready next day' } } },
    },
    {
      caption: 'Stream: each event is processed as it arrives and added to a time window, for example one minute.',
      right: { marker: ['events', 'proc', 'counts'], states: { proc: { status: 'ok', label: '1-min window' }, counts: { status: 'ok', label: 'updated now' } } },
    },
    {
      caption: 'An event arrives late, after its window was already reported. The processor must update the result or drop the event.',
      right: { marker: ['events', 'proc'], states: { events: { status: 'hot', label: 'late event' }, counts: { status: 'hot', label: 'fix or drop' } } },
    },
    {
      caption: 'Trade-off: batch gives complete, correct answers slowly; stream gives fast answers that may need correcting.',
      left: { states: { report: { status: 'ok', label: 'complete, slow' } } },
      right: { states: { counts: { status: 'ok', label: 'fast, may change' } } },
    },
  ],
};

export default scene;
