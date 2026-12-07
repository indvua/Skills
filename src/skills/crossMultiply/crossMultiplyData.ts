import type { SkillSeedItem } from '../../core/types';

export interface CrossMultiplyBreakdown {
  a: number;
  b: number;
  t1: number;
  u1: number;
  t2: number;
  u2: number;
  unitsRaw: number;
  unitsDigit: number;
  carry1: number;
  cross1: number;
  cross2: number;
  crossRaw: number;
  tensDigit: number;
  carry2: number;
  tensRaw: number;
  product: number;
  compactHint: string;
}

export function analyzeCrossMultiply(
  a: number,
  b: number
): CrossMultiplyBreakdown {
  const safeA = Math.max(10, Math.min(99, Math.round(a)));
  const safeB = Math.max(10, Math.min(99, Math.round(b)));
  const t1 = Math.floor(safeA / 10);
  const u1 = safeA % 10;
  const t2 = Math.floor(safeB / 10);
  const u2 = safeB % 10;

  const unitsRaw = u1 * u2;
  const unitsDigit = unitsRaw % 10;
  const carry1 = Math.floor(unitsRaw / 10);

  const cross1 = t1 * u2;
  const cross2 = u1 * t2;
  const crossRaw = cross1 + cross2 + carry1;
  const tensDigit = crossRaw % 10;
  const carry2 = Math.floor(crossRaw / 10);

  const tensRaw = t1 * t2 + carry2;
  const product = safeA * safeB;

  const compactHint = `U:${u1}×${u2}=${unitsRaw} | X:${cross1}+${cross2}${carry1 ? `+${carry1}` : ''}=${crossRaw} | T:${t1}×${t2}${carry2 ? `+${carry2}` : ''}=${tensRaw}`;

  return {
    a: safeA,
    b: safeB,
    t1,
    u1,
    t2,
    u2,
    unitsRaw,
    unitsDigit,
    carry1,
    cross1,
    cross2,
    crossRaw,
    tensDigit,
    carry2,
    tensRaw,
    product,
    compactHint,
  };
}

export interface CrossMultiplyCase {
  itemId: string;
  a: number;
  b: number;
  answer: number;
  hint: string;
}

function makeCase(a: number, b: number): CrossMultiplyCase {
  const bdn = analyzeCrossMultiply(a, b);
  return {
    itemId: `xm_${a}x${b}`,
    a,
    b,
    answer: bdn.product,
    hint: bdn.compactHint,
  };
}

export const CROSS_MULTIPLY_SEED_CASES: readonly CrossMultiplyCase[] = [
  makeCase(47, 63),
  makeCase(23, 14),
  makeCase(34, 21),
  makeCase(52, 34),
  makeCase(64, 28),
  makeCase(37, 45),
  makeCase(56, 43),
  makeCase(72, 38),
  makeCase(48, 53),
  makeCase(67, 35),
  makeCase(84, 27),
  makeCase(73, 49),
  makeCase(86, 52),
  makeCase(94, 38),
  makeCase(78, 64),
  makeCase(92, 87),
];

export function createCrossMultiplySeedItems(): SkillSeedItem[] {
  return CROSS_MULTIPLY_SEED_CASES.map((c) => ({
    itemId: c.itemId,
    label: `${c.a} × ${c.b} = ${c.answer}`,
  }));
}

function randomNonRound2Digit(): number {
  let n = 12 + Math.floor(Math.random() * 88); // 12..99
  if (n % 10 === 0) n += 1 + Math.floor(Math.random() * 8);
  return Math.min(99, n);
}

export function randomCrossMultiplyCase(
  preferredItemId?: string
): CrossMultiplyCase {
  if (preferredItemId) {
    const found = CROSS_MULTIPLY_SEED_CASES.find(
      (c) => c.itemId === preferredItemId
    );
    if (found) return found;
  }
  const a = randomNonRound2Digit();
  const b = randomNonRound2Digit();
  return makeCase(a, b);
}
