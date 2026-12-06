import type { SkillModule } from '../../core/types';
import { createAslSeedItems } from './aslData';
import { AslBriefing, AslDrill, AslSandbox } from './AslDrill';

export const aslSkill: SkillModule = {
  id: 'asl',
  code: 'SIG-06',
  title: 'ASL Fingerspelling',
  subtitle: 'A–Z handshapes & confusable pairs (M/N/T, A/S/E)',
  teaches:
    'Spell names and communicate basic words silently across a room or with deaf and hard-of-hearing people.',
  branch: 'Signals',
  prerequisites: ['braille'],
  position: { x: 20, y: 32 },
  createInitialItems: createAslSeedItems,
  BriefingComponent: AslBriefing,
  SandboxComponent: AslSandbox,
  DrillComponent: AslDrill,
};
