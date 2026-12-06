import type { SkillModule } from '../../core/types';
import { createNatoSeedItems } from './natoData';
import { NatoBriefing, NatoDrill, NatoSandbox } from './NatoDrill';

export const natoSkill: SkillModule = {
  id: 'nato',
  code: 'SIG-03',
  title: 'NATO Phonetic Alphabet',
  subtitle: 'Alfa–Zulu & Niner callout transceiver',
  teaches:
    'Spell names, passwords, and serial numbers clearly over noisy calls or radios without letters getting confused.',
  branch: 'Signals',
  prerequisites: ['braille'],
  position: { x: 48, y: 18 },
  createInitialItems: createNatoSeedItems,
  BriefingComponent: NatoBriefing,
  SandboxComponent: NatoSandbox,
  DrillComponent: NatoDrill,
};
