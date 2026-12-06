import type { SkillSeedItem } from '../../core/types';

export type RuleTierId = 'air' | 'shelter' | 'water' | 'food';
export type GroundSignalId = 'V' | 'X' | 'ARROW' | 'TRIANGLE3';

export interface RuleTier {
  id: RuleTierId;
  limit: string;
  priority: number;
  domain: string;
  action: string;
}

export interface GroundSignalSpec {
  id: GroundSignalId;
  symbol: string;
  meaning: string;
  construction: string;
}

export interface SurvivalDecisionCase {
  itemId: string;
  label: string;
  scenario: string;
  options: string[];
  correctIndex: number;
  rationale: string;
  signalPreview?: GroundSignalId;
}

export const RULE_TIERS: RuleTier[] = [
  {
    id: 'air',
    limit: '3 MIN',
    priority: 1,
    domain: 'AIR / BLEEDING',
    action: 'Clear airway, escape smoke/CO, apply direct pressure or tourniquet.',
  },
  {
    id: 'shelter',
    limit: '3 HRS',
    priority: 2,
    domain: 'SHELTER / TEMP',
    action: 'Block wind & rain, insulate from cold ground, prevent hypothermia/heatstroke.',
  },
  {
    id: 'water',
    limit: '3 DAYS',
    priority: 3,
    domain: 'WATER',
    action: 'Locate water source, filter sediment, boil 1 min or chemically purify.',
  },
  {
    id: 'food',
    limit: '3 WKS',
    priority: 4,
    domain: 'FOOD',
    action: 'Conserve energy; never eat without water available to digest.',
  },
];

export const GROUND_SIGNALS: GroundSignalSpec[] = [
  {
    id: 'V',
    symbol: 'V',
    meaning: 'Require Assistance',
    construction: 'Two 3m+ brush/rock/cloth lines forming a sharp V visible from air.',
  },
  {
    id: 'X',
    symbol: 'X',
    meaning: 'Require Medical Assistance',
    construction: 'Two crossed 3m+ high-contrast lines (X) in an open clearing.',
  },
  {
    id: 'ARROW',
    symbol: '→',
    meaning: 'Proceeding In This Direction',
    construction: 'Long shaft with arrowhead pointing along your exact travel bearing.',
  },
  {
    id: 'TRIANGLE3',
    symbol: '△ 3x',
    meaning: 'Universal Distress (3 Fires / 3 Blasts)',
    construction: 'Three fires in a triangle, or 3 whistle blasts / 3 mirror flashes.',
  },
];

export const GROUND_SIGNAL_BY_ID: Record<GroundSignalId, GroundSignalSpec> =
  Object.fromEntries(GROUND_SIGNALS.map((g) => [g.id, g])) as Record<
    GroundSignalId,
    GroundSignalSpec
  >;

export const SURVIVAL_CASES: SurvivalDecisionCase[] = [
  {
    itemId: 'surv_car_blizzard',
    label: 'Stranded Vehicle in Blizzard',
    scenario:
      'Your vehicle slides off a rural road at -10°C with 1/4 tank of fuel, snowstorm worsening. First priority?',
    options: [
      'Stay inside shelter, crack window if idling, check exhaust pipe is clear of snow',
      'Immediately hike 5 miles into the storm looking for a gas station',
      'Spend 2 hours melting snow to stockpile drinking water first',
      'Search the trunk for snacks before checking insulation',
    ],
    correctIndex: 0,
    rationale: 'Rule of 3s: Air (clear exhaust prevents CO in 3 min) + Shelter (3h in -10°C) beat water/food.',
  },
  {
    itemId: 'surv_trail_nightfall',
    label: 'Lost Hiker Before Nightfall',
    scenario:
      'You are lost on a cold ridge 90 minutes before sunset with light rain starting and 500ml water left. First move?',
    options: [
      'Keep hiking fast in the dark to find a stream',
      'Build windproof insulated shelter and lay out a V signal before dark',
      'Forage for berries and mushrooms before losing light',
      'Drink all remaining water and keep walking downhill',
    ],
    correctIndex: 1,
    rationale: 'With 90m of light and rain/cold incoming, 3-hour Shelter priority beats 3-day Water.',
  },
  {
    itemId: 'surv_signal_medical',
    label: 'Air-to-Ground Medical Signal',
    scenario:
      'A search helicopter circles overhead and one teammate has a suspected femur fracture. Which ground signal?',
    options: [
      'Lay out a large V',
      'Lay out a large X',
      'Lay out a single straight line I',
      'Wave both arms overhead casually',
    ],
    correctIndex: 1,
    rationale: 'International ground-to-air code: X = Require Medical Assistance; V = Require Assistance.',
    signalPreview: 'X',
  },
  {
    itemId: 'surv_blackout_co',
    label: 'Blackout Generator Hazard',
    scenario:
      'Power is out for 48h. Someone starts a portable gas generator inside an attached garage. Immediate priority?',
    options: [
      'Boil tap water on a camp stove',
      'Shut off generator immediately & move it 20+ ft outdoors (3-min Air/CO threat)',
      'Tape plastic over windows to hold heat',
      'Organize canned food rations',
    ],
    correctIndex: 1,
    rationale: 'Carbon monoxide kills in minutes (3-min Air tier). Never run generators in garages.',
  },
  {
    itemId: 'surv_no_water_food',
    label: 'Dehydration vs Hunger',
    scenario:
      'Day 2 after a desert breakdown, you have zero water left and two dry granola bars. What is the right call?',
    options: [
      'Eat both bars now for energy to hike at noon',
      'Hold off on dry food until water is secured; rest in shade during peak heat',
      'Suck on pebbles while sprinting toward the horizon',
      'Build 3 campfires at midnight without fuel',
    ],
    correctIndex: 1,
    rationale: 'Digesting dry food consumes body water; 3-day Water & 3-hour shade Shelter outrank 3-week Food.',
  },
];

export function createSurvivalRulesSeedItems(): SkillSeedItem[] {
  return SURVIVAL_CASES.map((c) => ({
    itemId: c.itemId,
    label: c.label,
  }));
}
