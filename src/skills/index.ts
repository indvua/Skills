import type { SkillId, SkillModule } from '../core/types';
import { binaryFingersSkill } from './binaryFingers';
import { doomsdaySkill } from './doomsday';
import { morseSkill } from './morse';
import { natoSkill } from './nato';

export const SKILL_MODULES: SkillModule[] = [
  morseSkill,
  natoSkill,
  binaryFingersSkill,
  doomsdaySkill,
];

export const SKILL_MAP: Record<SkillId, SkillModule> = {
  morse: morseSkill,
  nato: natoSkill,
  binaryFingers: binaryFingersSkill,
  doomsday: doomsdaySkill,
};
