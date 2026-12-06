import type { SkillSeedItem } from '../../core/types';

export interface SpeedMathProblem {
  itemId: string;
  kind: 'square5' | 'percent';
  prompt: string;
  answer: number;
  hint: string;
}

const SQUARE5_BASES = [15, 25, 35, 45, 55, 65, 75, 85, 95] as const;

const PERCENT_CASES: ReadonlyArray<{ pct: number; base: number }> = [
  { pct: 15, base: 60 },
  { pct: 15, base: 80 },
  { pct: 15, base: 120 },
  { pct: 15, base: 240 },
  { pct: 25, base: 64 },
  { pct: 25, base: 120 },
  { pct: 25, base: 360 },
  { pct: 20, base: 150 },
  { pct: 20, base: 350 },
  { pct: 5, base: 180 },
  { pct: 5, base: 420 },
];

export function buildSquare5Problem(n: number): SpeedMathProblem {
  const tens = Math.floor(n / 10);
  const head = tens * (tens + 1);
  return {
    itemId: `math_sq_${n}`,
    kind: 'square5',
    prompt: `${n}²`,
    answer: n * n,
    hint: `${tens}×${tens + 1}=${head} | APPEND 25 → ${head}25`,
  };
}

export function buildPercentProblem(pct: number, base: number): SpeedMathProblem {
  const tenPct = base / 10;
  const answer = (pct / 100) * base;
  const hint =
    pct === 15
      ? `10%=${tenPct} + 5%=${tenPct / 2} → ${answer}`
      : pct === 25
        ? `${base} ÷ 4 → ${answer}`
        : pct === 20
          ? `2 × 10% (${tenPct}) → ${answer}`
          : `HALF OF 10% (${tenPct}) → ${answer}`;
  return {
    itemId: `math_pct_${pct}_${base}`,
    kind: 'percent',
    prompt: `${pct}% OF ${base}`,
    answer,
    hint,
  };
}

export const ALL_SPEED_MATH_PROBLEMS: readonly SpeedMathProblem[] = [
  ...SQUARE5_BASES.map(buildSquare5Problem),
  ...PERCENT_CASES.map((c) => buildPercentProblem(c.pct, c.base)),
];

export function createSpeedMathSeedItems(): SkillSeedItem[] {
  return ALL_SPEED_MATH_PROBLEMS.map((p) => ({
    itemId: p.itemId,
    label: `${p.prompt} = ${p.answer}`,
  }));
}

export function problemFromSpeedMathItemId(itemId: string): SpeedMathProblem {
  return (
    ALL_SPEED_MATH_PROBLEMS.find((p) => p.itemId === itemId) ??
    ALL_SPEED_MATH_PROBLEMS[0]
  );
}
