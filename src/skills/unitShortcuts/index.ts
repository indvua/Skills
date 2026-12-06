import type { SkillModule } from '../../core/types';
import { createUnitSeedItems } from './unitShortcutsData';
import {
  UnitShortcutsBriefing,
  UnitShortcutsDrill,
} from './UnitShortcutsDrill';

export const unitShortcutsSkill: SkillModule = {
  id: 'unitShortcuts',
  code: 'UNT-01',
  title: 'Unit Shortcuts',
  subtitle: 'Mental °C/°F, kg/lbs, km/mi, in/cm',
  teaches:
    'Convert temperatures, weights, distances, and inches in your head while traveling or cooking.',
  branch: 'Mental Hacks',
  prerequisites: ['speedMath'],
  position: { x: 86, y: 82 },
  createInitialItems: createUnitSeedItems,
  BriefingComponent: UnitShortcutsBriefing,
  DrillComponent: UnitShortcutsDrill,
};
