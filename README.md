# Skills — Side-Quest Micro-Skill Trainer

An interactive cognitive micro-skills trainer built with React, TypeScript, Tailwind CSS, Web Audio API, and **FSRS-7** (`ts-fsrs`) spaced repetition.

## Architecture

```text
src/
├── core/
│   ├── types.ts            # Shared SkillModule, DrillResult, and FSRS item interfaces
│   ├── scheduler.ts        # ts-fsrs v6 (FSRS-7) wrapper + localStorage persistence
│   ├── audioEngine.ts      # Reusable Web Audio API synthesizer (sine waves, clicks, noise)
│   └── DrillWrapper.tsx    # Shared HUD: 60s timer, accuracy bar, streak, pause/exit
├── components/
│   ├── SkillTree.tsx       # Visual node graph + "Random Side-Quest" roulette button
│   └── BriefingModal.tsx   # 30-second interactive rule breakdown before a drill
└── skills/
    ├── morse/              # Self-contained: Koch progression + Web Audio telegraph key
    ├── doomsday/           # Self-contained: Anchor-date calculator + random date generator
    ├── nato/               # Self-contained: License plate / callsign rapid callout
    └── binaryFingers/      # Self-contained: Interactive 10-finger SVG binary counter
```

## Development

```bash
npm install
npm run dev
```

## Verification

```bash
npm run typecheck
npm test
npm run build
```
