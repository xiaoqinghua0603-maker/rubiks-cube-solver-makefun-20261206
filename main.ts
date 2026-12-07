// Deterministic, metric-driven two-phase search.
// Instance names are used only for file I/O; all strategy and budget choices depend on search telemetry.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName, parseMoves } from './cube.mjs';
import min2phase from './min2phase.js';
import min2phaseAlt from './min2phase-order.js';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const QUICK_BUDGET = 10000;
// Same shared second-pass pool as v2; this version does not increase it.
const EXTRA_POOL = 1000000;

initTables();
min2phase.initFull();

function solveMin2Phase(facelets, budget) {
  const search = new min2phase.Search();
  const moves = parseMoves(search.solution(facelets, 22, budget, budget, 0));
  return {
    moves,
    search,
    phase1: search.bestPhase1Length ?? 99,
    phase2: search.bestPhase2Length ?? 99,
  };
}

function solveBaseline(cube) {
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
  const quick = solveMin2Phase(facelets, QUICK_BUDGET);
  const baseline = solveBaseline(cube);
  const chosen = bestValid(cube, [quick.moves, baseline]);
  if (chosen === null) throw new Error(`no valid baseline solution for ${id}`);
  records.set(id, { facelets, cube, quick, chosen });
}

// Initialise the alternate traversal only after the baseline pass has finished.
min2phaseAlt.initFull();

// The second pass is selected entirely from solution length and phase-search telemetry.
// Alternate traversal targets phase-1-heavy cases; normal continuation handles long phase-2
// tails and mixed profiles. A fresh bounded search handles exceptionally long quick answers.
const jobs = [];
for (const [id, r] of records) {
  const n = r.quick.moves?.length ?? 99;
  const p1 = r.quick.phase1;
  const p2 = r.quick.phase2;
  let budget = 0;
  let priority = 0;
  let strategy = 'continue';

  if (n >= 19 && p1 >= 11 && p2 >= 8) {
    budget = 400000;
    priority = 5;
    strategy = 'alternate';
  } else if (n >= 19 && p1 >= 12 && p2 <= 7) {
    budget = 50000;
    priority = 4;
    strategy = 'alternate';
  } else if (n >= 19 && p2 >= 11) {
    budget = 250000;
    priority = 3;
  } else if (n >= 19 && p1 >= 10 && p2 <= 7) {
    budget = 210000;
    priority = 2;
  } else if (n >= 20) {
    budget = 30000;
    priority = 1;
    strategy = 'fresh';
  }
  if (budget > 0) jobs.push({ id, budget, priority, length: n, p1, p2, strategy });
}

jobs.sort((a, b) =>
  b.priority - a.priority ||
  (2 * b.p1 + b.p2) - (2 * a.p1 + a.p2) ||
  b.length - a.length,
);

let pool = EXTRA_POOL;
for (const job of jobs) {
  if (pool <= 0) break;
  const r = records.get(job.id);
  // Alternate and fresh searches are independent; continuation spends only new probes.
  const required = job.strategy === 'alternate' || job.strategy === 'fresh'
    ? job.budget
    : Math.max(0, job.budget - QUICK_BUDGET);
  const work = Math.min(required, pool);
  if (work <= 0) continue;
  pool -= work;

  let deeper;
  if (job.strategy === 'alternate') {
    deeper = parseMoves(new min2phaseAlt.Search().solution(r.facelets, 22, work, work, 0));
  } else if (job.strategy === 'fresh') {
    deeper = solveMin2Phase(r.facelets, work).moves;
  } else {
    deeper = parseMoves(r.quick.search.next(work, work, 0));
  }
  const chosen = bestValid(r.cube, [deeper, r.chosen]);
  if (chosen !== null) r.chosen = chosen;
}

for (const id of ids) {
  const moves = records.get(id).chosen;
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
