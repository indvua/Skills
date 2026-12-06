import type { SkillModule } from '../core/types';
import { fermiSkill } from './fermi';
import { luhnSkill } from './luhn';
import { majorSystemSkill } from './majorSystem';
import { retailMathSkill } from './retailMath';
import { ruleOf72Skill } from './ruleOf72';

export const mathSkills: SkillModule[] = [
  fermiSkill,
  retailMathSkill,
  majorSystemSkill,
  luhnSkill,
  ruleOf72Skill,
];
