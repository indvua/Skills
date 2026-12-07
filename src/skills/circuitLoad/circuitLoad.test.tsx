import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { circuitLoadSkill } from './index';
import {
  APPLIANCES,
  CIRCUIT_DRILL_CASES,
  calcAmps,
  calcRuntimeHours,
  calcSafeContinuousAmps,
  createCircuitLoadSeedItems,
  formatRuntimeHours,
} from './circuitLoadData';
import {
  CircuitLoadBriefing,
  CircuitLoadDrill,
  CircuitLoadSandbox,
} from './CircuitLoadView';

afterEach(() => {
  cleanup();
});

describe('FLD-06 circuitLoad domain & UI', () => {
  it('calculates amps, 80% safe continuous limits, and battery runtime accurately', () => {
    expect(calcAmps(1800, 120)).toBe(15);
    expect(calcAmps(1500, 120)).toBe(12.5);
    expect(calcAmps(2400, 240)).toBe(10);
    expect(calcSafeContinuousAmps(15)).toBe(12);
    expect(calcSafeContinuousAmps(20)).toBe(16);
    expect(calcRuntimeHours(500, 200)).toBe(2.5);
    expect(formatRuntimeHours(2.5)).toBe('2h 30m');
    expect(APPLIANCES.length).toBe(8);
    expect(createCircuitLoadSeedItems()).toHaveLength(CIRCUIT_DRILL_CASES.length);
    expect(circuitLoadSkill.id).toBe('circuitLoad');
    expect(circuitLoadSkill.code).toBe('FLD-06');
    expect(circuitLoadSkill.branch).toBe('Fieldcraft');
    expect(circuitLoadSkill.teaches).toBe(
      'Calculate appliance power draw, battery runtime, and safe circuit limits so you never overload an outlet.'
    );
  });

  it('toggles appliances in Briefing and trips breaker when overloaded above 15A', () => {
    const onStartDrill = vi.fn();
    render(<CircuitLoadBriefing onStartDrill={onStartDrill} />);

    // Default load: PC + Monitor (480W) + Mini Fridge (180W) = 660W = 5.5A
    expect(screen.getByText('5.5 A')).toBeTruthy();
    expect(screen.getByText('STATUS: NOMINAL')).toBeTruthy();

    // Turn on Space Heater (1500W) -> 2160W = 18.0A > 15A -> TRIPS
    fireEvent.click(screen.getByText(/Space Heater/i));
    expect(screen.getByText('18.0 A')).toBeTruthy();
    expect(screen.getByText('STATUS: TRIPPED')).toBeTruthy();

    // Switch to 20A breaker -> 18.0A <= 20A (90% > 80%) -> LATCHED PEAK
    fireEvent.click(screen.getByText('20A BREAKER'));
    expect(screen.getByText('STATUS: >80% PEAK')).toBeTruthy();

    // Keyboard shortcut 'r' resets or keeps latched
    fireEvent.keyDown(window, { key: '1' }); // Toggle Hair Dryer (+1800W -> 33A > 20A -> TRIPS)
    expect(screen.getByText('STATUS: TRIPPED')).toBeTruthy();
  });

  it('supports battery runtime tab in Sandbox', () => {
    render(<CircuitLoadSandbox onStartDrill={vi.fn()} />);
    fireEvent.click(screen.getByText('BATTERY RUNTIME (Wh / W)'));
    expect(screen.getAllByText('500 Wh').length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByText('2400Wh Bank'));
    expect(screen.getAllByText('2400 Wh').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('20h 00m')).toBeTruthy();
  });

  it('grades numeric answers via keyboard and keypad in Drill', () => {
    const onRecordResult = vi.fn();
    const firstCase = CIRCUIT_DRILL_CASES[0]; // 1500W @ 120V -> 12.5A
    render(
      <CircuitLoadDrill
        isPaused={false}
        timeRemaining={60}
        streak={0}
        scheduledItems={[]}
        nextDueItem={{
          itemId: firstCase.itemId,
          skillId: 'circuitLoad',
          label: firstCase.label,
          card: {} as never,
          totalReviews: 0,
          correctReviews: 0,
        }}
        onRecordResult={onRecordResult}
      />
    );

    fireEvent.keyDown(window, { key: '1' });
    fireEvent.keyDown(window, { key: '2' });
    fireEvent.keyDown(window, { key: '.' });
    fireEvent.keyDown(window, { key: '5' });
    fireEvent.keyDown(window, { key: 'Enter' });

    expect(onRecordResult).toHaveBeenCalledTimes(1);
    expect(onRecordResult.mock.calls[0][0]).toMatchObject({
      itemId: firstCase.itemId,
      correct: true,
      actual: '12.5A',
    });
  });

  it('grades breaker trip checks via keyboard shortcuts', () => {
    const onRecordResult = vi.fn();
    const tripCase = CIRCUIT_DRILL_CASES.find((c) => c.kind === 'trip')!;
    render(
      <CircuitLoadDrill
        isPaused={false}
        timeRemaining={60}
        streak={0}
        scheduledItems={[]}
        nextDueItem={{
          itemId: tripCase.itemId,
          skillId: 'circuitLoad',
          label: tripCase.label,
          card: {} as never,
          totalReviews: 0,
          correctReviews: 0,
        }}
        onRecordResult={onRecordResult}
      />
    );

    fireEvent.keyDown(window, { key: 't' });
    expect(onRecordResult).toHaveBeenCalledTimes(1);
    expect(onRecordResult.mock.calls[0][0]).toMatchObject({
      itemId: tripCase.itemId,
      correct: true,
      actual: 'TRIPS',
    });
  });
});
