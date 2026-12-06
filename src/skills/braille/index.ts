import type { SkillModule } from '../../core/types';
import { createBrailleSeedItems } from './brailleData';
import { BrailleBriefing, BrailleDrill } from './BrailleDrill';

export const brailleSkill: SkillModule = {
  id: 'braille',
  code: 'SIG-02',
  title: 'Braille 6-Dot',
  subtitle: '2x3 tactile cell patterns (FDS / JKL)',
  branch: 'Signals',
  prerequisites: ['morse'],
  position: { x: 38, y: 26 },
  createInitialItems: createBrailleSeedItems,
  BriefingComponent: BrailleBriefing,
  DrillComponent: BrailleDrill,
};
