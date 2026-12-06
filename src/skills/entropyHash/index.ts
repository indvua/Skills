import type { SkillModule } from '../../core/types';
import { createEntropyHashSeedItems } from './entropyHashData';
import {
  EntropyHashBriefing,
  EntropyHashDrill,
  EntropyHashSandbox,
} from './EntropyHashView';

export const entropyHashSkill: SkillModule = {
  id: 'entropyHash',
  code: 'TCH-05',
  title: 'Entropy & Hash Identifier',
  subtitle: 'log2(R^L) crack-time math & MD5/SHA/bcrypt/Base64/JWT',
  teaches:
    'Judge real password strength mathematically and recognize encoded or hashed strings on sight.',
  branch: 'Tech Craft',
  prerequisites: ['chmod'],
  position: { x: 90, y: 66 },
  createInitialItems: createEntropyHashSeedItems,
  BriefingComponent: EntropyHashBriefing,
  SandboxComponent: EntropyHashSandbox,
  DrillComponent: EntropyHashDrill,
};
