import type { Scene } from '../engine/types';

const scene: Scene = {
  type: 'graph',
  nodes: [
    { id: 'client', label: 'Clients', x: 45, y: 100, icon: 'people' },
    { id: 'service', label: 'Service', x: 150, y: 100, icon: 'app' },
    { id: 'breaker', label: 'Breaker', x: 255, y: 100, icon: 'limiter' },
    { id: 'dep', label: 'Dependency', x: 355, y: 100, icon: 'service' },
  ],
  edges: [
    { from: 'client', to: 'service' },
    { from: 'service', to: 'breaker' },
    { from: 'breaker', to: 'dep' },
  ],
  steps: [
    {
      caption: 'The service calls a dependency for every request, with a timeout so no call can wait forever.',
      marker: ['client', 'service', 'breaker', 'dep'],
      states: { breaker: { status: 'ok', label: 'closed' }, dep: { status: 'ok', label: 'healthy' } },
    },
    {
      caption: 'The dependency gets slow. Each call now holds a service thread until it times out, and threads run out.',
      marker: ['service', 'breaker', 'dep'],
      states: { dep: { status: 'hot', label: 'slow' }, service: { status: 'hot', fill: 0.9, label: 'threads waiting' } },
    },
    {
      caption: 'While closed, the breaker lets calls through and counts the failures and timeouts.',
      highlight: ['breaker'],
      states: { breaker: { status: 'hot', label: 'closed, failing' }, service: { status: 'hot', fill: 0.9 } },
    },
    {
      caption: 'Past a threshold the breaker opens: calls fail at once without touching the dependency, and threads free up.',
      marker: ['client', 'service', 'breaker'],
      states: { breaker: { status: 'hot', label: 'open' }, service: { status: 'ok', fill: 0.2, label: 'fail fast' }, dep: { status: 'down', label: 'resting' } },
    },
    {
      caption: 'After a pause it goes half-open and lets one trial call through. If it succeeds, the breaker closes again.',
      marker: ['breaker', 'dep'],
      states: { breaker: { status: 'ok', label: 'half-open' }, dep: { status: 'ok', label: 'recovered' } },
    },
    {
      caption: 'Load shedding protects the service itself: when it is saturated, it rejects extra requests early instead of slowing down for all.',
      marker: ['client', 'service'],
      states: { service: { status: 'hot', fill: 1, label: 'shedding' }, client: { status: 'ok', label: '503 for some' } },
    },
  ],
};

export default scene;
