import type { SkillModule } from '../../core/types';
import { createNatoSeedItems } from './natoData';
import { NatoBriefing, NatoDrill } from './NatoDrill';

export const natoSkill: SkillModule = {
  id: 'nato',
  code: 'COM-01',
  title: 'NATO Callouts',
  subtitle: 'License plate & callsign rapid callout',
  teaches: 'Spell out license plates, codes, and names clearly over noisy calls without mix-ups.',
  branch: 'Fieldcraft',
  prerequisites: ['morse'],
  position: { x: 14, y: 50 },
  createInitialItems: createNatoSeedItems,
  BriefingComponent: NatoBriefing,
  DrillComponent: NatoDrill,
};
