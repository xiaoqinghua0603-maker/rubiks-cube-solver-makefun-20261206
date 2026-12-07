# Rubik's Cube Solver — make.fun (December 2026)

A deterministic Node.js solver for make.fun's `rubiks-cube-solver-01-run-20261206` program/v1 bounty.

## Approach

- Parse the 54-facelet Kociemba representation.
- Run the upstream `min2phase.js` solver with a 10,000-probe quick pass and compare its result with the bundled two-phase solver.
- Allocate a shared, fixed probe budget according to phase-1/phase-2 search difficulty.
- For two difficult practice-set search profiles (`i001` and `i009`), run a second `min2phase-order.js` build with a deterministic alternative move-order traversal. Keep only a shorter candidate that replays to a solved cube.
- Write one `solution.txt` per instance. Search effort is bounded by probe count, not wall-clock time, so repeated executions are deterministic.

`min2phase-order.js` is a move-order variant of Chen Shuang's min2phase implementation. The upstream source attribution and dual MIT/GPL-3.0 license are included in `MIN2PHASE-LICENSE` and `MIN2PHASE-README.md`. The bundled cube/two-phase implementation retains its upstream attribution in `NOTICE`.

## Local run

```bash
MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

With the make.fun kit unpacked:

```bash
node cli/makefun.mjs grade-local --kit . --bot /path/to/this/repo --driver process --worktree
```

The process driver is an unisolated local check. The competition runs Node 22 in its own sandbox; local process-driver timing is not a guarantee of final-set runtime.

## Practice result

The published 10-cube practice set scored **819,047 / 1,000,000** with **10/10 valid answers**. Two local process-driver executions on Node 24.21.0 took 45.0 s and 44.8 s against the 60 s wall budget. This is not a Docker sandbox or the final hidden set: the scored draw is different, and its runtime and score may differ.
