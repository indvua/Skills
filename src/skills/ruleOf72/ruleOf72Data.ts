import type { SkillSeedItem } from '../../core/types';

export interface Rule72Problem {
  itemId: string;
  kind: 'years' | 'rate' | 'inflation' | 'doublings';
  prompt: string;
  answer: number;
  unit: string;
  hint: string;
}

export const RULE72_PROBLEMS: readonly Rule72Problem[] = [
  // Years to double
  {
    itemId: 'r72_yr_2',
    kind: 'years',
    prompt: 'YEARS TO DOUBLE AT 2% GROWTH',
    answer: 36,
    unit: 'YRS',
    hint: '72 ÷ 2 = 36 YEARS',
  },
  {
    itemId: 'r72_yr_3',
    kind: 'years',
    prompt: 'YEARS TO DOUBLE AT 3% GROWTH',
    answer: 24,
    unit: 'YRS',
    hint: '72 ÷ 3 = 24 YEARS',
  },
  {
    itemId: 'r72_yr_4',
    kind: 'years',
    prompt: 'YEARS TO DOUBLE AT 4% GROWTH',
    answer: 18,
    unit: 'YRS',
    hint: '72 ÷ 4 = 18 YEARS',
  },
  {
    itemId: 'r72_yr_6',
    kind: 'years',
    prompt: 'YEARS TO DOUBLE AT 6% GROWTH',
    answer: 12,
    unit: 'YRS',
    hint: '72 ÷ 6 = 12 YEARS',
  },
  {
    itemId: 'r72_yr_8',
    kind: 'years',
    prompt: 'YEARS TO DOUBLE AT 8% GROWTH',
    answer: 9,
    unit: 'YRS',
    hint: '72 ÷ 8 = 9 YEARS',
  },
  {
    itemId: 'r72_yr_9',
    kind: 'years',
    prompt: 'YEARS TO DOUBLE AT 9% GROWTH',
    answer: 8,
    unit: 'YRS',
    hint: '72 ÷ 9 = 8 YEARS',
  },
  {
    itemId: 'r72_yr_12',
    kind: 'years',
    prompt: 'YEARS TO DOUBLE AT 12% GROWTH',
    answer: 6,
    unit: 'YRS',
    hint: '72 ÷ 12 = 6 YEARS',
  },
  {
    itemId: 'r72_yr_18',
    kind: 'years',
    prompt: 'YEARS TO DOUBLE AT 18% GROWTH',
    answer: 4,
    unit: 'YRS',
    hint: '72 ÷ 18 = 4 YEARS',
  },
  // Rate needed
  {
    itemId: 'r72_rate_6',
    kind: 'rate',
    prompt: '% RATE NEEDED TO DOUBLE IN 6 YRS',
    answer: 12,
    unit: '%',
    hint: '72 ÷ 6 YRS = 12%',
  },
  {
    itemId: 'r72_rate_8',
    kind: 'rate',
    prompt: '% RATE NEEDED TO DOUBLE IN 8 YRS',
    answer: 9,
    unit: '%',
    hint: '72 ÷ 8 YRS = 9%',
  },
  {
    itemId: 'r72_rate_12',
    kind: 'rate',
    prompt: '% RATE NEEDED TO DOUBLE IN 12 YRS',
    answer: 6,
    unit: '%',
    hint: '72 ÷ 12 YRS = 6%',
  },
  {
    itemId: 'r72_rate_9',
    kind: 'rate',
    prompt: '% RATE NEEDED TO DOUBLE IN 9 YRS',
    answer: 8,
    unit: '%',
    hint: '72 ÷ 9 YRS = 8%',
  },
  // Inflation halving
  {
    itemId: 'r72_inf_3',
    kind: 'inflation',
    prompt: '3% INFLATION: BUYING POWER HALVES IN __ YRS',
    answer: 24,
    unit: 'YRS',
    hint: '72 ÷ 3% INFLATION = 24 YEARS',
  },
  {
    itemId: 'r72_inf_4',
    kind: 'inflation',
    prompt: '4% INFLATION: BUYING POWER HALVES IN __ YRS',
    answer: 18,
    unit: 'YRS',
    hint: '72 ÷ 4% INFLATION = 18 YEARS',
  },
  {
    itemId: 'r72_inf_6',
    kind: 'inflation',
    prompt: '6% INFLATION: BUYING POWER HALVES IN __ YRS',
    answer: 12,
    unit: 'YRS',
    hint: '72 ÷ 6% INFLATION = 12 YEARS',
  },
  // Multi-doubling
  {
    itemId: 'r72_dbl_8_18',
    kind: 'doublings',
    prompt: '$1K AT 8% FOR 18 YRS = $__',
    answer: 4000,
    unit: '$',
    hint: '72÷8 = 9 YRS/DOUBLE → 2 DOUBLINGS → $1K × 4 = $4000',
  },
  {
    itemId: 'r72_dbl_12_18',
    kind: 'doublings',
    prompt: '$1K AT 12% FOR 18 YRS = $__',
    answer: 8000,
    unit: '$',
    hint: '72÷12 = 6 YRS/DOUBLE → 3 DOUBLINGS → $1K × 8 = $8000',
  },
];

export function createRuleOf72SeedItems(): SkillSeedItem[] {
  return RULE72_PROBLEMS.map((p) => ({
    itemId: p.itemId,
    label: `${p.prompt} → ${p.answer}${p.unit}`,
  }));
}

export function problemFromRule72ItemId(itemId: string): Rule72Problem {
  return RULE72_PROBLEMS.find((p) => p.itemId === itemId) ?? RULE72_PROBLEMS[0];
}
