import type { SkillSeedItem } from '../../core/types';

export type DistortionKind =
  | 'truncated_y'
  | 'cherry_picked'
  | 'dual_axis'
  | 'misleading_pct';

export interface DistortionMeta {
  kind: DistortionKind;
  hotkey: '1' | '2' | '3' | '4';
  shortLabel: string;
  title: string;
  zoneLabel: string;
  rule: string;
  spotCue: string;
  fixRule: string;
}

export const DISTORTION_LIST: DistortionMeta[] = [
  {
    kind: 'truncated_y',
    hotkey: '1',
    shortLabel: 'TRUNCATED Y-AXIS',
    title: 'Truncated Y-Axis',
    zoneLabel: 'LEFT Y-AXIS',
    rule: 'Bar charts & magnitude plots must anchor at 0. Starting Y at 90% turns a 3% bump into a 300% visual skyscraper.',
    spotCue: 'Check the bottom tick on the Left Y-Axis — is it 0 or a high baseline?',
    fixRule: 'Reset Y-Axis floor to 0 to compare true proportional heights.',
  },
  {
    kind: 'cherry_picked',
    hotkey: '2',
    shortLabel: 'CHERRY-PICKED RANGE',
    title: 'Cherry-Picked Range',
    zoneLabel: 'X-AXIS WINDOW',
    rule: 'Cropping the timeline to a narrow rebound hides an earlier crash or later collapse, reversing the real trend.',
    spotCue: 'Check X-Axis dates, cropped brackets, or skipped intervals (e.g. 6 weeks vs full year).',
    fixRule: 'Expand X-Axis to the full historical window before reading the slope.',
  },
  {
    kind: 'dual_axis',
    hotkey: '3',
    shortLabel: 'DUAL-AXIS SKEW',
    title: 'Dual-Axis Skew',
    zoneLabel: 'RIGHT Y-AXIS',
    rule: 'Stretching a second Y-axis onto a tiny span forces two unrelated or flat metrics to overlap and look correlated.',
    spotCue: 'Compare Left Y-Axis span vs Right Y-Axis span (e.g. 0–100 vs 81–83) or inverted ticks.',
    fixRule: 'Plot comparable metrics on one shared Y-Axis or normalize to % change from baseline.',
  },
  {
    kind: 'misleading_pct',
    hotkey: '4',
    shortLabel: 'MISLEADING % / RATIO',
    title: 'Misleading % / Ratio',
    zoneLabel: '% CLAIM / DATA',
    rule: 'Relative % leaps on tiny baselines (1% → 2% = "+100%!") or asymmetric drop/gain math (−50% then +50% = −25% net) exaggerate impact.',
    spotCue: 'Check the headline % badge against the actual raw numbers (e.g. +1pp called "+100%").',
    fixRule: 'Convert headline relative % into absolute percentage points (pp) or raw counts.',
  },
];

export const DISTORTION_META_MAP: Record<DistortionKind, DistortionMeta> =
  Object.fromEntries(DISTORTION_LIST.map((d) => [d.kind, d])) as Record<
    DistortionKind,
    DistortionMeta
  >;

export interface ChartAxisSpec {
  label: string;
  min: number;
  max: number;
  ticks: number[];
  unit: string;
}

export interface ChartRenderSpec {
  headline: string;
  subclaim: string;
  chartType: 'bar' | 'line';
  xLabels: string[];
  xRangeNote: string;
  leftAxis: ChartAxisSpec;
  rightAxis?: ChartAxisSpec;
  seriesA: number[];
  seriesALabel: string;
  seriesB?: number[];
  seriesBLabel?: string;
  calloutBadge: string;
}

export interface ChartLieCase {
  itemId: string;
  label: string;
  distortion: DistortionKind;
  chart: ChartRenderSpec;
  explanation: string;
}

export const BRIEFING_TRUNCATED_VALUES = [94.1, 94.6, 95.2, 96.3];
export const BRIEFING_TRUNCATED_LABELS = ['Q1', 'Q2', 'Q3', 'Q4'];

export const SANDBOX_CHERRY_MONTHS = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];
export const SANDBOX_CHERRY_VALUES = [
  88, 76, 63, 51, 46, 52, 57, 63, 68, 60, 54, 48,
];

export const SANDBOX_DUAL_LABELS = ['JAN', 'MAR', 'MAY', 'JUL', 'SEP', 'NOV'];
export const SANDBOX_DUAL_A = [22, 35, 48, 62, 75, 88]; // Ad spend $K (0..100)
export const SANDBOX_DUAL_B = [81.2, 81.5, 81.8, 82.1, 82.4, 82.8]; // Retention % (81..83)

export const CHART_LIE_CASES: ChartLieCase[] = [
  // 1-3: Truncated Y-Axis
  {
    itemId: 'lie_trunc_uptime',
    label: 'Truncated Y: Server Uptime',
    distortion: 'truncated_y',
    chart: {
      headline: 'CLOUD UPTIME SKYROCKETS 400%!',
      subclaim: 'ANNUAL SLA RELIABILITY BY QUARTER',
      chartType: 'bar',
      xLabels: ['Q1', 'Q2', 'Q3', 'Q4'],
      xRangeNote: 'FULL FISCAL YEAR Q1–Q4',
      leftAxis: {
        label: 'UPTIME %',
        min: 97,
        max: 100,
        ticks: [97, 98, 99, 100],
        unit: '%',
      },
      seriesA: [97.6, 98.1, 98.7, 99.6],
      seriesALabel: 'UPTIME %',
      calloutBadge: '4× TALLER BAR',
    },
    explanation:
      'LEFT Y-AXIS STARTS AT 97% INSTEAD OF 0%, MAKING A +2.0pp GAIN LOOK 4× TALLER.',
  },
  {
    itemId: 'lie_trunc_margin',
    label: 'Truncated Y: Profit Margin',
    distortion: 'truncated_y',
    chart: {
      headline: 'OPERATING MARGIN MASSIVELY OUTPACES RIVALS',
      subclaim: 'OUR FIRM VS INDUSTRY AVG (JAN–DEC)',
      chartType: 'bar',
      xLabels: ['JAN', 'APR', 'JUL', 'OCT', 'DEC'],
      xRangeNote: 'FULL YEAR JAN–DEC',
      leftAxis: {
        label: 'MARGIN %',
        min: 18,
        max: 24,
        ticks: [18, 20, 22, 24],
        unit: '%',
      },
      rightAxis: {
        label: 'BENCHMARK %',
        min: 18,
        max: 24,
        ticks: [18, 20, 22, 24],
        unit: '%',
      },
      seriesA: [19.0, 19.6, 20.5, 21.4, 22.6],
      seriesALabel: 'OUR MARGIN',
      seriesB: [18.8, 19.0, 19.2, 19.3, 19.4],
      seriesBLabel: 'INDUSTRY',
      calloutBadge: '5.5× VISUAL LEAD',
    },
    explanation:
      'BOTH Y-AXES MATCH AT 18–24%, TRUNCATING 0–18% SO A 3.2pp LEAD LOOKS LIKE 5.5×.',
  },
  {
    itemId: 'lie_trunc_wage',
    label: 'Truncated Y: Avg Salary',
    distortion: 'truncated_y',
    chart: {
      headline: 'PAYROLL BUDGET EXPLODED IN 2025!',
      subclaim: 'MEDIAN UNIT PAY ($K) 2021–2025',
      chartType: 'line',
      xLabels: ['2021', '2022', '2023', '2024', '2025'],
      xRangeNote: '5-YEAR SPAN 2021–2025',
      leftAxis: {
        label: 'SALARY $K',
        min: 60,
        max: 68,
        ticks: [60, 62, 64, 66, 68],
        unit: 'K',
      },
      seriesA: [61.2, 62.0, 63.4, 64.9, 66.8],
      seriesALabel: 'MEDIAN $K',
      calloutBadge: '+9% REAL / STEEP LINE',
    },
    explanation:
      'Y-AXIS FLOOR AT $60K STRETCHES A MODEST +9% SHIFT ACROSS THE ENTIRE PLOT HEIGHT.',
  },

  // 4-6: Cherry-Picked Range
  {
    itemId: 'lie_cherry_summer',
    label: 'Cherry-Picked: Summer Bounce',
    distortion: 'cherry_picked',
    chart: {
      headline: 'UNSTOPPABLE USER GROWTH ALL PERIOD!',
      subclaim: 'DAILY ACTIVE USERS (0–100K)',
      chartType: 'line',
      xLabels: ['MAY 12', 'JUN 02', 'JUN 23', 'JUL 14', 'AUG 04'],
      xRangeNote: 'CROPPED: MAY–AUG ONLY (12 WKS)',
      leftAxis: {
        label: 'USERS (K)',
        min: 0,
        max: 100,
        ticks: [0, 25, 50, 75, 100],
        unit: 'K',
      },
      seriesA: [42, 51, 58, 66, 74],
      seriesALabel: 'DAU (K)',
      calloutBadge: '12-WK WINDOW ONLY',
    },
    explanation:
      'Y-AXIS STARTS AT 0, BUT X-AXIS CROPS ONLY MAY–AUG, HIDING PRIOR/LATER MONTHS.',
  },
  {
    itemId: 'lie_cherry_fund',
    label: 'Cherry-Picked: Fund Beats Index',
    distortion: 'cherry_picked',
    chart: {
      headline: 'ALPHA FUND CRUSHES BENCHMARK',
      subclaim: 'CUMULATIVE SCORE (0–100 SCALE)',
      chartType: 'line',
      xLabels: ['OCT 03', 'OCT 10', 'OCT 17', 'OCT 24'],
      xRangeNote: 'CROPPED: 3 WEEKS IN OCT ONLY',
      leftAxis: {
        label: 'FUND IDX',
        min: 0,
        max: 100,
        ticks: [0, 25, 50, 75, 100],
        unit: '',
      },
      rightAxis: {
        label: 'BENCH IDX',
        min: 0,
        max: 100,
        ticks: [0, 25, 50, 75, 100],
        unit: '',
      },
      seriesA: [38, 49, 61, 72],
      seriesALabel: 'ALPHA FUND',
      seriesB: [52, 53, 55, 56],
      seriesBLabel: 'BENCHMARK',
      calloutBadge: '21-DAY SLICE',
    },
    explanation:
      'BOTH Y-AXES ARE HONEST 0–100, BUT X-AXIS CHERRY-PICKS A SINGLE 21-DAY REBOUND.',
  },
  {
    itemId: 'lie_cherry_gaps',
    label: 'Cherry-Picked: Skipped Years',
    distortion: 'cherry_picked',
    chart: {
      headline: 'CONSISTENT REVENUE SURGE SINCE 2018',
      subclaim: 'SELECTED ANNUAL SNAPSHOTS ($M)',
      chartType: 'bar',
      xLabels: ['2018', '2021', '2024', '2025'],
      xRangeNote: 'OMITS 2019, 2020, 2022, 2023',
      leftAxis: {
        label: 'REV $M',
        min: 0,
        max: 80,
        ticks: [0, 20, 40, 60, 80],
        unit: 'M',
      },
      seriesA: [28, 41, 56, 68],
      seriesALabel: 'REVENUE',
      calloutBadge: '4 YEARS SKIPPED',
    },
    explanation:
      'X-AXIS CHERRY-PICKS NON-UNIFORM YEARS (2018, 2021, 2024, 2025), HIDING CRASH YEARS.',
  },

  // 7-9: Dual-Axis Skew
  {
    itemId: 'lie_dual_spend',
    label: 'Dual-Axis: Ad Spend vs Churn',
    distortion: 'dual_axis',
    chart: {
      headline: 'AD SPEND DRIVES 1:1 RETENTION SURGE',
      subclaim: 'SPEND ($K) VS RETENTION (%) JAN–DEC',
      chartType: 'line',
      xLabels: ['JAN', 'MAR', 'MAY', 'JUL', 'SEP', 'NOV'],
      xRangeNote: 'FULL YEAR JAN–NOV',
      leftAxis: {
        label: 'AD SPEND $K',
        min: 0,
        max: 100,
        ticks: [0, 25, 50, 75, 100],
        unit: 'K',
      },
      rightAxis: {
        label: 'RETENTION %',
        min: 80,
        max: 84,
        ticks: [80, 81, 82, 83, 84],
        unit: '%',
      },
      seriesA: [18, 32, 46, 61, 76, 90],
      seriesALabel: 'AD SPEND',
      seriesB: [80.7, 81.3, 81.8, 82.4, 83.0, 83.6],
      seriesBLabel: 'RETENTION',
      calloutBadge: 'TIGHT 1:1 TRACK',
    },
    explanation:
      'RIGHT Y-AXIS SKEWS INTO 80–84% WHILE LEFT IS 0–100K, MAKING A +2.9pp DRIFT MIRROR +400% SPEND.',
  },
  {
    itemId: 'lie_dual_invert',
    label: 'Dual-Axis: Inverted Scale',
    distortion: 'dual_axis',
    chart: {
      headline: 'LATENCY & TICKETS CONVERGE CLEANLY',
      subclaim: 'API LATENCY (MS) VS TICKETS (K)',
      chartType: 'line',
      xLabels: ['JAN', 'MAR', 'MAY', 'JUL', 'SEP', 'DEC'],
      xRangeNote: 'FULL YEAR JAN–DEC',
      leftAxis: {
        label: 'TICKETS (K)',
        min: 0,
        max: 120,
        ticks: [0, 30, 60, 90, 120],
        unit: 'K',
      },
      rightAxis: {
        label: 'LATENCY (MS)',
        min: 195,
        max: 215,
        ticks: [195, 200, 205, 210, 215],
        unit: 'ms',
      },
      seriesA: [24, 42, 58, 76, 92, 108],
      seriesALabel: 'TICKETS',
      seriesB: [199, 202, 205, 208, 211, 214],
      seriesBLabel: 'LATENCY',
      calloutBadge: 'LOCKSTEP CURVES',
    },
    explanation:
      'RIGHT Y-AXIS ZOOMS INTO 195–215ms (ONLY +7.5% CHANGE) TO MIMIC A 4.5× SURGE ON LEFT Y-AXIS (0–120K).',
  },
  {
    itemId: 'lie_dual_price',
    label: 'Dual-Axis: Sales vs Temp',
    distortion: 'dual_axis',
    chart: {
      headline: 'ROOFTOP COFFEE PROVES WEATHER LINK',
      subclaim: 'CUPS SOLD VS TEMP (°C) FULL YEAR',
      chartType: 'line',
      xLabels: ['JAN', 'MAR', 'MAY', 'JUL', 'SEP', 'DEC'],
      xRangeNote: 'FULL YEAR JAN–DEC',
      leftAxis: {
        label: 'CUPS (K)',
        min: 0,
        max: 60,
        ticks: [0, 15, 30, 45, 60],
        unit: 'K',
      },
      rightAxis: {
        label: 'TEMP °C',
        min: 20,
        max: 23,
        ticks: [20, 21, 22, 23],
        unit: '°',
      },
      seriesA: [12, 20, 31, 40, 48, 55],
      seriesALabel: 'CUPS SOLD',
      seriesB: [20.6, 21.0, 21.6, 22.0, 22.4, 22.7],
      seriesBLabel: 'TEMP °C',
      calloutBadge: 'PERFECT MATCH',
    },
    explanation:
      'RIGHT Y-AXIS COMPRESSES 20–23°C ACROSS FULL HEIGHT SO A 2.1°C DRIFT OVERLAYS +358% SALES.',
  },

  // 10-12: Misleading % / Ratio
  {
    itemId: 'lie_pct_smallbase',
    label: 'Misleading %: Small-Base Doubling',
    distortion: 'misleading_pct',
    chart: {
      headline: 'SIDE-EFFECT RISK DOUBLED (+100%)!',
      subclaim: 'INCIDENT RATE IN TRIAL GROUP (0–10%)',
      chartType: 'bar',
      xLabels: ['CONTROL', 'DOSE A', 'DOSE B', 'DOSE C'],
      xRangeNote: 'ALL 4 COHORTS SHOWN',
      leftAxis: {
        label: 'RATE %',
        min: 0,
        max: 10,
        ticks: [0, 2, 4, 6, 8, 10],
        unit: '%',
      },
      seriesA: [1.0, 1.2, 1.5, 2.0],
      seriesALabel: 'INCIDENT %',
      calloutBadge: '+100% SURGE (1%→2%)',
    },
    explanation:
      'AXES ARE HONEST (0–10%), BUT HEADLINE CLAIMS "+100% SURGE" FOR A TINY +1.0 PERCENTAGE-POINT MOVE (1% → 2%).',
  },
  {
    itemId: 'lie_pct_rebound',
    label: 'Misleading %: Asymmetric Drop/Gain',
    distortion: 'misleading_pct',
    chart: {
      headline: 'STOCK FULLY RECOVERS: −50% THEN +50%!',
      subclaim: 'SHARE PRICE ($) FULL 2024–2025 CYCLE',
      chartType: 'bar',
      xLabels: ['START', 'CRASH', 'BOUNCE', 'END'],
      xRangeNote: 'FULL CYCLE START–END',
      leftAxis: {
        label: 'PRICE $',
        min: 0,
        max: 120,
        ticks: [0, 30, 60, 90, 120],
        unit: '',
      },
      seriesA: [100, 50, 65, 75],
      seriesALabel: 'PRICE ($)',
      calloutBadge: '−50% +50% = EVEN!',
    },
    explanation:
      'Y-AXIS IS 0–120 HONESTLY, BUT CALLOUT PRETENDS −50% THEN +50% BREAKS EVEN ($100 → $50 → $75 IS STILL −25%).',
  },
  {
    itemId: 'lie_pct_conversion',
    label: 'Misleading %: Conversion Claim',
    distortion: 'misleading_pct',
    chart: {
      headline: 'NEW AD FUNNEL TRIPLED BUYERS (+200%)!',
      subclaim: 'CHECKOUT CONVERSION (0–10% SCALE)',
      chartType: 'bar',
      xLabels: ['JAN', 'APR', 'JUL', 'OCT', 'DEC'],
      xRangeNote: 'FULL YEAR JAN–DEC',
      leftAxis: {
        label: 'CONV %',
        min: 0,
        max: 10,
        ticks: [0, 2, 4, 6, 8, 10],
        unit: '%',
      },
      seriesA: [0.5, 0.8, 1.0, 1.2, 1.5],
      seriesALabel: 'CONV %',
      calloutBadge: '+200% EXPLOSION!',
    },
    explanation:
      'BOTH AXES ARE HONEST (0–10%, FULL YEAR), YET CALLOUT TRUMPETS "+200%" FOR A TINY 0.5% → 1.5% (+1.0pp) GAIN.',
  },
];

export const CHART_LIE_CASE_MAP: Record<string, ChartLieCase> = Object.fromEntries(
  CHART_LIE_CASES.map((c) => [c.itemId, c])
);

export function createChartLiesSeedItems(): SkillSeedItem[] {
  return CHART_LIE_CASES.map((c) => ({
    itemId: c.itemId,
    label: c.label,
  }));
}

export function chartCaseFromItemId(itemId: string): ChartLieCase {
  return CHART_LIE_CASE_MAP[itemId] ?? CHART_LIE_CASES[0];
}
