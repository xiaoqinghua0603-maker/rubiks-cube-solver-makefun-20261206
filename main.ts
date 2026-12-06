// make.fun's own two-phase 1.0.0, rubiks-cube-solver-01's house baseline: Herbert Kociemba's two-phase algorithm as
// cubejs 1.3.2 implements it (twophase.mjs, ported from its src/solve.coffee; cube.mjs from its src/cube.coffee; MIT,
// NOTICE), at its first solution of at most 22 moves, as cubejs's solve() answers: no longer search, one view of
// the cube. Its search counts nodes, never the clock.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName, parseMoves } from './cube.mjs';
import min2phase from './min2phase.js';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
initTables();
min2phase.initFull();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const min2Search = new min2phase.Search();
  const probeBudget = 30000;
  const min2 = parseMoves(min2Search.solution(facelets, 21, probeBudget, probeBudget, 0));
  const baseline = solve(cube, { maxLength: 22, first: true }).moves ?? [];
  const candidates = [min2, baseline].filter((x) => x && x.length);
  const moves = candidates.reduce((a, b) => b.length < a.length ? b : a, candidates[0] ?? []);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
