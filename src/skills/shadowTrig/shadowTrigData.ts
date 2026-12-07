import type { SkillSeedItem } from '../../core/types';

export interface TrianglePreset {
  id: string;
  label: string;
  angleDeg: number;
  base: number;
  riseLabel: string;
  runLabel: string;
  hypLabel: string;
  note: string;
}

export const TRIANGLE_PRESETS: readonly TrianglePreset[] = [
  {
    id: '345',
    label: '3-4-5',
    angleDeg: 36.87,
    base: 20,
    riseLabel: '3 (×5=15)',
    runLabel: '4 (×5=20)',
    hypLabel: '5 (×5=25)',
    note: '3² + 4² = 5² · Carpenter 90° corner check',
  },
  {
    id: '51213',
    label: '5-12-13',
    angleDeg: 22.62,
    base: 24,
    riseLabel: '5 (×2=10)',
    runLabel: '12 (×2=24)',
    hypLabel: '13 (×2=26)',
    note: '5² + 12² = 13² · Long-span 90° layout',
  },
  {
    id: '306090',
    label: '30-60-90',
    angleDeg: 30,
    base: 26,
    riseLabel: '1 (OPP)',
    runLabel: '√3 ≈ 1.73',
    hypLabel: '2 (HYP)',
    note: '30° opp = ½ hyp · 60° opp = 1.73 × adj',
  },
  {
    id: '454590',
    label: '45-45-90',
    angleDeg: 45,
    base: 20,
    riseLabel: '1 (H = S)',
    runLabel: '1 (ADJ)',
    hypLabel: '√2 ≈ 1.41',
    note: '45° sun/sight → Height equals Shadow',
  },
];

export interface ShadowTrigCase {
  itemId: string;
  kind: 'shadow' | 'diagonal' | 'slope';
  prompt: string;
  answer: number;
  unit: string;
  hint: string;
}

export const SHADOW_TRIG_SEED_CASES: readonly ShadowTrigCase[] = [
  // Shadow similarity
  {
    itemId: 'trig_sh_2_3_27',
    kind: 'shadow',
    prompt: '2M STICK → 3M SHADOW · TOWER SHADOW 27M · HEIGHT = ?',
    answer: 18,
    unit: 'M',
    hint: '27 ÷ 3 = 9× SCALE → 2 × 9 = 18M',
  },
  {
    itemId: 'trig_sh_6_4_20',
    kind: 'shadow',
    prompt: '6FT POLE → 4FT SHADOW · TREE SHADOW 20FT · HEIGHT = ?',
    answer: 30,
    unit: 'FT',
    hint: '20 ÷ 4 = 5× SCALE → 6 × 5 = 30FT',
  },
  {
    itemId: 'trig_sh_3_5_35',
    kind: 'shadow',
    prompt: '3M POLE → 5M SHADOW · SILO SHADOW 35M · HEIGHT = ?',
    answer: 21,
    unit: 'M',
    hint: '35 ÷ 5 = 7× SCALE → 3 × 7 = 21M',
  },
  {
    itemId: 'trig_sh_45deg_24',
    kind: 'shadow',
    prompt: '45° SUN ELEVATION · TOWER SHADOW 24M · HEIGHT = ?',
    answer: 24,
    unit: 'M',
    hint: 'AT 45°, TAN(45°)=1 → HEIGHT = SHADOW = 24M',
  },
  {
    itemId: 'trig_sh_15_2_16',
    kind: 'shadow',
    prompt: '1.5M STICK → 2M SHADOW · MAST SHADOW 16M · HEIGHT = ?',
    answer: 12,
    unit: 'M',
    hint: '16 ÷ 2 = 8× SCALE → 1.5 × 8 = 12M',
  },
  {
    itemId: 'trig_sh_30deg_40',
    kind: 'shadow',
    prompt: '30° GUY WIRE · ANCHOR CABLE 40M (HYP) · POLE HEIGHT = ?',
    answer: 20,
    unit: 'M',
    hint: '30-60-90: OPPOSITE = ½ × HYP = 40 ÷ 2 = 20M',
  },
  // Right-angle diagonals (3-4-5, 5-12-13, 8-15-17)
  {
    itemId: 'trig_diag_6_8',
    kind: 'diagonal',
    prompt: '90° CORNER LEGS 6FT & 8FT · DIAGONAL = ?',
    answer: 10,
    unit: 'FT',
    hint: '3-4-5 SCALED ×2 → 6-8-10',
  },
  {
    itemId: 'trig_diag_9_12',
    kind: 'diagonal',
    prompt: '90° CORNER LEGS 9M & 12M · DIAGONAL = ?',
    answer: 15,
    unit: 'M',
    hint: '3-4-5 SCALED ×3 → 9-12-15',
  },
  {
    itemId: 'trig_diag_12_16',
    kind: 'diagonal',
    prompt: '90° CORNER LEGS 12FT & 16FT · DIAGONAL = ?',
    answer: 20,
    unit: 'FT',
    hint: '3-4-5 SCALED ×4 → 12-16-20',
  },
  {
    itemId: 'trig_diag_15_20',
    kind: 'diagonal',
    prompt: '90° CORNER LEGS 15M & 20M · DIAGONAL = ?',
    answer: 25,
    unit: 'M',
    hint: '3-4-5 SCALED ×5 → 15-20-25',
  },
  {
    itemId: 'trig_diag_5_12',
    kind: 'diagonal',
    prompt: '90° CORNER LEGS 5M & 12M · DIAGONAL = ?',
    answer: 13,
    unit: 'M',
    hint: '5-12-13 RIGHT TRIANGLE (25+144=169=13²)',
  },
  {
    itemId: 'trig_diag_10_24',
    kind: 'diagonal',
    prompt: '90° CORNER LEGS 10FT & 24FT · DIAGONAL = ?',
    answer: 26,
    unit: 'FT',
    hint: '5-12-13 SCALED ×2 → 10-24-26',
  },
  // Slope / Rise-over-Run pitch
  {
    itemId: 'trig_slp_3_25',
    kind: 'slope',
    prompt: 'RISE 3M OVER 25M RUN · SLOPE GRADE = ?%',
    answer: 12,
    unit: '%',
    hint: '(3 ÷ 25) × 100 = 3 × 4 = 12%',
  },
  {
    itemId: 'trig_slp_4_20',
    kind: 'slope',
    prompt: 'RISE 4M OVER 20M RUN · SLOPE GRADE = ?%',
    answer: 20,
    unit: '%',
    hint: '(4 ÷ 20) × 100 = 1/5 = 20%',
  },
  {
    itemId: 'trig_slp_6_50',
    kind: 'slope',
    prompt: 'RISE 6M OVER 50M RUN · SLOPE GRADE = ?%',
    answer: 12,
    unit: '%',
    hint: '(6 ÷ 50) × 100 = 6 × 2 = 12%',
  },
  {
    itemId: 'trig_slp_10pct_60',
    kind: 'slope',
    prompt: '10% GRADE OVER 60M RUN · TOTAL RISE = ?',
    answer: 6,
    unit: 'M',
    hint: '10% OF 60M = 6M RISE',
  },
  {
    itemId: 'trig_slp_15pct_40',
    kind: 'slope',
    prompt: '15% GRADE OVER 40M RUN · TOTAL RISE = ?',
    answer: 6,
    unit: 'M',
    hint: '10% (4) + 5% (2) = 6M RISE',
  },
  {
    itemId: 'trig_slp_pitch_3_12',
    kind: 'slope',
    prompt: 'ROOF PITCH 3:12 · 36FT RUN · ROOF RISE = ?',
    answer: 9,
    unit: 'FT',
    hint: '36 ÷ 12 = 3 GROUPS → 3 × 3 = 9FT',
  },
];

export function createShadowTrigSeedItems(): SkillSeedItem[] {
  return SHADOW_TRIG_SEED_CASES.map((c) => ({
    itemId: c.itemId,
    label: `${c.prompt} (${c.answer}${c.unit})`,
  }));
}

export function randomShadowTrigCase(
  preferredItemId?: string
): ShadowTrigCase {
  if (preferredItemId) {
    const found = SHADOW_TRIG_SEED_CASES.find(
      (c) => c.itemId === preferredItemId
    );
    if (found) return found;
  }

  const roll = Math.random();
  if (roll < 0.34) {
    // Dynamic shadow similarity
    const sticks = [
      { h: 2, s: 3 },
      { h: 3, s: 2 },
      { h: 3, s: 4 },
      { h: 4, s: 5 },
      { h: 5, s: 4 },
    ];
    const pick = sticks[Math.floor(Math.random() * sticks.length)];
    const mult = 3 + Math.floor(Math.random() * 8); // 3..10
    const towerShadow = pick.s * mult;
    const ans = pick.h * mult;
    return {
      itemId: `trig_sh_${pick.h}_${pick.s}_${towerShadow}`,
      kind: 'shadow',
      prompt: `${pick.h}M STICK → ${pick.s}M SHADOW · TOWER SHADOW ${towerShadow}M · HEIGHT = ?`,
      answer: ans,
      unit: 'M',
      hint: `${towerShadow} ÷ ${pick.s} = ${mult}× → ${pick.h} × ${mult} = ${ans}M`,
    };
  }

  if (roll < 0.68) {
    // Dynamic right-triangle diagonal
    const triples = [
      [3, 4, 5],
      [5, 12, 13],
      [8, 15, 17],
    ];
    const t = triples[Math.floor(Math.random() * triples.length)];
    const maxScale = t[0] === 3 ? 6 : t[0] === 5 ? 3 : 2;
    const k = 1 + Math.floor(Math.random() * maxScale);
    const a = t[0] * k;
    const b = t[1] * k;
    const c = t[2] * k;
    return {
      itemId: `trig_diag_${a}_${b}`,
      kind: 'diagonal',
      prompt: `90° CORNER LEGS ${a}M & ${b}M · DIAGONAL = ?`,
      answer: c,
      unit: 'M',
      hint: `${t[0]}-${t[1]}-${t[2]} SCALED ×${k} → ${a}-${b}-${c}`,
    };
  }

  // Dynamic slope / grade
  const runs = [20, 25, 50, 100];
  const run = runs[Math.floor(Math.random() * runs.length)];
  const rise = 2 + Math.floor(Math.random() * 8);
  const grade = Math.round((rise * 100) / run);
  return {
    itemId: `trig_slp_${rise}_${run}`,
    kind: 'slope',
    prompt: `RISE ${rise}M OVER ${run}M RUN · SLOPE GRADE = ?%`,
    answer: grade,
    unit: '%',
    hint: `(${rise} ÷ ${run}) × 100 = ${grade}%`,
  };
}
