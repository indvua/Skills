import type { SkillModule } from '../../core/types';
import { createResistorSeedItems } from './resistorData';
import { ResistorBriefing, ResistorDrill } from './ResistorDrill';

export const resistorSkill: SkillModule = {
  id: 'resistor',
  code: 'ENG-01',
  title: 'Resistor Codes',
  subtitle: '4-band color decoder (Ω / kΩ / MΩ)',
  teaches: 'Read the colored stripes on any electronics resistor to know its exact value instantly.',
  branch: 'Tech Craft',
  prerequisites: ['binaryFingers'],
  position: { x: 70, y: 18 },
  createInitialItems: createResistorSeedItems,
  BriefingComponent: ResistorBriefing,
  DrillComponent: ResistorDrill,
};
