import type { Scene } from '../engine/types';

const scene: Scene = {
  type: 'sequence',
  lanes: [
    { id: 'client', label: 'Client', icon: 'browser' },
    { id: 'server', label: 'Server', icon: 'server' },
  ],
  steps: [
    {
      caption: 'Short polling: the client asks for news every few seconds.',
      message: { from: 'client', to: 'server', label: 'anything new?' },
    },
    {
      caption: 'Most answers are empty. Updates wait until the next poll, and every poll costs a full request.',
      message: { from: 'server', to: 'client', label: 'nothing' },
      states: { client: { status: 'hot', label: 'wasted calls' } },
    },
    {
      caption: 'Long polling: the server holds the request open until there is news, or a timeout.',
      message: { from: 'client', to: 'server', label: 'wait for news' },
      states: { server: { status: 'ok', label: 'holding' } },
    },
    {
      caption: 'News arrives and is sent at once. The client immediately opens the next long poll.',
      message: { from: 'server', to: 'client', label: 'news!' },
      states: { client: { status: 'ok', label: 'reconnects' } },
    },
    {
      caption: 'Server-sent events: one long HTTP response stays open and the server pushes events down it. One way only.',
      message: { from: 'server', to: 'client', label: 'event stream' },
      states: { server: { status: 'ok', label: 'pushing' } },
    },
    {
      caption: 'WebSockets: one connection, upgraded from HTTP, that both sides can send on at any time.',
      message: { from: 'client', to: 'server', label: 'chat message' },
      states: { client: { status: 'ok', label: 'two-way' }, server: { status: 'ok', label: 'socket open' } },
    },
  ],
};

export default scene;
