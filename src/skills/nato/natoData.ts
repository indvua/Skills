import type { SkillSeedItem } from '../../core/types';

export interface NatoEntry {
  char: string;
  word: string;
  pronunciation: string;
}

export const NATO_ALPHABET: readonly NatoEntry[] = [
  { char: 'A', word: 'Alfa', pronunciation: 'AL-fah' },
  { char: 'B', word: 'Bravo', pronunciation: 'BRAH-voh' },
  { char: 'C', word: 'Charlie', pronunciation: 'CHAR-lee' },
  { char: 'D', word: 'Delta', pronunciation: 'DELL-tah' },
  { char: 'E', word: 'Echo', pronunciation: 'ECK-oh' },
  { char: 'F', word: 'Foxtrot', pronunciation: 'FOKS-trot' },
  { char: 'G', word: 'Golf', pronunciation: 'GOLF' },
  { char: 'H', word: 'Hotel', pronunciation: 'hoh-TELL' },
  { char: 'I', word: 'India', pronunciation: 'IN-dee-ah' },
  { char: 'J', word: 'Juliett', pronunciation: 'JEW-lee-ETT' },
  { char: 'K', word: 'Kilo', pronunciation: 'KEY-loh' },
  { char: 'L', word: 'Lima', pronunciation: 'LEE-mah' },
  { char: 'M', word: 'Mike', pronunciation: 'MIKE' },
  { char: 'N', word: 'November', pronunciation: 'no-VEM-ber' },
  { char: 'O', word: 'Oscar', pronunciation: 'OSS-cah' },
  { char: 'P', word: 'Papa', pronunciation: 'pah-PAH' },
  { char: 'Q', word: 'Quebec', pronunciation: 'keh-BECK' },
  { char: 'R', word: 'Romeo', pronunciation: 'ROW-me-oh' },
  { char: 'S', word: 'Sierra', pronunciation: 'see-AIR-rah' },
  { char: 'T', word: 'Tango', pronunciation: 'TANG-go' },
  { char: 'U', word: 'Uniform', pronunciation: 'YOU-nee-form' },
  { char: 'V', word: 'Victor', pronunciation: 'VIK-tah' },
  { char: 'W', word: 'Whiskey', pronunciation: 'WISS-key' },
  { char: 'X', word: 'X-ray', pronunciation: 'ECKS-ray' },
  { char: 'Y', word: 'Yankee', pronunciation: 'YANG-key' },
  { char: 'Z', word: 'Zulu', pronunciation: 'ZOO-loo' },
  { char: '0', word: 'Zero', pronunciation: 'ZEE-ro' },
  { char: '1', word: 'One', pronunciation: 'WUN' },
  { char: '2', word: 'Two', pronunciation: 'TOO' },
  { char: '3', word: 'Three', pronunciation: 'TREE' },
  { char: '4', word: 'Four', pronunciation: 'FOW-er' },
  { char: '5', word: 'Five', pronunciation: 'FIFE' },
  { char: '6', word: 'Six', pronunciation: 'SIX' },
  { char: '7', word: 'Seven', pronunciation: 'SEV-en' },
  { char: '8', word: 'Eight', pronunciation: 'AIT' },
  { char: '9', word: 'Niner', pronunciation: 'NIN-er' },
];

export const NATO_BY_CHAR: Record<string, NatoEntry> = Object.fromEntries(
  NATO_ALPHABET.map((entry) => [entry.char, entry])
);

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DIGITS = '0123456789';
const ALPHANUM = LETTERS + DIGITS;

export function createNatoSeedItems(): SkillSeedItem[] {
  return NATO_ALPHABET.map((entry) => ({
    itemId: `nato_${entry.char}`,
    label: `${entry.char} — ${entry.word}`,
  }));
}

export function charFromNatoItemId(itemId: string): string {
  return itemId.replace(/^nato_/, '');
}

/** Generate a realistic 4-character license plate / callsign containing focusChar if provided. */
export function generateCallsign(focusChar?: string): string {
  const chars = [
    LETTERS[Math.floor(Math.random() * LETTERS.length)],
    DIGITS[Math.floor(Math.random() * DIGITS.length)],
    ALPHANUM[Math.floor(Math.random() * ALPHANUM.length)],
    LETTERS[Math.floor(Math.random() * LETTERS.length)],
  ];

  if (focusChar && NATO_BY_CHAR[focusChar]) {
    const slot = /\d/.test(focusChar) ? 1 : Math.floor(Math.random() * 2) === 0 ? 0 : 3;
    chars[slot] = focusChar;
  }

  return chars.join('');
}

export function getPhoneticDistractors(targetChar: string, count = 4): NatoEntry[] {
  const target = NATO_BY_CHAR[targetChar];
  if (!target) return NATO_ALPHABET.slice(0, count);

  const pool = NATO_ALPHABET.filter((e) => e.char !== targetChar);
  const picked: NatoEntry[] = [target];
  while (picked.length < count && pool.length > 0) {
    const idx = Math.floor(Math.random() * pool.length);
    picked.push(pool.splice(idx, 1)[0]);
  }
  return picked.sort((a, b) => a.word.localeCompare(b.word));
}
