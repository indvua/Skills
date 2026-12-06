import type { SkillModule } from '../../core/types';
import { createSpeedMathSeedItems } from './speedMathData';
import { SpeedMathBriefing, SpeedMathDrill } from './SpeedMathDrill';

export const speedMathSkill: SkillModule = {
  id: 'speedMath',
  code: 'MTH-01',
  title: 'Speed Math',
  subtitle: 'Squares ending in 5 + fast % splits',
  teaches: 'Square numbers ending in 5 and split tips or discounts in your head without a calculator.',
  branch: 'Mental Hacks',
  prerequisites: ['doomsday'],
  position: { x: 86, y: 50 },
  createInitialItems: createSpeedMathSeedItems,
  BriefingComponent: SpeedMathBriefing,
  DrillComponent: SpeedMathDrill,
};
