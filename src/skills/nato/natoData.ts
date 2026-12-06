import type { SkillSeedItem } from '../../core/types';

export interface NatoEntry {
  char: string;
  word: string;
  pronunciation: string;
  isDigit?: boolean;
}

export const NATO_ENTRIES: NatoEntry[] = [
  { char: 'A', word: 'Alfa', pronunciation: 'AL-FAH' },
  { char: 'B', word: 'Bravo', pronunciation: 'BRAH-VOH' },
  { char: 'C', word: 'Charlie', pronunciation: 'CHAR-LEE' },
  { char: 'D', word: 'Delta', pronunciation: 'DELL-TAH' },
  { char: 'E', word: 'Echo', pronunciation: 'ECK-OH' },
  { char: 'F', word: 'Foxtrot', pronunciation: 'FOKS-TROT' },
  { char: 'G', word: 'Golf', pronunciation: 'GOLF' },
  { char: 'H', word: 'Hotel', pronunciation: 'HOH-TELL' },
  { char: 'I', word: 'India', pronunciation: 'IN-DEE-AH' },
  { char: 'J', word: 'Juliett', pronunciation: 'JEW-LEE-ETT' },
  { char: 'K', word: 'Kilo', pronunciation: 'KEY-LOH' },
  { char: 'L', word: 'Lima', pronunciation: 'LEE-MAH' },
  { char: 'M', word: 'Mike', pronunciation: 'MIKE' },
  { char: 'N', word: 'November', pronunciation: 'NO-VEM-BER' },
  { char: 'O', word: 'Oscar', pronunciation: 'OSS-CAH' },
  { char: 'P', word: 'Papa', pronunciation: 'PAH-PAH' },
  { char: 'Q', word: 'Quebec', pronunciation: 'KEH-BECK' },
  { char: 'R', word: 'Romeo', pronunciation: 'ROW-ME-OH' },
  { char: 'S', word: 'Sierra', pronunciation: 'SEE-AIR-RAH' },
  { char: 'T', word: 'Tango', pronunciation: 'TANG-GO' },
  { char: 'U', word: 'Uniform', pronunciation: 'YOU-NEE-FORM' },
  { char: 'V', word: 'Victor', pronunciation: 'VIK-TAH' },
  { char: 'W', word: 'Whiskey', pronunciation: 'WISS-KEY' },
  { char: 'X', word: 'X-ray', pronunciation: 'ECKS-RAY' },
  { char: 'Y', word: 'Yankee', pronunciation: 'YANG-KEY' },
  { char: 'Z', word: 'Zulu', pronunciation: 'ZOO-LOO' },
  { char: '0', word: 'Zero', pronunciation: 'ZEE-RO', isDigit: true },
  { char: '1', word: 'One', pronunciation: 'WUN', isDigit: true },
  { char: '2', word: 'Two', pronunciation: 'TOO', isDigit: true },
  { char: '3', word: 'Three', pronunciation: 'TREE', isDigit: true },
  { char: '4', word: 'Four', pronunciation: 'FOW-ER', isDigit: true },
  { char: '5', word: 'Five', pronunciation: 'FIFE', isDigit: true },
  { char: '6', word: 'Six', pronunciation: 'SIX', isDigit: true },
  { char: '7', word: 'Seven', pronunciation: 'SEV-EN', isDigit: true },
  { char: '8', word: 'Eight', pronunciation: 'AIT', isDigit: true },
  { char: '9', word: 'Niner', pronunciation: 'NIN-ER', isDigit: true },
];

export const NATO_MAP: Record<string, NatoEntry> = Object.fromEntries(
  NATO_ENTRIES.map((e) => [e.char, e])
);

export const NATO_ALPHABET = NATO_ENTRIES;
export const NATO_BY_CHAR = NATO_MAP;

/** Generate a 4-character callsign containing an optional focus character. */
export function generateCallsign(focusChar?: string): string {
  const pool = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
  const pick = () => pool[Math.floor(Math.random() * pool.length)];
  const chars = [pick(), pick(), pick(), pick()];
  if (focusChar && NATO_MAP[focusChar.toUpperCase()]) {
    const slot = Math.floor(Math.random() * 4);
    chars[slot] = focusChar.toUpperCase();
  }
  return chars.join('');
}

export const NATO_LETTERS = NATO_ENTRIES.filter((e) => !e.isDigit);
export const NATO_DIGITS = NATO_ENTRIES.filter((e) => e.isDigit);

export function createNatoSeedItems(): SkillSeedItem[] {
  return NATO_ENTRIES.map((entry) => ({
    itemId: `nato_${entry.char}`,
    label: `${entry.char} — ${entry.word}`,
  }));
}

export function charFromNatoItemId(itemId: string): string {
  return itemId.replace('nato_', '');
}

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const DIGITS = '0123456789';
const ALL_CHARS = LETTERS + DIGITS;

/** Generate a 6-character plate/serial such as 7X-94B or K4-82M. */
export function generateSerialPlate(priorityChar?: string): string {
  const pick = (pool: string) => pool[Math.floor(Math.random() * pool.length)];
  const chars = [
    pick(ALL_CHARS),
    pick(LETTERS),
    pick(DIGITS),
    pick(DIGITS),
    pick(LETTERS),
  ];

  if (priorityChar && NATO_MAP[priorityChar]) {
    const slot = Math.floor(Math.random() * chars.length);
    chars[slot] = priorityChar;
  }

  return `${chars[0]}${chars[1]}-${chars[2]}${chars[3]}${chars[4]}`;
}

export function getNatoChoices(targetChar: string): NatoEntry[] {
  const target = NATO_MAP[targetChar];
  if (!target) return NATO_ENTRIES.slice(0, 4);

  const pool = (target.isDigit ? NATO_DIGITS : NATO_LETTERS).filter(
    (e) => e.char !== targetChar
  );
  const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
  return [target, ...shuffled].sort(() => Math.random() - 0.5);
}

export function speakNatoPhrase(text: string, rate = 1.0): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const cleaned = text
      .toUpperCase()
      .split('')
      .map((ch) => {
        if (ch === '-') return 'dash';
        return NATO_MAP[ch]?.word ?? '';
      })
      .filter(Boolean)
      .join(', ');

    if (!cleaned) return false;
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.rate = rate;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
