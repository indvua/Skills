import type { SkillModule } from '../../core/types';
import { createCaesarSeedItems } from './caesarData';
import { CaesarBriefing, CaesarDrill } from './CaesarDrill';

export const caesarSkill: SkillModule = {
  id: 'caesar',
  code: 'SEC-01',
  title: 'Caesar Cipher',
  subtitle: 'Rotating ROT-N wheel + codeword decode',
  branch: 'Fieldcraft',
  prerequisites: ['nato'],
  position: { x: 38, y: 74 },
  createInitialItems: createCaesarSeedItems,
  BriefingComponent: CaesarBriefing,
  DrillComponent: CaesarDrill,
};
