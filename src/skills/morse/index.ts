import type { SkillModule } from '../../core/types';
import { createMorseSeedItems } from './morseData';
import { MorseBriefingInteractive, MorseDrill } from './MorseDrill';

export const morseSkill: SkillModule = {
  id: 'morse',
  title: 'Morse Telegraphy',
  subtitle: 'Koch progression + Web Audio key',
  category: 'Signal',
  accentColor: 'cyan',
  description:
    'Build instant dit/dah muscle memory using the Koch progression order and a live Web Audio straight key.',
  prerequisites: [],
  position: { x: 24, y: 28 },
  estimatedBriefingSec: 30,
  briefingSteps: [
    {
      title: 'Rhythm Over Dots & Dashes',
      summary:
        'A dah (-) is three times longer than a dit (.). Listen to the whole sound shape rather than counting dots.',
      example: 'K = -.- (dah-dit-dah)   |   M = -- (dah-dah)',
      tip: 'Tap Spacebar quickly (<170ms) for dit, hold slightly longer for dah.',
    },
    {
      title: 'The Koch Method',
      summary:
        'Start with just 2 characters (K and M) at full 20 WPM timing, then expand the Koch slider once your accuracy exceeds 90%.',
      example: 'Koch order: K -> M -> R -> S -> U -> A -> P -> T -> L -> O ...',
    },
    {
      title: 'Send & Copy Modes',
      summary:
        'Use Telegraph Key mode to transmit characters with live sidetone audio, or switch to Audio Copy to decode incoming tones.',
      tip: 'FSRS schedules harder characters more often as you drill.',
    },
  ],
  createInitialItems: createMorseSeedItems,
  BriefingInteractive: MorseBriefingInteractive,
  DrillComponent: MorseDrill,
};
