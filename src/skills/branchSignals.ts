import type { SkillModule } from '../core/types';
import { aslSkill } from './asl';
import { binaryFingersSkill } from './binaryFingers';
import { geoCodesSkill } from './geoCodes';
import { natoSkill } from './nato';
import { semaphoreSkill } from './semaphore';
import { utcClockSkill } from './utcClock';

export const signalsSkills: SkillModule[] = [
  natoSkill,
  binaryFingersSkill,
  semaphoreSkill,
  aslSkill,
  geoCodesSkill,
  utcClockSkill,
];
