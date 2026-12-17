import type { Scene } from '../engine/types';

const scene: Scene = {
  type: 'graph',
  nodes: [
    { id: 'users', label: 'Users', x: 45, y: 100, icon: 'people' },
    { id: 'gdns', label: 'Global DNS', x: 150, y: 100, icon: 'dns' },
    { id: 'appA', label: 'Region A', x: 255, y: 42, icon: 'server' },
    { id: 'appB', label: 'Region B', x: 255, y: 158, icon: 'server' },
    { id: 'dbA', label: 'DB A', x: 355, y: 42, icon: 'database' },
    { id: 'dbB', label: 'DB B', x: 355, y: 158, icon: 'database' },
  ],
  edges: [
    { from: 'users', to: 'gdns' },
    { from: 'gdns', to: 'appA' },
    { from: 'gdns', to: 'appB' },
    { from: 'appA', to: 'dbA' },
    { from: 'appB', to: 'dbB' },
    { from: 'dbA', to: 'dbB' },
  ],
  steps: [
    {
      caption: 'Active-passive: all users are sent to Region A. Region B runs a copy that waits.',
      marker: ['users', 'gdns', 'appA', 'dbA'],
      states: { appA: { status: 'ok', label: 'active' }, appB: { status: 'ok', label: 'standby' } },
    },
    {
      caption: 'Writes are copied to Region B asynchronously, so B is always a little behind.',
      marker: ['dbA', 'dbB'],
      states: { dbB: { status: 'ok', fill: 0.8, label: '2 s behind' } },
    },
    {
      caption: 'Region A goes down. Writes from its last couple of seconds never reached B.',
      highlight: ['appA', 'dbA'],
      states: { appA: { status: 'down', label: 'region down' }, dbA: { status: 'down' }, dbB: { status: 'hot', fill: 0.8, label: 'missing 2 s' } },
    },
    {
      caption: 'Failover: B\'s database is promoted and global DNS points users to Region B.',
      marker: ['users', 'gdns', 'appB', 'dbB'],
      states: { appA: { status: 'down' }, dbA: { status: 'down' }, gdns: { status: 'ok', label: 'now to B' }, appB: { status: 'ok', label: 'active' }, dbB: { status: 'ok', label: 'promoted' } },
    },
    {
      caption: 'RPO is how much data you can lose (here, the lag). RTO is how long until users are served again.',
      highlight: ['dbB', 'gdns'],
      states: { appA: { status: 'down' }, dbA: { status: 'down' }, dbB: { status: 'hot', label: 'RPO = lag' }, gdns: { status: 'hot', label: 'RTO = switch time' } },
    },
    {
      caption: 'Active-active serves users from both regions at once. If the link between them breaks, both may accept conflicting writes.',
      highlight: ['dbA', 'dbB'],
      states: { appA: { status: 'ok', label: 'active' }, appB: { status: 'ok', label: 'active' }, dbA: { status: 'hot', label: 'conflict' }, dbB: { status: 'hot', label: 'conflict' } },
    },
  ],
};

export default scene;
