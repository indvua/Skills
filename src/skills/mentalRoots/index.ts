import type { SkillModule } from '../../core/types';
import { createMentalRootsSeedItems } from './mentalRootsData';
import {
  MentalRootsBriefing,
  MentalRootsDrill,
  MentalRootsSandbox,
} from './MentalRootsSkill';

export const mentalRootsSkill: SkillModule = {
  id: 'mentalRoots',
  code: 'MTH-09',
  title: 'Mental Square & Cube Roots',
  subtitle: 'Last-digit cube/square lock + bounding-square linear estimator',
  teaches:
    'Estimate square roots to one decimal place and crack exact perfect squares or cubes in seconds.',
  branch: 'Mental Hacks',
  prerequisites: ['crossMultiply'],
  position: { x: 62, y: 82 },
  createInitialItems: createMentalRootsSeedItems,
  BriefingComponent: MentalRootsBriefing,
  SandboxComponent: MentalRootsSandbox,
  DrillComponent: MentalRootsDrill,
};
