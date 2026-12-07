import type { SkillModule } from '../../core/types';
import { createExpectedValueSeedItems } from './expectedValueData';
import {
  ExpectedValueBriefing,
  ExpectedValueDrill,
  ExpectedValueSandbox,
} from './ExpectedValueSkill';

export const expectedValueSkill: SkillModule = {
  id: 'expectedValue',
  code: 'MTH-11',
  title: 'Odds, EV & Bayes Trap',
  subtitle: '10×10 base-rate grid, EV balance scale & fractional odds',
  teaches:
    'Spot rigged odds, calculate expected payoffs, and avoid false-positive traps in tests and risks.',
  branch: 'Mental Hacks',
  prerequisites: ['fermi'],
  position: { x: 86, y: 82 },
  createInitialItems: createExpectedValueSeedItems,
  BriefingComponent: ExpectedValueBriefing,
  SandboxComponent: ExpectedValueSandbox,
  DrillComponent: ExpectedValueDrill,
};
