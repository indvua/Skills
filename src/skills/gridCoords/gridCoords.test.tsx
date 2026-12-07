import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { gridCoordsSkill } from './index';
import {
  clampGridPoint,
  formatSixDigit,
  GRID_DRILL_CASES,
  gridBearingDeg,
  gridDistanceMeters,
  groundMetersToMapCm,
  mapCmToGroundMeters,
  parseSixDigit,
} from './gridCoordsData';
import {
  GridCoordsBriefing,
  GridCoordsDrill,
  GridCoordsSandbox,
} from './GridCoordsView';

afterEach(() => {
  cleanup();
});

describe('FLD-07 gridCoords domain & UI', () => {
  it('computes 6-digit grids, distances, bearings, and 1:25k / 1:50k map scales accurately', () => {
    expect(formatSixDigit({ e: 437, n: 194 })).toBe('437 194');
    expect(parseSixDigit('437194')).toEqual({ e: 437, n: 194 });
    expect(clampGridPoint({ e: 400, n: 250 })).toEqual({ e: 420, n: 209 });
    expect(mapCmToGroundMeters(4, 25000)).toBe(1000);
    expect(mapCmToGroundMeters(3, 50000)).toBe(1500);
    expect(groundMetersToMapCm(1000, 25000)).toBe(4);
    expect(groundMetersToMapCm(1000, 50000)).toBe(2);
    expect(gridDistanceMeters({ e: 420, n: 180 }, { e: 423, n: 184 })).toBe(500);
    expect(gridBearingDeg({ e: 420, n: 180 }, { e: 430, n: 180 })).toBe(90);
    expect(gridCoordsSkill.id).toBe('gridCoords');
    expect(gridCoordsSkill.code).toBe('FLD-07');
    expect(gridCoordsSkill.branch).toBe('Fieldcraft');
    expect(gridCoordsSkill.teaches).toBe(
      'Read topographic grid coordinates and measure real ground distance on any paper or offline map.'
    );
  });

  it('navigates 6-digit grid and scale ruler in Briefing with keyboard and buttons', () => {
    render(<GridCoordsBriefing onStartDrill={vi.fn()} />);
    expect(screen.getByText('GRID 437 194')).toBeTruthy();
    expect(screen.getByText('GROUND: 1000 m (1.00 km)')).toBeTruthy();

    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    expect(screen.getByText('GRID 438 195')).toBeTruthy();

    fireEvent.click(screen.getByText('1:50,000'));
    expect(screen.getByText('GROUND: 2000 m (2.00 km)')).toBeTruthy();
  });

  it('computes dual-waypoint route span in Sandbox', () => {
    render(<GridCoordsSandbox onStartDrill={vi.fn()} />);
    expect(screen.getByText('424 186')).toBeTruthy();
    expect(screen.getByText('444 201')).toBeTruthy();
    // 20 tenths East (2000m), 15 tenths North (1500m) -> 2500m (3-4-5 triangle!)
    expect(screen.getByText('2500 m (2.50 km)')).toBeTruthy();
    expect(screen.getByText('10.0 cm')).toBeTruthy();
  });

  it('grades grid plot drills via keyboard arrows + Enter', () => {
    const onRecordResult = vi.fn();
    const plotCase = GRID_DRILL_CASES.find((c) => c.kind === 'plot')!; // 437 194 from 420 180
    render(
      <GridCoordsDrill
        isPaused={false}
        timeRemaining={60}
        streak={0}
        scheduledItems={[]}
        nextDueItem={{
          itemId: plotCase.itemId,
          skillId: 'gridCoords',
          label: plotCase.label,
          card: {} as never,
          totalReviews: 0,
          correctReviews: 0,
        }}
        onRecordResult={onRecordResult}
      />
    );

    // Move +17 East (3*5 + 2) and +14 North (3*5 - 1)
    for (let i = 0; i < 3; i += 1) {
      fireEvent.keyDown(window, { key: 'ArrowRight', shiftKey: true });
      fireEvent.keyDown(window, { key: 'ArrowUp', shiftKey: true });
    }
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: 'ArrowDown' });
    fireEvent.keyDown(window, { key: 'Enter' });

    expect(onRecordResult).toHaveBeenCalledTimes(1);
    expect(onRecordResult.mock.calls[0][0]).toMatchObject({
      itemId: plotCase.itemId,
      correct: true,
      actual: '437 194',
    });
  });

  it('grades 6-digit read and map-scale distance drills via keyboard', () => {
    const onRecordResult = vi.fn();
    const readCase = GRID_DRILL_CASES.find((c) => c.kind === 'read')!; // 425 195
    render(
      <GridCoordsDrill
        isPaused={false}
        timeRemaining={60}
        streak={0}
        scheduledItems={[]}
        nextDueItem={{
          itemId: readCase.itemId,
          skillId: 'gridCoords',
          label: readCase.label,
          card: {} as never,
          totalReviews: 0,
          correctReviews: 0,
        }}
        onRecordResult={onRecordResult}
      />
    );

    for (const ch of '425195') {
      fireEvent.keyDown(window, { key: ch });
    }
    fireEvent.keyDown(window, { key: 'Enter' });

    expect(onRecordResult).toHaveBeenCalledTimes(1);
    expect(onRecordResult.mock.calls[0][0]).toMatchObject({
      itemId: readCase.itemId,
      correct: true,
      actual: '425 195',
    });

    cleanup();
    const onDistanceResult = vi.fn();
    const distCase = GRID_DRILL_CASES.find((c) => c.kind === 'distance')!; // 4cm @ 1:25k = 1000m
    render(
      <GridCoordsDrill
        isPaused={false}
        timeRemaining={60}
        streak={0}
        scheduledItems={[]}
        nextDueItem={{
          itemId: distCase.itemId,
          skillId: 'gridCoords',
          label: distCase.label,
          card: {} as never,
          totalReviews: 0,
          correctReviews: 0,
        }}
        onRecordResult={onDistanceResult}
      />
    );

    for (const ch of '1000') {
      fireEvent.keyDown(window, { key: ch });
    }
    fireEvent.keyDown(window, { key: 'Enter' });

    expect(onDistanceResult).toHaveBeenCalledTimes(1);
    expect(onDistanceResult.mock.calls[0][0]).toMatchObject({
      itemId: distCase.itemId,
      correct: true,
      actual: '1000 m',
    });
  });
});
