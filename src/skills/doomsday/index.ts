import type { SkillModule } from '../../core/types';
import { createDoomsdaySeedItems } from './doomsdayMath';
import { DoomsdayBriefing, DoomsdayDrill } from './DoomsdayDrill';

export const doomsdaySkill: SkillModule = {
  id: 'doomsday',
  code: 'TMP-01',
  title: 'Doomsday Calendar',
  subtitle: 'Century/year/month anchor calculator + random date drill',
  branch: 'Mental Hacks',
  prerequisites: ['binaryFingers'],
  position: { x: 72, y: 28 },
  createInitialItems: createDoomsdaySeedItems,
  BriefingComponent: DoomsdayBriefing,
  DrillComponent: DoomsdayDrill,
};
