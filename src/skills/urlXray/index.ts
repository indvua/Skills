import type { SkillModule } from '../../core/types';
import { createUrlXraySeedItems } from './urlXrayData';
import { UrlXrayBriefing, UrlXrayDrill } from './UrlXrayDrill';

export const urlXraySkill: SkillModule = {
  id: 'urlXray',
  code: 'SEC-02',
  title: 'URL X-Ray',
  subtitle: 'Phishing domain & spoof segment detector',
  teaches:
    'Spot fake phishing web addresses before you click by checking the real domain name.',
  branch: 'Fieldcraft',
  prerequisites: ['caesar'],
  position: { x: 38, y: 82 },
  createInitialItems: createUrlXraySeedItems,
  BriefingComponent: UrlXrayBriefing,
  DrillComponent: UrlXrayDrill,
};
