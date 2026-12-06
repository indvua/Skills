import type { SkillModule } from '../../core/types';
import { createMorseSeedItems } from './morseData';
import { MorseBriefing, MorseDrill } from './MorseDrill';

export const morseSkill: SkillModule = {
  id: 'morse',
  code: 'SIG-01',
  title: 'Morse Telegraphy',
  subtitle: 'Koch 20 WPM progression + 600Hz straight key',
  teaches: 'Send and read Morse code by ear or tap so you can signal without speech or screens.',
  branch: 'Signals',
  prerequisites: [],
  position: { x: 10, y: 18 },
  createInitialItems: createMorseSeedItems,
  BriefingComponent: MorseBriefing,
  DrillComponent: MorseDrill,
};
