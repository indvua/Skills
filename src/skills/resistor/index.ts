import type { SkillModule } from '../../core/types';
import { createResistorSeedItems } from './resistorData';
import { ResistorBriefing, ResistorDrill } from './ResistorDrill';

export const resistorSkill: SkillModule = {
  id: 'resistor',
  code: 'ENG-01',
  title: 'Resistor Codes',
  subtitle: '4-band color decoder (Ω / kΩ / MΩ)',
  branch: 'Fieldcraft',
  prerequisites: ['binaryFingers'],
  position: { x: 87, y: 26 },
  createInitialItems: createResistorSeedItems,
  BriefingComponent: ResistorBriefing,
  DrillComponent: ResistorDrill,
};
