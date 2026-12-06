import type { SkillModule } from '../../core/types';
import { createBinarySeedItems } from './binaryData';
import {
  BinaryFingersBriefing,
  BinaryFingersDrill,
} from './BinaryFingersDrill';

export const binaryFingersSkill: SkillModule = {
  id: 'binaryFingers',
  code: 'CMP-01',
  title: 'Binary Fingers',
  subtitle: 'Interactive 10-finger SVG binary (0–1023)',
  teaches: 'Count from 0 to 1,023 on your ten fingers so you never lose track of large counts.',
  branch: 'Mental Hacks',
  prerequisites: [],
  position: { x: 50, y: 18 },
  createInitialItems: createBinarySeedItems,
  BriefingComponent: BinaryFingersBriefing,
  DrillComponent: BinaryFingersDrill,
};
