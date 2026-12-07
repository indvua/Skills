import type { SkillModule } from '../../core/types';
import { createUnitPriceSeedItems } from './unitPriceData';
import {
  UnitPriceBriefing,
  UnitPriceDrill,
  UnitPriceSandbox,
} from './UnitPriceSkill';

export const unitPriceSkill: SkillModule = {
  id: 'unitPrice',
  code: 'MTH-12',
  title: 'Unit-Price & Shrinkflation',
  subtitle: 'Cross-size normalizer (g/oz/mL/L/ct) & hidden shrink traps',
  teaches:
    'Compare awkward package weights and spot fake bulk deals or shrinkflation traps while shopping.',
  branch: 'Mental Hacks',
  prerequisites: ['retailMath'],
  position: { x: 74, y: 18 },
  createInitialItems: createUnitPriceSeedItems,
  BriefingComponent: UnitPriceBriefing,
  SandboxComponent: UnitPriceSandbox,
  DrillComponent: UnitPriceDrill,
};
