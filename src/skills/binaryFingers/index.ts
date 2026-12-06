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
  branch: 'Mental Hacks',
  prerequisites: [],
  position: { x: 62, y: 26 },
  createInitialItems: createBinarySeedItems,
  BriefingComponent: BinaryFingersBriefing,
  DrillComponent: BinaryFingersDrill,
};
