import type { SkillModule } from '../core/types';
import { aslSkill } from './asl';
import { binaryFingersSkill } from './binaryFingers';
import { geoCodesSkill } from './geoCodes';
import { natoSkill } from './nato';
import { semaphoreSkill } from './semaphore';

export const signalsSkills: SkillModule[] = [
  natoSkill,
  binaryFingersSkill,
  semaphoreSkill,
  aslSkill,
  geoCodesSkill,
];
