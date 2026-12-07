# Rubik's Cube Solver — make.fun (general-search experiment)

This is an experimental branch based on the submitted v2 baseline. It is not submitted and does not modify the repository's main branch.

## Approach

- Run a deterministic 10,000-probe quick pass for each cube and compare it with the bundled two-phase solver.
- Use only solution length and phase-1/phase-2 search telemetry to decide which second-pass strategy and budget to use. Instance names never influence strategy or allocation.
- Use a deterministic alternate move order for phase-1-heavy profiles, continue the original search for long phase-2 tails, and use a fresh bounded pass for very long quick answers.
- Keep only candidates that replay to a solved cube.
- Keep the shared second-pass pool at 1,000,000 probes, unchanged from v2. No wall-clock-based stopping is used.

## Validation

Run twice through the make.fun local grader:

```bash
node cli/makefun.mjs grade-local --kit . --bot /path/to/bot-general-v4 --driver process --worktree
```

The process driver is an unisolated local check. The competition runs Node 22 in its own sandbox; local timing is not a guarantee of final-set runtime.

This is an experiment only. Do not replace or submit v2 unless it passes repeated hidden-like validation with a safe runtime margin.
