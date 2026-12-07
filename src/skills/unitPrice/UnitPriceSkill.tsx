import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  UNIT_PRICE_PRESETS,
  UNIT_PRICE_SEED_CASES,
  normalizeShelfTag,
  randomUnitPriceCase,
  type PriceUnit,
  type ShelfTagSpec,
  type UnitDimension,
  type UnitPriceCase,
} from './unitPriceData';

const UNITS_BY_DIM: Record<UnitDimension, readonly PriceUnit[]> = {
  mass: ['g', 'kg', 'oz'],
  volume: ['mL', 'L', 'fl oz'],
  count: ['ct'],
};

function ShelfTagCard({
  tagCode,
  spec,
  isWinner,
}: {
  tagCode: 'A' | 'B';
  spec: ShelfTagSpec;
  isWinner?: boolean;
}) {
  const norm = useMemo(() => normalizeShelfTag(spec), [spec]);

  return (
    <div
      className={`rounded-[2px] border p-3.5 font-mono ${
        isWinner
          ? 'border-[#FF5500] bg-[#1A120E]'
          : 'border-[#262626] bg-[#0B0B0B]'
      }`}
    >
      <div className="flex items-center justify-between border-b border-[#262626] pb-1.5 text-[10px]">
        <span className="font-bold text-[#888888]">
          SHELF TAG {tagCode} · {spec.label}
        </span>
        {isWinner && (
          <span className="font-bold text-[#FF5500]">[ BEST VALUE ]</span>
        )}
      </div>

      <div className="mt-2.5 flex items-baseline justify-between gap-2 tabular-nums">
        <span className="text-3xl font-bold text-[#F5F5F5]">
          ${spec.price.toFixed(2)}
        </span>
        <span className="text-base font-bold text-[#FF5500]">
          {spec.qty} {spec.unit}
        </span>
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-[#262626] pt-2 text-xs tabular-nums">
        <span className="text-[#888888]">UNIT COST</span>
        <span className="font-bold text-[#F5F5F5]">
          ${norm.unitPrice.toFixed(2)}
          <span className="text-[#888888]">{norm.canonicalLabel}</span>
        </span>
      </div>
    </div>
  );
}

export function UnitPriceBriefing({ onStartDrill }: SkillBriefingProps) {
  const ex = UNIT_PRICE_PRESETS[0];

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <span className="text-[#888888]">
          UNIT-PRICE RULES:{' '}
          <strong className="text-[#F5F5F5]">
            SCALE TO 100G / 100ML · WATCH 375g VS 500g · CHECK FAKE BULK
          </strong>
        </span>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="hw-well space-y-1.5 p-3 font-mono text-xs">
          <div className="text-[10px] uppercase tracking-widest text-[#FF5500]">
            01 · ANCHOR TO 100G / 100ML
          </div>
          <p className="text-[#F5F5F5]">
            Divide price by hundreds of grams/mL:{' '}
            <code className="text-[#FF5500]">$4.50 ÷ 3.75</code> = $1.20/100g.
          </p>
          <p className="text-[11px] text-[#888888]">
            For 375g vs 500g, 375g is ¾ of 500g (add ⅓ to 375g price to compare).
          </p>
        </div>

        <div className="hw-well space-y-1.5 p-3 font-mono text-xs">
          <div className="text-[10px] uppercase tracking-widest text-[#FF5500]">
            02 · IMPERIAL ↔ METRIC ANCHORS
          </div>
          <p className="text-[#F5F5F5]">
            <strong className="text-[#FF5500]">12 fl oz ≈ 355mL</strong> (~⅓ L).{' '}
            <strong className="text-[#FF5500]">16 oz ≈ 454g</strong> (~½ kg).
          </p>
          <p className="text-[11px] text-[#888888]">
            Four 12 fl oz cans (1.42L) are nearly 1.5L — compare 4× can price!
          </p>
        </div>

        <div className="hw-well space-y-1.5 p-3 font-mono text-xs">
          <div className="text-[10px] uppercase tracking-widest text-[#FF5500]">
            03 · SHRINKFLATION MATH
          </div>
          <p className="text-[#F5F5F5]">
            Dropping size <strong className="text-[#FF5500]">20%</strong> (500g→400g)
            at the same price raises unit cost <strong className="text-[#FF5500]">+25%</strong>.
          </p>
          <p className="text-[11px] text-[#888888]">
            Dropping 25% (500g→375g) raises real unit cost +33.3%!
          </p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <ShelfTagCard tagCode="A" spec={ex.a} isWinner />
        <ShelfTagCard tagCode="B" spec={ex.b} />
      </div>
    </div>
  );
}

export function UnitPriceSandbox({ onStartDrill }: SkillBriefingProps) {
  const [dimension, setDimension] = useState<UnitDimension>('mass');
  const [tagA, setTagA] = useState<ShelfTagSpec>(UNIT_PRICE_PRESETS[0].a);
  const [tagB, setTagB] = useState<ShelfTagSpec>(UNIT_PRICE_PRESETS[0].b);

  const loadPreset = useCallback((idx: number) => {
    const p = UNIT_PRICE_PRESETS[idx];
    if (!p) return;
    audioEngine.playClick({ frequency: 900 });
    setDimension(p.dimension);
    setTagA(p.a);
    setTagB(p.b);
  }, []);

  const switchDimension = (dim: UnitDimension) => {
    audioEngine.playClick();
    setDimension(dim);
    if (dim === 'mass') {
      setTagA({ label: 'TAG A', price: 3.6, qty: 375, unit: 'g' });
      setTagB({ label: 'TAG B', price: 5.0, qty: 500, unit: 'g' });
    } else if (dim === 'volume') {
      setTagA({ label: 'TAG A', price: 1.2, qty: 12, unit: 'fl oz' });
      setTagB({ label: 'TAG B', price: 6.0, qty: 1.5, unit: 'L' });
    } else {
      setTagA({ label: 'TAG A', price: 7.2, qty: 24, unit: 'ct' });
      setTagB({ label: 'TAG B', price: 12.6, qty: 36, unit: 'ct' });
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key >= '1' && e.key <= '4') {
        loadPreset(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [loadPreset]);

  const normA = useMemo(() => normalizeShelfTag(tagA), [tagA]);
  const normB = useMemo(() => normalizeShelfTag(tagB), [tagB]);
  const maxUnit = Math.max(normA.unitPrice, normB.unitPrice, 0.01);
  const winner =
    Math.abs(normA.unitPrice - normB.unitPrice) < 0.005
      ? 'TIE'
      : normA.unitPrice < normB.unitPrice
        ? 'A'
        : 'B';
  const savingsPct =
    winner === 'TIE'
      ? 0
      : Math.round(
          (Math.abs(normA.unitPrice - normB.unitPrice) / maxUnit) * 100
        );

  const isFakeBulk =
    (normA.canonicalAmount < normB.canonicalAmount && winner === 'A') ||
    (normB.canonicalAmount < normA.canonicalAmount && winner === 'B');

  const updateTag = (
    which: 'A' | 'B',
    patch: Partial<ShelfTagSpec>
  ) => {
    audioEngine.playClick({ frequency: 850 });
    const setter = which === 'A' ? setTagA : setTagB;
    setter((prev) => ({ ...prev, ...patch }));
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-[11px]">
        <div className="flex flex-wrap items-center gap-1.5">
          {UNIT_PRICE_PRESETS.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => loadPreset(idx)}
              className="hw-keycap-secondary px-2 py-1 text-[10px]"
            >
              [{idx + 1}] {p.title}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {(['mass', 'volume', 'count'] as UnitDimension[]).map((dim) => (
            <button
              key={dim}
              type="button"
              onClick={() => switchDimension(dim)}
              className={
                dimension === dim
                  ? 'hw-keycap-primary px-2 py-1 text-[10px]'
                  : 'hw-keycap-secondary px-2 py-1 text-[10px]'
              }
            >
              {dim.toUpperCase()}
            </button>
          ))}
          <button
            type="button"
            onClick={onStartDrill}
            className="hw-keycap-primary px-3 py-1 text-[10px]"
          >
            [ 60S DRILL ]
          </button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {(
          [
            { code: 'A' as const, spec: tagA, norm: normA },
            { code: 'B' as const, spec: tagB, norm: normB },
          ] as const
        ).map(({ code, spec, norm }) => {
          const isWin = winner === code;
          return (
            <div
              key={code}
              className={`rounded-[2px] border p-3.5 font-mono text-xs ${
                isWin
                  ? 'border-[#FF5500] bg-[#1A120E]'
                  : 'border-[#262626] bg-[#0B0B0B]'
              }`}
            >
              <div className="flex items-center justify-between border-b border-[#262626] pb-2">
                <span className="font-bold text-[#F5F5F5]">
                  SHELF TAG {code}
                </span>
                <span
                  className={`font-bold ${
                    isWin ? 'text-[#FF5500]' : 'text-[#888888]'
                  }`}
                >
                  {isWin
                    ? `[ BEST · ${savingsPct}% CHEAPER ]`
                    : winner === 'TIE'
                      ? '[ EQUAL ]'
                      : '[ HIGHER COST ]'}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <span className="block text-[10px] text-[#888888]">
                    PRICE ($)
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateTag(code, {
                          price: Math.max(
                            0.5,
                            Math.round((spec.price - 0.5) * 100) / 100
                          ),
                        })
                      }
                      className="hw-keycap-secondary px-2 py-1.5 text-[10px]"
                    >
                      −.5
                    </button>
                    <div className="flex-1 rounded-[2px] border border-[#262626] bg-[#141414] px-2 py-1.5 text-center text-sm font-bold tabular-nums text-[#F5F5F5]">
                      ${spec.price.toFixed(2)}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateTag(code, {
                          price: Math.min(
                            99,
                            Math.round((spec.price + 0.5) * 100) / 100
                          ),
                        })
                      }
                      className="hw-keycap-secondary px-2 py-1.5 text-[10px]"
                    >
                      +.5
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="block text-[10px] text-[#888888]">
                    SIZE ({spec.unit})
                  </span>
                  <div className="flex items-center gap-1">
                    {(() => {
                      const step =
                        spec.unit === 'kg' || spec.unit === 'L'
                          ? 0.25
                          : spec.unit === 'oz' ||
                              spec.unit === 'fl oz' ||
                              spec.unit === 'ct'
                            ? 2
                            : 25;
                      return (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              updateTag(code, {
                                qty: Math.max(
                                  step,
                                  Math.round((spec.qty - step) * 100) / 100
                                ),
                              })
                            }
                            className="hw-keycap-secondary px-2 py-1.5 text-[10px]"
                          >
                            −{step}
                          </button>
                          <div className="flex-1 rounded-[2px] border border-[#262626] bg-[#141414] px-2 py-1.5 text-center text-sm font-bold tabular-nums text-[#F5F5F5]">
                            {spec.qty}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              updateTag(code, {
                                qty: Math.min(
                                  5000,
                                  Math.round((spec.qty + step) * 100) / 100
                                ),
                              })
                            }
                            className="hw-keycap-secondary px-2 py-1.5 text-[10px]"
                          >
                            +{step}
                          </button>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1">
                  {UNITS_BY_DIM[dimension].map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => updateTag(code, { unit: u })}
                      className={
                        spec.unit === u
                          ? 'hw-keycap-primary px-2 py-0.5 text-[10px]'
                          : 'hw-keycap-secondary px-2 py-0.5 text-[10px]'
                      }
                    >
                      {u}
                    </button>
                  ))}
                </div>

                <span className="text-sm font-bold tabular-nums text-[#FF5500]">
                  ${norm.unitPrice.toFixed(2)}
                  <span className="text-[11px] text-[#888888]">
                    {norm.canonicalLabel}
                  </span>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="hw-well space-y-2 p-3 font-mono text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-widest text-[#888888]">
          <span>NORMALIZED UNIT-COST METER</span>
          {isFakeBulk && (
            <span className="font-bold text-[#FF5500]">
              [ TRAP ALERT: SMALLER PACK IS CHEAPER PER UNIT ]
            </span>
          )}
        </div>
        <svg
          viewBox="0 0 420 56"
          className="w-full border border-[#262626] bg-[#0B0B0B]"
          aria-label="Unit price comparison bar chart"
        >
          <text
            x={8}
            y={20}
            fill="#F5F5F5"
            fontSize="10"
            fontFamily="ui-monospace, monospace"
          >
            TAG A (${normA.unitPrice.toFixed(2)}
            {normA.canonicalLabel})
          </text>
          <rect
            x={160}
            y={10}
            width={(normA.unitPrice / maxUnit) * 246}
            height={13}
            fill={winner === 'A' ? '#FF5500' : '#888888'}
          />

          <text
            x={8}
            y={44}
            fill="#F5F5F5"
            fontSize="10"
            fontFamily="ui-monospace, monospace"
          >
            TAG B (${normB.unitPrice.toFixed(2)}
            {normB.canonicalLabel})
          </text>
          <rect
            x={160}
            y={34}
            width={(normB.unitPrice / maxUnit) * 246}
            height={13}
            fill={winner === 'B' ? '#FF5500' : '#888888'}
          />
        </svg>
      </div>
    </div>
  );
}

export function UnitPriceDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [problem, setProblem] = useState<UnitPriceCase>(() =>
    nextDueItem
      ? randomUnitPriceCase(nextDueItem.itemId)
      : UNIT_PRICE_SEED_CASES[0]
  );
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const pickNext = useCallback((excludeId?: string) => {
    let next = randomUnitPriceCase();
    if (nextDueRef.current && Math.random() < 0.45) {
      const candidate = randomUnitPriceCase(nextDueRef.current.itemId);
      if (candidate.itemId !== excludeId) next = candidate;
    }
    setProblem(next);
    startRef.current = performance.now();
  }, []);

  const submitPick = useCallback(
    (choice: 'A' | 'B') => {
      if (isPaused) return;
      void audioEngine.unlockAudio();
      const correct = choice === problem.cheaper;
      const elapsed = Math.round(performance.now() - startRef.current);

      onRecordResult({
        itemId: problem.itemId,
        prompt: `${problem.tagA.qty}${problem.tagA.unit} ($${problem.tagA.price.toFixed(2)}) vs ${problem.tagB.qty}${problem.tagB.unit} ($${problem.tagB.price.toFixed(2)})`,
        expected: `TAG ${problem.cheaper}`,
        actual: `TAG ${choice}`,
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `[HIT] TAG ${problem.cheaper} WINS (${problem.hint})`
          : `[MISS] TAG ${problem.cheaper} WAS CHEAPER (${problem.hint})`,
      });
      pickNext(problem.itemId);
    },
    [isPaused, onRecordResult, pickNext, problem]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      const k = e.key.toLowerCase();
      if (k === 'a' || k === '1' || e.key === 'ArrowLeft') {
        e.preventDefault();
        submitPick('A');
      } else if (k === 'b' || k === '2' || e.key === 'ArrowRight') {
        e.preventDefault();
        submitPick('B');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPaused, submitPick]);

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="hw-well w-full px-5 py-3 text-center font-mono">
        <div className="text-[10px] uppercase tracking-widest text-[#888888]">
          {problem.category} · PICK CHEAPER UNIT PRICE (KEYS [A]/[B] OR ←/→)
        </div>
      </div>

      <div className="grid w-full gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => submitPick('A')}
          className="rounded-[2px] border border-[#262626] bg-[#0B0B0B] p-4 text-left font-mono transition hover:border-[#FF5500] active:translate-y-[1px]"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#FF5500]">[A] TAG A</span>
            <span className="text-[#888888]">{problem.tagA.label}</span>
          </div>
          <div className="mt-2 flex items-baseline justify-between tabular-nums">
            <span className="text-3xl font-bold text-[#F5F5F5]">
              ${problem.tagA.price.toFixed(2)}
            </span>
            <span className="text-lg font-bold text-[#FF5500]">
              {problem.tagA.qty} {problem.tagA.unit}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => submitPick('B')}
          className="rounded-[2px] border border-[#262626] bg-[#0B0B0B] p-4 text-left font-mono transition hover:border-[#FF5500] active:translate-y-[1px]"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#FF5500]">[B] TAG B</span>
            <span className="text-[#888888]">{problem.tagB.label}</span>
          </div>
          <div className="mt-2 flex items-baseline justify-between tabular-nums">
            <span className="text-3xl font-bold text-[#F5F5F5]">
              ${problem.tagB.price.toFixed(2)}
            </span>
            <span className="text-lg font-bold text-[#FF5500]">
              {problem.tagB.qty} {problem.tagB.unit}
            </span>
          </div>
        </button>
      </div>

      {feedback && (
        <div
          className={`w-full rounded-[2px] border px-3 py-2 text-center font-mono text-xs ${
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
