import type { Scene } from '../engine/types';

const scene: Scene = {
  type: 'graph',
  nodes: [
    { id: 'db', label: 'Products DB', x: 50, y: 42, icon: 'database' },
    { id: 'indexer', label: 'Indexer', x: 190, y: 42, icon: 'service' },
    { id: 'index', label: 'Index', x: 330, y: 100, icon: 'search' },
    { id: 'user', label: 'User', x: 50, y: 158, icon: 'person' },
    { id: 'api', label: 'Search API', x: 190, y: 158, icon: 'app' },
  ],
  edges: [
    { from: 'db', to: 'indexer' },
    { from: 'indexer', to: 'index' },
    { from: 'user', to: 'api' },
    { from: 'api', to: 'index' },
  ],
  steps: [
    {
      caption: 'Products live in the database. Finding every product whose text contains "red" would mean scanning all of them.',
      highlight: ['db'],
      states: { db: { status: 'hot', label: 'full scan' } },
    },
    {
      caption: 'An indexer reads each document and splits its text into normalized words, called tokens.',
      marker: ['db', 'indexer'],
      states: { indexer: { status: 'ok', label: 'tokenize' } },
    },
    {
      caption: 'For every token it records which documents contain it: a posting list. Together these form the inverted index.',
      marker: ['indexer', 'index'],
      states: { index: { status: 'ok', fill: 0.7, label: 'word to doc ids' } },
    },
    {
      caption: 'A query for "red shoes" looks up both posting lists and intersects them. No document is scanned.',
      marker: ['user', 'api', 'index'],
      states: { index: { status: 'ok', fill: 0.7, label: 'red AND shoes' } },
    },
    {
      caption: 'Matches are scored, for example by how often and how rarely the words appear, and the best come back first.',
      marker: ['index', 'api', 'user'],
      states: { api: { status: 'ok', label: 'ranked' } },
    },
    {
      caption: 'The index is a separate copy fed from the database, so a new product appears in search a little later.',
      highlight: ['db', 'indexer'],
      states: { db: { status: 'ok', label: 'new product' }, index: { status: 'hot', fill: 0.7, label: 'not yet indexed' } },
    },
  ],
};

export default scene;
