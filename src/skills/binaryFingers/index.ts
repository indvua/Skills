import type { SkillModule } from '../../core/types';
import { createBinaryFingersSeedItems } from './binaryFingersData';
import {
  BinaryFingersBriefing,
  BinaryFingersDrill,
  BinaryFingersSandbox,
} from './BinaryFingersDrill';

export const binaryFingersSkill: SkillModule = {
  id: 'binaryFingers',
  code: 'SIG-04',
  title: 'Binary & Hex Finger Counter',
  subtitle: '10-bit finger rig (0–1,023 / 0x000–0x3FF)',
  teaches:
    'Count up to 1,023 on two hands and convert binary or hex values mentally without a calculator.',
  branch: 'Signals',
  prerequisites: ['morse'],
  position: { x: 64, y: 18 },
  createInitialItems: createBinaryFingersSeedItems,
  BriefingComponent: BinaryFingersBriefing,
  SandboxComponent: BinaryFingersSandbox,
  DrillComponent: BinaryFingersDrill,
};
