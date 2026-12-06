import type { SkillModule } from '../../core/types';
import { createFireSafetySeedItems } from './fireSafetyData';
import {
  FireSafetyBriefing,
  FireSafetyDrill,
  FireSafetySandbox,
} from './FireSafetyView';

export const fireSafetySkill: SkillModule = {
  id: 'fireSafety',
  code: 'FLD-04',
  title: 'Fire Class & Extinguishers',
  subtitle: 'Fuel-class hazard console (A/B/C/D/K) + extinguisher matcher',
  teaches:
    'Grab the right extinguisher fast and avoid deadly mistakes like pouring water on grease or electrical fires.',
  branch: 'Fieldcraft',
  prerequisites: [],
  position: { x: 86, y: 26 },
  createInitialItems: createFireSafetySeedItems,
  BriefingComponent: FireSafetyBriefing,
  SandboxComponent: FireSafetySandbox,
  DrillComponent: FireSafetyDrill,
};
