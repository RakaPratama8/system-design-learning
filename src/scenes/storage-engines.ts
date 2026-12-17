import type { Scene } from '../engine/types';

const scene: Scene = {
  type: 'compare',
  leftTitle: 'B-tree',
  rightTitle: 'LSM-tree',
  left: {
    nodes: [
      { id: 'app', label: 'Writes', x: 40, y: 100, icon: 'app' },
      { id: 'root', label: 'Root page', x: 170, y: 100, icon: 'node' },
      { id: 'leafA', label: 'Leaf a-m', x: 320, y: 42, icon: 'table' },
      { id: 'leafB', label: 'Leaf n-z', x: 320, y: 158, icon: 'table' },
    ],
    edges: [
      { from: 'app', to: 'root' },
      { from: 'root', to: 'leafA' },
      { from: 'root', to: 'leafB' },
    ],
  },
  right: {
    nodes: [
      { id: 'app', label: 'Writes', x: 40, y: 100, icon: 'app' },
      { id: 'wal', label: 'WAL', x: 170, y: 158, icon: 'document' },
      { id: 'mem', label: 'Memtable', x: 170, y: 42, icon: 'cache' },
      { id: 'sst', label: 'SSTables', x: 320, y: 42, icon: 'table' },
      { id: 'merged', label: 'Compacted', x: 320, y: 158, icon: 'database' },
    ],
    edges: [
      { from: 'app', to: 'wal' },
      { from: 'app', to: 'mem' },
      { from: 'mem', to: 'sst' },
      { from: 'sst', to: 'merged' },
    ],
  },
  steps: [
    {
      caption: 'Both engines keep sorted keys on disk. A B-tree keeps one tree of pages; an LSM-tree keeps a log and a pile of sorted files.',
      left: { highlight: ['root'] },
      right: { highlight: ['mem'] },
    },
    {
      caption: 'B-tree write: walk from the root to the right leaf page and rewrite that page in place.',
      left: { marker: ['app', 'root', 'leafA'], states: { leafA: { status: 'ok', label: 'page rewritten' } } },
    },
    {
      caption: 'LSM write: append to the write-ahead log for safety, then insert into a sorted table in memory.',
      right: { marker: ['app', 'wal'], states: { wal: { status: 'ok', label: 'appended' }, mem: { status: 'ok', fill: 0.6, label: 'sorted in RAM' } } },
    },
    {
      caption: 'When the memtable is full, it is written out as a new sorted file (SSTable). Files are never edited.',
      right: { marker: ['mem', 'sst'], states: { mem: { status: 'ok', fill: 0.1, label: 'emptied' }, sst: { status: 'ok', label: 'new file' } } },
    },
    {
      caption: 'Files pile up, so a background job compacts them: merge, keep the newest value per key, drop the old ones.',
      right: { marker: ['sst', 'merged'], states: { sst: { status: 'hot', label: 'many files' }, merged: { status: 'ok', label: 'merged' } } },
    },
    {
      caption: 'Trade-off: a B-tree finds a key in one place, so reads are cheap. An LSM-tree turns writes into fast appends, but reads may check several files.',
      left: { states: { leafA: { status: 'ok', label: 'one place' } } },
      right: { states: { sst: { status: 'hot', label: 'check several' }, wal: { status: 'ok', label: 'fast append' } } },
    },
  ],
};

export default scene;
