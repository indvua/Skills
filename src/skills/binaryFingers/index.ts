import type { SkillModule } from '../../core/types';
import { createBinarySeedItems } from './binaryData';
import {
  BinaryFingersBriefingInteractive,
  BinaryFingersDrill,
} from './BinaryFingersDrill';

export const binaryFingersSkill: SkillModule = {
  id: 'binaryFingers',
  title: 'Binary Finger Counter',
  subtitle: 'Interactive 10-finger SVG binary (0–1023)',
  category: 'Compute',
  accentColor: 'violet',
  description:
    'Count up to 1,023 on your ten fingers by treating each digit as a power of two from 1 to 512.',
  prerequisites: [],
  position: { x: 76, y: 74 },
  estimatedBriefingSec: 30,
  briefingSteps: [
    {
      title: '10 Fingers = 10 Bits (0 to 1,023)',
      summary:
        'Instead of counting 1-to-10, each finger is a binary switch: folded = 0, extended = 1. Ten bits give 2^10 = 1,024 values (0–1023).',
      example: 'Right Pinky = 1, Ring = 2, Middle = 4, Index = 8, Thumb = 16',
    },
    {
      title: 'Left Hand Carries the High Bits',
      summary:
        'Left Thumb = 32, Left Index = 64, Left Middle = 128, Left Ring = 256, Left Pinky = 512.',
      example: '42 = 32 + 8 + 2 → Left Thumb + Right Index + Right Ring',
    },
    {
      title: 'Click Fingers or Use Keys 1–0',
      summary:
        'Tap fingers directly on the SVG hands or press number keys 1–0 left-to-right, then hit Enter to check.',
      tip: 'Watch out for 4 (Middle finger alone) and 132 (128+4)!',
    },
  ],
  createInitialItems: createBinarySeedItems,
  BriefingInteractive: BinaryFingersBriefingInteractive,
  DrillComponent: BinaryFingersDrill,
};
