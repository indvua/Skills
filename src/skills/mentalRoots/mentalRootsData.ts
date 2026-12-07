import type { SkillSeedItem } from '../../core/types';

export interface SquareLastDigitSpec {
  lastDigit: number;
  candidates: [number] | [number, number];
  label: string;
  sampleRoot: number;
}

export const SQUARE_LAST_DIGIT_STRIP: readonly SquareLastDigitSpec[] = [
  { lastDigit: 1, candidates: [1, 9], label: '1 → 1/9', sampleRoot: 49 },
  { lastDigit: 4, candidates: [2, 8], label: '4 → 2/8', sampleRoot: 62 },
  { lastDigit: 5, candidates: [5], label: '5 → 5', sampleRoot: 75 },
  { lastDigit: 6, candidates: [4, 6], label: '6 → 4/6', sampleRoot: 36 },
  { lastDigit: 9, candidates: [3, 7], label: '9 → 3/7', sampleRoot: 87 },
  { lastDigit: 0, candidates: [0], label: '0 → 0', sampleRoot: 50 },
];

export const CUBE_LAST_DIGIT_MAP: ReadonlyArray<{
  cubeEnd: number;
  rootEnd: number;
  pairNote: string;
}> = [
  { cubeEnd: 0, rootEnd: 0, pairNote: 'SAME' },
  { cubeEnd: 1, rootEnd: 1, pairNote: 'SAME' },
  { cubeEnd: 8, rootEnd: 2, pairNote: 'FLIP 2↔8' },
  { cubeEnd: 7, rootEnd: 3, pairNote: 'FLIP 3↔7' },
  { cubeEnd: 4, rootEnd: 4, pairNote: 'SAME' },
  { cubeEnd: 5, rootEnd: 5, pairNote: 'SAME' },
  { cubeEnd: 6, rootEnd: 6, pairNote: 'SAME' },
  { cubeEnd: 3, rootEnd: 7, pairNote: 'FLIP 3↔7' },
  { cubeEnd: 2, rootEnd: 8, pairNote: 'FLIP 2↔8' },
  { cubeEnd: 9, rootEnd: 9, pairNote: 'SAME' },
];

export interface BoundingAnalysis {
  n: number;
  lowRoot: number;
  highRoot: number;
  lowSq: number;
  highSq: number;
  offset: number;
  span: number;
  fraction: number;
  linearEstimate: number;
  linearRound1: number;
  trueSqrt: number;
  trueRound1: number;
}

export function analyzeBoundingSquare(n: number): BoundingAnalysis {
  const safeN = Math.max(2, Math.round(n));
  const lowRoot = Math.floor(Math.sqrt(safeN));
  const highRoot = lowRoot + 1;
  const lowSq = lowRoot * lowRoot;
  const highSq = highRoot * highRoot;
  const offset = safeN - lowSq;
  const span = highSq - lowSq; // 2 * lowRoot + 1
  const fraction = span > 0 ? offset / span : 0;
  const linearEstimate = lowRoot + fraction;
  const linearRound1 = Math.round(linearEstimate * 10) / 10;
  const trueSqrt = Math.sqrt(safeN);
  const trueRound1 = Math.round(trueSqrt * 10) / 10;

  return {
    n: safeN,
    lowRoot,
    highRoot,
    lowSq,
    highSq,
    offset,
    span,
    fraction,
    linearEstimate,
    linearRound1,
    trueSqrt,
    trueRound1,
  };
}

export function explainExactSquare4(n: number): {
  root: number;
  tens: number;
  prefix: number;
  lastDigit: number;
  candidates: string;
  pivotSq: number;
  hint: string;
} {
  const root = Math.round(Math.sqrt(n));
  const tens = Math.floor(root / 10);
  const prefix = Math.floor(n / 100);
  const lastDigit = n % 10;
  const spec = SQUARE_LAST_DIGIT_STRIP.find((s) => s.lastDigit === lastDigit);
  const candidates = spec ? spec.candidates.join('/') : String(root % 10);
  const pivot = tens * 10 + 5;
  const pivotSq = pivot * pivot;
  const cmp = n === pivotSq ? '=' : n < pivotSq ? '<' : '>';
  const hint = `PREFIX ${prefix}→${tens}_ · END ${lastDigit}→[${candidates}] · ${n}${cmp}${pivotSq}(${pivot}²) → ${root}`;
  return { root, tens, prefix, lastDigit, candidates, pivotSq, hint };
}

export function explainExactCube4(n: number): {
  root: number;
  front: number;
  tens: number;
  lastDigit: number;
  unitRoot: number;
  hint: string;
} {
  const root = Math.round(Math.cbrt(n));
  const front = Math.floor(n / 1000);
  const tens = front >= 8 ? 2 : 1;
  const lastDigit = n % 10;
  const unitRoot =
    CUBE_LAST_DIGIT_MAP.find((m) => m.cubeEnd === lastDigit)?.rootEnd ??
    root % 10;
  const hint = `FRONT ${front} (${tens}³=${tens * tens * tens}) · END ${lastDigit}→${unitRoot} → ${root}`;
  return { root, front, tens, lastDigit, unitRoot, hint };
}

export interface MentalRootCase {
  itemId: string;
  kind: 'estimate' | 'exactSquare' | 'exactCube';
  n: number;
  answer: number;
  answerStr: string;
  prompt: string;
  hint: string;
}

function buildEstimateCase(n: number): MentalRootCase {
  const b = analyzeBoundingSquare(n);
  const ans = b.trueRound1.toFixed(1);
  return {
    itemId: `root_est_${n}`,
    kind: 'estimate',
    n,
    answer: b.trueRound1,
    answerStr: ans,
    prompt: `√${n}`,
    hint: `${b.lowSq}(${b.lowRoot}²) + ${b.offset}/${b.span} ≈ ${ans}`,
  };
}

function buildSquareCase(root: number): MentalRootCase {
  const n = root * root;
  const ex = explainExactSquare4(n);
  return {
    itemId: `root_sq_${n}`,
    kind: 'exactSquare',
    n,
    answer: root,
    answerStr: String(root),
    prompt: `√${n}`,
    hint: ex.hint,
  };
}

function buildCubeCase(root: number): MentalRootCase {
  const n = root * root * root;
  const ex = explainExactCube4(n);
  return {
    itemId: `root_cb_${n}`,
    kind: 'exactCube',
    n,
    answer: root,
    answerStr: String(root),
    prompt: `∛${n}`,
    hint: ex.hint,
  };
}

const CLEAN_ESTIMATE_NS: number[] = (() => {
  const list: number[] = [];
  for (let n = 11; n <= 245; n += 1) {
    const r = Math.sqrt(n);
    if (Math.abs(r - Math.round(r)) < 0.05) continue;
    const b = analyzeBoundingSquare(n);
    const trueTenthFrac = Math.abs(((b.trueSqrt * 10) % 1) - 0.5);
    const linTenthFrac = Math.abs(((b.linearEstimate * 10) % 1) - 0.5);
    if (
      b.linearRound1 === b.trueRound1 &&
      trueTenthFrac > 0.16 &&
      linTenthFrac > 0.14
    ) {
      list.push(n);
    }
  }
  return list;
})();

const EXACT_SQUARE_ROOTS_4D: number[] = (() => {
  const roots: number[] = [];
  for (let r = 32; r <= 99; r += 1) {
    if (r % 10 !== 0) roots.push(r);
  }
  return roots;
})();

const EXACT_CUBE_ROOTS_4D: readonly number[] = [
  11, 12, 13, 14, 15, 16, 17, 18, 19, 21,
];

export const MENTAL_ROOT_SEED_CASES: readonly MentalRootCase[] = [
  buildEstimateCase(27),
  buildEstimateCase(52),
  buildEstimateCase(78),
  buildEstimateCase(110),
  buildEstimateCase(135),
  buildEstimateCase(150),
  buildSquareCase(36),
  buildSquareCase(48),
  buildSquareCase(62),
  buildSquareCase(73),
  buildSquareCase(84),
  buildSquareCase(97),
  buildCubeCase(12),
  buildCubeCase(13),
  buildCubeCase(14),
  buildCubeCase(17),
  buildCubeCase(18),
  buildCubeCase(21),
];

export function createMentalRootsSeedItems(): SkillSeedItem[] {
  return MENTAL_ROOT_SEED_CASES.map((c) => ({
    itemId: c.itemId,
    label: `${c.prompt} = ${c.answerStr}`,
  }));
}

export function randomMentalRootCase(
  preferredItemId?: string
): MentalRootCase {
  if (preferredItemId) {
    const found = MENTAL_ROOT_SEED_CASES.find(
      (c) => c.itemId === preferredItemId
    );
    if (found) return found;
  }

  const roll = Math.random();
  if (roll < 0.38) {
    const n =
      CLEAN_ESTIMATE_NS[Math.floor(Math.random() * CLEAN_ESTIMATE_NS.length)];
    return buildEstimateCase(n);
  }
  if (roll < 0.72) {
    const root =
      EXACT_SQUARE_ROOTS_4D[
        Math.floor(Math.random() * EXACT_SQUARE_ROOTS_4D.length)
      ];
    return buildSquareCase(root);
  }
  const root =
    EXACT_CUBE_ROOTS_4D[
      Math.floor(Math.random() * EXACT_CUBE_ROOTS_4D.length)
    ];
  return buildCubeCase(root);
}
