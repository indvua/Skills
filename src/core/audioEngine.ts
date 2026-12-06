export interface ToneOptions {
  frequency?: number;
  durationMs?: number;
  type?: OscillatorType;
  gain?: number;
  attackMs?: number;
  releaseMs?: number;
}

export interface ClickOptions {
  frequency?: number;
  durationMs?: number;
  gain?: number;
}

export interface NoiseOptions {
  durationMs?: number;
  filterFreq?: number;
  q?: number;
  gain?: number;
}

export type FeedbackSoundKind = 'success' | 'error' | 'tick' | 'complete' | 'spin';

const DEFAULT_MORSE_FREQ = 600;
const ENVELOPE_MS = 5;

class AudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private activeOsc: OscillatorNode | null = null;
  private activeGain: GainNode | null = null;
  private keyDownAtMs: number | null = null;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  /** Cleanly unlock AudioContext on the first user gesture. */
  async unlockAudio(): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    return this.ctx.state === 'running';
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.endKeyPress();
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  playTone({
    frequency = DEFAULT_MORSE_FREQ,
    durationMs = 120,
    type = 'sine',
    gain = 0.22,
    attackMs = ENVELOPE_MS,
    releaseMs = ENVELOPE_MS,
  }: ToneOptions = {}): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const durationSec = Math.max(0.012, durationMs / 1000);
    const attackSec = Math.min(durationSec * 0.4, attackMs / 1000);
    const releaseSec = Math.min(durationSec * 0.45, releaseMs / 1000);

    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + attackSec);
    amp.gain.setValueAtTime(gain, Math.max(now + attackSec, now + durationSec - releaseSec));
    amp.gain.linearRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(amp);
    amp.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.005);
  }

  /**
   * Start a continuous 600Hz tone with a 5ms gain attack envelope and
   * capture the high-resolution key-down timestamp via performance.now().
   */
  startKeyPress(
    frequency = DEFAULT_MORSE_FREQ,
    type: OscillatorType = 'sine',
    gain = 0.22
  ): number {
    this.stopTone();
    const downTs = performance.now();
    this.keyDownAtMs = downTs;

    const ctx = this.ensureContext();
    if (!ctx) return downTs;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + ENVELOPE_MS / 1000);

    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);

    this.activeOsc = osc;
    this.activeGain = amp;
    return downTs;
  }

  /**
   * Stop the active telegraph key tone with a 5ms release envelope and
   * return the exact held duration measured with performance.now().
   */
  endKeyPress(): { durationMs: number } {
    const durationMs =
      this.keyDownAtMs !== null
        ? Math.max(0, Math.round(performance.now() - this.keyDownAtMs))
        : 0;
    this.keyDownAtMs = null;
    this.stopTone();
    return { durationMs };
  }

  startTone(
    frequency = DEFAULT_MORSE_FREQ,
    type: OscillatorType = 'sine',
    gain = 0.22
  ): void {
    this.startKeyPress(frequency, type, gain);
  }

  stopTone(): void {
    if (!this.ctx || !this.activeOsc || !this.activeGain) {
      this.activeOsc = null;
      this.activeGain = null;
      return;
    }

    const now = this.ctx.currentTime;
    const osc = this.activeOsc;
    const amp = this.activeGain;

    this.activeOsc = null;
    this.activeGain = null;

    try {
      amp.gain.cancelScheduledValues(now);
      amp.gain.setValueAtTime(Math.max(0.0001, amp.gain.value), now);
      amp.gain.linearRampToValueAtTime(0.0001, now + ENVELOPE_MS / 1000);
      osc.stop(now + ENVELOPE_MS / 1000 + 0.004);
    } catch {
      // Oscillator already stopped
    }
  }

  /** Tactile mechanical key-click sound. */
  playClick({
    frequency = 1350,
    durationMs = 20,
    gain = 0.12,
  }: ClickOptions = {}): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(frequency, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + durationMs / 1000);

    amp.gain.setValueAtTime(gain, now);
    amp.gain.linearRampToValueAtTime(0.0001, now + durationMs / 1000);

    osc.connect(amp);
    amp.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.004);
  }

  /** Filtered white-noise burst for radio squelch cues. */
  playNoise({
    durationMs = 50,
    filterFreq = 1500,
    q = 1.4,
    gain = 0.06,
  }: NoiseOptions = {}): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const durationSec = Math.max(0.01, durationMs / 1000);
    const sampleCount = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < sampleCount; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = q;

    const amp = ctx.createGain();
    const now = ctx.currentTime;
    amp.gain.setValueAtTime(gain, now);
    amp.gain.linearRampToValueAtTime(0.0001, now + durationSec);

    source.connect(filter);
    filter.connect(amp);
    amp.connect(ctx.destination);

    source.start(now);
    source.stop(now + durationSec + 0.005);
  }

  playFeedback(kind: FeedbackSoundKind): void {
    if (this.muted) return;

    switch (kind) {
      case 'success':
        this.playTone({ frequency: 660, durationMs: 65, type: 'sine', gain: 0.14 });
        setTimeout(() => {
          this.playTone({ frequency: 880, durationMs: 90, type: 'sine', gain: 0.14 });
        }, 50);
        break;
      case 'error':
        this.playTone({ frequency: 170, durationMs: 140, type: 'sawtooth', gain: 0.09 });
        break;
      case 'tick':
        this.playClick({ frequency: 980, durationMs: 16, gain: 0.08 });
        break;
      case 'spin':
        this.playClick({ frequency: 1550, durationMs: 14, gain: 0.09 });
        break;
      case 'complete':
        [523.25, 659.25, 783.99].forEach((freq, idx) => {
          setTimeout(() => {
            this.playTone({ frequency: freq, durationMs: 120, type: 'triangle', gain: 0.13 });
          }, idx * 70);
        });
        break;
    }
  }
}

export const audioEngine = new AudioEngine();
