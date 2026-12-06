import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  ACTION_KEY_LIST,
  HOTKEY_SPECS,
  hotkeyFromItemId,
  type HotkeySpec,
} from './hotkeysData';

interface KeyState {
  ctrl: boolean;
  shift: boolean;
  alt: boolean;
  key: string | null;
}

function normalizePressedKey(rawKey: string): string {
  const upper = rawKey.toUpperCase();
  if (upper === ' ') return 'SPACE';
  if (upper === 'ARROWLEFT') return '←';
  if (upper === 'ARROWRIGHT') return '→';
  return upper;
}

function KeycapVisualizer({
  state,
  onToggleModifier,
  onPressActionKey,
}: {
  state: KeyState;
  onToggleModifier: (mod: 'ctrl' | 'shift' | 'alt') => void;
  onPressActionKey: (k: string) => void;
}) {
  return (
    <div className="hw-well space-y-2.5 p-3">
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {(['ctrl', 'shift', 'alt'] as const).map((mod) => {
          const active = state[mod];
          return (
            <button
              key={mod}
              type="button"
              onClick={() => onToggleModifier(mod)}
              className={`rounded-[2px] border px-3 py-1.5 font-mono text-xs font-bold uppercase transition active:translate-y-[1px] ${
                active
                  ? 'border-[#FF5500] bg-[#FF5500] text-black'
                  : 'border-[#262626] bg-[#141414] text-[#F5F5F5] hover:border-[#FF5500]'
              }`}
            >
              {mod}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {ACTION_KEY_LIST.map((k) => {
          const active = state.key === k;
          return (
            <button
              key={k}
              type="button"
              onClick={() => onPressActionKey(k)}
              className={`rounded-[2px] border px-3 py-1.5 font-mono text-xs font-bold transition active:translate-y-[1px] ${
                active
                  ? 'border-[#FF5500] bg-[#FF5500] text-black'
                  : 'border-[#262626] bg-[#0B0B0B] text-[#F5F5F5] hover:border-[#FF5500]'
              }`}
            >
              {k}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function HotkeysBriefing({ onStartDrill }: SkillBriefingProps) {
  const [keyState, setKeyState] = useState<KeyState>({
    ctrl: true,
    shift: false,
    alt: false,
    key: 'L',
  });

  const matched = HOTKEY_SPECS.find(
    (h) =>
      h.ctrl === keyState.ctrl &&
      h.shift === keyState.shift &&
      h.alt === keyState.alt &&
      h.key === keyState.key
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Control' || e.key === 'Shift' || e.key === 'Alt') {
        setKeyState((prev) => ({
          ...prev,
          ctrl: e.ctrlKey,
          shift: e.shiftKey,
          alt: e.altKey,
        }));
        return;
      }
      const norm = normalizePressedKey(e.key);
      if ((e.ctrlKey || e.metaKey) && ACTION_KEY_LIST.includes(norm as (typeof ACTION_KEY_LIST)[number])) {
        e.preventDefault();
      }
      audioEngine.playClick({ frequency: 1100 });
      setKeyState({
        ctrl: e.ctrlKey || e.metaKey,
        shift: e.shiftKey,
        alt: e.altKey,
        key: norm,
      });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-[#888888]">
          PRESS ANY SHORTCUT OR TAP KEYCAPS BELOW
        </span>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="hw-well flex items-center justify-between px-4 py-3 font-mono">
        <div>
          <div className="text-[10px] uppercase text-[#888888]">ACTIVE COMBO</div>
          <div className="text-lg font-bold text-[#FF5500]">
            {[
              keyState.ctrl ? 'CTRL' : null,
              keyState.shift ? 'SHIFT' : null,
              keyState.alt ? 'ALT' : null,
              keyState.key,
            ]
              .filter(Boolean)
              .join(' + ') || 'NONE'}
          </div>
        </div>
        <div className="text-right text-xs text-[#F5F5F5]">
          {matched ? matched.action : 'TAP A STANDARD COMBO'}
        </div>
      </div>

      <KeycapVisualizer
        state={keyState}
        onToggleModifier={(mod) => {
          audioEngine.playClick();
          setKeyState((prev) => ({ ...prev, [mod]: !prev[mod] }));
        }}
        onPressActionKey={(k) => {
          audioEngine.playClick({ frequency: 1100 });
          setKeyState((prev) => ({ ...prev, key: k }));
        }}
      />
    </div>
  );
}

export function HotkeysDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [target, setTarget] = useState<HotkeySpec>(() =>
    nextDueItem ? hotkeyFromItemId(nextDueItem.itemId) : HOTKEY_SPECS[0]
  );
  const [keyState, setKeyState] = useState<KeyState>({
    ctrl: false,
    shift: false,
    alt: false,
    key: null,
  });
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const pickNext = useCallback((excludeId?: string) => {
    const pool = HOTKEY_SPECS.filter((h) => h.itemId !== excludeId);
    let next = pool[Math.floor(Math.random() * pool.length)] ?? HOTKEY_SPECS[0];
    if (nextDueRef.current && Math.random() < 0.55) {
      const candidate = hotkeyFromItemId(nextDueRef.current.itemId);
      if (candidate.itemId !== excludeId) next = candidate;
    }
    setTarget(next);
    setKeyState({ ctrl: false, shift: false, alt: false, key: null });
    startRef.current = performance.now();
  }, []);

  const evaluateCombo = useCallback(
    (ctrl: boolean, shift: boolean, alt: boolean, key: string) => {
      if (isPaused) return;
      const correct =
        ctrl === target.ctrl &&
        shift === target.shift &&
        alt === target.alt &&
        key === target.key;
      const elapsed = Math.round(performance.now() - startRef.current);
      const actualStr = [
        ctrl ? 'CTRL' : null,
        shift ? 'SHIFT' : null,
        alt ? 'ALT' : null,
        key,
      ]
        .filter(Boolean)
        .join(' + ');

      onRecordResult({
        itemId: target.itemId,
        prompt: target.action,
        expected: target.display,
        actual: actualStr,
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `[HIT] ${target.action}: ${target.display}`
          : `[MISS] ${target.action} IS ${target.display}`,
      });
      pickNext(target.itemId);
    },
    [isPaused, onRecordResult, pickNext, target]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (e.key === 'Control' || e.key === 'Shift' || e.key === 'Alt') {
        setKeyState((prev) => ({
          ...prev,
          ctrl: e.ctrlKey,
          shift: e.shiftKey,
          alt: e.altKey,
        }));
        return;
      }
      const norm = normalizePressedKey(e.key);
      if (e.ctrlKey || e.metaKey || e.altKey) {
        e.preventDefault();
      }
      evaluateCombo(e.ctrlKey || e.metaKey, e.shiftKey, e.altKey, norm);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [evaluateCombo, isPaused]);

  return (
    <div className="space-y-4">
      <div className="hw-well p-4 text-center font-mono">
        <div className="text-[10px] uppercase text-[#888888]">
          EXECUTE SHORTCUT (KEYBOARD OR TAP KEYCAPS)
        </div>
        <div className="mt-1.5 text-xl font-bold text-[#FF5500]">
          {target.action}
        </div>
      </div>

      <KeycapVisualizer
        state={keyState}
        onToggleModifier={(mod) => {
          audioEngine.playClick();
          setKeyState((prev) => ({ ...prev, [mod]: !prev[mod] }));
        }}
        onPressActionKey={(k) => {
          audioEngine.playClick({ frequency: 1100 });
          evaluateCombo(keyState.ctrl, keyState.shift, keyState.alt, k);
        }}
      />

      {feedback && (
        <div
          className={`border px-3 py-2 text-center font-mono text-xs rounded-[2px] ${
            feedback.correct
              ? 'border-[#262626] bg-[#0B0B0B] text-[#F5F5F5]'
              : 'border-[#FF5500] bg-[#1A120E] text-[#FF5500]'
          }`}
        >
          {feedback.message}
        </div>
      )}
    </div>
  );
}
