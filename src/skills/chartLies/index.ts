import type { SkillModule } from '../../core/types';
import { createChartLiesSeedItems } from './chartLiesData';
import {
  ChartLiesBriefing,
  ChartLiesDrill,
  ChartLiesSandbox,
} from './ChartLiesView';

export const chartLiesSkill: SkillModule = {
  id: 'chartLies',
  code: 'TCH-06',
  title: 'Chart Deception Detector',
  subtitle: 'Truncated Y-Axis, Cherry-Picked Range & Dual-Axis Skew inspector',
  teaches:
    'Spot manipulated graphs, truncated axes, and misleading percentages in news, ads, and pitches.',
  branch: 'Tech Craft',
  prerequisites: ['regex'],
  position: { x: 24, y: 82 },
  createInitialItems: createChartLiesSeedItems,
  BriefingComponent: ChartLiesBriefing,
  SandboxComponent: ChartLiesSandbox,
  DrillComponent: ChartLiesDrill,
};
