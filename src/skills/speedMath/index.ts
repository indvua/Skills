import type { SkillModule } from '../../core/types';
import { createSpeedMathSeedItems } from './speedMathData';
import { SpeedMathBriefing, SpeedMathDrill } from './SpeedMathDrill';

export const speedMathSkill: SkillModule = {
  id: 'speedMath',
  code: 'MTH-01',
  title: 'Speed Math',
  subtitle: 'Squares ending in 5 + fast % splits',
  branch: 'Mental Hacks',
  prerequisites: ['doomsday'],
  position: { x: 87, y: 74 },
  createInitialItems: createSpeedMathSeedItems,
  BriefingComponent: SpeedMathBriefing,
  DrillComponent: SpeedMathDrill,
};
