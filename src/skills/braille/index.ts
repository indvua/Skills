import type { SkillModule } from '../../core/types';
import { createBrailleSeedItems } from './brailleData';
import { BrailleBriefing, BrailleDrill } from './BrailleDrill';

export const brailleSkill: SkillModule = {
  id: 'braille',
  code: 'SIG-02',
  title: 'Braille 6-Dot',
  subtitle: '2x3 tactile cell patterns (FDS / JKL)',
  teaches: 'Read and form raised 6-dot Braille letters by touch or sight using three simple rules.',
  branch: 'Signals',
  prerequisites: ['morse'],
  position: { x: 30, y: 18 },
  createInitialItems: createBrailleSeedItems,
  BriefingComponent: BrailleBriefing,
  DrillComponent: BrailleDrill,
};
