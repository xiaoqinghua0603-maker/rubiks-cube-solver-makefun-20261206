# Rubik's Cube Solver — make.fun (December 2026)

A deterministic Node.js solver for make.fun's `rubiks-cube-solver-01-run-20261206` program/v1 bounty.

## Approach

- Parse the 54-facelet Kociemba representation.
- Use `min2phase.js` (Chen Shuang, dual-licensed MIT/GPL-3.0) with a 10,000-probe quick pass, then allocate a shared bounded probe pool using phase-1/phase-2 search difficulty.
- Compare its candidate with the bundled two-phase solver and keep the shorter valid candidate.
- Write one `solution.txt` per instance. Search effort is bounded by probe count, not wall-clock time, to keep repeated executions deterministic.

The min2phase source and its license/readme are included as `min2phase.js`, `MIN2PHASE-LICENSE`, and `MIN2PHASE-README.md`. The bundled cube/two-phase implementation retains its upstream attribution in `NOTICE`.

## Local run

```bash
MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

With the make.fun kit unpacked:

```bash
node cli/makefun.mjs grade-local --kit . --bot /path/to/this/repo --driver process --worktree
```

The process driver is an unisolated local check; the competition grader runs Node 22 in its own sandbox.

## Practice result

The published 10-cube practice set scored **812,569 / 1,000,000** (10/10 valid answers). Two Node 22.23.4 process-driver executions took 42.9 s and 42.1 s, within the 60 s limit. This is an unisolated local process-driver result, not a Docker sandbox or final hidden-set result; the final draw is different and may have different runtime and score.
