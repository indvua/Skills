import type { ComponentType } from 'react';
import type { Grade, ScheduleStatus, State } from 'ts-fsrs';

export type SkillId =
  | 'morse'
  | 'doomsday'
  | 'nato'
  | 'binaryFingers'
  | 'braille'
  | 'resistor'
  | 'speedMath'
  | 'caesar'
  | 'unitShortcuts'
  | 'urlXray'
  | 'cprCadence'
  | 'hotkeys'
  | 'subnetCidr';

export type SkillBranch =
  | 'Signals'
  | 'Mental Hacks'
  | 'Tech Craft'
  | 'Fieldcraft';

export interface FSRSCardData {
  dueAt: string;
  lastReviewAt: string | null;
  stability: number;
  stabilityFast: number;
  difficulty: number;
  state: State;
  scheduleStatus: ScheduleStatus;
  reps: number;
  lapses: number;
  learningStep: number;
  scheduledDays: number;
}

export interface FSRSItemRecord {
  itemId: string;
  skillId: SkillId;
  label: string;
  card: FSRSCardData;
  totalReviews: number;
  correctReviews: number;
}

export interface DrillResult {
  skillId: SkillId;
  itemId: string;
  prompt: string;
  expected: string;
  actual: string;
  correct: boolean;
  responseTimeMs: number;
  rating?: Grade;
  timestamp: number;
}

export interface DrillSessionSummary {
  skillId: SkillId;
  durationSeconds: number;
  totalAttempts: number;
  correctAttempts: number;
  accuracy: number;
  bestStreak: number;
  xpEarned: number;
  completedAt: number;
  results: DrillResult[];
}

export interface SkillProgress {
  skillId: SkillId;
  xp: number;
  sessionsCompleted: number;
  bestStreak: number;
  bestAccuracy: number;
  lastPracticedAt: number | null;
}

export interface SkillMasteryStats {
  totalItems: number;
  dueCount: number;
  masteredCount: number;
  learningCount: number;
  newCount: number;
  avgRetrievability: number;
}

export interface SkillSeedItem {
  itemId: string;
  label: string;
}

export interface SkillBriefingProps {
  onStartDrill: () => void;
}

export interface SkillDrillProps {
  isPaused: boolean;
  timeRemaining: number;
  streak: number;
  scheduledItems: FSRSItemRecord[];
  nextDueItem: FSRSItemRecord | null;
  onRecordResult: (result: Omit<DrillResult, 'skillId' | 'timestamp'>) => void;
}

export interface SkillModule {
  id: SkillId;
  code: string;
  title: string;
  subtitle: string;
  teaches: string;
  branch: SkillBranch;
  prerequisites: SkillId[];
  /** Percentage coordinates (0-100) for the orthogonal SVG schematic */
  position: { x: number; y: number };
  createInitialItems: () => SkillSeedItem[];
  BriefingComponent: ComponentType<SkillBriefingProps>;
  DrillComponent: ComponentType<SkillDrillProps>;
}
