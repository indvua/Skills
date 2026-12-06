import type { SkillModule } from '../../core/types';
import { createCprSeedItems } from './cprData';
import { CprCadenceBriefing, CprCadenceDrill } from './CprCadenceDrill';

export const cprCadenceSkill: SkillModule = {
  id: 'cprCadence',
  code: 'MED-01',
  title: 'CPR & Triage',
  subtitle: '100–120 BPM compression cadence + emergency first aid',
  teaches:
    'Keep the life-saving 100–120 beats-per-minute chest-compression pace and handle urgent first aid.',
  branch: 'Fieldcraft',
  prerequisites: [],
  position: { x: 14, y: 82 },
  createInitialItems: createCprSeedItems,
  BriefingComponent: CprCadenceBriefing,
  DrillComponent: CprCadenceDrill,
};
