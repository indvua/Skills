import type { SkillModule } from '../../core/types';
import { createChmodSeedItems } from './chmodData';
import { ChmodBriefing, ChmodDrill, ChmodSandbox } from './ChmodView';

export const chmodSkill: SkillModule = {
  id: 'chmod',
  code: 'TCH-02',
  title: 'Unix chmod Permissions',
  subtitle: 'Octal 755, 644, 600 & rwx permission bits',
  teaches:
    'Set safe file and server permissions without exposing private keys or locking yourself out.',
  branch: 'Tech Craft',
  prerequisites: ['regex'],
  position: { x: 30, y: 66 },
  createInitialItems: createChmodSeedItems,
  BriefingComponent: ChmodBriefing,
  SandboxComponent: ChmodSandbox,
  DrillComponent: ChmodDrill,
};
