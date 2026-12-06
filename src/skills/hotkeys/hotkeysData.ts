import type { SkillSeedItem } from '../../core/types';

export interface HotkeySpec {
  itemId: string;
  action: string;
  ctrl: boolean;
  shift: boolean;
  alt: boolean;
  key: string; // Uppercase key label: 'T', 'L', 'W', 'F', 'Z', 'N', 'BACKSPACE', 'TAB'
  display: string;
}

export const HOTKEY_SPECS: readonly HotkeySpec[] = [
  {
    itemId: 'hk_reopen_tab',
    action: 'Reopen Last Closed Tab',
    ctrl: true,
    shift: true,
    alt: false,
    key: 'T',
    display: 'CTRL + SHIFT + T',
  },
  {
    itemId: 'hk_address_bar',
    action: 'Jump to Browser Address Bar',
    ctrl: true,
    shift: false,
    alt: false,
    key: 'L',
    display: 'CTRL + L',
  },
  {
    itemId: 'hk_del_word',
    action: 'Delete Whole Word Left',
    ctrl: true,
    shift: false,
    alt: false,
    key: 'BACKSPACE',
    display: 'CTRL + BACKSPACE',
  },
  {
    itemId: 'hk_next_tab',
    action: 'Switch to Next Browser Tab',
    ctrl: true,
    shift: false,
    alt: false,
    key: 'TAB',
    display: 'CTRL + TAB',
  },
  {
    itemId: 'hk_find',
    action: 'Find Text on Page',
    ctrl: true,
    shift: false,
    alt: false,
    key: 'F',
    display: 'CTRL + F',
  },
  {
    itemId: 'hk_private',
    action: 'New Private / Incognito Window',
    ctrl: true,
    shift: true,
    alt: false,
    key: 'N',
    display: 'CTRL + SHIFT + N',
  },
  {
    itemId: 'hk_close_tab',
    action: 'Close Current Tab',
    ctrl: true,
    shift: false,
    alt: false,
    key: 'W',
    display: 'CTRL + W',
  },
  {
    itemId: 'hk_undo',
    action: 'Undo Last Action',
    ctrl: true,
    shift: false,
    alt: false,
    key: 'Z',
    display: 'CTRL + Z',
  },
];

export const ACTION_KEY_LIST = ['T', 'L', 'W', 'F', 'N', 'Z', 'TAB', 'BACKSPACE'] as const;

export function createHotkeySeedItems(): SkillSeedItem[] {
  return HOTKEY_SPECS.map((h) => ({
    itemId: h.itemId,
    label: `${h.action} (${h.display})`,
  }));
}

export function hotkeyFromItemId(itemId: string): HotkeySpec {
  return HOTKEY_SPECS.find((h) => h.itemId === itemId) ?? HOTKEY_SPECS[0];
}
