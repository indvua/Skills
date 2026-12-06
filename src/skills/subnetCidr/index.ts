import type { SkillModule } from '../../core/types';
import { createSubnetSeedItems } from './subnetData';
import { SubnetCidrBriefing, SubnetCidrDrill } from './SubnetCidrDrill';

export const subnetCidrSkill: SkillModule = {
  id: 'subnetCidr',
  code: 'NET-01',
  title: 'Subnet CIDR',
  subtitle: '/24 to /30 masks, block sizes & usable hosts',
  teaches:
    'Calculate how many devices fit on a network from any /24 to /30 subnet mask.',
  branch: 'Tech Craft',
  prerequisites: ['resistor'],
  position: { x: 90, y: 18 },
  createInitialItems: createSubnetSeedItems,
  BriefingComponent: SubnetCidrBriefing,
  DrillComponent: SubnetCidrDrill,
};
