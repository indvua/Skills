import { afterEach, describe, expect, it, vi } from 'vitest';
import { audioEngine } from './audioEngine';

describe('audioEngine 600Hz ADSR & key-timing', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    audioEngine.setMuted(false);
  });

  it('measures key-down/key-up duration with performance.now() and cleans up safely', () => {
    let fakeNow = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => fakeNow);

    audioEngine.startKeyPress(600);
    fakeNow = 1195;
    const { durationMs } = audioEngine.endKeyPress();

    expect(durationMs).toBe(195);
    expect(audioEngine.endKeyPress().durationMs).toBe(0);
  });

  it('creates 600Hz OscillatorNode with 5ms gain envelopes when AudioContext exists', () => {
    const linearRampToValueAtTime = vi.fn();
    const setValueAtTime = vi.fn();
    const stop = vi.fn();
    const start = vi.fn();
    const connect = vi.fn();
    const freqSet = vi.fn();

    const mockCtx = {
      currentTime: 10,
      state: 'running',
      resume: vi.fn().mockResolvedValue(undefined),
      createOscillator: () => ({
        type: 'sine',
        frequency: { setValueAtTime: freqSet },
        connect,
        start,
        stop,
      }),
      createGain: () => ({
        gain: {
          value: 0.22,
          setValueAtTime,
          linearRampToValueAtTime,
          cancelScheduledValues: vi.fn(),
        },
        connect,
      }),
      destination: {},
    };

    (window as unknown as { AudioContext: unknown }).AudioContext = function () {
      return mockCtx;
    };

    audioEngine.startKeyPress(600);
    expect(freqSet).toHaveBeenCalledWith(600, 10);
    expect(linearRampToValueAtTime).toHaveBeenCalledWith(0.22, 10.005);

    audioEngine.endKeyPress();
    expect(linearRampToValueAtTime).toHaveBeenCalledWith(0.0001, 10.005);
    expect(stop).toHaveBeenCalled();
  });
});
