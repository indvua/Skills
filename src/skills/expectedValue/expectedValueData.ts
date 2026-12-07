import type { SkillSeedItem } from '../../core/types';

export interface BayesGridSummary {
  baseRate: number;
  fpr: number;
  sensitivity: number;
  tp: number;
  fn: number;
  fp: number;
  tn: number;
  ppvExactPct: number;
  ppvGridPct: number;
}

export function computeBayesGrid(
  baseRate: number,
  fpr: number,
  sensitivity: number
): BayesGridSummary {
  const totalSick = Math.max(1, Math.min(50, baseRate));
  const totalHealthy = 100 - totalSick;
  const tp = Math.max(1, Math.round((totalSick * sensitivity) / 100));
  const fn = totalSick - tp;
  const fp = Math.round((totalHealthy * fpr) / 100);
  const tn = totalHealthy - fp;

  const pSick = totalSick / 100;
  const pSens = sensitivity / 100;
  const pFpr = fpr / 100;
  const denom = pSick * pSens + (1 - pSick) * pFpr;
  const ppvExactPct = denom > 0 ? ((pSick * pSens) / denom) * 100 : 0;
  const ppvGridPct = tp + fp > 0 ? (tp / (tp + fp)) * 100 : 0;

  return {
    baseRate: totalSick,
    fpr,
    sensitivity,
    tp,
    fn,
    fp,
    tn,
    ppvExactPct,
    ppvGridPct,
  };
}

export interface EvCase {
  itemId: string;
  kind: 'evSign' | 'evCalc' | 'odds' | 'bayes';
  prompt: string;
  choices: readonly string[];
  answerIdx: number;
  hint: string;
}

export const EXPECTED_VALUE_CASES: readonly EvCase[] = [
  // +EV vs -EV evaluation
  {
    itemId: 'ev_sign_1',
    kind: 'evSign',
    prompt: '25% WIN +$50 · 75% LOSE $10',
    choices: ['+EV (TAKE)', '-EV (PASS)'],
    answerIdx: 0,
    hint: '0.25×50 − 0.75×10 = +12.50 − 7.50 = +$5.00 (+EV)',
  },
  {
    itemId: 'ev_sign_2',
    kind: 'evSign',
    prompt: '20% WIN +$30 · 80% LOSE $10',
    choices: ['+EV (TAKE)', '-EV (PASS)'],
    answerIdx: 1,
    hint: '0.20×30 − 0.80×10 = +6.00 − 8.00 = −$2.00 (−EV)',
  },
  {
    itemId: 'ev_sign_3',
    kind: 'evSign',
    prompt: '50% WIN +$15 · 50% LOSE $12',
    choices: ['+EV (TAKE)', '-EV (PASS)'],
    answerIdx: 0,
    hint: '0.50×15 − 0.50×12 = +$1.50 (+EV)',
  },
  {
    itemId: 'ev_sign_4',
    kind: 'evSign',
    prompt: '3:1 PAYOUT ON A 20% (1-IN-5) SHOT',
    choices: ['+EV (TAKE)', '-EV (PASS)'],
    answerIdx: 1,
    hint: '3:1 NEEDS >25% (1/(3+1)). 20% WINS +3, LOSES 1×4 = −0.20/BET',
  },
  {
    itemId: 'ev_sign_5',
    kind: 'evSign',
    prompt: '4:1 PAYOUT ON A 25% (1-IN-4) SHOT',
    choices: ['+EV (TAKE)', '-EV (PASS)'],
    answerIdx: 0,
    hint: '4:1 NEEDS >20% (1/(4+1)). 25% > 20% → +0.25 STAKE EV',
  },
  {
    itemId: 'ev_sign_6',
    kind: 'evSign',
    prompt: '10% WIN +$80 · 90% LOSE $10',
    choices: ['+EV (TAKE)', '-EV (PASS)'],
    answerIdx: 1,
    hint: '0.10×80 − 0.90×10 = +8 − 9 = −$1.00 (−EV)',
  },
  // Numeric EV calculation
  {
    itemId: 'ev_calc_1',
    kind: 'evCalc',
    prompt: '50% WIN +$20 · 50% LOSE $12 → EV?',
    choices: ['+$4', '+$8', '-$4', '+$16'],
    answerIdx: 0,
    hint: '0.5×20 − 0.5×12 = 10 − 6 = +$4',
  },
  {
    itemId: 'ev_calc_2',
    kind: 'evCalc',
    prompt: '20% WIN +$40 · 80% LOSE $15 → EV?',
    choices: ['-$4', '+$5', '-$8', '+$8'],
    answerIdx: 0,
    hint: '0.2×40 − 0.8×15 = 8 − 12 = -$4',
  },
  {
    itemId: 'ev_calc_3',
    kind: 'evCalc',
    prompt: '40% WIN +$30 · 60% LOSE $10 → EV?',
    choices: ['+$6', '+$12', '+$2', '-$6'],
    answerIdx: 0,
    hint: '0.4×30 − 0.6×10 = 12 − 6 = +$6',
  },
  {
    itemId: 'ev_calc_4',
    kind: 'evCalc',
    prompt: '10% WIN +$70 · 90% LOSE $10 → EV?',
    choices: ['-$2', '+$7', '-$9', '+$2'],
    answerIdx: 0,
    hint: '0.1×70 − 0.9×10 = 7 − 9 = -$2',
  },
  // Fractional odds -> implied probability
  {
    itemId: 'ev_odds_3_1',
    kind: 'odds',
    prompt: 'FRACTIONAL ODDS 3:1 AGAINST → IMPLIED WIN %?',
    choices: ['25%', '33%', '30%', '75%'],
    answerIdx: 0,
    hint: 'B ÷ (A+B) = 1 ÷ (3+1) = 1/4 = 25%',
  },
  {
    itemId: 'ev_odds_4_1',
    kind: 'odds',
    prompt: 'FRACTIONAL ODDS 4:1 AGAINST → IMPLIED WIN %?',
    choices: ['20%', '25%', '40%', '80%'],
    answerIdx: 0,
    hint: 'B ÷ (A+B) = 1 ÷ (4+1) = 1/5 = 20%',
  },
  {
    itemId: 'ev_odds_3_2',
    kind: 'odds',
    prompt: 'FRACTIONAL ODDS 3:2 AGAINST → IMPLIED WIN %?',
    choices: ['40%', '33%', '60%', '67%'],
    answerIdx: 0,
    hint: 'B ÷ (A+B) = 2 ÷ (3+2) = 2/5 = 40%',
  },
  {
    itemId: 'ev_odds_9_1',
    kind: 'odds',
    prompt: 'FRACTIONAL ODDS 9:1 AGAINST → IMPLIED WIN %?',
    choices: ['10%', '11%', '9%', '90%'],
    answerIdx: 0,
    hint: 'B ÷ (A+B) = 1 ÷ (9+1) = 1/10 = 10%',
  },
  // Bayes false-positive base-rate traps
  {
    itemId: 'ev_bayes_1',
    kind: 'bayes',
    prompt: '100 TESTS: 1 SICK (1 TP) + 9 FALSE POS (9 FP). P(REAL | +)?',
    choices: ['10%', '90%', '50%', '1%'],
    answerIdx: 0,
    hint: 'TP ÷ (TP+FP) = 1 ÷ (1+9) = 1/10 = 10%',
  },
  {
    itemId: 'ev_bayes_2',
    kind: 'bayes',
    prompt: '100 TESTS: 5 SICK (5 TP) + 15 FALSE POS (15 FP). P(REAL | +)?',
    choices: ['25%', '85%', '75%', '5%'],
    answerIdx: 0,
    hint: 'TP ÷ (TP+FP) = 5 ÷ (5+15) = 5/20 = 25%',
  },
  {
    itemId: 'ev_bayes_3',
    kind: 'bayes',
    prompt: '100 TESTS: 10 SICK (10 TP) + 10 FALSE POS (10 FP). P(REAL | +)?',
    choices: ['50%', '90%', '10%', '80%'],
    answerIdx: 0,
    hint: 'TP ÷ (TP+FP) = 10 ÷ (10+10) = 10/20 = 50%',
  },
  {
    itemId: 'ev_bayes_4',
    kind: 'bayes',
    prompt: '1% BASE RATE · 100% DETECT · 10% FALSE POS. P(REAL | +) ≈ ?',
    choices: ['9%', '90%', '50%', '99%'],
    answerIdx: 0,
    hint: 'OUT OF 100: ~1 TP AND ~10 FP → 1/11 ≈ 9%',
  },
  {
    itemId: 'ev_bayes_5',
    kind: 'bayes',
    prompt: '5% BASE RATE · 100% DETECT · 20% FALSE POS. P(REAL | +) ≈ ?',
    choices: ['21%', '80%', '95%', '5%'],
    answerIdx: 0,
    hint: 'OUT OF 100: 5 TP + 19 FP (20% OF 95) → 5/24 ≈ 21%',
  },
];

function shuffleChoices(c: EvCase): EvCase {
  if (c.choices.length <= 2) return c;
  const indexed = c.choices.map((label, idx) => ({
    label,
    isCorrect: idx === c.answerIdx,
  }));
  for (let i = indexed.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
  }
  return {
    ...c,
    choices: indexed.map((x) => x.label),
    answerIdx: indexed.findIndex((x) => x.isCorrect),
  };
}

export function createExpectedValueSeedItems(): SkillSeedItem[] {
  return EXPECTED_VALUE_CASES.map((c) => ({
    itemId: c.itemId,
    label: `${c.prompt} → ${c.choices[c.answerIdx]}`,
  }));
}

export function randomExpectedValueCase(preferredItemId?: string): EvCase {
  if (preferredItemId) {
    const found = EXPECTED_VALUE_CASES.find(
      (c) => c.itemId === preferredItemId
    );
    if (found) return shuffleChoices(found);
  }
  const base =
    EXPECTED_VALUE_CASES[
      Math.floor(Math.random() * EXPECTED_VALUE_CASES.length)
    ];
  return shuffleChoices(base);
}
