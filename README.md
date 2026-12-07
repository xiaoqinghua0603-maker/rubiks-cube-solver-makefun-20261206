# Rubik's Cube Solver — v5 watchdog experiment

This is an experimental branch based on the general-search v4 candidate. It is not submitted and does not modify the repository's `main`, v2, or v4 branches.

## Search strategy

- Run a deterministic 10,000-probe quick pass for each cube and compare it with the bundled two-phase solver.
- Use only solution length and phase-1/phase-2 search telemetry to select the second-pass strategy and budget. Instance names never influence strategy or allocation.
- Use a deterministic alternate move order for phase-1-heavy profiles, continue the original search for long phase-2 tails, and use a fresh bounded pass for very long quick answers.
- Keep only candidates that replay to a solved cube.
- Keep the shared second-pass pool at 1,000,000 probes, unchanged from v2/v4.
- Split second-pass searches into 5,000-probe chunks. At 48 seconds from process start, stop further search and write the best valid solutions already found. The deadline includes initialization and the first pass.

## Validation

See [VALIDATION-v5.md](VALIDATION-v5.md) for practice score, generated-set comparisons, and cutoff fault-injection results.

Run the local grader twice:

```bash
node cli/makefun.mjs grade-local --kit . --bot /path/to/bot-watchdog-v5 --driver process --worktree
```

The process driver is an unisolated local check. The competition runs the entry in its pinned Node 22 Docker sandbox. Local timing is not a guarantee of official runtime. Docker sandbox testing for this branch is still required.

This is an experiment only. Keep v2 and v4 unchanged. Do not submit v5 until it has been tested in the same Docker environment as the competition, including slower generated sets, with a safe margin below the 60-second wall budget.
