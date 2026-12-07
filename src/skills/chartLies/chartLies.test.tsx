import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { techSkills } from '../branchTech';
import {
  CHART_LIE_CASES,
  DISTORTION_META_MAP,
} from './chartLiesData';
import {
  ChartLiesBriefing,
  ChartLiesDrill,
  ChartLiesSandbox,
} from './ChartLiesView';
import { chartLiesSkill } from './index';

describe('chartLies (TCH-06) skill module', () => {
  it('preserves existing techSkills exports and appends chartLiesSkill', () => {
    expect(techSkills.length).toBeGreaterThanOrEqual(6);
    expect(techSkills.map((s) => s.id)).toContain('chartLies');
    expect(chartLiesSkill.code).toBe('TCH-06');
    expect(chartLiesSkill.branch).toBe('Tech Craft');
    expect(chartLiesSkill.teaches).toBe(
      'Spot manipulated graphs, truncated axes, and misleading percentages in news, ads, and pitches.'
    );
  });

  it('has balanced drill cases across all 4 deception categories', () => {
    expect(CHART_LIE_CASES).toHaveLength(12);
    for (const c of CHART_LIE_CASES) {
      expect(c.chart.seriesA.length).toBe(c.chart.xLabels.length);
      if (c.chart.seriesB) {
        expect(c.chart.seriesB.length).toBe(c.chart.xLabels.length);
      }
      expect(DISTORTION_META_MAP[c.distortion]).toBeTruthy();
    }
  });

  it('supports interactive Briefing truth toggle, Sandbox controls, and clickable SVG Drill zones', () => {
    const onStartDrill = vi.fn();
    const b = render(<ChartLiesBriefing onStartDrill={onStartDrill} />);
    expect(screen.getByText('VIEW: MANIPULATED PITCH')).toBeTruthy();
    fireEvent.keyDown(window, { code: 'Space' });
    expect(screen.getByText('VIEW: HONEST BASELINE')).toBeTruthy();
    b.unmount();

    const s = render(<ChartLiesSandbox onStartDrill={onStartDrill} />);
    expect(screen.getByText('Y-AXIS FLOOR')).toBeTruthy();
    fireEvent.keyDown(window, { key: '3' });
    expect(screen.getByText('RIGHT Y-AXIS CALIBRATION')).toBeTruthy();
    s.unmount();

    const onRecordResult = vi.fn();
    render(
      <ChartLiesDrill
        isPaused={false}
        timeRemaining={60}
        streak={0}
        scheduledItems={[]}
        nextDueItem={null}
        onRecordResult={onRecordResult}
      />
    );

    const yAxisZone = screen.getByLabelText(
      'Inspect Left Y-Axis for Truncated Y-Axis'
    );
    fireEvent.click(yAxisZone);
    expect(onRecordResult).toHaveBeenCalledTimes(1);
    expect(onRecordResult.mock.calls[0][0].correct).toBe(true);
  });

  it('ignores drill clicks and keys when paused', () => {
    const onRecordResult = vi.fn();
    render(
      <ChartLiesDrill
        isPaused={true}
        timeRemaining={60}
        streak={0}
        scheduledItems={[]}
        nextDueItem={null}
        onRecordResult={onRecordResult}
      />
    );
    fireEvent.keyDown(window, { key: '2' });
    fireEvent.click(
      screen.getByLabelText('Inspect X-Axis Window for Cherry-Picked Range')
    );
    expect(onRecordResult).not.toHaveBeenCalled();
  });
});
