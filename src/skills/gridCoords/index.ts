import type { SkillModule } from '../../core/types';
import { createGridCoordsSeedItems } from './gridCoordsData';
import {
  GridCoordsBriefing,
  GridCoordsDrill,
  GridCoordsSandbox,
} from './GridCoordsView';

export const gridCoordsSkill: SkillModule = {
  id: 'gridCoords',
  code: 'FLD-07',
  title: 'Grid Coords & Map Scale',
  subtitle: '6-digit topographic grid (Easting -> Northing) + 1:25k / 1:50k ruler',
  teaches:
    'Read topographic grid coordinates and measure real ground distance on any paper or offline map.',
  branch: 'Fieldcraft',
  prerequisites: [],
  position: { x: 74, y: 66 },
  createInitialItems: createGridCoordsSeedItems,
  BriefingComponent: GridCoordsBriefing,
  SandboxComponent: GridCoordsSandbox,
  DrillComponent: GridCoordsDrill,
};
