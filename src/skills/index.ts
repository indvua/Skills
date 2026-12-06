import type { SkillId, SkillModule } from '../core/types';
import { brailleSkill } from './braille';
import { fieldcraftSkills } from './branchFieldcraft';
import { mathSkills } from './branchMath';
import { signalsSkills } from './branchSignals';
import { techSkills } from './branchTech';
import { caesarSkill } from './caesar';
import { cprCadenceSkill } from './cprCadence';
import { doomsdaySkill } from './doomsday';
import { hotkeysSkill } from './hotkeys';
import { morseSkill } from './morse';
import { resistorSkill } from './resistor';
import { speedMathSkill } from './speedMath';
import { subnetCidrSkill } from './subnetCidr';
import { unitShortcutsSkill } from './unitShortcuts';
import { urlXraySkill } from './urlXray';

export const SKILL_MODULES: SkillModule[] = [
  morseSkill,
  brailleSkill,
  resistorSkill,
  subnetCidrSkill,
  caesarSkill,
  doomsdaySkill,
  speedMathSkill,
  cprCadenceSkill,
  urlXraySkill,
  hotkeysSkill,
  unitShortcutsSkill,
  ...signalsSkills,
  ...mathSkills,
  ...techSkills,
  ...fieldcraftSkills,
];

export const SKILL_MAP: Record<SkillId, SkillModule> = Object.fromEntries(
  SKILL_MODULES.map((m) => [m.id, m])
);
