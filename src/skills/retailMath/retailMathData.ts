import type { SkillSeedItem } from '../../core/types';

export interface RetailMathProblem {
  itemId: string;
  kind: 'tip' | 'discount' | 'tax' | 'split';
  prompt: string;
  answer: number;
  hint: string;
}

export const RETAIL_PROBLEMS: readonly RetailMathProblem[] = [
  // Tips (10%, 15%, 18%, 20%, 25%)
  {
    itemId: 'retail_tip_10_70',
    kind: 'tip',
    prompt: '10% TIP ON $70',
    answer: 7,
    hint: 'SHIFT DECIMAL LEFT: $70 → $7',
  },
  {
    itemId: 'retail_tip_15_60',
    kind: 'tip',
    prompt: '15% TIP ON $60',
    answer: 9,
    hint: '10% ($6) + 5% ($3) = $9',
  },
  {
    itemId: 'retail_tip_15_120',
    kind: 'tip',
    prompt: '15% TIP ON $120',
    answer: 18,
    hint: '10% ($12) + 5% ($6) = $18',
  },
  {
    itemId: 'retail_tip_18_50',
    kind: 'tip',
    prompt: '18% TIP ON $50',
    answer: 9,
    hint: '20% ($10) − 2% ($1) = $9',
  },
  {
    itemId: 'retail_tip_18_100',
    kind: 'tip',
    prompt: '18% TIP ON $100',
    answer: 18,
    hint: '20% ($20) − 2% ($2) = $18',
  },
  {
    itemId: 'retail_tip_18_150',
    kind: 'tip',
    prompt: '18% TIP ON $150',
    answer: 27,
    hint: '20% ($30) − 2% ($3) = $27',
  },
  {
    itemId: 'retail_tip_20_85',
    kind: 'tip',
    prompt: '20% TIP ON $85',
    answer: 17,
    hint: '2 × 10% ($8.50) = $17',
  },
  {
    itemId: 'retail_tip_25_80',
    kind: 'tip',
    prompt: '25% TIP ON $80',
    answer: 20,
    hint: '$80 ÷ 4 = $20',
  },
  {
    itemId: 'retail_tip_25_140',
    kind: 'tip',
    prompt: '25% TIP ON $140',
    answer: 35,
    hint: '$140 ÷ 4 = $35',
  },
  // Stacked store discounts (final price)
  {
    itemId: 'retail_disc_20_10_100',
    kind: 'discount',
    prompt: '$100 · 20% OFF THEN 10% OFF',
    answer: 72,
    hint: '$100 − $20 = $80; $80 − 10% ($8) = $72',
  },
  {
    itemId: 'retail_disc_25_20_200',
    kind: 'discount',
    prompt: '$200 · 25% OFF THEN 20% OFF',
    answer: 120,
    hint: '$200 − $50 = $150; $150 − 20% ($30) = $120',
  },
  {
    itemId: 'retail_disc_20_25_100',
    kind: 'discount',
    prompt: '$100 · 20% OFF THEN 25% OFF',
    answer: 60,
    hint: '$100 − $20 = $80; $80 − 25% ($20) = $60',
  },
  {
    itemId: 'retail_disc_10_10_200',
    kind: 'discount',
    prompt: '$200 · 10% OFF THEN 10% OFF',
    answer: 162,
    hint: '$200 − $20 = $180; $180 − 10% ($18) = $162',
  },
  {
    itemId: 'retail_disc_25_10_80',
    kind: 'discount',
    prompt: '$80 · 25% OFF THEN 10% OFF',
    answer: 54,
    hint: '$80 − $20 = $60; $60 − 10% ($6) = $54',
  },
  // Tax totals
  {
    itemId: 'retail_tax_10_90',
    kind: 'tax',
    prompt: '$90 + 10% TAX',
    answer: 99,
    hint: '$90 + $9 = $99',
  },
  {
    itemId: 'retail_tax_15_40',
    kind: 'tax',
    prompt: '$40 + 15% TAX',
    answer: 46,
    hint: '$40 + (10% $4 + 5% $2) = $46',
  },
  // Bill splits (bill + tip ÷ people)
  {
    itemId: 'retail_split_100_20_4',
    kind: 'split',
    prompt: '$100 + 20% TIP ÷ 4 WAYS',
    answer: 30,
    hint: '$100 + $20 = $120; $120 ÷ 4 = $30',
  },
  {
    itemId: 'retail_split_80_25_5',
    kind: 'split',
    prompt: '$80 + 25% TIP ÷ 5 WAYS',
    answer: 20,
    hint: '$80 + $20 = $100; $100 ÷ 5 = $20',
  },
  {
    itemId: 'retail_split_120_15_3',
    kind: 'split',
    prompt: '$120 + 15% TIP ÷ 3 WAYS',
    answer: 46,
    hint: '$120 + $18 = $138; $138 ÷ 3 = $46',
  },
  {
    itemId: 'retail_split_100_18_2',
    kind: 'split',
    prompt: '$100 + 18% TIP ÷ 2 WAYS',
    answer: 59,
    hint: '$100 + $18 = $118; $118 ÷ 2 = $59',
  },
];

export function createRetailMathSeedItems(): SkillSeedItem[] {
  return RETAIL_PROBLEMS.map((p) => ({
    itemId: p.itemId,
    label: `${p.prompt} = $${p.answer}`,
  }));
}

export function problemFromRetailItemId(itemId: string): RetailMathProblem {
  return RETAIL_PROBLEMS.find((p) => p.itemId === itemId) ?? RETAIL_PROBLEMS[0];
}
