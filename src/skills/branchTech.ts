import type { SkillModule } from '../core/types';
import { chartLiesSkill } from './chartLies';
import { chmodSkill } from './chmod';
import { cliPipesSkill } from './cliPipes';
import { entropyHashSkill } from './entropyHash';
import { httpDnsSkill } from './httpDns';
import { regexSkill } from './regex';

export const techSkills: SkillModule[] = [
  regexSkill,
  chmodSkill,
  httpDnsSkill,
  cliPipesSkill,
  entropyHashSkill,
  chartLiesSkill,
];
