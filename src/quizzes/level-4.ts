import type { Quiz } from '../engine/quiz';

export const level4: Quiz = [
  {
    q: 'A service ingests millions of small writes per second and reads them rarely. Which storage engine design suits it best?',
    options: ['An LSM-tree', 'A B-tree', 'A plain text file rewritten on every write'],
    answer: 0,
    explain: 'An LSM-tree turns writes into fast appends and sorts data later in the background with compaction.',
    lesson: 'storage-engines',
  },
  {
    q: 'Two doctors go off call at the same moment and leave nobody on call. Which isolation level reliably prevents this?',
    options: ['Read committed', 'Snapshot isolation', 'Serializable'],
    answer: 2,
    explain: 'This is write skew. Snapshot isolation lets it through; serializable aborts one of the transactions.',
    lesson: 'isolation-levels',
  },
  {
    q: 'A slow dependency is tying up all of a service\'s threads. What stops the service from failing too?',
    options: ['A longer timeout', 'A circuit breaker that fails calls fast', 'More retries on every call'],
    answer: 1,
    explain: 'An open breaker rejects calls at once, freeing threads and giving the dependency time to recover.',
    lesson: 'circuit-breakers',
  },
  {
    q: 'A news ticker only needs to push updates from server to browser. What is the simplest fit?',
    options: ['WebSockets', 'Short polling every second', 'Server-sent events'],
    answer: 2,
    explain: 'Server-sent events are a one-way push over plain HTTP, with automatic reconnects in the browser.',
    lesson: 'real-time-delivery',
  },
  {
    q: 'Viewers on slow mobile connections keep seeing the video pause to buffer. What fixes this?',
    options: ['Adaptive bitrate: lower quality per chunk', 'Serving every video from the origin', 'One large file per video'],
    answer: 0,
    explain: 'The player picks each chunk\'s quality from measured speed, dropping resolution instead of stalling.',
    lesson: 'case-video-streaming',
  },
];
