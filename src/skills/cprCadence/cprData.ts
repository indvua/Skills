import type { SkillSeedItem } from '../../core/types';

export const CPR_MIN_BPM = 100;
export const CPR_MAX_BPM = 120;

export interface TriageCard {
  itemId: string;
  scenario: string;
  options: readonly string[];
  correctIndex: number;
  rationale: string;
}

export const TRIAGE_CARDS: readonly TriageCard[] = [
  {
    itemId: 'aid_bleed',
    scenario: 'SEVERE ARTERIAL LIMB BLEEDING',
    options: [
      'Direct firm pressure + tourniquet above wound',
      'Rinse with warm water and apply loose gauze',
      'Elevate limb only without applying pressure',
    ],
    correctIndex: 0,
    rationale: 'Firm direct pressure first; apply tourniquet 2–3 in above wound if life-threatening.',
  },
  {
    itemId: 'aid_choke',
    scenario: 'CONSCIOUS ADULT UNABLE TO SPEAK OR COUGH',
    options: [
      'Offer sips of water to clear airway',
      '5 back blows + 5 abdominal thrusts (Heimlich)',
      'Lay flat and begin rescue breaths',
    ],
    correctIndex: 1,
    rationale: 'Alternate 5 firm back blows and 5 upward abdominal thrusts until airway clears.',
  },
  {
    itemId: 'aid_burn',
    scenario: 'FRESH THERMAL BURN ON FOREARM',
    options: [
      'Pack with ice cubes for 10 minutes',
      'Apply butter or ointment immediately',
      'Cool under running water for 20 minutes',
    ],
    correctIndex: 2,
    rationale: 'Cool running water (not ice) for 20 min stops thermal damage without frostbite.',
  },
  {
    itemId: 'aid_cpr',
    scenario: 'UNRESPONSIVE ADULT NOT BREATHING NORMALLY',
    options: [
      'Call emergency services + 100–120 BPM compressions',
      'Place in recovery position and wait 5 minutes',
      'Give water and slap cheeks to wake up',
    ],
    correctIndex: 0,
    rationale: 'Activate EMS immediately and push hard/fast center-chest at 100–120 BPM.',
  },
];

export function calculateBpmFromTimestamps(timestampsMs: readonly number[]): number | null {
  if (timestampsMs.length < 2) return null;
  const recent = timestampsMs.slice(-6);
  let deltaSum = 0;
  for (let i = 1; i < recent.length; i += 1) {
    deltaSum += recent[i] - recent[i - 1];
  }
  const avgDelta = deltaSum / (recent.length - 1);
  if (avgDelta <= 0) return null;
  return Math.round(60000 / avgDelta);
}

export function createCprSeedItems(): SkillSeedItem[] {
  return [
    { itemId: 'cpr_tempo_110', label: '100–120 BPM Compression Pace' },
    ...TRIAGE_CARDS.map((c) => ({ itemId: c.itemId, label: c.scenario })),
  ];
}
