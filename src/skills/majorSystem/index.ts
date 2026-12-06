import type { SkillModule } from '../../core/types';
import { createMajorSystemSeedItems } from './majorSystemData';
import {
  MajorSystemBriefing,
  MajorSystemDrill,
  MajorSystemSandbox,
} from './MajorSystemSkill';

export const majorSystemSkill: SkillModule = {
  id: 'majorSystem',
  code: 'MTH-04',
  title: 'Major System Memory Pegs',
  subtitle: '0–9 phonetic consonant encoder & PIN pegs',
  teaches:
    'Memorize long PINs, dates, phone numbers, and lock combinations using mental imagery.',
  branch: 'Mental Hacks',
  prerequisites: ['doomsday'],
  position: { x: 62, y: 34 },
  createInitialItems: createMajorSystemSeedItems,
  BriefingComponent: MajorSystemBriefing,
  SandboxComponent: MajorSystemSandbox,
  DrillComponent: MajorSystemDrill,
};
