import type { SkillModule } from '../../core/types';
import { createCloudWeatherSeedItems } from './cloudWeatherData';
import {
  CloudWeatherBriefing,
  CloudWeatherDrill,
  CloudWeatherSandbox,
} from './CloudWeatherView';

export const cloudWeatherSkill: SkillModule = {
  id: 'cloudWeather',
  code: 'FLD-02',
  title: 'Cloud & Pressure Reading',
  subtitle: 'Vector cloud-deck profiler + barometer trend 6–24h forecaster',
  teaches:
    'Predict approaching storms, wind shifts, or clear skies 6–24 hours ahead by reading clouds.',
  branch: 'Fieldcraft',
  prerequisites: [],
  position: { x: 38, y: 26 },
  createInitialItems: createCloudWeatherSeedItems,
  BriefingComponent: CloudWeatherBriefing,
  SandboxComponent: CloudWeatherSandbox,
  DrillComponent: CloudWeatherDrill,
};
