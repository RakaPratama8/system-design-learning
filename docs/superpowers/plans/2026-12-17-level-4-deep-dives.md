# Level 4: Deep Dives Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Level 4 "Deep dives": 10 Watch lessons (orders 30 to 39), one new Poke (circuit breakers), and a level quiz, wired into the home page exactly like levels 1 to 3.

**Architecture:** No new engine code. Each lesson is `src/content/lessons/<slug>.mdx` plus `src/scenes/<slug>.ts` (auto-registered by `import.meta.glob`). The Poke adds `src/sims/circuit-breakers.ts` (also auto-registered). Level plumbing changes the hard-coded `1..3` in four places. Existing tests in `tests/content.test.ts` validate every scene, step count, icon, and sim automatically.

**Tech Stack:** Astro + MDX + React SVG player, Vitest, Playwright. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-17-level-4-deep-dives-design.md`

## Global Constraints

- Level 4 title is exactly `Deep dives`. Lessons use orders 30 to 39 and the slugs in the spec table.
- Every lesson: frontmatter `title, level: 4, order, summary`, `poke: true` only on `circuit-breakers`; one `<Step>` per scene step; a `## Key takeaways` section with 3 bullets; `<TryIt>` after the last step only on the Poke lesson.
- Every scene node and lane has an icon from `ICON_NAMES` (`src/engine/icons.ts`). At most two new icons may be added, in the existing drawing style, each logged in `decisions.tsv`.
- Rules in `tests/rules.test.ts` hold: no raw colors outside `global.css`, motion guarded by `prefers-reduced-motion`, no `:hover`, no banned deps.
- Quiz: 5 questions, 3 options, one correct, `explain` and `lesson` set, pass mark `PASS = 4` unchanged.
- Accuracy over coverage: each lesson covers at least the spec's "must cover" bullets and nothing stated with false precision.
- A task is done only when `npm run verify` passes.

## Review Focus

- Home page with 4 levels on a phone width: the fourth path must not overflow or overlap (owning test: Task 1 e2e in `tests-e2e/phone.spec.ts`).
- Saved progress from levels 1 to 3 must survive: do not change `STORAGE_KEY` in `src/engine/progress.ts` or `src/engine/quiz.ts` (existing tests pin both keys).
- Last lesson of level 3 (`case-chat`) must still link to the level 3 quiz, and `case-ride-hailing` must link to `/quiz/4` (Task 8 e2e).
- Circuit breaker sim with traffic 0 or failing 0 must show no failures and no "hot" state (Task 4 test).
- Circuit breaker sim at failing 100 with the breaker on must keep the service out of `down` (Task 4 test).

---

### Task 1: Level 4 plumbing

**Files:**
- Modify: `src/content.config.ts` (add `z.literal(4)`)
- Modify: `src/pages/index.astro` (add `{ level: 4, title: 'Deep dives' }`)
- Modify: `src/pages/quiz/[level].astro` (static paths `[1, 2, 3, 4]`, `names` gains `'Deep dives'`)
- Modify: `src/quizzes/index.ts` (add `4: level4`), Create: `src/quizzes/level-4.ts` (export `level4: Quiz = []` stub)
- Modify: `tests/quizzes.test.ts`, `tests/content.test.ts`

**Interfaces:**
- Produces: lessons may use `level: 4`; `quizzes[4]`; route `/quiz/4`.

- [ ] **Step 1: Update tests (RED).** In `tests/quizzes.test.ts`: `it('cover levels 1 to 4', () => expect(Object.keys(quizzes)).toEqual(['1', '2', '3', '4']))`. In `tests/content.test.ts` change the level-mapping line to `x.order <= 9 ? 1 : x.order <= 19 ? 2 : x.order <= 29 ? 3 : 4` (counts stay 29 until Task 8).
- [ ] **Step 2: Run** `npx vitest run tests/quizzes.test.ts` — Expected: FAIL on `['1','2','3']`.
- [ ] **Step 3: Make the plumbing edits listed above.** The quiz-content test for 5 questions will fail on the empty stub: mark it `it.skip` for level 4 only, with comment `// unskipped in Task 7`.
- [ ] **Step 4: Run** `npm run verify` — Expected: PASS.
- [ ] **Step 5: Commit** `feat: level 4 plumbing`.

### Task 2: Storage engines and isolation levels

**Files:** Create `src/content/lessons/storage-engines.mdx`, `src/scenes/storage-engines.ts` (compare), `src/content/lessons/isolation-levels.mdx`, `src/scenes/isolation-levels.ts` (sequence). Use `src/scenes/monolith-vs-microservices.ts` and `src/scenes/sagas.ts` as format references.

- [ ] **Step 1:** Write `storage-engines` scene and lesson (order 30). Steps must show: B-tree in-place page update; LSM memtable plus WAL; flush to sorted SSTable; compaction; read vs write amplification trade-off.
- [ ] **Step 2:** Write `isolation-levels` scene and lesson (order 31). Two transaction lanes plus a database lane. Steps: dirty read, non-repeatable read, lost update, write skew; then which of read committed / snapshot (MVCC) / serializable stops each.
- [ ] **Step 3: Accuracy check.** Re-read both lessons against the spec bullets. Snapshot isolation must NOT be described as preventing write skew.
- [ ] **Step 4: Run** `npm run verify` — Expected: PASS (content tests validate scene, step count, icons).
- [ ] **Step 5: Commit** `feat: level 4 lessons storage engines and isolation levels`.

### Task 3: Search and batch vs stream

**Files:** Create `search-inverted-index.{mdx,ts}` (graph, order 32), `batch-vs-stream.{mdx,ts}` (compare, order 33).

- [ ] **Step 1:** `search-inverted-index`: steps for tokenize, build posting lists, query intersects lists, rank (intuition), index fed asynchronously from the database (eventually consistent).
- [ ] **Step 2:** `batch-vs-stream`: bounded vs unbounded; map/shuffle/reduce over a day of data; stream with a tumbling window; late event; latency vs completeness.
- [ ] **Step 3: Accuracy check** against the spec bullets.
- [ ] **Step 4: Run** `npm run verify` — Expected: PASS.
- [ ] **Step 5: Commit** `feat: level 4 lessons search and batch vs stream`.

### Task 4: Circuit breakers (Poke)

**Files:** Create `src/content/lessons/circuit-breakers.mdx` (order 34, `poke: true`), `src/scenes/circuit-breakers.ts` (graph: `client`, `service`, `breaker`, `dep`), `src/sims/circuit-breakers.ts`, `tests/sim-circuit-breakers.test.ts`.

**Interfaces:**
- Consumes: `Sim`, `ControlValues`, `SimResult` from `src/engine/types.ts`.
- Produces: `sim.controls` ids `failing` (slider 0..100, step 10, default 0, label `Dependency failing (%)`), `traffic` (slider 0..100, step 10, default 40, label `Traffic (req/s)`), `breaker` (toggle, default true, label `Circuit breaker`). Readout labels exactly `Succeeded`, `Failed fast`, `Timed out`, `Threads busy`.

- [ ] **Step 1: Write the failing test** in `tests/sim-circuit-breakers.test.ts`, same helpers as `tests/sim-rate-limiting.test.ts`:
  - `healthy dependency: nothing fails` — `run({ failing: 0 })`: `Failed fast` `'0'`, `Timed out` `'0'`, `states.service.status` `'ok'`.
  - `no traffic: all zero and ok` — `run({ traffic: 0, failing: 100 })`: all counts `'0'`, no node `'hot'`.
  - `down dependency without breaker saturates the service` — `run({ failing: 100, breaker: false, traffic: 100 })`: `Timed out` > 0, `Failed fast` `'0'`, `Threads busy` `'100%'`, `states.service.status` `'down'`.
  - `down dependency with breaker fails fast and keeps service up` — `run({ failing: 100, breaker: true, traffic: 100 })`: `Failed fast` > 0, `Timed out` less than in the previous case, `states.service.status` not `'down'`, `states.breaker.label` `'open'`.
  - `partial failure below threshold keeps breaker closed` — `run({ failing: 10, breaker: true })`: `states.breaker.label` `'closed'`.
- [ ] **Step 2: Run** `npx vitest run tests/sim-circuit-breakers.test.ts` — Expected: FAIL (module missing).
- [ ] **Step 3: Implement the sim.** Deterministic, 10 ticks of one second like `rate-limiting.ts`. Model: service has 20 threads; a successful call holds a thread 0.1 s, a timed-out call 2 s; breaker opens when the failing share of the last tick reaches 50% and then rejects all calls (half-open shown only as a label in the lesson, not simulated). Threads busy is the peak share. Service status `'down'` at 100% busy, `'hot'` at 70% or more, else `'ok'`.
- [ ] **Step 4:** Write scene and lesson. Steps: call with timeout; dependency slows, threads pile up; breaker closed counts failures; breaker opens and fails fast; half-open probe closes it; load shedding at a saturated service. Then `<TryIt>` text naming the three controls.
- [ ] **Step 5: Run** `npm run verify` — Expected: PASS, including generic sim sanity tests in `content.test.ts`.
- [ ] **Step 6: Commit** `feat: level 4 circuit breakers poke lesson`.

### Task 5: Multi-region and real-time delivery

**Files:** Create `multi-region-failover.{mdx,ts}` (graph, order 35), `real-time-delivery.{mdx,ts}` (sequence, order 36).

- [ ] **Step 1:** `multi-region-failover`: two regions, global DNS/load balancer, async replication with lag; region fails; failover; RPO (lost writes within lag) and RTO (time to switch); active-active and split-brain risk.
- [ ] **Step 2:** `real-time-delivery`: lanes client and server; short polling (many empty responses), long polling, SSE (server to client only, over HTTP), WebSockets (two-way, one long-lived connection); when each fits.
- [ ] **Step 3: Accuracy check** against the spec bullets.
- [ ] **Step 4: Run** `npm run verify` — Expected: PASS.
- [ ] **Step 5: Commit** `feat: level 4 lessons multi-region and real-time delivery`.

### Task 6: Geospatial indexing and the two case studies

**Files:** Create `geospatial-indexing.{mdx,ts}` (order 37), `case-video-streaming.{mdx,ts}` (order 38), `case-ride-hailing.{mdx,ts}` (order 39), all graph scenes.

- [ ] **Step 1:** `geospatial-indexing`: lat/long index weak for "nearby"; geohash cells and shared prefixes; edge problem, query neighbour cells; quadtree splits dense areas.
- [ ] **Step 2:** `case-video-streaming`: upload to object storage; transcode into resolutions and chunks via a queue; CDN delivery; adaptive bitrate; metadata DB.
- [ ] **Step 3:** `case-ride-hailing`: driver location updates every few seconds; geo index of drivers; match rider to nearby driver; WebSocket trip updates to both apps; surge as demand/supply ratio (intuition only). Link back to lessons 36 and 37 in text.
- [ ] **Step 4:** If a new icon is truly needed (map pin, video), add at most two to `ICON_NAMES` and `src/components/icons/drawings.tsx`; `tests/icons.test.tsx` must pass.
- [ ] **Step 5: Accuracy check**, then **Run** `npm run verify` — Expected: PASS.
- [ ] **Step 6: Commit** `feat: level 4 lessons geospatial and case studies`.

### Task 7: Level 4 quiz

**Files:** Modify `src/quizzes/level-4.ts`, `tests/quizzes.test.ts` (remove the `it.skip` from Task 1).

- [ ] **Step 1:** Unskip; **Run** `npx vitest run tests/quizzes.test.ts` — Expected: FAIL (0 questions).
- [ ] **Step 2:** Write 5 trade-off questions, each from a different level 4 lesson (at least one case study), correct answers spread across positions 0 to 2, each checked against its lesson text.
- [ ] **Step 3: Run** `npm run verify` — Expected: PASS.
- [ ] **Step 4: Commit** `feat: level 4 quiz`.

### Task 8: Curriculum count, e2e, record

**Files:** Modify `tests/content.test.ts`, `tests-e2e/quiz.spec.ts` (or a new `tests-e2e/level-4.spec.ts`), `tests-e2e/phone.spec.ts`, `decisions.tsv`.

- [ ] **Step 1:** In `tests/content.test.ts`: `it('has 39 lessons: 9 foundations, 10 intermediate, 10 advanced, 10 deep dives')` with `toHaveLength(39)`, `[1, 2, 3, 4]` counts `[9, 10, 10, 10]`, orders `1..39`.
- [ ] **Step 2:** e2e: home shows 4 `section.level` and a `/quiz/4` stop; `/lessons/case-chat` next link is `/quiz/3`; `/lessons/case-ride-hailing` next link is `/quiz/4`; phone width home has no horizontal overflow (`document.documentElement.scrollWidth <= innerWidth`).
- [ ] **Step 3: Run** `npm run verify` and `npm run e2e` — Expected: both PASS.
- [ ] **Step 4:** Append to `decisions.tsv`: level 4 scope, circuit breaker slider instead of three-way health, any new icons; with verify and e2e counts.
- [ ] **Step 5: Commit** `test: level 4 curriculum and e2e`.

## Out of scope

Topics listed as non-goals in the spec, engine or player changes, level locking.
