import type { SkillModule } from '../../core/types';
import { createKnotsSeedItems } from './knotsData';
import { KnotsBriefing, KnotsDrill, KnotsSandbox } from './KnotsView';

export const knotsSkill: SkillModule = {
  id: 'knots',
  code: 'FLD-03',
  title: 'Tactical Knot Pathing',
  subtitle: 'Interactive SVG rope tracer + load/rescue knot selector',
  teaches:
    'Tie non-slip rescue loops, adjustable tension lines, and quick-release hitches that hold under load.',
  branch: 'Fieldcraft',
  prerequisites: [],
  position: { x: 62, y: 26 },
  createInitialItems: createKnotsSeedItems,
  BriefingComponent: KnotsBriefing,
  SandboxComponent: KnotsSandbox,
  DrillComponent: KnotsDrill,
};
