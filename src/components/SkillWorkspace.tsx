import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Play } from 'lucide-react';
import { DrillWrapper } from '../core/DrillWrapper';
import { audioEngine } from '../core/audioEngine';
import { getSkillMasteryStats } from '../core/scheduler';
import type { SkillModule } from '../core/types';

interface SkillWorkspaceProps {
  skill: SkillModule;
  onBackToTree: () => void;
}

export function SkillWorkspace({ skill, onBackToTree }: SkillWorkspaceProps) {
  const [mode, setMode] = useState<'briefing' | 'sandbox' | 'drill'>('briefing');

  const dueCount = useMemo(
    () => getSkillMasteryStats(skill.id, skill.createInitialItems()).dueCount,
    [skill, mode]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mode === 'briefing') {
        audioEngine.endKeyPress();
        onBackToTree();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      audioEngine.endKeyPress();
    };
  }, [mode, onBackToTree]);

  if (mode === 'drill') {
    return (
      <div className="h-dvh w-full overflow-hidden bg-[#0B0B0B]">
        <DrillWrapper
          skill={skill}
          onExit={() => {
            audioEngine.endKeyPress();
            setMode('briefing');
          }}
        />
      </div>
    );
  }

  const BriefingComponent = skill.BriefingComponent;
  const SandboxComponent = skill.SandboxComponent;
  const ActivePanel =
    mode === 'sandbox' && SandboxComponent ? SandboxComponent : BriefingComponent;

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#0B0B0B] text-[#F5F5F5]">
      {/* Compact 48px Hardware Workspace Header */}
      <header className="h-12 shrink-0 border-b border-[#262626] bg-[#141414]">
        <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                audioEngine.endKeyPress();
                audioEngine.playClick();
                onBackToTree();
              }}
              className="hw-keycap-secondary inline-flex items-center gap-1 px-2.5 py-1 text-[11px]"
            >
              <ArrowLeft className="h-3 w-3" />
              TREE
            </button>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-[#FF5500]">
                [{skill.code}]
              </span>
              <h2 className="text-sm font-bold text-[#F5F5F5]">
                {skill.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {SandboxComponent && (
              <>
                <button
                  type="button"
                  onClick={() => setMode('briefing')}
                  className={
                    mode === 'briefing'
                      ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                      : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
                  }
                >
                  BRIEFING
                </button>
                <button
                  type="button"
                  onClick={() => setMode('sandbox')}
                  className={
                    mode === 'sandbox'
                      ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                      : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
                  }
                >
                  SANDBOX
                </button>
              </>
            )}
            <span className="hidden font-mono text-xs tabular-nums text-[#888888] sm:inline">
              DUE {dueCount}
            </span>
            <button
              type="button"
              onClick={() => {
                void audioEngine.unlockAudio();
                audioEngine.endKeyPress();
                audioEngine.playClick();
                setMode('drill');
              }}
              className="hw-keycap-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px]"
            >
              <Play className="h-3 w-3 fill-current" />
              START 60S DRILL
            </button>
          </div>
        </div>
      </header>

      {/* Interactive Tool Front-and-Center inside Viewport */}
      <main className="flex flex-1 items-center overflow-y-auto p-4 sm:p-6">
        <div className="hw-panel mx-auto my-auto flex w-full max-w-4xl flex-col gap-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] pb-2.5">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#888888]">
                {skill.branch} // {mode === 'sandbox' ? 'SANDBOX' : 'INTERACTIVE LAB'}
              </span>
              <p className="text-xs text-[#888888]">{skill.subtitle}</p>
            </div>
            <span className="border border-[#262626] bg-[#0B0B0B] px-2 py-0.5 font-mono text-[10px] uppercase text-[#888888] rounded-[2px]">
              ESC TO EXIT
            </span>
          </div>

          <ActivePanel
            onStartDrill={() => {
              void audioEngine.unlockAudio();
              audioEngine.endKeyPress();
              setMode('drill');
            }}
          />

          <div className="border-t border-[#262626] bg-[#0F0F0F] px-3 py-2 font-mono text-[11px] text-[#888888]">
            TEACHES: {skill.teaches}
          </div>
        </div>
      </main>
    </div>
  );
}
