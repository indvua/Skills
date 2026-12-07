import type { SkillModule } from '../core/types';
import { crossMultiplySkill } from './crossMultiply';
import { divisibilitySkill } from './divisibility';
import { expectedValueSkill } from './expectedValue';
import { fermiSkill } from './fermi';
import { luhnSkill } from './luhn';
import { majorSystemSkill } from './majorSystem';
import { mentalRootsSkill } from './mentalRoots';
import { retailMathSkill } from './retailMath';
import { ruleOf72Skill } from './ruleOf72';
import { shadowTrigSkill } from './shadowTrig';
import { unitPriceSkill } from './unitPrice';

export const mathSkills: SkillModule[] = [
  fermiSkill,
  retailMathSkill,
  majorSystemSkill,
  luhnSkill,
  ruleOf72Skill,
  divisibilitySkill,
  crossMultiplySkill,
  mentalRootsSkill,
  shadowTrigSkill,
  expectedValueSkill,
  unitPriceSkill,
];
