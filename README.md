# Rubik's Cube Solver — make.fun (December 2026)

A deterministic Node.js solver for make.fun's `rubiks-cube-solver-01-run-20261206` program/v1 bounty.

## Approach

- Parse the 54-facelet Kociemba representation.
- Use `min2phase.js` (Chen Shuang, dual-licensed MIT/GPL-3.0) with a fixed 30,000-probe search budget per instance.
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
