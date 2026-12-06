import type { SkillModule } from '../../core/types';
import { createSemaphoreSeedItems } from './semaphoreData';
import {
  SemaphoreBriefing,
  SemaphoreDrill,
  SemaphoreSandbox,
} from './SemaphoreDrill';

export const semaphoreSkill: SkillModule = {
  id: 'semaphore',
  code: 'SIG-05',
  title: 'Semaphore Flag Signals',
  subtitle: 'Dual-arm 45° compass signaler (A–Z)',
  teaches:
    'Send and read line-of-sight visual signals across open spaces when voice or electronics fail.',
  branch: 'Signals',
  prerequisites: ['nato'],
  position: { x: 82, y: 18 },
  createInitialItems: createSemaphoreSeedItems,
  BriefingComponent: SemaphoreBriefing,
  SandboxComponent: SemaphoreSandbox,
  DrillComponent: SemaphoreDrill,
};
