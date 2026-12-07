import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { signalsSkills } from '../branchSignals';
import {
  convertTimezone,
  format12h,
  format24h,
  generateUtcDrillQuestion,
  UTC_SEED_SPECS,
  UTC_ZONES,
} from './utcClockData';
import {
  UtcClockBriefing,
  UtcClockDrill,
  UtcClockSandbox,
} from './UtcClockView';
import { utcClockSkill } from './index';

describe('utcClock (SIG-08) skill module', () => {
  it('preserves existing signalsSkills exports and appends utcClockSkill', () => {
    expect(signalsSkills.length).toBeGreaterThanOrEqual(6);
    expect(signalsSkills.map((s) => s.id)).toContain('utcClock');
    expect(utcClockSkill.code).toBe('SIG-08');
    expect(utcClockSkill.branch).toBe('Signals');
    expect(utcClockSkill.teaches).toBe(
      'Read 24-hour military time fluently and convert global UTC timezones without missing flights or meetings.'
    );
  });

  it('converts 24h/12h and UTC-8..UTC+9 timezones with day rollovers', () => {
    expect(UTC_ZONES).toHaveLength(18);
    expect(format12h(0, 15).label).toBe('12:15 AM');
    expect(format12h(12, 0).label).toBe('12:00 PM');
    expect(format12h(19, 45).label).toBe('7:45 PM');
    expect(format24h(23, 30)).toBe('23:30');

    // NYC UTC-5 21:00 -> Tokyo UTC+9 (+14h) => 11:00 (+1 DAY)
    const nextDay = convertTimezone(21, 0, -5, 9);
    expect(nextDay).toEqual({ hour: 11, minute: 0, dayShift: 1, deltaHours: 14 });

    // Tokyo UTC+9 03:30 -> LA UTC-8 (-17h) => 10:30 (-1 DAY)
    const prevDay = convertTimezone(3, 30, 9, -8);
    expect(prevDay).toEqual({ hour: 10, minute: 30, dayShift: -1, deltaHours: -17 });
  });

  it('generates 4 unique choices including expected for every seed spec', () => {
    for (const spec of UTC_SEED_SPECS) {
      const q = generateUtcDrillQuestion(spec.itemId);
      expect(q.choices).toHaveLength(4);
      expect(new Set(q.choices).size).toBe(4);
      expect(q.choices).toContain(q.expected);
    }
  });

  it('renders Briefing, Sandbox, and Drill with keyboard & pointer interaction', () => {
    const onStartDrill = vi.fn();
    const { unmount } = render(<UtcClockBriefing onStartDrill={onStartDrill} />);
    expect(screen.getAllByText('17:30').length).toBeGreaterThanOrEqual(1);
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getAllByText('18:30').length).toBeGreaterThanOrEqual(1);
    unmount();

    const sb = render(<UtcClockSandbox onStartDrill={onStartDrill} />);
    expect(screen.getByText('UTC+9')).toBeTruthy();
    fireEvent.keyDown(window, { key: '[' });
    expect(screen.getByText('UTC+8')).toBeTruthy();
    sb.unmount();

    const onRecordResult = vi.fn();
    render(
      <UtcClockDrill
        isPaused={false}
        timeRemaining={60}
        streak={0}
        scheduledItems={[]}
        nextDueItem={null}
        onRecordResult={onRecordResult}
      />
    );
    fireEvent.keyDown(window, { key: '1' });
    expect(onRecordResult).toHaveBeenCalledTimes(1);
  });

  it('ignores keyboard drill input when paused', () => {
    const onRecordResult = vi.fn();
    render(
      <UtcClockDrill
        isPaused={true}
        timeRemaining={60}
        streak={0}
        scheduledItems={[]}
        nextDueItem={null}
        onRecordResult={onRecordResult}
      />
    );
    fireEvent.keyDown(window, { key: '1' });
    expect(onRecordResult).not.toHaveBeenCalled();
  });
});
