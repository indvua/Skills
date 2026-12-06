import type { SkillModule } from '../../core/types';
import { createDoomsdaySeedItems } from './doomsdayMath';
import {
  DoomsdayBriefingInteractive,
  DoomsdayDrill,
} from './DoomsdayDrill';

export const doomsdaySkill: SkillModule = {
  id: 'doomsday',
  title: 'Doomsday Calendar',
  subtitle: 'Anchor-date calculator + random date drill',
  category: 'Temporal',
  accentColor: 'amber',
  description:
    'Calculate the weekday of any historical or future date in seconds using John Conway’s Doomsday Rule.',
  prerequisites: ['binaryFingers'],
  position: { x: 76, y: 28 },
  estimatedBriefingSec: 30,
  briefingSteps: [
    {
      title: 'Century Anchor Day',
      summary:
        'Memorize the century anchor: 1800s = Friday (5), 1900s = Wednesday (3), 2000s = Tuesday (2), 2100s = Sunday (0).',
      example: 'Pattern repeats every 400 years: 5, 3, 2, 0',
    },
    {
      title: 'Year Doomsday (Divide by 12)',
      summary:
        'Take the last two digits YY: add floor(YY/12) + (YY mod 12) + floor((YY mod 12)/4) to the century anchor, mod 7.',
      example: '2026: Tue(2) + 2 + 2 + 0 = 6 (Saturday is Doomsday in 2026)',
    },
    {
      title: 'Month Anchors (4/4, 6/6, 8/8, 10/10, 12/12)',
      summary:
        'Even months match themselves; odd months use "I work 9-to-5 at 7-11" (5/9, 9/5, 7/11, 11/7). Mar 14 is Pi Day; Jan 3/4 & Feb 28/29 shift on leap years.',
      tip: 'Press keys 0 (Sun) through 6 (Sat) for lightning-fast entry.',
    },
  ],
  createInitialItems: createDoomsdaySeedItems,
  BriefingInteractive: DoomsdayBriefingInteractive,
  DrillComponent: DoomsdayDrill,
};
