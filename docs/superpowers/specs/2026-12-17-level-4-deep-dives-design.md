# Level 4: Deep Dives (Design)

Date: 2026-12-17. Status: approved by Raka.

Extends `docs/superpowers/specs/2026-11-18-system-design-learning-design.md`. Everything there (scroll-driven Watch lessons, four scene types, Poke rules, anti-goals, static-only) still holds.

## Intent and why

Raka finished all 29 lessons and wants to keep learning. Level 4 continues past Advanced with topics the course skipped: how storage works inside, reliability under failure, data processing, real-time delivery, location, and two larger case studies that tie these together. The goal stays understanding through visuals; interview prep is a side benefit.

## Goals

- A fourth level, **Level 4: Deep dives**, with 10 lessons (orders 30 to 39), shaped exactly like levels 1 to 3: a Watch diagram per lesson, Key takeaways, and a 5-question level quiz with the same pass mark (4/5) and completion rule.
- One new Poke lesson: circuit breakers.
- The home page shows Level 4 as a fourth path, with its own quiz stop and completion badge.

## Non-goals

- Kafka internals, change data capture, SLOs and error budgets, and other case studies (Dropbox, payments, autocomplete, web crawler, key-value store, ID generator). Candidates for a later level.
- New scene types, new player features, or engine changes beyond what a lesson strictly needs.
- Locking Level 4 behind earlier levels. Every level stays open.

## Anti-goals

- Lessons that go deeper in text but not in the diagram. Each step must change something visible.
- Wrong technical detail stated confidently (isolation anomalies, LSM compaction, geohash precision are easy to get subtly wrong). Accuracy beats coverage.
- Level 4 looking or behaving differently from levels 1 to 3.

## Lessons

| Order | Slug | Title | Scene type (builder may change) | Poke |
|------|------|-------|-----------|------|
| 30 | `storage-engines` | Storage engines: B-trees vs LSM-trees | compare | |
| 31 | `isolation-levels` | Transactions and isolation levels | sequence | |
| 32 | `search-inverted-index` | Search: inverted indexes | graph | |
| 33 | `batch-vs-stream` | Batch vs stream processing | compare | |
| 34 | `circuit-breakers` | Circuit breakers and load shedding | graph | yes |
| 35 | `multi-region-failover` | Multi-region and failover | graph | |
| 36 | `real-time-delivery` | Real-time delivery: polling, SSE, WebSockets | sequence | |
| 37 | `geospatial-indexing` | Geospatial indexing: geohash and quadtrees | graph | |
| 38 | `case-video-streaming` | Case study: video streaming | graph | |
| 39 | `case-ride-hailing` | Case study: ride-hailing | graph | |

What each must cover (minimum):

- **Storage engines:** B-tree updates pages in place; LSM writes to a memtable plus write-ahead log, flushes sorted SSTables, compacts. Trade-off: B-tree favours reads, LSM favours writes; read and write amplification.
- **Isolation levels:** what a transaction is; dirty read, non-repeatable read, lost update, write skew; read committed, snapshot isolation (MVCC), serializable; which anomaly each level stops.
- **Search:** tokenizing documents, building an inverted index, answering a query by intersecting posting lists, ranking (intuition only), and why the search index is a separate, eventually consistent copy of the database.
- **Batch vs stream:** bounded vs unbounded data, MapReduce-style batch, stream processing with windows, latency vs completeness trade-off, late events.
- **Circuit breakers:** timeouts, closed/open/half-open states, failing fast, load shedding at a saturated service. Poke: see below.
- **Multi-region:** active-passive vs active-active, async replication lag across regions, RPO and RTO, DNS or global load balancer failover, split-brain risk.
- **Real-time delivery:** short polling, long polling, server-sent events, WebSockets; direction, connection cost, and when each fits.
- **Geospatial:** why a plain index on latitude and longitude is a poor fit for "find nearby", geohash prefixes and the edge problem (check neighbour cells), quadtree splitting by density.
- **Video streaming:** upload to object storage, transcoding into several resolutions in chunks, CDN delivery, adaptive bitrate in the player, metadata in a database.
- **Ride-hailing:** driver location updates, geo index of drivers, matching a rider, real-time trip updates to both apps, surge as a simple supply/demand ratio (intuition only).

## Circuit breaker Poke

Graph: client, service, dependency (and optionally a breaker node between service and dependency). Controls:

- Dependency failing (%): 0 is healthy, 100 is down; failing calls hang until the timeout. (My call: the player only has sliders and toggles, so health is a slider, not a three-way choice.)
- Traffic (req/s).
- Breaker on/off.

Readouts show succeeded, failed fast, timed out, and service threads busy. With the breaker off and the dependency slow or down, timeouts pile up and the service saturates. With the breaker on, it opens after a failure threshold, requests fail fast, and the service stays healthy; half-open probes are shown as a state, not simulated over time. Same small, illustrative, deterministic style as the existing sims: no real timing.

## Approaches

- **A. Full list of about 25 topics in one level.** Too much authoring and review for one step; breaks the 9 to 10 lessons per level pattern. Rejected.
- **B. 10 lessons, one new Poke (chosen).** Matches the existing level size; one sim keeps cost low while giving the level one hands-on topic.
- **C. 10 lessons, no Poke.** Cheapest, but the circuit breaker is the clearest "feel the trade-off" topic in the set. Rejected; Raka kept the Poke.

## Decisions

- Level name: **Deep dives** (Raka approved).
- Topic list and order above (Raka approved).
- One Poke lesson, circuit breakers (Raka approved).
- Quiz: 5 questions, 3 options, pass 4/5, one question per lesson, mixing in the case studies; same rules as `docs/superpowers/plans/2026-11-24-level-quizzes.md`.

## My calls (Raka may correct)

- Slugs and scene types in the table.
- Reuse the existing icon set. If a lesson truly needs a new icon (for example a map pin or video), add at most two, drawn in the existing icon style, and say so in `decisions.tsv`.
- Content tests change from "29 lessons" to "39 lessons: 9, 10, 10, 10" with order 30 to 39 for level 4.

## Left to the builder

- Exact scene contents (nodes, steps, captions) within the coverage above.
- Sim internals for the circuit breaker, as long as every control combination gives sane output (the existing generic sim tests enforce this).
- Quiz wording.
