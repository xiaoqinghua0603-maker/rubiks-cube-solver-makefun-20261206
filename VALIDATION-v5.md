# Rubik's Cube Solver — v5 watchdog validation

Date: 2026-12-07

## Candidate and preservation

- Branch: `adaptive-search-v5-watchdog`
- Base: v4 branch commit `23fac75`
- v5 adds chunked search and a 48-second process-wide deadline.
- v2, v4, and GitHub `main` are not modified.
- No make.fun submission made.

## Practice grader

The make.fun local process grader completed two executions:

- Score: **819,047**
- Answered: **10/10**
- Runtime: **38.6s / 39.1s**
- Both runs completed below the 48-second watchdog.
- The grader's regrade reproduced its result.

This is the local process driver on Node 24.21.0, not the official Node 22 Docker sandbox.

## Independent generated-set comparison

Ten independent 10-cube sets generated using the kit's published RNG and cube generator were run through v5 and compared against the previously recorded v4 outputs.

| Set | v4 score | v5 score | Difference |
|---|---:|---:|---:|
| A | 746,399 | 746,399 | 0 |
| B | 797,263 | 797,263 | 0 |
| C | 771,217 | 771,217 | 0 |
| D | 759,171 | 759,171 | 0 |
| E | 842,539 | 842,539 | 0 |
| F | 796,894 | 796,894 | 0 |
| G | 801,051 | 801,051 | 0 |
| H | 784,468 | 784,468 | 0 |
| I | 792,793 | 792,793 | 0 |
| Q | 841,720 | 841,720 | 0 |

All 100 v5 solutions passed replay validation. v5 matched v4 on all 10 generated sets. The slowest observed generated-set process was 34.6 seconds (set D).

## Watchdog fault-injection test

The production deadline was temporarily lowered from 48 seconds to 8 seconds for one practice run, then restored.

- Actual elapsed: 8.1 seconds.
- Search stopped partway through the first job.
- All 10 output files were still written.
- All 10 outputs replayed to solved cubes.
- The 48-second production setting was restored and rechecked in the source.

This confirms graceful early termination and valid fallback output when the search budget is cut short. It does not prove that every official sandbox will terminate at exactly 48 seconds; the guard is based on the process monotonic clock, with 5,000-probe chunks limiting overshoot.

## Important remaining limitation

The Box Docker daemon socket is not accessible to this session, so v5 has **not** been tested in the official Node 22.23.4 Docker image or a one-CPU sandbox. The user's earlier v4 Docker measurements do not establish v5's Docker runtime.

Before considering submission, run v5 twice in the competition-equivalent Docker environment and test generated sets with heavier search profiles. Keep a substantial margin below the 60-second wall budget. Do not replace the submitted v2 until that validation is complete.
