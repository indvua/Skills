import type { SkillModule } from '../../core/types';
import { createHttpDnsSeedItems } from './httpDnsData';
import {
  HttpDnsBriefing,
  HttpDnsDrill,
  HttpDnsSandbox,
} from './HttpDnsView';

export const httpDnsSkill: SkillModule = {
  id: 'httpDns',
  code: 'TCH-03',
  title: 'HTTP & DNS Diagnostics',
  subtitle: 'Status codes 301–504 & DNS record fault triage',
  teaches:
    'Diagnose why a website, API, or email setup is failing instead of guessing blindly.',
  branch: 'Tech Craft',
  prerequisites: ['subnetCidr'],
  position: { x: 50, y: 66 },
  createInitialItems: createHttpDnsSeedItems,
  BriefingComponent: HttpDnsBriefing,
  SandboxComponent: HttpDnsSandbox,
  DrillComponent: HttpDnsDrill,
};
