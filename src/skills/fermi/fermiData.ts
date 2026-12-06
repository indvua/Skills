import type { SkillSeedItem } from '../../core/types';

export interface FermiFactor {
  label: string;
  power: number;
  note: string;
}

export interface FermiScenario {
  itemId: string;
  prompt: string;
  category: 'CROWD' | 'TIME' | 'COST' | 'QUANTITY';
  targetPower: number; // 1..9 representing 10^1..10^9
  exactApprox: string;
  factors: FermiFactor[];
  hint: string;
}

export const FERMI_POWERS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export const FERMI_ANCHORS: Record<number, string> = {
  1: '10 · Classroom',
  2: '100 · City bus',
  3: '1K · Auditorium',
  4: '10K · Arena crowd',
  5: '100K · Small city',
  6: '1M · Metro area',
  7: '10M · Megacity',
  8: '100M · Large nation',
  9: '1B · Continental scale',
};

export const FERMI_SCENARIOS: readonly FermiScenario[] = [
  {
    itemId: 'fermi_piano_chicago',
    prompt: 'Piano tuners working in Chicago (~2.7M residents)',
    category: 'QUANTITY',
    targetPower: 2,
    exactApprox: '~150 tuners',
    factors: [
      { label: 'Households (~1M)', power: 6, note: '2.7M / ~3 per home ≈ 10^6' },
      { label: 'Pianos per home (1/20)', power: -1, note: '~5% own a piano ≈ 10^-1' },
      { label: 'Tunings/yr ÷ tuner cap', power: -3, note: '1/yr ÷ ~1000/yr = 10^-3' },
    ],
    hint: '10^6 homes × 10^-1 pianos × 10^-3 tuner-capacity = 10^2',
  },
  {
    itemId: 'fermi_heartbeat_life',
    prompt: 'Human heartbeats in an 80-year lifetime',
    category: 'QUANTITY',
    targetPower: 9,
    exactApprox: '~2.9 × 10^9 beats',
    factors: [
      { label: 'Beats/min (~70)', power: 2, note: '~10^2 bpm' },
      { label: 'Minutes/year (~5×10^5)', power: 5, note: '60×24×365 ≈ 5×10^5' },
      { label: 'Years (~80)', power: 2, note: '~10^2 years' },
    ],
    hint: '10^2 bpm × 5×10^5 min/yr × 10^2 yr ≈ 3×10^9 → 10^9',
  },
  {
    itemId: 'fermi_nyc_coffee',
    prompt: 'Cups of coffee consumed daily in New York City',
    category: 'QUANTITY',
    targetPower: 6,
    exactApprox: '~4 × 10^6 cups',
    factors: [
      { label: 'NYC population (~8M)', power: 7, note: '8×10^6 ≈ 10^7' },
      { label: 'Cups/person/day (~0.5)', power: -1, note: '0.5 ≈ 10^-1 (adjusted)' },
    ],
    hint: '8×10^6 people × 0.5 cup/day = 4×10^6 → 10^6',
  },
  {
    itemId: 'fermi_seconds_year',
    prompt: 'Total seconds in one calendar year',
    category: 'TIME',
    targetPower: 7,
    exactApprox: '~3.15 × 10^7 sec',
    factors: [
      { label: 'Seconds/hour (3,600)', power: 3, note: '3.6×10^3' },
      { label: 'Hours/day (24)', power: 1, note: '2.4×10^1' },
      { label: 'Days/year (365)', power: 3, note: '3.65×10^2 (rounds to 10^3)' },
    ],
    hint: '3,600 × 24 × 365 = 3.15×10^7 → 10^7',
  },
  {
    itemId: 'fermi_novel_words',
    prompt: 'Words in a standard 300-page paperback novel',
    category: 'QUANTITY',
    targetPower: 5,
    exactApprox: '~9 × 10^4 words',
    factors: [
      { label: 'Pages (300)', power: 2, note: '3×10^2' },
      { label: 'Words/page (~300)', power: 3, note: '3×10^2 (3×3=9 → 10^5)' },
    ],
    hint: '300 pages × 300 words/page = 90,000 ≈ 10^5',
  },
  {
    itemId: 'fermi_olympic_pool',
    prompt: 'Liters of water in an Olympic swimming pool (50m×25m×2m)',
    category: 'QUANTITY',
    targetPower: 6,
    exactApprox: '~2.5 × 10^6 liters',
    factors: [
      { label: 'Volume in m³ (2,500)', power: 3, note: '50×25×2 = 2.5×10^3' },
      { label: 'Liters per m³ (1,000)', power: 3, note: '10^3 L/m³' },
    ],
    hint: '2,500 m³ × 1,000 L/m³ = 2.5×10^6 → 10^6',
  },
  {
    itemId: 'fermi_grass_field',
    prompt: 'Blades of grass on a full soccer pitch (~7,000 m²)',
    category: 'QUANTITY',
    targetPower: 8,
    exactApprox: '~1.4 × 10^8 blades',
    factors: [
      { label: 'Area (~7,000 m²)', power: 4, note: '~10^4 m²' },
      { label: 'Blades per m² (~20,000)', power: 4, note: '~2×10^4 blades/m²' },
    ],
    hint: '7×10^3 m² × 2×10^4/m² = 1.4×10^8 → 10^8',
  },
  {
    itemId: 'fermi_flights_day',
    prompt: 'Commercial airline flights worldwide per day',
    category: 'QUANTITY',
    targetPower: 5,
    exactApprox: '~1 × 10^5 flights',
    factors: [
      { label: 'Active airliners (~25,000)', power: 4, note: '2.5×10^4 planes' },
      { label: 'Flights/plane/day (~4)', power: 1, note: '2.5×4 = 10 → 10^5' },
    ],
    hint: '~25,000 jets × ~4 flights/day = 100,000 = 10^5',
  },
  {
    itemId: 'fermi_head_hair',
    prompt: 'Strands of hair on an average human scalp',
    category: 'QUANTITY',
    targetPower: 5,
    exactApprox: '~1 × 10^5 strands',
    factors: [
      { label: 'Scalp area (~600 cm²)', power: 3, note: '~6×10^2 cm²' },
      { label: 'Hairs per cm² (~180)', power: 2, note: '~1.8×10^2' },
    ],
    hint: '600 cm² × ~170/cm² ≈ 100,000 = 10^5',
  },
  {
    itemId: 'fermi_nyc_to_la_steps',
    prompt: 'Walking steps from New York to Los Angeles (~2,800 mi)',
    category: 'TIME',
    targetPower: 7,
    exactApprox: '~6 × 10^6–10^7 steps',
    factors: [
      { label: 'Distance (~2,800 mi)', power: 3, note: '2.8×10^3 mi' },
      { label: 'Steps per mile (~2,000)', power: 3, note: '2.8×2 = 5.6×10^6 → 10^7' },
    ],
    hint: '2,800 mi × 2,000 steps/mi = 5.6×10^6 (>3.16×10^6 rounds to 10^7)',
  },
  {
    itemId: 'fermi_stadium_crowd',
    prompt: 'Spectators in a sold-out NFL stadium',
    category: 'CROWD',
    targetPower: 5,
    exactApprox: '~7 × 10^4 seats',
    factors: [
      { label: 'Sections (~100)', power: 2, note: '10^2 sections' },
      { label: 'Seats/section (~700)', power: 3, note: '700 rounds to 10^3' },
    ],
    hint: '70,000 > 31,600 (√10×10^4) → rounds to 10^5',
  },
  {
    itemId: 'fermi_commute_cost_year',
    prompt: 'Annual USD cost of a daily $15 lunch at work (250 days)',
    category: 'COST',
    targetPower: 4,
    exactApprox: '~$3,750 / yr',
    factors: [
      { label: 'Cost/day ($15)', power: 1, note: '1.5×10^1' },
      { label: 'Workdays/yr (250)', power: 2, note: '2.5×10^2 (1.5×2.5=3.75 → 10^4)' },
    ],
    hint: '$15 × 250 = $3,750 (> $3,160 rounds to 10^4)',
  },
];

export function createFermiSeedItems(): SkillSeedItem[] {
  return FERMI_SCENARIOS.map((s) => ({
    itemId: s.itemId,
    label: `${s.prompt} → 10^${s.targetPower}`,
  }));
}

export function scenarioFromFermiItemId(itemId: string): FermiScenario {
  return (
    FERMI_SCENARIOS.find((s) => s.itemId === itemId) ?? FERMI_SCENARIOS[0]
  );
}
