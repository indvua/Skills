import type { SkillSeedItem } from '../../core/types';

export type FingerPose = 'up' | 'curled' | 'bent' | 'down' | 'side' | 'crossed';
export type ThumbPose =
  | 'side'
  | 'across'
  | 'tucked'
  | 'between1'
  | 'between2'
  | 'between3'
  | 'out'
  | 'circle';

export interface AslSignSpec {
  letter: string;
  /** [index, middle, ring, pinky] */
  fingers: [FingerPose, FingerPose, FingerPose, FingerPose];
  thumb: ThumbPose;
  cue: string;
  confusableGroup?: 'MNT' | 'ASE' | 'UVRW';
  motion?: 'J' | 'Z';
}

export const ASL_SIGNS: AslSignSpec[] = [
  { letter: 'A', fingers: ['curled', 'curled', 'curled', 'curled'], thumb: 'side', cue: 'Fist, thumb straight on side', confusableGroup: 'ASE' },
  { letter: 'B', fingers: ['up', 'up', 'up', 'up'], thumb: 'across', cue: '4 fingers up together, thumb across palm' },
  { letter: 'C', fingers: ['bent', 'bent', 'bent', 'bent'], thumb: 'out', cue: 'Curved C-arch handshape' },
  { letter: 'D', fingers: ['up', 'curled', 'curled', 'curled'], thumb: 'circle', cue: 'Index up, others touch thumb' },
  { letter: 'E', fingers: ['bent', 'bent', 'bent', 'bent'], thumb: 'tucked', cue: 'Fingertips rest on tucked thumb', confusableGroup: 'ASE' },
  { letter: 'F', fingers: ['curled', 'up', 'up', 'up'], thumb: 'circle', cue: 'Index-thumb ring, 3 fingers up' },
  { letter: 'G', fingers: ['side', 'curled', 'curled', 'curled'], thumb: 'out', cue: 'Index + thumb point sideways' },
  { letter: 'H', fingers: ['side', 'side', 'curled', 'curled'], thumb: 'tucked', cue: 'Index + middle point sideways' },
  { letter: 'I', fingers: ['curled', 'curled', 'curled', 'up'], thumb: 'across', cue: 'Pinky straight up' },
  { letter: 'J', fingers: ['curled', 'curled', 'curled', 'up'], thumb: 'across', cue: 'Pinky traces J-hook', motion: 'J' },
  { letter: 'K', fingers: ['up', 'up', 'curled', 'curled'], thumb: 'between1', cue: 'V fingers with thumb wedged between' },
  { letter: 'L', fingers: ['up', 'curled', 'curled', 'curled'], thumb: 'out', cue: 'Index up, thumb out (L-shape)' },
  { letter: 'M', fingers: ['curled', 'curled', 'curled', 'curled'], thumb: 'between3', cue: '3 fingers draped over thumb', confusableGroup: 'MNT' },
  { letter: 'N', fingers: ['curled', 'curled', 'curled', 'curled'], thumb: 'between2', cue: '2 fingers draped over thumb', confusableGroup: 'MNT' },
  { letter: 'O', fingers: ['bent', 'bent', 'bent', 'bent'], thumb: 'circle', cue: 'All fingertips meet thumb in O' },
  { letter: 'P', fingers: ['down', 'down', 'curled', 'curled'], thumb: 'between1', cue: 'K-handshape pointed downward' },
  { letter: 'Q', fingers: ['down', 'curled', 'curled', 'curled'], thumb: 'out', cue: 'G-handshape pointed downward' },
  { letter: 'R', fingers: ['crossed', 'crossed', 'curled', 'curled'], thumb: 'across', cue: 'Index + middle crossed', confusableGroup: 'UVRW' },
  { letter: 'S', fingers: ['curled', 'curled', 'curled', 'curled'], thumb: 'across', cue: 'Fist, thumb locked across front', confusableGroup: 'ASE' },
  { letter: 'T', fingers: ['curled', 'curled', 'curled', 'curled'], thumb: 'between1', cue: '1 finger (index) over thumb', confusableGroup: 'MNT' },
  { letter: 'U', fingers: ['up', 'up', 'curled', 'curled'], thumb: 'across', cue: 'Index + middle together upright', confusableGroup: 'UVRW' },
  { letter: 'V', fingers: ['up', 'up', 'curled', 'curled'], thumb: 'across', cue: 'Index + middle spread in V', confusableGroup: 'UVRW' },
  { letter: 'W', fingers: ['up', 'up', 'up', 'curled'], thumb: 'across', cue: '3 fingers spread upright', confusableGroup: 'UVRW' },
  { letter: 'X', fingers: ['bent', 'curled', 'curled', 'curled'], thumb: 'across', cue: 'Hooked index finger' },
  { letter: 'Y', fingers: ['curled', 'curled', 'curled', 'up'], thumb: 'out', cue: 'Thumb + pinky extended' },
  { letter: 'Z', fingers: ['up', 'curled', 'curled', 'curled'], thumb: 'across', cue: 'Index traces Z in air', motion: 'Z' },
];

export const ASL_MAP: Record<string, AslSignSpec> = Object.fromEntries(
  ASL_SIGNS.map((s) => [s.letter, s])
);

export const ASL_FOUR_LETTER_WORDS = [
  'TEAM', 'NAME', 'MINT', 'EAST', 'TAME', 'STEM', 'SENT', 'MEAT',
  'MATE', 'NEST', 'TIME', 'ANTS', 'SAME', 'SEAT', 'TENT', 'MAIN',
  'HAND', 'WORD', 'SIGN', 'FAST', 'VAST', 'WAVE', 'ZERO', 'ZONE',
  'CAMP', 'FIRE', 'LINE', 'MASK', 'SAFE', 'CODE',
];

export function createAslSeedItems(): SkillSeedItem[] {
  return ASL_SIGNS.map((s) => ({
    itemId: `asl_${s.letter}`,
    label: `${s.letter} — ${s.cue}`,
  }));
}

export function letterFromAslItemId(itemId: string): string {
  return itemId.replace('asl_', '');
}

export function pickFourLetterWord(priorityLetter?: string, exclude?: string): string {
  const candidates = ASL_FOUR_LETTER_WORDS.filter((w) => w !== exclude);
  if (priorityLetter) {
    const matching = candidates.filter((w) => w.includes(priorityLetter));
    if (matching.length > 0) {
      return matching[Math.floor(Math.random() * matching.length)];
    }
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}
