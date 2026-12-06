import type { SkillSeedItem } from '../../core/types';

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export const CAESAR_WORDS: readonly string[] = [
  'ECHO', 'KILO', 'ZULU', 'APEX', 'GRID', 'VOLT',
  'NODE', 'SYNC', 'BYTE', 'WAVE', 'CODE', 'LOCK',
  'SCAN', 'PING', 'ZERO', 'NOVA', 'WIRE', 'TUNE',
];

export function caesarShiftChar(ch: string, shift: number): string {
  const idx = ALPHABET.indexOf(ch.toUpperCase());
  if (idx === -1) return ch;
  const shifted = (((idx + shift) % 26) + 26) % 26;
  return ALPHABET[shifted];
}

export function caesarEncode(text: string, shift: number): string {
  return text
    .toUpperCase()
    .split('')
    .map((ch) => caesarShiftChar(ch, shift))
    .join('');
}

export function caesarDecode(text: string, shift: number): string {
  return caesarEncode(text, -shift);
}

export function createCaesarSeedItems(): SkillSeedItem[] {
  return Array.from({ length: 12 }, (_, i) => {
    const rot = i + 1;
    return {
      itemId: `caesar_rot_${rot}`,
      label: `ROT-${rot}`,
    };
  });
}

export function rotFromCaesarItemId(itemId: string): number {
  const n = Number(itemId.replace(/^caesar_rot_/, ''));
  return Number.isFinite(n) && n >= 1 && n <= 25 ? n : 3;
}
