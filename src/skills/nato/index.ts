import type { SkillModule } from '../../core/types';
import { createNatoSeedItems } from './natoData';
import { NatoBriefingInteractive, NatoDrill } from './NatoDrill';

export const natoSkill: SkillModule = {
  id: 'nato',
  title: 'NATO Phonetic Comms',
  subtitle: 'License plate & callsign rapid callout',
  category: 'Comms',
  accentColor: 'emerald',
  description:
    'Read license plates, serial numbers, and aviation tail callsigns in crisp NATO phonetics under pressure.',
  prerequisites: ['morse'],
  position: { x: 24, y: 74 },
  estimatedBriefingSec: 30,
  briefingSteps: [
    {
      title: 'Zero Ambiguity Over Noise',
      summary:
        'Each letter A-Z has a distinct multi-syllable code word designed to survive static, accents, and high stress.',
      example: 'B = Bravo | D = Delta | P = Papa | T = Tango',
    },
    {
      title: 'Digits Have Callout Rules Too',
      summary:
        'Digits 0-9 use standardized radio pronunciation: Tree (3), Fow-er (4), Fife (5), and Niner (9) so 5 and 9 never collide.',
      example: 'Plate K7B4 → "Kilo · Seven · Bravo · Four"',
    },
    {
      title: 'Two-Way Fluency',
      summary:
        'Drill both rapid outbound plate callouts (keys 1-4) and inbound radio transcription.',
      tip: 'Say each word out loud in your head as you tap for twice the retention.',
    },
  ],
  createInitialItems: createNatoSeedItems,
  BriefingInteractive: NatoBriefingInteractive,
  DrillComponent: NatoDrill,
};
