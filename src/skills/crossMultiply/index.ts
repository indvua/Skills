import type { SkillModule } from '../../core/types';
import { createCrossMultiplySeedItems } from './crossMultiplyData';
import {
  CrossMultiplyBriefing,
  CrossMultiplyDrill,
  CrossMultiplySandbox,
} from './CrossMultiplySkill';

export const crossMultiplySkill: SkillModule = {
  id: 'crossMultiply',
  code: 'MTH-08',
  title: '2-Digit Cross-Multiply',
  subtitle: 'Vertically & crosswise 3-step mental multiplication',
  teaches:
    'Multiply any two-digit numbers in your head using a three-step cross-pattern instead of scrap paper.',
  branch: 'Mental Hacks',
  prerequisites: ['speedMath'],
  position: { x: 74, y: 50 },
  createInitialItems: createCrossMultiplySeedItems,
  BriefingComponent: CrossMultiplyBriefing,
  SandboxComponent: CrossMultiplySandbox,
  DrillComponent: CrossMultiplyDrill,
};
