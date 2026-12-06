import type { SkillModule } from '../../core/types';
import { createSurvivalRulesSeedItems } from './survivalRulesData';
import {
  SurvivalRulesBriefing,
  SurvivalRulesDrill,
  SurvivalRulesSandbox,
} from './SurvivalRulesView';

export const survivalRulesSkill: SkillModule = {
  id: 'survivalRules',
  code: 'FLD-05',
  title: 'Survival Rule of 3s & Triage',
  subtitle: '3m/3h/3d/3w priority matrix + ground-to-air distress signals',
  teaches:
    'Make the right survival decisions in strict order during a blackout, breakdown, or trail emergency.',
  branch: 'Fieldcraft',
  prerequisites: [],
  position: { x: 50, y: 66 },
  createInitialItems: createSurvivalRulesSeedItems,
  BriefingComponent: SurvivalRulesBriefing,
  SandboxComponent: SurvivalRulesSandbox,
  DrillComponent: SurvivalRulesDrill,
};
