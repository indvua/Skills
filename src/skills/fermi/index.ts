import type { SkillModule } from '../../core/types';
import { createFermiSeedItems } from './fermiData';
import { FermiBriefing, FermiDrill, FermiSandbox } from './FermiSkill';

export const fermiSkill: SkillModule = {
  id: 'fermi',
  code: 'MTH-02',
  title: 'Fermi Estimation',
  subtitle: 'Order-of-magnitude decomposition (10^1–10^9)',
  teaches:
    'Estimate realistic costs, crowd sizes, travel times, and quantities within 10× accuracy in seconds.',
  branch: 'Mental Hacks',
  prerequisites: ['speedMath'],
  position: { x: 74, y: 34 },
  createInitialItems: createFermiSeedItems,
  BriefingComponent: FermiBriefing,
  SandboxComponent: FermiSandbox,
  DrillComponent: FermiDrill,
};
