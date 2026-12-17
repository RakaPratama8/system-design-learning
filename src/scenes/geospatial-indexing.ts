import type { Scene } from '../engine/types';

const scene: Scene = {
  type: 'graph',
  nodes: [
    { id: 'rider', label: 'Rider', x: 45, y: 100, icon: 'phone' },
    { id: 'api', label: 'Nearby API', x: 150, y: 100, icon: 'app' },
    { id: 'cell', label: 'Cell 9q8yy', x: 260, y: 42, icon: 'shard' },
    { id: 'nbr', label: 'Cell 9q8yz', x: 260, y: 158, icon: 'shard' },
    { id: 'qt', label: 'Quadtree', x: 355, y: 100, icon: 'node' },
  ],
  edges: [
    { from: 'rider', to: 'api' },
    { from: 'api', to: 'cell' },
    { from: 'api', to: 'nbr' },
    { from: 'api', to: 'qt' },
  ],
  steps: [
    {
      caption: 'An index on latitude finds a thin band around the whole planet; longitude must then be filtered row by row.',
      highlight: ['api'],
      states: { api: { status: 'hot', label: 'scans a band' } },
    },
    {
      caption: 'A geohash turns a location into a short string. Nearby points usually share a prefix, so "nearby" becomes a prefix lookup.',
      marker: ['rider', 'api', 'cell'],
      states: { cell: { status: 'ok', label: 'prefix 9q8yy' } },
    },
    {
      caption: 'The rider\'s cell lists the drivers inside it, found with an ordinary index on the geohash string.',
      highlight: ['cell'],
      states: { cell: { status: 'ok', fill: 0.5, label: '12 drivers' } },
    },
    {
      caption: 'Edge problem: the closest driver can sit just across a cell border, with a different prefix.',
      marker: ['api', 'nbr'],
      states: { nbr: { status: 'hot', label: 'closer driver' } },
    },
    {
      caption: 'So the query also checks the eight neighbouring cells, then sorts the results by real distance.',
      highlight: ['cell', 'nbr'],
      states: { api: { status: 'ok', label: '9 cells' }, cell: { status: 'ok', fill: 0.5 }, nbr: { status: 'ok', label: 'checked' } },
    },
    {
      caption: 'A quadtree splits busy areas into smaller squares and leaves empty areas large, so every square holds a similar number of points.',
      marker: ['api', 'qt'],
      states: { qt: { status: 'ok', label: 'splits busy areas' } },
    },
  ],
};

export default scene;
