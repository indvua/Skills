import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Lightbulb,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import { audioEngine } from '../core/audioEngine';
import type { AccentColor, SkillModule } from '../core/types';

interface BriefingModalProps {
  skill: SkillModule;
  dueCount: number;
  onStartDrill: () => void;
  onClose: () => void;
}

const ACCENT_BADGES: Record<AccentColor, string> = {
  cyan: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
  amber: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  emerald: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  violet: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
};

export function BriefingModal({
  skill,
  dueCount,
  onStartDrill,
  onClose,
}: BriefingModalProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [briefingSecondsLeft, setBriefingSecondsLeft] = useState(
    skill.estimatedBriefingSec
  );

  const steps = skill.briefingSteps;
  const currentStep = steps[stepIndex];
  const InteractiveSandbox = skill.BriefingInteractive;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setBriefingSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        audioEngine.stopTone();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      audioEngine.stopTone();
    };
  }, [onClose]);

  const progressPct =
    ((skill.estimatedBriefingSec - briefingSecondsLeft) /
      Math.max(1, skill.estimatedBriefingSec)) *
    100;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="briefing-title"
    >
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        {/* 30-second Briefing Progress Strip */}
        <div className="h-1 w-full bg-slate-800">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-violet-400 transition-all duration-1000 ease-linear"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${ACCENT_BADGES[skill.accentColor]}`}
                >
                  {skill.category} Briefing
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                  <Clock className="h-3 w-3 text-cyan-400" />
                  {briefingSecondsLeft}s prep
                </span>
                <span className="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                  {dueCount} FSRS items due
                </span>
              </div>
              <h2
                id="briefing-title"
                className="mt-2 text-2xl font-bold text-slate-100"
              >
                {skill.title}
              </h2>
              <p className="text-sm text-slate-400">{skill.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                audioEngine.stopTone();
                onClose();
              }}
              aria-label="Close briefing"
              className="rounded-xl border border-slate-800 bg-slate-950/60 p-2 text-slate-400 transition hover:text-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Step Tabs */}
          <div className="mt-5 flex items-center gap-2">
            {steps.map((step, idx) => (
              <button
                key={step.title}
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setStepIndex(idx);
                }}
                className={`flex-1 rounded-xl border px-3 py-2 text-left transition ${
                  idx === stepIndex
                    ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-200'
                    : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="text-[10px] font-semibold uppercase tracking-wider opacity-75">
                  Rule {idx + 1} of {steps.length}
                </div>
                <div className="truncate text-xs font-semibold">{step.title}</div>
              </button>
            ))}
          </div>

          {/* Active Rule Card */}
          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/75 p-4">
            <h3 className="text-base font-bold text-slate-100">
              {currentStep.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
              {currentStep.summary}
            </p>
            {currentStep.example && (
              <div className="mt-3 rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-2 font-mono text-xs text-cyan-300">
                {currentStep.example}
              </div>
            )}
            {currentStep.tip && (
              <div className="mt-3 flex items-start gap-2 text-xs text-amber-300/90">
                <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{currentStep.tip}</span>
              </div>
            )}
          </div>

          {/* Interactive 30s Sandbox */}
          {InteractiveSandbox && (
            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/50 p-4">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                Interactive Rule Sandbox
              </div>
              <InteractiveSandbox />
            </div>
          )}

          {/* Footer Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={stepIndex === 0}
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <button
                type="button"
                disabled={stepIndex === steps.length - 1}
                onClick={() =>
                  setStepIndex((i) => Math.min(steps.length - 1, i + 1))
                }
                className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.stopTone();
                audioEngine.playClick();
                onStartDrill();
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
            >
              <Play className="h-4 w-4 fill-current" />
              Start 60s Drill
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
