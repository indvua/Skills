import type { SkillModule } from '../../core/types';
import { createMorseSeedItems } from './morseData';
import { MorseBriefing, MorseDrill } from './MorseDrill';

export const morseSkill: SkillModule = {
  id: 'morse',
  code: 'SIG-01',
  title: 'Morse Telegraphy',
  subtitle: 'Koch 20 WPM progression + 600Hz straight key',
  branch: 'Signals',
  prerequisites: [],
  position: { x: 28, y: 28 },
  createInitialItems: createMorseSeedItems,
  BriefingComponent: MorseBriefing,
  DrillComponent: MorseDrill,
};
