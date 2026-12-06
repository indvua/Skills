import type { SkillModule } from '../core/types';
import { cloudWeatherSkill } from './cloudWeather';
import { fireSafetySkill } from './fireSafety';
import { knotsSkill } from './knots';
import { sunCompassSkill } from './sunCompass';
import { survivalRulesSkill } from './survivalRules';

export const fieldcraftSkills: SkillModule[] = [
  sunCompassSkill,
  cloudWeatherSkill,
  knotsSkill,
  fireSafetySkill,
  survivalRulesSkill,
];
