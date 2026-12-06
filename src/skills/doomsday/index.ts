import type { SkillModule } from '../../core/types';
import { createDoomsdaySeedItems } from './doomsdayMath';
import { DoomsdayBriefing, DoomsdayDrill } from './DoomsdayDrill';

export const doomsdaySkill: SkillModule = {
  id: 'doomsday',
  code: 'TMP-01',
  title: 'Doomsday Calendar',
  subtitle: 'Century/year/month anchor calculator + random date drill',
  teaches: 'Tell what day of the week any past or future date falls on in your head in seconds.',
  branch: 'Mental Hacks',
  prerequisites: ['binaryFingers'],
  position: { x: 62, y: 50 },
  createInitialItems: createDoomsdaySeedItems,
  BriefingComponent: DoomsdayBriefing,
  DrillComponent: DoomsdayDrill,
};
