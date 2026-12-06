import type { SkillSeedItem } from '../../core/types';

/** Official Koch Method character introduction order (40 symbols). */
export const KOCH_SEQUENCE: readonly string[] = [
  'K', 'M', 'R', 'S', 'U', 'A', 'P', 'T', 'L', 'O',
  'W', 'I', '.', 'N', 'J', 'E', 'F', '0', 'Y', ',',
  'V', 'G', '5', '/', 'Q', '9', 'Z', 'H', '3', '8',
  'B', '?', '4', '2', '7', 'C', '1', 'D', '6', 'X',
];

export const MORSE_TABLE: Record<string, string> = {
  A: '.-',
  B: '-...',
  C: '-.-.',
  D: '-..',
  E: '.',
  F: '..-.',
  G: '--.',
  H: '....',
  I: '..',
  J: '.---',
  K: '-.-',
  L: '.-..',
  M: '--',
  N: '-.',
  O: '---',
  P: '.--.',
  Q: '--.-',
  R: '.-.',
  S: '...',
  T: '-',
  U: '..-',
  V: '...-',
  W: '.--',
  X: '-..-',
  Y: '-.--',
  Z: '--..',
  '0': '-----',
  '1': '.----',
  '2': '..---',
  '3': '...--',
  '4': '....-',
  '5': '.....',
  '6': '-....',
  '7': '--...',
  '8': '---..',
  '9': '----.',
  '.': '.-.-.-',
  ',': '--..--',
  '?': '..--..',
  '/': '-..-.',
};

export const REVERSE_MORSE_TABLE: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE_TABLE).map(([char, pattern]) => [pattern, char])
);

/** Standard 20 WPM character speed: 1200 / 20 = 60ms dit, 180ms dah. */
export const DIT_MS = 60;
export const DAH_MS = 180;
export const INTRA_GAP_MS = 60;
export const KEY_HOLD_THRESHOLD_MS = 180;
export const LETTER_COMMIT_PAUSE_MS = 600;

export function getFarnsworthGaps(farnsworthWpm: number): {
  charGapMs: number;
  wordGapMs: number;
} {
  const clamped = Math.max(5, Math.min(20, farnsworthWpm));
  if (clamped >= 20) {
    return { charGapMs: DIT_MS * 3, wordGapMs: DIT_MS * 7 };
  }
  const ta = (60000 / clamped - 37.2 * DIT_MS) / 19;
  const unit = Math.max(DIT_MS, Math.round(ta));
  return {
    charGapMs: unit * 3,
    wordGapMs: unit * 7,
  };
}

export function encodeTextToMorse(text: string): string {
  return text
    .toUpperCase()
    .trim()
    .split(/\s+/)
    .map((word) =>
      word
        .split('')
        .map((ch) => MORSE_TABLE[ch] ?? '')
        .filter(Boolean)
        .join(' ')
    )
    .filter(Boolean)
    .join(' / ');
}

export function decodeMorsePattern(pattern: string): string | null {
  return REVERSE_MORSE_TABLE[pattern] ?? null;
}

export function createMorseSeedItems(): SkillSeedItem[] {
  return KOCH_SEQUENCE.map((char, index) => ({
    itemId: `morse_${char}`,
    label: `Koch #${index + 1}: ${char} (${MORSE_TABLE[char]})`,
  }));
}

export function charFromMorseItemId(itemId: string): string {
  return itemId.replace(/^morse_/, '');
}
