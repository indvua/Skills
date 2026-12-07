import type { SkillModule } from '../../core/types';
import { createUtcClockSeedItems } from './utcClockData';
import {
  UtcClockBriefing,
  UtcClockDrill,
  UtcClockSandbox,
} from './UtcClockView';

export const utcClockSkill: SkillModule = {
  id: 'utcClock',
  code: 'SIG-08',
  title: '24-Hour & UTC Timezones',
  subtitle: 'Dual-ring 24h military clock & global UTC offset dial',
  teaches:
    'Read 24-hour military time fluently and convert global UTC timezones without missing flights or meetings.',
  branch: 'Signals',
  prerequisites: ['geoCodes'],
  position: { x: 76, y: 32 },
  createInitialItems: createUtcClockSeedItems,
  BriefingComponent: UtcClockBriefing,
  SandboxComponent: UtcClockSandbox,
  DrillComponent: UtcClockDrill,
};
