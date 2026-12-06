import type { SkillModule } from '../../core/types';
import { createRegexSeedItems } from './regexData';
import { RegexBriefing, RegexDrill, RegexSandbox } from './RegexView';

export const regexSkill: SkillModule = {
  id: 'regex',
  code: 'TCH-01',
  title: 'Regex Pattern Matcher',
  subtitle: 'Tokens, anchors, character classes & alternation',
  teaches:
    'Search, filter, and extract emails, dates, or errors in code editors and logs in seconds.',
  branch: 'Tech Craft',
  prerequisites: ['hotkeys'],
  position: { x: 10, y: 66 },
  createInitialItems: createRegexSeedItems,
  BriefingComponent: RegexBriefing,
  SandboxComponent: RegexSandbox,
  DrillComponent: RegexDrill,
};
