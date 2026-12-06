import type { SkillSeedItem } from '../../core/types';

export type FireClassId = 'A' | 'B' | 'C' | 'D' | 'K';
export type ExtinguisherId = 'water' | 'co2' | 'dry_powder' | 'wet_chemical';

export interface ExtinguisherSpec {
  id: ExtinguisherId;
  code: string;
  name: string;
  mechanism: string;
}

export interface FireClassSpec {
  id: FireClassId;
  name: string;
  fuels: string;
  safeExtinguishers: ExtinguisherId[];
  bestExtinguisher: ExtinguisherId;
  deadlyMistake: string;
}

export interface FireHazardCase {
  itemId: string;
  label: string;
  fireClass: FireClassId;
  scenario: string;
  safeExtinguishers: ExtinguisherId[];
  rationale: string;
}

export const EXTINGUISHERS: ExtinguisherSpec[] = [
  { id: 'water', code: 'WTR', name: 'Water', mechanism: 'Cools burning solids below ignition temp' },
  { id: 'co2', code: 'CO2', name: 'CO2', mechanism: 'Displaces oxygen; leaves zero conductive residue' },
  { id: 'dry_powder', code: 'PWD', name: 'Dry Powder', mechanism: 'Interrupts chemical chain reaction & smothers' },
  { id: 'wet_chemical', code: 'WET', name: 'Wet Chemical', mechanism: 'Saponifies hot grease into a cooling foam blanket' },
];

export const EXTINGUISHER_BY_ID: Record<ExtinguisherId, ExtinguisherSpec> = Object.fromEntries(
  EXTINGUISHERS.map((e) => [e.id, e])
) as Record<ExtinguisherId, ExtinguisherSpec>;

export const FIRE_CLASSES: FireClassSpec[] = [
  {
    id: 'A',
    name: 'Class A · Solids',
    fuels: 'Wood, paper, cloth, cardboard, trash',
    safeExtinguishers: ['water', 'dry_powder'],
    bestExtinguisher: 'water',
    deadlyMistake: 'Ensure deep-seated embers are fully soaked and cooled.',
  },
  {
    id: 'B',
    name: 'Class B · Liquids',
    fuels: 'Gasoline, diesel, oil, paint, solvents',
    safeExtinguishers: ['co2', 'dry_powder'],
    bestExtinguisher: 'co2',
    deadlyMistake: 'NEVER use Water: fuel floats on water and spreads the fire.',
  },
  {
    id: 'C',
    name: 'Class C · Electrical',
    fuels: 'Live breaker panels, servers, energized wiring',
    safeExtinguishers: ['co2', 'dry_powder'],
    bestExtinguisher: 'co2',
    deadlyMistake: 'NEVER use Water or Wet Chemical: lethal electrocution path.',
  },
  {
    id: 'D',
    name: 'Class D · Metals',
    fuels: 'Magnesium, lithium, titanium, sodium shavings',
    safeExtinguishers: ['dry_powder'],
    bestExtinguisher: 'dry_powder',
    deadlyMistake: 'NEVER use Water or CO2: reacts violently / explodes with burning metal.',
  },
  {
    id: 'K',
    name: 'Class K · Kitchen Grease',
    fuels: 'Deep fryers, cooking oils, animal fats',
    safeExtinguishers: ['wet_chemical'],
    bestExtinguisher: 'wet_chemical',
    deadlyMistake: 'NEVER use Water: instant steam flashover launches a grease fireball.',
  },
];

export const FIRE_CLASS_BY_ID: Record<FireClassId, FireClassSpec> = Object.fromEntries(
  FIRE_CLASSES.map((f) => [f.id, f])
) as Record<FireClassId, FireClassSpec>;

export const FIRE_HAZARD_CASES: FireHazardCase[] = [
  {
    itemId: 'fire_k_fryer',
    label: 'Class K · Deep Fryer Grease',
    fireClass: 'K',
    scenario: 'A commercial kitchen deep fryer erupts in flames from overheated cooking oil.',
    safeExtinguishers: ['wet_chemical'],
    rationale: 'Wet Chemical saponifies cooking oil into a foam blanket; water causes a fireball.',
  },
  {
    itemId: 'fire_c_panel',
    label: 'Class C · Live Breaker Panel',
    fireClass: 'C',
    scenario: 'Arcing sparks ignite insulation inside a 240V live electrical breaker cabinet.',
    safeExtinguishers: ['co2', 'dry_powder'],
    rationale: 'CO2 (or Dry Powder) smothers electrical fires without conducting current.',
  },
  {
    itemId: 'fire_b_fuel',
    label: 'Class B · Spilled Gasoline',
    fireClass: 'B',
    scenario: 'Fuel leaks from a generator tank and ignites across a concrete garage floor.',
    safeExtinguishers: ['co2', 'dry_powder'],
    rationale: 'CO2 or Dry Powder cuts oxygen/chain reaction; water spreads burning fuel.',
  },
  {
    itemId: 'fire_d_metal',
    label: 'Class D · Magnesium Shavings',
    fireClass: 'D',
    scenario: 'White-hot magnesium turnings ignite on a machine shop bench.',
    safeExtinguishers: ['dry_powder'],
    rationale: 'Only specialized Dry Powder smothers Class D metal fires; water/CO2 can explode.',
  },
  {
    itemId: 'fire_a_wood',
    label: 'Class A · Timber & Paper Crate',
    fireClass: 'A',
    scenario: 'Dry cardboard boxes and wooden pallets catch fire near a camp stove.',
    safeExtinguishers: ['water', 'dry_powder'],
    rationale: 'Water cools Class A solid embers rapidly; Dry Powder also suppresses flames.',
  },
];

export function createFireSafetySeedItems(): SkillSeedItem[] {
  return FIRE_HAZARD_CASES.map((c) => ({
    itemId: c.itemId,
    label: c.label,
  }));
}
