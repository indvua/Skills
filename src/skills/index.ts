import type { SkillId, SkillModule } from '../core/types';
import { binaryFingersSkill } from './binaryFingers';
import { brailleSkill } from './braille';
import { caesarSkill } from './caesar';
import { doomsdaySkill } from './doomsday';
import { morseSkill } from './morse';
import { natoSkill } from './nato';
import { resistorSkill } from './resistor';
import { speedMathSkill } from './speedMath';

export const SKILL_MODULES: SkillModule[] = [
  morseSkill,
  brailleSkill,
  natoSkill,
  caesarSkill,
  binaryFingersSkill,
  resistorSkill,
  doomsdaySkill,
  speedMathSkill,
];

export const SKILL_MAP: Record<SkillId, SkillModule> = {
  morse: morseSkill,
  braille: brailleSkill,
  nato: natoSkill,
  caesar: caesarSkill,
  binaryFingers: binaryFingersSkill,
  resistor: resistorSkill,
  doomsday: doomsdaySkill,
  speedMath: speedMathSkill,
};
