import type { SkillModule } from '../../core/types';
import { createDivisibilitySeedItems } from './divisibilityData';
import {
  DivisibilityBriefing,
  DivisibilityDrill,
  DivisibilitySandbox,
} from './DivisibilitySkill';

export const divisibilitySkill: SkillModule = {
  id: 'divisibility',
  code: 'MTH-07',
  title: 'Divisibility & Mod Rules',
  subtitle: 'Digit-sum, tail-block & alternating-sum checks for 3, 4, 6, 8, 9, 11',
  teaches:
    'Tell instantly if large numbers split evenly by 3, 4, 6, 8, 9, or 11 without doing long division.',
  branch: 'Mental Hacks',
  prerequisites: ['speedMath'],
  position: { x: 74, y: 66 },
  createInitialItems: createDivisibilitySeedItems,
  BriefingComponent: DivisibilityBriefing,
  SandboxComponent: DivisibilitySandbox,
  DrillComponent: DivisibilityDrill,
};
