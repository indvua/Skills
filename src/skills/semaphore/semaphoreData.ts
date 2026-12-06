import type { SkillSeedItem } from '../../core/types';

export type SemaphoreAngle = 0 | 45 | 90 | 135 | 180 | 225 | 270 | 315;

export const SEMAPHORE_ANGLES: SemaphoreAngle[] = [
  0, 45, 90, 135, 180, 225, 270, 315,
];

export interface SemaphoreEntry {
  letter: string;
  angles: [SemaphoreAngle, SemaphoreAngle];
  circle: string;
}

export const SEMAPHORE_ENTRIES: SemaphoreEntry[] = [
  { letter: 'A', angles: [0, 45], circle: 'C1' },
  { letter: 'B', angles: [0, 90], circle: 'C1' },
  { letter: 'C', angles: [0, 135], circle: 'C1' },
  { letter: 'D', angles: [0, 180], circle: 'C1' },
  { letter: 'E', angles: [0, 225], circle: 'C1' },
  { letter: 'F', angles: [0, 270], circle: 'C1' },
  { letter: 'G', angles: [0, 315], circle: 'C1' },
  { letter: 'H', angles: [45, 90], circle: 'C2' },
  { letter: 'I', angles: [45, 135], circle: 'C2' },
  { letter: 'J', angles: [180, 270], circle: 'C5' },
  { letter: 'K', angles: [45, 180], circle: 'C2' },
  { letter: 'L', angles: [45, 225], circle: 'C2' },
  { letter: 'M', angles: [45, 270], circle: 'C2' },
  { letter: 'N', angles: [45, 315], circle: 'C2' },
  { letter: 'O', angles: [90, 135], circle: 'C3' },
  { letter: 'P', angles: [90, 180], circle: 'C3' },
  { letter: 'Q', angles: [90, 225], circle: 'C3' },
  { letter: 'R', angles: [90, 270], circle: 'C3' },
  { letter: 'S', angles: [90, 315], circle: 'C3' },
  { letter: 'T', angles: [135, 180], circle: 'C4' },
  { letter: 'U', angles: [135, 225], circle: 'C4' },
  { letter: 'V', angles: [180, 315], circle: 'C5' },
  { letter: 'W', angles: [225, 270], circle: 'C6' },
  { letter: 'X', angles: [225, 315], circle: 'C6' },
  { letter: 'Y', angles: [135, 270], circle: 'C4' },
  { letter: 'Z', angles: [270, 315], circle: 'C7' },
];

export const SEMAPHORE_MAP: Record<string, SemaphoreEntry> = Object.fromEntries(
  SEMAPHORE_ENTRIES.map((e) => [e.letter, e])
);

function pairKey(a: number, b: number): string {
  const sorted = [a, b].sort((x, y) => x - y);
  return `${sorted[0]}-${sorted[1]}`;
}

const PAIR_TO_LETTER: Record<string, string> = Object.fromEntries(
  SEMAPHORE_ENTRIES.map((e) => [pairKey(e.angles[0], e.angles[1]), e.letter])
);

export function decodeSemaphoreAngles(
  a: SemaphoreAngle,
  b: SemaphoreAngle
): string | null {
  if (a === b) return null;
  return PAIR_TO_LETTER[pairKey(a, b)] ?? null;
}

export function createSemaphoreSeedItems(): SkillSeedItem[] {
  return SEMAPHORE_ENTRIES.map((e) => ({
    itemId: `sem_${e.letter}`,
    label: `${e.letter} (${e.angles[0]}° / ${e.angles[1]}°)`,
  }));
}

export function letterFromSemaphoreItemId(itemId: string): string {
  return itemId.replace('sem_', '');
}

export function getSemaphoreChoices(targetLetter: string): string[] {
  const others = SEMAPHORE_ENTRIES.map((e) => e.letter).filter(
    (l) => l !== targetLetter
  );
  const picks = [...others].sort(() => Math.random() - 0.5).slice(0, 3);
  return [targetLetter, ...picks].sort(() => Math.random() - 0.5);
}
