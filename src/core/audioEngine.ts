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

class AudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private activeOsc: OscillatorNode | null = null;
  private activeGain: GainNode | null = null;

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

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopTone();
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  playTone({
    frequency = 600,
    durationMs = 120,
    type = 'sine',
    gain = 0.2,
    attackMs = 6,
    releaseMs = 14,
  }: ToneOptions = {}): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const durationSec = Math.max(0.01, durationMs / 1000);
    const attackSec = Math.min(durationSec * 0.4, attackMs / 1000);
    const releaseSec = Math.min(durationSec * 0.5, releaseMs / 1000);

    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + attackSec);
    amp.gain.setValueAtTime(gain, Math.max(now + attackSec, now + durationSec - releaseSec));
    amp.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(amp);
    amp.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.01);
  }

  /** Start a continuous tone (used for live telegraph key press). */
  startTone(
    frequency = 650,
    type: OscillatorType = 'sine',
    gain = 0.22
  ): void {
    this.stopTone();
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.006);

    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);

    this.activeOsc = osc;
    this.activeGain = amp;
  }

  /** Stop the active continuous tone cleanly. */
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
      amp.gain.exponentialRampToValueAtTime(0.0001, now + 0.015);
      osc.stop(now + 0.02);
    } catch {
      // Oscillator may already be stopped
    }
  }

  /** Tactile mechanical click sound. */
  playClick({
    frequency = 1400,
    durationMs = 24,
    gain = 0.14,
  }: ClickOptions = {}): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(frequency, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + durationMs / 1000);

    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);

    osc.connect(amp);
    amp.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.005);
  }

  /** Filtered white-noise burst for radio static / tactile texture. */
  playNoise({
    durationMs = 80,
    filterFreq = 1200,
    q = 1.5,
    gain = 0.08,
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
    amp.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    source.connect(filter);
    filter.connect(amp);
    amp.connect(ctx.destination);

    source.start(now);
    source.stop(now + durationSec + 0.01);
  }

  playFeedback(kind: FeedbackSoundKind): void {
    if (this.muted) return;

    switch (kind) {
      case 'success':
        this.playTone({ frequency: 587.33, durationMs: 75, type: 'sine', gain: 0.14 });
        setTimeout(() => {
          this.playTone({ frequency: 880, durationMs: 110, type: 'sine', gain: 0.14 });
        }, 55);
        break;
      case 'error':
        this.playTone({ frequency: 190, durationMs: 160, type: 'sawtooth', gain: 0.1 });
        break;
      case 'tick':
        this.playClick({ frequency: 980, durationMs: 18, gain: 0.08 });
        break;
      case 'spin':
        this.playClick({ frequency: 1600, durationMs: 16, gain: 0.1 });
        break;
      case 'complete':
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          setTimeout(() => {
            this.playTone({ frequency: freq, durationMs: 150, type: 'triangle', gain: 0.14 });
          }, idx * 75);
        });
        break;
    }
  }
}

export const audioEngine = new AudioEngine();
