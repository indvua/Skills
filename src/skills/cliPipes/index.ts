import type { SkillModule } from '../../core/types';
import { createCliPipesSeedItems } from './cliPipesData';
import {
  CliPipesBriefing,
  CliPipesDrill,
  CliPipesSandbox,
} from './CliPipesView';

export const cliPipesSkill: SkillModule = {
  id: 'cliPipes',
  code: 'TCH-04',
  title: 'CLI Pipe Stream Builder',
  subtitle: 'grep, sort, uniq -c, cut & wc -l pipelines',
  teaches:
    'Slice, count, and clean massive text or log files in one terminal line without a spreadsheet.',
  branch: 'Tech Craft',
  prerequisites: ['regex'],
  position: { x: 70, y: 66 },
  createInitialItems: createCliPipesSeedItems,
  BriefingComponent: CliPipesBriefing,
  SandboxComponent: CliPipesSandbox,
  DrillComponent: CliPipesDrill,
};
