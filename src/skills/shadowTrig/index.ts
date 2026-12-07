import type { SkillModule } from '../../core/types';
import { createShadowTrigSeedItems } from './shadowTrigData';
import {
  ShadowTrigBriefing,
  ShadowTrigDrill,
  ShadowTrigSandbox,
} from './ShadowTrigSkill';

export const shadowTrigSkill: SkillModule = {
  id: 'shadowTrig',
  code: 'MTH-10',
  title: 'Angles & Shadow Trig',
  subtitle: 'Similar-triangle shadows, 3-4-5 square checks & rise/run pitch',
  teaches:
    'Measure heights from shadows, check if corners are truly 90°, and estimate slopes without a level.',
  branch: 'Mental Hacks',
  prerequisites: ['mentalRoots'],
  position: { x: 74, y: 82 },
  createInitialItems: createShadowTrigSeedItems,
  BriefingComponent: ShadowTrigBriefing,
  SandboxComponent: ShadowTrigSandbox,
  DrillComponent: ShadowTrigDrill,
};
