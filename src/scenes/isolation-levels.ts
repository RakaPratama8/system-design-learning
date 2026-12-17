import type { Scene } from '../engine/types';

const scene: Scene = {
  type: 'sequence',
  lanes: [
    { id: 'a', label: 'Tx A', icon: 'person' },
    { id: 'db', label: 'Database', icon: 'database' },
    { id: 'b', label: 'Tx B', icon: 'person' },
  ],
  steps: [
    {
      caption: 'Transaction A changes a balance from 100 to 50 but has not committed yet.',
      message: { from: 'a', to: 'db', label: 'set x = 50' },
      states: { db: { status: 'ok', label: 'x = 50, uncommitted' } },
    },
    {
      caption: 'Dirty read: B sees 50, then A rolls back. B used a value that never existed. Read committed stops this.',
      message: { from: 'db', to: 'b', label: 'x = 50 (dirty)' },
      states: { b: { status: 'hot', label: 'dirty read' } },
    },
    {
      caption: 'Non-repeatable read: B reads x twice and gets two answers because A committed in between. Snapshot isolation stops this.',
      message: { from: 'db', to: 'b', label: 'x changed' },
      states: { b: { status: 'hot', label: 'two answers' } },
    },
    {
      caption: 'Lost update: both read a counter of 10 and both write 11. One increment is gone.',
      message: { from: 'b', to: 'db', label: 'write 11' },
      states: { db: { status: 'hot', label: 'lost update' } },
    },
    {
      caption: 'Write skew: two doctors each check that two are on call, then each goes off call. Each write looks fine alone; together none are left.',
      message: { from: 'a', to: 'db', label: 'off call' },
      states: { db: { status: 'down', label: '0 on call' } },
    },
    {
      caption: 'Serializable makes transactions act as if run one at a time: the database aborts one of them, which must retry.',
      message: { from: 'db', to: 'b', label: 'abort, retry' },
      states: { db: { status: 'ok', label: '1 on call' }, b: { status: 'ok', label: 'retrying' } },
    },
  ],
};

export default scene;
