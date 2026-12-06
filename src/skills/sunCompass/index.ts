import type { SkillModule } from '../../core/types';
import { createSunCompassSeedItems } from './sunCompassData';
import {
  SunCompassBriefing,
  SunCompassDrill,
  SunCompassSandbox,
} from './SunCompassView';

export const sunCompassSkill: SkillModule = {
  id: 'sunCompass',
  code: 'FLD-01',
  title: 'Watch Sun-Compass',
  subtitle: 'Analog watch dial + N/S hemisphere true North & bearing solver',
  teaches:
    'Find true North and read compass bearings using only an analog watch and the sun.',
  branch: 'Fieldcraft',
  prerequisites: [],
  position: { x: 14, y: 26 },
  createInitialItems: createSunCompassSeedItems,
  BriefingComponent: SunCompassBriefing,
  SandboxComponent: SunCompassSandbox,
  DrillComponent: SunCompassDrill,
};
