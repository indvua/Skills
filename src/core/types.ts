import type { ComponentType } from 'react';
import type { Grade, ScheduleStatus, State } from 'ts-fsrs';

export type SkillId = 'morse' | 'doomsday' | 'nato' | 'binaryFingers';

export type SkillCategory = 'Signal' | 'Temporal' | 'Comms' | 'Compute';

export type AccentColor = 'cyan' | 'amber' | 'emerald' | 'violet';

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

export interface BriefingStep {
  title: string;
  summary: string;
  example?: string;
  tip?: string;
}

export interface SkillSeedItem {
  itemId: string;
  label: string;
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
  title: string;
  subtitle: string;
  category: SkillCategory;
  accentColor: AccentColor;
  description: string;
  prerequisites: SkillId[];
  /** Percentage coordinates (0-100) for placing the node on the SkillTree graph */
  position: { x: number; y: number };
  estimatedBriefingSec: number;
  briefingSteps: BriefingStep[];
  createInitialItems: () => SkillSeedItem[];
  BriefingInteractive?: ComponentType;
  DrillComponent: ComponentType<SkillDrillProps>;
}
