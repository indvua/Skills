import type { SkillModule } from '../../core/types';
import { createGeoCodesSeedItems } from './geoCodesData';
import {
  GeoCodesBriefing,
  GeoCodesDrill,
  GeoCodesSandbox,
} from './GeoCodesDrill';

export const geoCodesSkill: SkillModule = {
  id: 'geoCodes',
  code: 'SIG-07',
  title: 'Airport & Country Codes',
  subtitle: 'IATA-3 luggage tags & ISO-3166 .TLD codes',
  teaches:
    'Decode luggage tags, flight boards, domain extensions, and shipping labels at a glance.',
  branch: 'Signals',
  prerequisites: ['nato'],
  position: { x: 48, y: 32 },
  createInitialItems: createGeoCodesSeedItems,
  BriefingComponent: GeoCodesBriefing,
  SandboxComponent: GeoCodesSandbox,
  DrillComponent: GeoCodesDrill,
};
