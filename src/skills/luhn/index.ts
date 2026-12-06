import type { SkillModule } from '../../core/types';
import { createLuhnSeedItems } from './luhnData';
import { LuhnBriefing, LuhnDrill, LuhnSandbox } from './LuhnSkill';

export const luhnSkill: SkillModule = {
  id: 'luhn',
  code: 'MTH-05',
  title: 'Luhn Checksum Validator',
  subtitle: 'Mod-10 alternating double & check-digit spotter',
  teaches:
    'Spot a single mistyped or fake digit in credit cards, IMEIs, and ID numbers using the check digit.',
  branch: 'Mental Hacks',
  prerequisites: ['majorSystem'],
  position: { x: 62, y: 66 },
  createInitialItems: createLuhnSeedItems,
  BriefingComponent: LuhnBriefing,
  SandboxComponent: LuhnSandbox,
  DrillComponent: LuhnDrill,
};
