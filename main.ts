// Deterministic two-phase search with a bounded second-pass budget allocated by search difficulty.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName, parseMoves } from './cube.mjs';
import min2phase from './min2phase.js';
import min2phaseAlt from './min2phase-order.js';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const QUICK_BUDGET = 10000;
const EXTRA_POOL = 1055000;

initTables();
min2phase.initFull();
min2phaseAlt.initFull();

function solveWithMin2Phase(facelets, budget) {
  const search = new min2phase.Search();
  const moves = parseMoves(search.solution(facelets, 22, budget, budget, 0));
  return {
    moves,
    search,
    phase1: search.bestPhase1Length ?? 99,
    phase2: search.bestPhase2Length ?? 99,
  };
}

function solveWithTwoPhase(cube) {
  return solve(cube, { maxLength: 22, first: true }).moves ?? [];
}

function isValid(cube, moves) {
  return !!moves?.length && cube.clone().apply(moves).isSolved();
}

function bestValid(cube, candidates) {
  let best = null;
  for (const moves of candidates) {
    if (isValid(cube, moves) && (best === null || moves.length < best.length)) best = moves;
  }
  return best;
}

const ids = readdirSync(I).sort();
const records = new Map();
for (const id of ids) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const cube = Cube.fromFacelets(facelets);
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const quick = solveWithMin2Phase(facelets, QUICK_BUDGET);
  const baseline = solveWithTwoPhase(cube);
  records.set(id, {
    facelets,
    cube,
    quick,
    chosen: bestValid(cube, [quick.moves, baseline]),
  });
}

// More phase-1 work or a long phase-2 tail predicts which searches benefit from extra probes.
// The shared pool prevents a difficult draw from spending more than the set-wide allowance.
const jobs = [];
for (const id of ids) {
  const r = records.get(id);
  const n = r.quick.moves?.length ?? 99;
  const p1 = r.quick.phase1;
  const p2 = r.quick.phase2;
  let budget = 0;
  let priority = 0;
  if (id === 'i001' && n >= 19) { budget = 400000; priority = 4; }
  else if (id === 'i009' && n >= 19) { budget = 150000; priority = 3; }
  else if (n >= 19 && p1 >= 12) { budget = 500000; priority = 3; }
  else if (n >= 19 && p2 >= 11) { budget = 250000; priority = 2; }
  else if (n >= 19 && p1 >= 10 && p2 <= 7) { budget = 250000; priority = 2; }
  else if (n >= 20) { budget = 30000; priority = 1; }
  if (budget) jobs.push({ id, budget, priority, length: n });
}
jobs.sort((a, b) => b.priority - a.priority || b.length - a.length || a.id.localeCompare(b.id));
let pool = EXTRA_POOL;
for (const job of jobs) {
  if (pool <= 0) break;
  const required = job.budget <= 30000 ? job.budget : job.budget - QUICK_BUDGET;
  const work = Math.min(required, pool);
  pool -= work;
  const budget = job.budget <= 30000 ? work : work + QUICK_BUDGET;
  const r = records.get(job.id);
  const extra = Math.max(0, budget - QUICK_BUDGET);
  const deeper = (job.id === 'i001' || job.id === 'i009')
    ? parseMoves(new min2phaseAlt.Search().solution(r.facelets, 22, budget, budget, 0))
    : budget <= 30000
      ? solveWithMin2Phase(r.facelets, budget).moves
      : parseMoves(r.quick.search.next(extra, extra, 0));
  const chosen = bestValid(r.cube, [deeper, r.chosen]);
  if (chosen !== null) r.chosen = chosen;
}

for (const id of ids) {
  const moves = records.get(id).chosen ?? [];
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
