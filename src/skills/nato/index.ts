import type { SkillModule } from '../../core/types';
import { createNatoSeedItems } from './natoData';
import { NatoBriefing, NatoDrill } from './NatoDrill';

export const natoSkill: SkillModule = {
  id: 'nato',
  code: 'COM-01',
  title: 'NATO Callouts',
  subtitle: 'License plate & callsign rapid callout',
  branch: 'Fieldcraft',
  prerequisites: ['morse'],
  position: { x: 13, y: 74 },
  createInitialItems: createNatoSeedItems,
  BriefingComponent: NatoBriefing,
  DrillComponent: NatoDrill,
};
