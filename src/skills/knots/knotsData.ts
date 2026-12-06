import type { SkillSeedItem } from '../../core/types';

export type KnotId = 'bowline' | 'clove_hitch' | 'taut_line' | 'figure_8';

export interface KnotWaypoint {
  x: number;
  y: number;
  instruction: string;
}

export interface KnotSpec {
  id: KnotId;
  code: string;
  name: string;
  category: string;
  keyTrait: string;
  standingPath: string;
  stepPaths: string[];
  waypoints: KnotWaypoint[];
}

export interface KnotScenario {
  itemId: string;
  label: string;
  scenario: string;
  correctKnotId: KnotId;
  rationale: string;
}

export const KNOT_SPECS: KnotSpec[] = [
  {
    id: 'bowline',
    code: 'BOW',
    name: 'Bowline',
    category: 'NON-SLIP RESCUE LOOP',
    keyTrait: 'Will not slip or jam under heavy load; breaks easily at the collar.',
    standingPath: 'M 70 185 L 70 40',
    stepPaths: [
      'M 70 110 C 42 110, 42 75, 70 75 C 96 75, 96 110, 70 110',
      'M 70 185 C 145 185, 165 130, 120 92 L 72 92',
      'M 72 92 C 52 92, 52 58, 70 58 C 88 58, 92 78, 76 92',
      'M 76 92 L 76 126',
    ],
    waypoints: [
      { x: 70, y: 92, instruction: '1. Form an overhand loop ("rabbit hole") in standing part' },
      { x: 132, y: 122, instruction: '2. Pass working end up through the hole' },
      { x: 70, y: 58, instruction: '3. Wrap working end behind the standing line ("around tree")' },
      { x: 76, y: 126, instruction: '4. Feed working end back down through the hole & dress tight' },
    ],
  },
  {
    id: 'clove_hitch',
    code: 'CLV',
    name: 'Clove Hitch',
    category: 'QUICK POST BINDING',
    keyTrait: 'Fast tie-off to a spar/post; adjusts easily before load.',
    standingPath: 'M 140 20 L 140 180',
    stepPaths: [
      'M 55 75 L 156 75 C 166 75, 166 95, 124 95',
      'M 124 95 L 156 120',
      'M 156 120 C 166 135, 124 135, 124 115',
      'M 124 115 L 185 115',
    ],
    waypoints: [
      { x: 96, y: 75, instruction: '1. Wrap working end once around the post' },
      { x: 140, y: 108, instruction: '2. Cross diagonally over the first turn' },
      { x: 140, y: 130, instruction: '3. Make a second wrap around the post below the cross' },
      { x: 185, y: 115, instruction: '4. Tuck working end under the crossing turn & cinch' },
    ],
  },
  {
    id: 'taut_line',
    code: 'TLH',
    name: 'Taut-Line Hitch',
    category: 'ADJUSTABLE TENSION LINE',
    keyTrait: 'Slides to adjust tarp/tent guy-line tension, locks under load.',
    standingPath: 'M 60 180 L 60 25',
    stepPaths: [
      'M 60 180 C 155 180, 165 130, 88 120',
      'M 88 120 C 44 120, 44 102, 76 102',
      'M 76 102 C 44 102, 44 84, 76 84',
      'M 76 84 C 44 70, 76 58, 76 68 L 96 68',
    ],
    waypoints: [
      { x: 135, y: 150, instruction: '1. Pass working end around anchor to form a bight' },
      { x: 60, y: 112, instruction: '2. Make first coil inside the loop around standing line' },
      { x: 60, y: 92, instruction: '3. Make second coil inside the loop moving upward' },
      { x: 88, y: 68, instruction: '4. Finish with one locking half-hitch outside above coils' },
    ],
  },
  {
    id: 'figure_8',
    code: 'F8L',
    name: 'Figure-8 Loop',
    category: 'HEAVY RESCUE BIGHT',
    keyTrait: 'Highest-strength static rescue loop; zero slip under shock load.',
    standingPath: 'M 105 185 L 105 140',
    stepPaths: [
      'M 105 140 C 80 140, 80 105, 115 105',
      'M 115 105 C 150 105, 150 70, 105 70',
      'M 105 70 C 75 70, 75 110, 118 118',
      'M 118 118 C 125 60, 125 28, 105 28 C 85 28, 85 60, 105 70',
    ],
    waypoints: [
      { x: 94, y: 122, instruction: '1. Double the rope into a bight and cross under' },
      { x: 132, y: 88, instruction: '2. Twist bight 180° around the standing pair' },
      { x: 94, y: 92, instruction: '3. Complete the figure-8 S-curve' },
      { x: 105, y: 34, instruction: '4. Pass bight up through the top collar & dress flat' },
    ],
  },
];

export const KNOT_BY_ID: Record<KnotId, KnotSpec> = Object.fromEntries(
  KNOT_SPECS.map((k) => [k.id, k])
) as Record<KnotId, KnotSpec>;

export const KNOT_SCENARIOS: KnotScenario[] = [
  {
    itemId: 'knot_bowline_rescue',
    label: 'Non-Jamming Rescue Loop',
    scenario: 'Form a secure loop around a victim or anchor that will NOT slip or jam under heavy pull.',
    correctKnotId: 'bowline',
    rationale: 'Bowline holds under heavy load without slipping and unties easily by breaking the collar.',
  },
  {
    itemId: 'knot_tautline_tarp',
    label: 'Adjustable Tarp Guy-Line',
    scenario: 'Stake a shelter ridgeline that needs to slide tighter as paracord stretches overnight.',
    correctKnotId: 'taut_line',
    rationale: 'Taut-Line Hitch slides to adjust tension and grips the standing line under load.',
  },
  {
    itemId: 'knot_clove_post',
    label: 'Quick Post / Spar Tie-Off',
    scenario: 'Quickly secure a rope to a vertical timber post for a temporary fence or boat tie-off.',
    correctKnotId: 'clove_hitch',
    rationale: 'Clove Hitch binds rapidly around a post with two opposing wraps and adjusts cleanly.',
  },
  {
    itemId: 'knot_fig8_haul',
    label: 'High-Strength Static Haul Loop',
    scenario: 'Create the strongest possible mid-line or end-line bight loop for a vertical rescue haul.',
    correctKnotId: 'figure_8',
    rationale: 'Figure-8 on a Bight retains maximum rope strength with zero slippage.',
  },
  {
    itemId: 'knot_bowline_water',
    label: 'Wet-Line Tow Loop',
    scenario: 'Tie a tow loop on wet line that you must still be able to untie after pulling a vehicle.',
    correctKnotId: 'bowline',
    rationale: 'Unlike overhand knots, a Bowline does not weld shut when wet and loaded.',
  },
];

export function createKnotsSeedItems(): SkillSeedItem[] {
  return KNOT_SCENARIOS.map((s) => ({
    itemId: s.itemId,
    label: s.label,
  }));
}
