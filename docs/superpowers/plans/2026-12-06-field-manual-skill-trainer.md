# Side-Quest Skill Trainer (Field-Manual Refactor) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor the existing Vite + React + TypeScript `Skills` app into a tactile, high-contrast field-manual "Side-Quest Skill Trainer" with a 3-stage `SkillModule` architecture (`BriefingComponent`, `SandboxComponent`, `DrillComponent`), Web Audio 600Hz ADSR telegraph synthesis, `DefaultScheduler` (`ts-fsrs`), branch-grouped `SkillTree` + `SkillWorkspace`, and full Koch-method Morse Code module ready for static Cloudflare Pages deployment.

**Architecture:** Pure client-side SPA with zero backend dependencies, persisting XP, unlocked nodes, streaks, Koch level, and FSRS-7 card states in `localStorage`. `src/core/` owns the `SkillModule` contract, Web Audio 600Hz envelope synth + `performance.now()` key-timing tracker, `DefaultScheduler` wrapper, and 60s `DrillWrapper` HUD; `src/components/` owns the branch-grouped `SkillTree` (with Random Side-Quest roulette) and tabbed `SkillWorkspace` (Briefing / Sandbox / 60s Drill); `src/skills/` exports self-contained skill modules via `src/skills/index.ts`.

**Tech Stack:** Vite 8, React 19, TypeScript 7, Tailwind CSS v4, `lucide-react`, `ts-fsrs` v6 (`DefaultScheduler`), Vitest + React Testing Library + jsdom.

**Spec:** User `/plan` prompt in conversation (2026-12-06).

## Global Constraints

- Tactile, high-contrast field-manual aesthetic: crisp borders, monospace readouts, physical key-press animations (`active:translate-y-0.5` / bevelled keycaps), matte slate/charcoal/paper surfaces — **zero purple/neon gradients**.
- Full keyboard AND mobile touch/pointer support (`onPointerDown` / `onPointerUp` / `onPointerCancel` + keyboard handlers) on every interactive control.
- Zero backend dependencies; static `dist/` output compatible with Cloudflare Pages (`public/_redirects` SPA fallback + standard `vite build`).
- Persist all mastery XP, unlocked nodes, streaks, Koch progression, and FSRS spaced-repetition card states in `localStorage`.
- `src/core/audioEngine.ts`: `OscillatorNode` at 600Hz with 5ms gain attack/release envelopes to prevent audio clicking, mechanical click/error tones, `performance.now()` key-down/key-up duration measurement, and clean `AudioContext` unlock on first user gesture.
- `src/core/scheduler.ts`: Wrapper around `ts-fsrs` `DefaultScheduler({ desiredRetention: 0.9 })` mapping drill accuracy and response speed into FSRS ratings (`Again`, `Hard`, `Good`, `Easy`) per skill item.
- `src/skills/morse/`: Koch Method starting with `K` and `M` at 20 WPM character speed (`dit = 60ms`), adjustable Farnsworth spacing, unlocking the next Koch letter (`R, S, U, A, P, T, L, O...`) once accuracy hits `>= 90%`.

## Review Focus

- **AudioContext autoplay policy & stuck tones:** Browsers suspend `AudioContext` until a user gesture and can leave an `OscillatorNode` playing if `pointerup` fires outside the button or `Escape`/tab-switch occurs; tests and handlers must unlock on first gesture and stop active tones on `pointercancel`, `pointerleave`, blur, pause, and unmount.
- **Async `DefaultScheduler` initialization race:** `ts-fsrs` v6 `DefaultScheduler({ desiredRetention: 0.9 })` returns a `Promise`; calling `recordItemReview` before resolution (e.g., in Vitest or immediate UI renders) must safely await/initialize a singleton without crashing or dropping reviews.
- **Spacebar / shortcut collision in Sandbox & Drill:** Pressing `Space` in Morse Sandbox's text input must type a space, not trigger the telegraph key, whereas pressing `Space` outside text inputs operates the straight key; global key listeners must ignore `INPUT`/`TEXTAREA` targets.
- **Corrupted or missing `localStorage` data:** Private browsing or malformed JSON in `localStorage` must fall back cleanly to default unlocked state and fresh FSRS cards without throwing.
- **Strict `tsc --noEmit` & zero-state edge cases:** Finishing a 60s drill with 0 attempts or switching tabs mid-playback must yield valid `0%` accuracy, clean timer/audio teardown, and zero TypeScript errors.

---

### Task 1: Static Cloudflare Pages Config & Field-Manual Design Tokens

**Files:**
- Create: `public/_redirects`
- Modify: `index.html`
- Modify: `src/index.css`

**Interfaces:**
- Produces: Static SPA routing fallback (`/* /index.html 200`), matte field-manual CSS utilities (`.keycap-btn`, `.field-panel`, `.mono-readout`), and zero neon/purple styling in `index.html` and `src/index.css`.

- [ ] **Step 1: Add Cloudflare Pages SPA redirect rule**

Create `public/_redirects` containing `/* /index.html 200` so direct deep-links resolve cleanly on Cloudflare Pages.

- [ ] **Step 2: Update `index.html` and `src/index.css` to the high-contrast field-manual palette**

Set matte charcoal/olive-slate background (`#0e1113`), crisp `1px`/`2px` border tokens, tactile keycap press utility classes (`.field-keycap` with bottom border shadow and `active:translate-y-[2px]`), and monospace typography rules, removing any purple/neon gradient utilities.

- [ ] **Step 3: Verify static build baseline**

Run: `npm run build`
Expected: `dist/_redirects` and `dist/index.html` emitted with exit code 0.

---

### Task 2: Core Types & `DefaultScheduler` FSRS Wrapper

**Files:**
- Modify: `src/core/types.ts`
- Modify: `src/core/scheduler.ts`
- Test: `src/core/scheduler.test.ts`

**Interfaces:**
- Produces in `src/core/types.ts`:
  - `SkillBranch = 'Signals' | 'Mental Hacks' | 'Fieldcraft'`
  - `SkillDifficulty = 1 | 2 | 3`
  - `SkillWorkspaceTab = 'briefing' | 'sandbox' | 'drill'`
  - `DrillItemReport = { itemId: string; prompt?: string; expected?: string; actual?: string; accuracy: number; responseMs: number }`
  - `DrillResult = { skillId: string; totalAttempts: number; correctAttempts: number; accuracy: number; bestStreak: number; durationSeconds: number; xpEarned: number; completedAt: number; items: DrillItemReport[] }`
  - `BriefingProps = { skill: SkillModule; onProceedToSandbox: () => void; onStartDrill: () => void }`
  - `SandboxProps = { skill: SkillModule; onStartDrill: () => void }`
  - `SkillDrillProps = { isPaused: boolean; timeRemaining: number; streak: number; scheduledItems: FSRSItemRecord[]; nextDueItem: FSRSItemRecord | null; onItemResult: (itemId: string, accuracy: number, responseMs: number, meta?: { prompt?: string; expected?: string; actual?: string }) => void; onComplete: (result: DrillResult) => void }`
  - `SkillModule = { id: SkillId; title: string; branch: SkillBranch; tagline: string; difficulty: SkillDifficulty; prerequisites: string[]; createInitialItems: () => SkillSeedItem[]; BriefingComponent: ComponentType<BriefingProps>; SandboxComponent: ComponentType<SandboxProps>; DrillComponent: ComponentType<SkillDrillProps> }`
- Produces in `src/core/scheduler.ts`:
  - `initScheduler(): Promise<void>` (initializes `DefaultScheduler({ desiredRetention: 0.9 })` once)
  - `mapAccuracyAndSpeedToGrade(accuracy: number, responseMs: number): Grade` (`< 0.5 -> Rating.Again`, `< 0.85 || responseMs >= 4500 -> Rating.Hard`, `responseMs < 1800 && accuracy === 1 -> Rating.Easy`, else `Rating.Good`)
  - `ensureSkillItems(skillId, seedItems, now?): Promise<FSRSItemRecord[]>`
  - `recordItemReview(skillId, itemId, label, accuracy, responseMs, now?): Promise<FSRSItemRecord>`
  - `getSkillProgress`, `getAllSkillProgress`, `saveDrillResult`, `isSkillUnlocked(skill, allSkills)`, `isSkillMastered(skill, seedItems)`, `getSkillRetention(skillId, seedItems)`, `getNextDueItem`, `resetAllSchedulerData`.

- [ ] **Step 1: Write failing tests in `src/core/scheduler.test.ts`**

```ts
it('maps accuracy and response speed to FSRS Rating grades', () => {
  expect(mapAccuracyAndSpeedToGrade(0, 800)).toBe(Rating.Again);
  expect(mapAccuracyAndSpeedToGrade(0.7, 1200)).toBe(Rating.Hard);
  expect(mapAccuracyAndSpeedToGrade(1, 5200)).toBe(Rating.Hard);
  expect(mapAccuracyAndSpeedToGrade(1, 2500)).toBe(Rating.Good);
  expect(mapAccuracyAndSpeedToGrade(1, 1100)).toBe(Rating.Easy);
});

it('unlocks dependent skill only after prerequisites have completed sessions or mastery', async () => {
  await initScheduler();
  expect(isSkillUnlocked(dependentSkill, allSkills)).toBe(false);
  saveDrillResult({ skillId: 'morse', totalAttempts: 10, correctAttempts: 9, accuracy: 90, bestStreak: 5, durationSeconds: 60, xpEarned: 150, completedAt: Date.now(), items: [] });
  expect(isSkillUnlocked(dependentSkill, allSkills)).toBe(true);
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run src/core/scheduler.test.ts`
Expected: FAIL because `mapAccuracyAndSpeedToGrade`, `initScheduler`, and `isSkillUnlocked` are not exported yet.

- [ ] **Step 3: Implement updated `src/core/types.ts` and `src/core/scheduler.ts`**

Replace the old `BriefingStep`/`BriefingModal` types in `src/core/types.ts` with the strict 3-component `SkillModule` contract (`BriefingComponent`, `SandboxComponent`, `DrillComponent`, `branch`, `tagline`, `difficulty`, `prerequisites`). Update `src/core/scheduler.ts` to wrap `await DefaultScheduler({ desiredRetention: 0.9 })` via a cached singleton `getSchedulerPromise()`, persist `FSRSItemRecord` and `SkillProgress` in `localStorage`, and export `mapAccuracyAndSpeedToGrade` and unlock/retention helpers.

- [ ] **Step 4: Run tests and typecheck on core scheduler**

Run: `npx vitest run src/core/scheduler.test.ts`
Expected: PASS (all scheduler tests green).

---

### Task 3: Web Audio 600Hz ADSR Synthesizer & Key-Timing Engine

**Files:**
- Modify: `src/core/audioEngine.ts`
- Test: `src/core/audioEngine.test.ts`

**Interfaces:**
- Consumes: Browser `AudioContext` and `performance.now()`.
- Produces in `src/core/audioEngine.ts`:
  - `unlockAudio(): Promise<boolean>` — creates/resumes `AudioContext` cleanly on first user gesture.
  - `playTone({ frequency?: 600, durationMs, type?: 'sine', gain?: 0.22 }): void` — 5ms linear attack & 5ms exponential/linear release ramp to prevent clicking.
  - `startKeyPress(frequency?: 600): number` — starts continuous 600Hz oscillator with 5ms attack envelope and records `performance.now()` start timestamp.
  - `endKeyPress(): { durationMs: number }` — ramps gain down over 5ms, stops oscillator cleanly, and returns exact elapsed `performance.now()` duration in ms.
  - `playClick(): void`, `playErrorTone(): void`, `playSuccessTone(): void`, `playTickTone(): void`, `playCompleteTone(): void`, `setMuted(muted: boolean)`, `isMuted(): boolean`.

- [ ] **Step 1: Write failing unit tests in `src/core/audioEngine.test.ts`**

Mock `window.AudioContext` and `performance.now()` to verify:
1. `startKeyPress()` creates a 600Hz `OscillatorNode`, ramps gain over `0.005s` (5ms), and `endKeyPress()` returns elapsed duration (`performance.now()` delta) and schedules a 5ms release before `osc.stop`.
2. Calling `endKeyPress()` when no key is active returns `{ durationMs: 0 }` without throwing.
3. `setMuted(true)` stops any active key press and suppresses `playTone` / `playClick` / `playErrorTone`.

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run src/core/audioEngine.test.ts`
Expected: FAIL (`startKeyPress` / `endKeyPress` not defined).

- [ ] **Step 3: Implement 600Hz 5ms-envelope synthesizer in `src/core/audioEngine.ts`**

Implement `unlockAudio`, `startKeyPress`, `endKeyPress`, `playTone` (default `600Hz`, 5ms attack/release), `playClick`, `playErrorTone`, `playSuccessTone`, `playTickTone`, and `playCompleteTone`.

- [ ] **Step 4: Run test to verify pass**

Run: `npx vitest run src/core/audioEngine.test.ts`
Expected: PASS.

---

### Task 4: Shared 60-Second `DrillWrapper` HUD

**Files:**
- Modify: `src/core/DrillWrapper.tsx`

**Interfaces:**
- Consumes: `SkillModule`, `audioEngine`, `ensureSkillItems`, `recordItemReview`, `saveDrillResult`, `getNextDueItem`.
- Produces: `DrillWrapper({ skill, durationSeconds = 60, onExit, onFinishToWorkspace? })` rendering:
  - Field-manual top HUD bar: Skill title + branch tag, `60s` monospace countdown timer, live accuracy % (`correct / total`), current streak badge, Pause/Resume button, Audio Mute toggle, Exit button.
  - Child `<skill.DrillComponent ... onItemResult={...} onComplete={...} />`.
  - End-of-round summary modal with XP earned, accuracy %, best streak, FSRS review count, **Run Another 60s** button, and **Back to Workspace / Skill Tree** buttons.
  - Guarantees `audioEngine.endKeyPress()` on pause, completion, or unmount, and unlocks audio on button interaction.

- [ ] **Step 1: Refactor `src/core/DrillWrapper.tsx`**

Implement the tactile matte field-manual HUD (crisp slate borders, amber/emerald status indicators, zero purple/neon gradients), wire `onItemResult(itemId, accuracy, responseMs, meta)` to `recordItemReview`, wire `onComplete(result)` (plus automatic 0s timer expiry) to `saveDrillResult`, and verify zero-attempt finish produces `0%` accuracy cleanly.

- [ ] **Step 2: Run typecheck to verify interface alignment**

Run: `npm run typecheck` (expected partial errors only in un-migrated skill/component files until Tasks 5–7 complete).

---

### Task 5: `SkillTree` (Branch Node Map + Roulette) & `SkillWorkspace` (3-Tab Container)

**Files:**
- Modify: `src/components/SkillTree.tsx`
- Create: `src/components/SkillWorkspace.tsx`
- Delete: `src/components/BriefingModal.tsx` (replaced by `SkillWorkspace.tsx` + per-skill `BriefingComponent` per spec)
- Modify: `src/App.tsx`
- Modify: `src/main.tsx`

**Interfaces:**
- Consumes: `SKILL_MODULES` from `src/skills/index.ts`, `initScheduler`, `getAllSkillProgress`, `getSkillRetention`, `isSkillUnlocked`, `isSkillMastered`, `DrillWrapper`.
- Produces:
  - `SkillTree({ skills, onSelectSkill, onLaunchDrillDirect })`: Groups skill nodes into 3 branch columns/rows (`Signals`, `Mental Hacks`, `Fieldcraft`), shows Locked / Unlocked / Mastered states with prerequisite badges, per-skill FSRS retention bar (`0–100%`), total XP & streaks header, and prominent **"Random Side-Quest"** roulette button that cycles across unlocked skills (prioritizing skills with due review items) and launches the chosen skill immediately.
  - `SkillWorkspace({ skill, initialTab?, onBackToTree })`: Tabbed container (`1. Briefing`, `2. Sandbox`, `3. 60s Drill`) rendering `<skill.BriefingComponent />`, `<skill.SandboxComponent />`, or `<DrillWrapper skill={skill} />`.
  - `src/main.tsx`: Awaits `initScheduler()` (with fast render fallback) before mounting `<App />`.

- [ ] **Step 1: Build `src/components/SkillWorkspace.tsx`**

Implement the 3-tab field-manual header (`1. Briefing`, `2. Sandbox`, `3. 60s Drill`), keyboard navigation between tabs (`1`, `2`, `3` when not typing in inputs), and seamless transitions into `DrillWrapper`.

- [ ] **Step 2: Refactor `src/components/SkillTree.tsx`**

Group nodes by `'Signals' | 'Mental Hacks' | 'Fieldcraft'`, display lock state (disabled with prerequisite tooltip if locked), FSRS retention bar, mastery badge, and **Random Side-Quest** roulette button that selects an unlocked skill (preferring due items) and opens it immediately.

- [ ] **Step 3: Wire `src/App.tsx` and `src/main.tsx` and remove `BriefingModal.tsx`**

Connect `SkillTree` -> `SkillWorkspace` (allowing both workspace browsing and direct roulette launch into Drill or Workspace) and initialize `DefaultScheduler` in `main.tsx`.

---

### Task 6: First Complete Skill — Morse Code (`src/skills/morse/`)

**Files:**
- Modify: `src/skills/morse/morseData.ts`
- Create: `src/skills/morse/MorseBriefing.tsx`
- Create: `src/skills/morse/MorseSandbox.tsx`
- Modify: `src/skills/morse/MorseDrill.tsx` (remove old `MorseBriefingInteractive`, adopt new `SkillDrillProps` with `onItemResult` & `onComplete`)
- Modify: `src/skills/morse/index.ts`
- Test: `src/skills/morse/morse.test.ts`

**Interfaces:**
- Produces in `src/skills/morse/morseData.ts`:
  - `KOCH_SEQUENCE`: `['K', 'M', 'R', 'S', 'U', 'A', 'P', 'T', 'L', 'O', ...]` (40 chars)
  - `WPM_20_DIT_MS = 60`, `WPM_20_DAH_MS = 180`, `INTRA_CHAR_GAP_MS = 60`
  - `getFarnsworthGaps(farnsworthWpm: number): { charGapMs: number; wordGapMs: number }` (standard Farnsworth spacing formula at 20 WPM character speed)
  - `encodeTextToMorse(text: string): string` & `decodeMorsePattern(pattern: string): string | null`
  - `getKochLevel(): number` & `recordKochAccuracy(accuracyPct: number): { level: number; unlockedNewChar: string | null }` (persisted in `localStorage`; starts at `2` (`K`, `M`) and increments by 1 up to 40 whenever drill accuracy `>= 90%`)
- Produces:
  - `MorseBriefing`: 30-second visual rhythm breakdown comparing `dit` (1 unit = 60ms) vs `dah` (3 units = 180ms) with interactive playable 600Hz audio buttons and live Farnsworth spacing demo.
  - `MorseSandbox`: Two-way no-fail playground — (A) type any text to play & animate its live Morse pulse at 20 WPM + adjustable Farnsworth spacing, and (B) tap the physical telegraph key (`Spacebar` or touch/pointer pad) using `audioEngine.startKeyPress(600)` / `endKeyPress()` to decode live characters into a ticker tape.
  - `MorseDrill`: 60-second audio-and-tap reflex challenge mixing **Decode Audio** (hear 20 WPM 600Hz letter -> tap/type letter) and **Transmit Key** (see target letter -> key `dit`/`dah` with straight key), scoring each item via `onItemResult(itemId, accuracy, responseMs)`, advancing Koch unlock at `>= 90%`, and calling `onComplete` if user finishes early.

- [ ] **Step 1: Write failing tests in `src/skills/morse/morse.test.ts`**

Test:
1. `KOCH_SEQUENCE.slice(0, 2)` is `['K', 'M']` followed by `R, S, U, A, P, T, L, O`.
2. `getFarnsworthGaps(10)` returns longer `charGapMs` and `wordGapMs` than `getFarnsworthGaps(20)` while `WPM_20_DIT_MS` stays `60`.
3. `encodeTextToMorse('KM')` returns `'-.- --'` and `decodeMorsePattern('-.-')` returns `'K'`.
4. `recordKochAccuracy(89)` keeps Koch level at `2`; `recordKochAccuracy(90)` unlocks level `3` (`R`).

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run src/skills/morse/morse.test.ts`
Expected: FAIL (`getFarnsworthGaps` / `recordKochAccuracy` not exported).

- [ ] **Step 3: Implement `morseData.ts`, `MorseBriefing.tsx`, `MorseSandbox.tsx`, `MorseDrill.tsx`, and `morse/index.ts`**

Implement all Koch & Farnsworth timing helpers, 600Hz audio playback with 5ms envelopes, tactile physical key-press telegraph key (`onPointerDown` / `onPointerUp` / `onPointerCancel` + `Spacebar` ignoring text inputs), and register `morseSkill` under `branch: 'Signals'`, `difficulty: 1`, `prerequisites: []`.

- [ ] **Step 4: Run Morse tests**

Run: `npx vitest run src/skills/morse/morse.test.ts`
Expected: PASS.

---

### Task 7: Adapt Existing Skills (`nato`, `binaryFingers`, `doomsday`) to New `SkillModule` & Register in `src/skills/index.ts`

**Files:**
- Modify: `src/skills/nato/NatoDrill.tsx`, `src/skills/nato/index.ts` (branch `'Fieldcraft'`, difficulty `1`, prerequisites `[]`, split into `BriefingComponent`, `SandboxComponent`, `DrillComponent`)
- Modify: `src/skills/binaryFingers/BinaryFingersDrill.tsx`, `src/skills/binaryFingers/index.ts` (branch `'Mental Hacks'`, difficulty `1`, prerequisites `[]`, split into `BriefingComponent`, `SandboxComponent`, `DrillComponent` with matte tactile SVG styling — no purple gradients)
- Modify: `src/skills/doomsday/DoomsdayDrill.tsx`, `src/skills/doomsday/index.ts` (branch `'Mental Hacks'`, difficulty `2`, prerequisites `['binaryFingers']`, split into `BriefingComponent`, `SandboxComponent`, `DrillComponent`)
- Modify: `src/skills/index.ts`
- Modify: `src/skills/skills.test.tsx`

**Interfaces:**
- Produces: Cleanly registered `SKILL_MODULES` in `src/skills/index.ts` spanning all three branches (`Signals`, `Mental Hacks`, `Fieldcraft`) where every module implements `BriefingComponent`, `SandboxComponent`, and `DrillComponent` and uses the field-manual visual palette.

- [ ] **Step 1: Upgrade `nato`, `binaryFingers`, and `doomsday` to the 3-component `SkillModule` contract**

Ensure every skill has a genuine 30s `BriefingComponent`, no-fail `SandboxComponent`, and 60s `DrillComponent` calling `onItemResult(itemId, accuracy, responseMs)`, with matte field-manual colors (amber/emerald/cyan/slate, zero purple gradients).

- [ ] **Step 2: Update `src/skills/skills.test.tsx` to verify SkillTree branches, SkillWorkspace tabs, and Morse Sandbox/Briefing**

Verify rendering of all 3 branch headings (`Signals`, `Mental Hacks`, `Fieldcraft`), Random Side-Quest button, switching between `Briefing`, `Sandbox`, and `60s Drill` tabs, and all domain math checks.

- [ ] **Step 3: Run full verification suite**

Run: `npm run typecheck && npm test && npm run build`
Expected: 0 TypeScript errors, all Vitest suites pass, `vite build` succeeds cleanly.

---

### Task 8: Browser Preview Verification & GitHub Push

**Files:**
- Verify: `dist/` static build and live Vite dev server in browser subagent.

- [ ] **Step 1: Start Vite dev server and test in browser preview**

Start `npm run dev` on localhost, open in browser, inspect field-manual UI, test switching between `Briefing`, `Sandbox` (type text + tap telegraph key), `60s Drill`, and **Random Side-Quest** roulette button, verifying zero console/runtime errors.

- [ ] **Step 2: Final test & build check, commit, and push to `origin main`**

Run: `npm run typecheck && npm test && npm run build`
Commit all changes and `git push origin main`.
