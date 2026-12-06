import type { SkillModule } from '../../core/types';
import { createRuleOf72SeedItems } from './ruleOf72Data';
import {
  RuleOf72Briefing,
  RuleOf72Drill,
  RuleOf72Sandbox,
} from './RuleOf72Skill';

export const ruleOf72Skill: SkillModule = {
  id: 'ruleOf72',
  code: 'MTH-06',
  title: 'Rule of 72 & Compounding',
  subtitle: 'Doubling time (72 / r%) & inflation halving',
  teaches:
    'Instantly calculate how fast money doubles or how quickly inflation cuts buying power in half.',
  branch: 'Mental Hacks',
  prerequisites: ['retailMath'],
  position: { x: 86, y: 66 },
  createInitialItems: createRuleOf72SeedItems,
  BriefingComponent: RuleOf72Briefing,
  SandboxComponent: RuleOf72Sandbox,
  DrillComponent: RuleOf72Drill,
};
