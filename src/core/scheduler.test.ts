import { beforeEach, describe, expect, it } from 'vitest';
import {
  ensureSkillItems,
  getNextDueItem,
  getSkillMasteryStats,
  getSkillProgress,
  recordItemReview,
  resetAllSchedulerData,
  saveSessionSummary,
} from './scheduler';

describe('FSRS scheduler & localStorage persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetAllSchedulerData();
  });

  it('initializes and persists seed items for a skill', () => {
    const now = new Date('2026-06-01T12:00:00.000Z');
    const items = ensureSkillItems(
      'morse',
      [
        { itemId: 'morse_K', label: 'K' },
        { itemId: 'morse_M', label: 'M' },
      ],
      now
    );

    expect(items).toHaveLength(2);
    expect(items[0].totalReviews).toBe(0);
    expect(items[0].card.reps).toBe(0);
  });

  it('records reviews, updates FSRS intervals, and tracks due stats', () => {
    const now = new Date('2026-06-01T12:00:00.000Z');
    const seeded = ensureSkillItems(
      'nato',
      [
        { itemId: 'nato_A', label: 'A — Alfa' },
        { itemId: 'nato_B', label: 'B — Bravo' },
      ],
      now
    );

    const updatedA = recordItemReview('nato', 'nato_A', 'A', true, 1200, undefined, now);
    expect(updatedA.totalReviews).toBe(1);
    expect(updatedA.correctReviews).toBe(1);
    expect(new Date(updatedA.card.dueAt).getTime()).toBeGreaterThan(now.getTime());

    const reloaded = ensureSkillItems(
      'nato',
      [
        { itemId: 'nato_A', label: 'A — Alfa' },
        { itemId: 'nato_B', label: 'B — Bravo' },
      ],
      now
    );
    const nextDue = getNextDueItem(reloaded, now);
    expect(nextDue?.itemId).toBe('nato_B');

    const stats = getSkillMasteryStats(
      'nato',
      [
        { itemId: 'nato_A', label: 'A — Alfa' },
        { itemId: 'nato_B', label: 'B — Bravo' },
      ],
      now
    );
    expect(stats.totalItems).toBe(2);
    expect(stats.dueCount).toBe(1);
    expect(seeded[0].itemId).toBe('nato_A');
  });

  it('saves drill session summaries and accumulates XP', () => {
    saveSessionSummary({
      skillId: 'doomsday',
      durationSeconds: 60,
      totalAttempts: 10,
      correctAttempts: 9,
      accuracy: 90,
      bestStreak: 6,
      xpEarned: 190,
      completedAt: Date.now(),
      results: [],
    });

    const prog = getSkillProgress('doomsday');
    expect(prog.xp).toBe(190);
    expect(prog.bestStreak).toBe(6);
    expect(prog.bestAccuracy).toBe(90);
    expect(prog.sessionsCompleted).toBe(1);
  });
});
