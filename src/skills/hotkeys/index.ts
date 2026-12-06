import type { SkillModule } from '../../core/types';
import { createHotkeySeedItems } from './hotkeysData';
import { HotkeysBriefing, HotkeysDrill } from './HotkeysDrill';

export const hotkeysSkill: SkillModule = {
  id: 'hotkeys',
  code: 'KEY-01',
  title: 'Power Hotkeys',
  subtitle: 'Universal browser & OS shortcut muscle memory',
  teaches:
    'Navigate browsers and text editors twice as fast without reaching for your mouse.',
  branch: 'Tech Craft',
  prerequisites: [],
  position: { x: 62, y: 82 },
  createInitialItems: createHotkeySeedItems,
  BriefingComponent: HotkeysBriefing,
  DrillComponent: HotkeysDrill,
};
