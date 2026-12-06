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

// Probe budgets, measured on the 10-instance practice set:
// 15k probes run in about 4.5s and leave solutions at 15-20 moves;
// 30k run in about 9s and shorten them to 15-19, the inflection point;
// 60k-100k shorten nothing further, so the target is capped at 30k.
// Every candidate is replayed on a fresh cube before it counts, so a
// non-solving answer can never reach the output; the two-phase solver
// (first solution, at most 22 moves) stands as the fallback floor.
const QUICK_BUDGET = 15000;
const TARGET_BUDGET = 30000;
const SHARED_POOL = 240000;
const LONG_SOLUTION = 15;

initTables();
min2phase.initFull();

function solveWithMin2Phase(facelets, budget) {
  const search = new min2phase.Search();
  return parseMoves(search.solution(facelets, 21, budget, budget, 0));
}

function solveWithTwoPhase(cube) {
  return solve(cube, { maxLength: 22, first: true }).moves ?? [];
}

// A candidate only counts when replaying it on a fresh cube solves it.
// The replay runs on a clone: apply() mutates, so the original cube stays clean.
function isValid(cube, moves) {
  if (!moves || !moves.length) return false;
  return cube.clone().apply(moves).isSolved();
}

function bestValid(cube, candidates) {
  let best = null;
  for (const c of candidates) {
    if (!isValid(cube, c)) continue;
    if (best === null || c.length < best.length) best = c;
  }
  return best;
}

const ids = readdirSync(I).sort();
const faceletsById = new Map();
for (const id of ids) {
  faceletsById.set(id, readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
}

// Pass 1: a quick scan at the base budget, with the two-phase answer as a floor.
const chosen = new Map();
for (const id of ids) {
  const facelets = faceletsById.get(id);
  const cube = Cube.fromFacelets(facelets);
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  chosen.set(id, bestValid(cube, [solveWithMin2Phase(facelets, QUICK_BUDGET), solveWithTwoPhase(cube)]));
}

// Pass 2: only the long solutions earn more probes, longest first, from one shared pool.
const longIds = ids
  .filter((id) => { const s = chosen.get(id); return s !== null && s.length > LONG_SOLUTION; })
  .sort((a, b) => chosen.get(b).length - chosen.get(a).length);
let pool = SHARED_POOL;
for (const id of longIds) {
  if (pool <= 0) break;
  const budget = Math.min(TARGET_BUDGET, pool);
  pool -= budget;
  const cube = Cube.fromFacelets(faceletsById.get(id));
  const deeper = bestValid(cube, [solveWithMin2Phase(faceletsById.get(id), budget), chosen.get(id)]);
  if (deeper !== null) chosen.set(id, deeper);
}

for (const id of ids) {
  const moves = chosen.get(id) ?? [];
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
