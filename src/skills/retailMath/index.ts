import type { SkillModule } from '../../core/types';
import { createRetailMathSeedItems } from './retailMathData';
import {
  RetailMathBriefing,
  RetailMathDrill,
  RetailMathSandbox,
} from './RetailMathSkill';

export const retailMathSkill: SkillModule = {
  id: 'retailMath',
  code: 'MTH-03',
  title: 'Tip, Tax & Discount Splits',
  subtitle: '10/15/18/20/25% stacked discounts & bill splits',
  teaches:
    'Calculate tips, tax, and real store discounts in your head before reaching the register.',
  branch: 'Mental Hacks',
  prerequisites: ['speedMath'],
  position: { x: 86, y: 34 },
  createInitialItems: createRetailMathSeedItems,
  BriefingComponent: RetailMathBriefing,
  SandboxComponent: RetailMathSandbox,
  DrillComponent: RetailMathDrill,
};
