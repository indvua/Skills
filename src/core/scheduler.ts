import { dateChrono, defineScheduler, Rating, State, type Grade } from 'ts-fsrs';
import {
  schedulerDesiredRetentionMiddleware,
  schedulerLearningStepsMiddleware,
  schedulerMaximumIntervalMiddleware,
  schedulerMonotonicIntervalMiddleware,
  schedulerScheduledDaysMiddleware,
  schedulerStatsMiddleware,
} from 'ts-fsrs/middlewares';
import { FSRS7_DEFAULT_WEIGHTS, FSRS7Model } from 'ts-fsrs/models/fsrs-7';
import type {
  DrillSessionSummary,
  FSRSCardData,
  FSRSItemRecord,
  SkillId,
  SkillMasteryStats,
  SkillProgress,
  SkillSeedItem,
} from './types';

const ITEMS_STORAGE_KEY = 'skills_app_fsrs_items_v1';
const PROGRESS_STORAGE_KEY = 'skills_app_progress_v1';

const schedulerDefinition = defineScheduler({
  model: FSRS7Model,
  chrono: dateChrono,
})
  .use(schedulerDesiredRetentionMiddleware)
  .use(schedulerStatsMiddleware)
  .use(schedulerScheduledDaysMiddleware)
  .use(schedulerLearningStepsMiddleware)
  .use(schedulerMaximumIntervalMiddleware)
  .use(schedulerMonotonicIntervalMiddleware);

export const fsrsScheduler = schedulerDefinition.create({
  config: {
    weights: FSRS7_DEFAULT_WEIGHTS,
    desiredRetention: 0.9,
    enableShortTerm: true,
    learningSteps: ['1m', '10m'],
    relearningSteps: ['10m'],
    graduatingInterval: 1,
    allowModelOverride: true,
    maximumInterval: 36500,
    fractionalDays: true,
  },
});

type SchedulerCard = ReturnType<typeof fsrsScheduler.newCard>;

function serializeCard(card: SchedulerCard): FSRSCardData {
  return {
    dueAt: card.dueAt.toISOString(),
    lastReviewAt: card.lastReviewAt ? card.lastReviewAt.toISOString() : null,
    stability: card.stability,
    stabilityFast: card.stabilityFast,
    difficulty: card.difficulty,
    state: card.state,
    scheduleStatus: card.scheduleStatus,
    reps: card.reps,
    lapses: card.lapses,
    learningStep: card.learningStep,
    scheduledDays: card.scheduledDays,
  };
}

function deserializeCard(data: FSRSCardData): SchedulerCard {
  return {
    dueAt: new Date(data.dueAt),
    lastReviewAt: data.lastReviewAt ? new Date(data.lastReviewAt) : null,
    stability: data.stability,
    stabilityFast: data.stabilityFast,
    difficulty: data.difficulty,
    state: data.state,
    scheduleStatus: data.scheduleStatus,
    reps: data.reps,
    lapses: data.lapses,
    learningStep: data.learningStep,
    scheduledDays: data.scheduledDays,
  };
}

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or private mode storage errors
  }
}

type ItemsStore = Record<string, FSRSItemRecord>;
type ProgressStore = Partial<Record<SkillId, SkillProgress>>;

function makeCompositeKey(skillId: SkillId, itemId: string): string {
  return `${skillId}::${itemId}`;
}

export function loadAllItems(): ItemsStore {
  return safeReadJson<ItemsStore>(ITEMS_STORAGE_KEY, {});
}

function saveAllItems(store: ItemsStore): void {
  safeWriteJson(ITEMS_STORAGE_KEY, store);
}

export function ensureSkillItems(
  skillId: SkillId,
  seedItems: SkillSeedItem[],
  now: Date = new Date()
): FSRSItemRecord[] {
  const store = loadAllItems();
  let mutated = false;

  for (const seed of seedItems) {
    const key = makeCompositeKey(skillId, seed.itemId);
    if (!store[key]) {
      const freshCard = fsrsScheduler.newCard({ now });
      store[key] = {
        itemId: seed.itemId,
        skillId,
        label: seed.label,
        card: serializeCard(freshCard),
        totalReviews: 0,
        correctReviews: 0,
      };
      mutated = true;
    }
  }

  if (mutated) {
    saveAllItems(store);
  }

  return seedItems.map((seed) => store[makeCompositeKey(skillId, seed.itemId)]);
}

export function getSkillItems(skillId: SkillId): FSRSItemRecord[] {
  const store = loadAllItems();
  return Object.values(store).filter((record) => record.skillId === skillId);
}

export function deriveGrade(correct: boolean, responseTimeMs: number): Grade {
  if (!correct) return Rating.Again;
  if (responseTimeMs < 2000) return Rating.Easy;
  if (responseTimeMs < 5000) return Rating.Good;
  return Rating.Hard;
}

export function recordItemReview(
  skillId: SkillId,
  itemId: string,
  label: string,
  correct: boolean,
  responseTimeMs: number,
  explicitGrade?: Grade,
  now: Date = new Date()
): FSRSItemRecord {
  const store = loadAllItems();
  const key = makeCompositeKey(skillId, itemId);
  const existing = store[key];

  const baseCard: SchedulerCard = existing
    ? deserializeCard(existing.card)
    : fsrsScheduler.newCard({ now });

  const grade = explicitGrade ?? deriveGrade(correct, responseTimeMs);
  const reviewResult = fsrsScheduler.review({
    card: baseCard,
    grade,
    now,
  });

  const updated: FSRSItemRecord = {
    itemId,
    skillId,
    label: existing?.label ?? label,
    card: serializeCard(reviewResult.card),
    totalReviews: (existing?.totalReviews ?? 0) + 1,
    correctReviews: (existing?.correctReviews ?? 0) + (correct ? 1 : 0),
  };

  store[key] = updated;
  saveAllItems(store);
  return updated;
}

export function getNextDueItem(
  items: FSRSItemRecord[],
  now: Date = new Date()
): FSRSItemRecord | null {
  if (items.length === 0) return null;
  const nowMs = now.getTime();

  const sorted = [...items].sort((a, b) => {
    const aDue = new Date(a.card.dueAt).getTime();
    const bDue = new Date(b.card.dueAt).getTime();
    const aIsDue = aDue <= nowMs;
    const bIsDue = bDue <= nowMs;

    if (aIsDue !== bIsDue) return aIsDue ? -1 : 1;
    if (aDue !== bDue) return aDue - bDue;
    return a.totalReviews - b.totalReviews;
  });

  return sorted[0];
}

export function getCardRetrievability(
  record: FSRSItemRecord,
  now: Date = new Date()
): number {
  if (record.card.state === State.New || !record.card.lastReviewAt) {
    return 0;
  }
  const lastReview = new Date(record.card.lastReviewAt);
  const elapsedDays = Math.max(
    0,
    fsrsScheduler.chrono.difference(lastReview, now)
  );
  return fsrsScheduler.model.forgettingCurve(
    {
      stability: record.card.stability,
      stabilityFast: record.card.stabilityFast,
      difficulty: record.card.difficulty,
    },
    elapsedDays
  );
}

export function getSkillMasteryStats(
  skillId: SkillId,
  seedItems: SkillSeedItem[],
  now: Date = new Date()
): SkillMasteryStats {
  const items = ensureSkillItems(skillId, seedItems, now);
  const nowMs = now.getTime();

  let dueCount = 0;
  let masteredCount = 0;
  let learningCount = 0;
  let newCount = 0;
  let retrievabilitySum = 0;

  for (const item of items) {
    const dueMs = new Date(item.card.dueAt).getTime();
    if (dueMs <= nowMs) {
      dueCount += 1;
    }

    if (item.card.state === State.New) {
      newCount += 1;
    } else if (item.card.state === State.Review && item.card.stability >= 3) {
      masteredCount += 1;
    } else {
      learningCount += 1;
    }

    retrievabilitySum += getCardRetrievability(item, now);
  }

  return {
    totalItems: items.length,
    dueCount,
    masteredCount,
    learningCount,
    newCount,
    avgRetrievability: items.length > 0 ? retrievabilitySum / items.length : 0,
  };
}

export function getSkillProgress(skillId: SkillId): SkillProgress {
  const store = safeReadJson<ProgressStore>(PROGRESS_STORAGE_KEY, {});
  return (
    store[skillId] ?? {
      skillId,
      xp: 0,
      sessionsCompleted: 0,
      bestStreak: 0,
      bestAccuracy: 0,
      lastPracticedAt: null,
    }
  );
}

export function getAllSkillProgress(): Record<SkillId, SkillProgress> {
  return {
    morse: getSkillProgress('morse'),
    doomsday: getSkillProgress('doomsday'),
    nato: getSkillProgress('nato'),
    binaryFingers: getSkillProgress('binaryFingers'),
    braille: getSkillProgress('braille'),
    resistor: getSkillProgress('resistor'),
    speedMath: getSkillProgress('speedMath'),
    caesar: getSkillProgress('caesar'),
    unitShortcuts: getSkillProgress('unitShortcuts'),
    urlXray: getSkillProgress('urlXray'),
    cprCadence: getSkillProgress('cprCadence'),
    hotkeys: getSkillProgress('hotkeys'),
    subnetCidr: getSkillProgress('subnetCidr'),
  };
}

export function saveSessionSummary(summary: DrillSessionSummary): SkillProgress {
  const store = safeReadJson<ProgressStore>(PROGRESS_STORAGE_KEY, {});
  const prev = getSkillProgress(summary.skillId);

  const next: SkillProgress = {
    skillId: summary.skillId,
    xp: prev.xp + summary.xpEarned,
    sessionsCompleted: prev.sessionsCompleted + 1,
    bestStreak: Math.max(prev.bestStreak, summary.bestStreak),
    bestAccuracy: Math.max(prev.bestAccuracy, summary.accuracy),
    lastPracticedAt: summary.completedAt,
  };

  store[summary.skillId] = next;
  safeWriteJson(PROGRESS_STORAGE_KEY, store);
  return next;
}

export function resetAllSchedulerData(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(ITEMS_STORAGE_KEY);
    window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
