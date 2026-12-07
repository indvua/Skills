import type { SkillModule } from '../../core/types';
import { createCircuitLoadSeedItems } from './circuitLoadData';
import {
  CircuitLoadBriefing,
  CircuitLoadDrill,
  CircuitLoadSandbox,
} from './CircuitLoadView';

export const circuitLoadSkill: SkillModule = {
  id: 'circuitLoad',
  code: 'FLD-06',
  title: 'Watts, Volts & Breaker Load',
  subtitle: '15A / 20A breaker load rig (I = P / V) + battery runtime solver',
  teaches:
    'Calculate appliance power draw, battery runtime, and safe circuit limits so you never overload an outlet.',
  branch: 'Fieldcraft',
  prerequisites: [],
  position: { x: 26, y: 66 },
  createInitialItems: createCircuitLoadSeedItems,
  BriefingComponent: CircuitLoadBriefing,
  SandboxComponent: CircuitLoadSandbox,
  DrillComponent: CircuitLoadDrill,
};
