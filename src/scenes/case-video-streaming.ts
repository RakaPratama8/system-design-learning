import type { Scene } from '../engine/types';

const scene: Scene = {
  type: 'graph',
  nodes: [
    { id: 'creator', label: 'Creator', x: 45, y: 42, icon: 'person' },
    { id: 'store', label: 'Object store', x: 150, y: 42, icon: 'database' },
    { id: 'jobs', label: 'Jobs', x: 255, y: 42, icon: 'queue' },
    { id: 'workers', label: 'Transcoders', x: 355, y: 42, icon: 'server' },
    { id: 'meta', label: 'Metadata', x: 45, y: 158, icon: 'table' },
    { id: 'cdn', label: 'CDN', x: 255, y: 158, icon: 'cdn-edge' },
    { id: 'viewer', label: 'Viewer', x: 355, y: 158, icon: 'phone' },
  ],
  edges: [
    { from: 'creator', to: 'store' },
    { from: 'creator', to: 'meta' },
    { from: 'store', to: 'jobs' },
    { from: 'jobs', to: 'workers' },
    { from: 'workers', to: 'store' },
    { from: 'store', to: 'cdn' },
    { from: 'cdn', to: 'viewer' },
  ],
  steps: [
    {
      caption: 'The creator uploads the original file straight to object storage, which is cheap and holds files of any size.',
      marker: ['creator', 'store'],
      states: { store: { status: 'ok', label: 'raw upload' } },
    },
    {
      caption: 'Title, owner and status go to a normal database. The video is marked "processing".',
      marker: ['creator', 'meta'],
      states: { meta: { status: 'ok', label: 'processing' } },
    },
    {
      caption: 'A job queue hands the file to transcoders, which cut it into short chunks and encode each at several resolutions in parallel.',
      marker: ['store', 'jobs', 'workers'],
      states: { workers: { status: 'hot', fill: 0.9, label: 'chunks x 5 sizes' } },
    },
    {
      caption: 'The encoded chunks and a playlist that lists them are written back to object storage. The video is now ready.',
      marker: ['workers', 'store'],
      states: { store: { status: 'ok', label: 'chunks + playlist' }, meta: { status: 'ok', label: 'ready' } },
    },
    {
      caption: 'Viewers fetch chunks from a nearby CDN edge, so popular videos rarely touch the origin.',
      marker: ['store', 'cdn', 'viewer'],
      states: { cdn: { status: 'ok', fill: 0.8, label: 'cached near' } },
    },
    {
      caption: 'Adaptive bitrate: the player measures its speed and picks the next chunk\'s resolution, dropping quality instead of stalling.',
      marker: ['cdn', 'viewer'],
      states: { viewer: { status: 'hot', label: 'slow wifi: 480p' } },
    },
  ],
};

export default scene;
