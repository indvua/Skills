import type { SkillId, SkillModule } from '../core/types';
import { binaryFingersSkill } from './binaryFingers';
import { brailleSkill } from './braille';
import { caesarSkill } from './caesar';
import { cprCadenceSkill } from './cprCadence';
import { doomsdaySkill } from './doomsday';
import { hotkeysSkill } from './hotkeys';
import { morseSkill } from './morse';
import { natoSkill } from './nato';
import { resistorSkill } from './resistor';
import { speedMathSkill } from './speedMath';
import { subnetCidrSkill } from './subnetCidr';
import { unitShortcutsSkill } from './unitShortcuts';
import { urlXraySkill } from './urlXray';

export const SKILL_MODULES: SkillModule[] = [
  morseSkill,
  brailleSkill,
  binaryFingersSkill,
  resistorSkill,
  subnetCidrSkill,
  natoSkill,
  caesarSkill,
  doomsdaySkill,
  speedMathSkill,
  cprCadenceSkill,
  urlXraySkill,
  hotkeysSkill,
  unitShortcutsSkill,
];

export const SKILL_MAP: Record<SkillId, SkillModule> = {
  morse: morseSkill,
  braille: brailleSkill,
  binaryFingers: binaryFingersSkill,
  resistor: resistorSkill,
  subnetCidr: subnetCidrSkill,
  nato: natoSkill,
  caesar: caesarSkill,
  doomsday: doomsdaySkill,
  speedMath: speedMathSkill,
  cprCadence: cprCadenceSkill,
  urlXray: urlXraySkill,
  hotkeys: hotkeysSkill,
  unitShortcuts: unitShortcutsSkill,
};
