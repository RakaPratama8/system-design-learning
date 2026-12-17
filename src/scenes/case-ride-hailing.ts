import type { Scene } from '../engine/types';

const scene: Scene = {
  type: 'graph',
  nodes: [
    { id: 'driver', label: 'Driver app', x: 45, y: 42, icon: 'phone' },
    { id: 'rider', label: 'Rider app', x: 45, y: 158, icon: 'phone' },
    { id: 'gw', label: 'Socket gw', x: 150, y: 100, icon: 'gateway' },
    { id: 'loc', label: 'Location', x: 255, y: 42, icon: 'service' },
    { id: 'geo', label: 'Geo index', x: 355, y: 42, icon: 'cache' },
    { id: 'match', label: 'Matching', x: 255, y: 158, icon: 'service' },
  ],
  edges: [
    { from: 'driver', to: 'gw' },
    { from: 'rider', to: 'gw' },
    { from: 'gw', to: 'loc' },
    { from: 'loc', to: 'geo' },
    { from: 'gw', to: 'match' },
    { from: 'match', to: 'geo' },
  ],
  steps: [
    {
      caption: 'Every online driver sends its location every few seconds over a long-lived connection.',
      marker: ['driver', 'gw', 'loc'],
      states: { loc: { status: 'ok', label: 'every 4 s' } },
    },
    {
      caption: 'The location service overwrites each driver\'s position in an in-memory geo index, grouped by cell.',
      marker: ['loc', 'geo'],
      states: { geo: { status: 'ok', fill: 0.6, label: 'drivers by cell' } },
    },
    {
      caption: 'A rider asks for a car. The request goes to the matching service.',
      marker: ['rider', 'gw', 'match'],
      states: { match: { status: 'ok', label: 'find nearby' } },
    },
    {
      caption: 'Matching looks up the rider\'s cell and its neighbours, then ranks free drivers by estimated arrival time.',
      marker: ['match', 'geo'],
      states: { geo: { status: 'ok', fill: 0.6, label: 'cell + neighbours' }, match: { status: 'ok', label: 'best by ETA' } },
    },
    {
      caption: 'The best driver gets an offer and is held so no other rider can claim them at the same time.',
      marker: ['match', 'gw', 'driver'],
      states: { driver: { status: 'ok', label: 'accept?' }, match: { status: 'ok', label: 'driver held' } },
    },
    {
      caption: 'Once accepted, the driver\'s position streams to the rider in real time over the same kind of connection.',
      marker: ['driver', 'gw', 'rider'],
      states: { rider: { status: 'ok', label: 'car 2 min away' } },
    },
    {
      caption: 'Surge: when an area has many requests and few free drivers, prices rise to bring supply and demand closer.',
      highlight: ['geo', 'match'],
      states: { geo: { status: 'hot', fill: 0.2, label: 'few drivers' }, match: { status: 'hot', label: 'price x1.5' } },
    },
  ],
};

export default scene;
