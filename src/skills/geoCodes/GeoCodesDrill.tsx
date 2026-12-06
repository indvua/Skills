import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Globe, Plane } from 'lucide-react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  codeFromGeoItemId,
  GEO_CODE_ENTRIES,
  GEO_CODE_MAP,
  getGeoChoices,
  type GeoCodeEntry,
  type GeoCodeKind,
} from './geoCodesData';

export function GeoCodesBriefing({ onStartDrill }: SkillBriefingProps) {
  const iataSample = GEO_CODE_ENTRIES.filter((e) => e.kind === 'IATA').slice(0, 8);
  const isoSample = GEO_CODE_ENTRIES.filter((e) => e.kind === 'ISO').slice(0, 8);

  return (
    <div className="flex flex-col gap-4">
      <div className="hw-well px-3.5 py-2.5 font-mono text-[11px] text-[#F5F5F5]">
        TWO GLOBAL ROUTING STANDARDS: <strong className="text-[#FF5500]">IATA-3</strong>{' '}
        (AIRPORT LUGGAGE TAGS) AND <strong className="text-[#FF5500]">ISO-3166-2</strong>{' '}
        (COUNTRY SHIPPING LABELS &amp; .TLD DOMAINS).
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="hw-well p-3">
          <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#FF5500]">
            IATA-3 // LUGGAGE TAG SAMPLES
          </div>
          <div className="space-y-1.5">
            {iataSample.map((e) => (
              <div
                key={e.code}
                className="flex items-center justify-between border-b border-[#262626] pb-1 font-mono text-xs last:border-b-0"
              >
                <span className="font-bold text-[#FF5500]">{e.code}</span>
                <span className="text-[#F5F5F5]">{e.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="hw-well p-3">
          <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#FF5500]">
            ISO-3166 // DOMAIN &amp; SHIPPING SAMPLES
          </div>
          <div className="space-y-1.5">
            {isoSample.map((e) => (
              <div
                key={e.code}
                className="flex items-center justify-between border-b border-[#262626] pb-1 font-mono text-xs last:border-b-0"
              >
                <span className="font-bold text-[#FF5500]">.{e.code}</span>
                <span className="text-[#F5F5F5]">{e.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[#262626] pt-3">
        <span className="font-mono text-[11px] text-[#888888]">
          WATCH OUT FOR HISTORICAL CODES: ORD · YYZ · MCO · .CH · .ZA
        </span>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-4 py-2 text-xs"
        >
          [ LAUNCH 60S DRILL ]
        </button>
      </div>
    </div>
  );
}

export function GeoCodesSandbox({ onStartDrill }: SkillBriefingProps) {
  const [kindFilter, setKindFilter] = useState<'ALL' | GeoCodeKind>('ALL');
  const [query, setQuery] = useState('');
  const [selectedCode, setSelectedCode] = useState<string>('ORD');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GEO_CODE_ENTRIES.filter((entry) => {
      if (kindFilter !== 'ALL' && entry.kind !== kindFilter) return false;
      if (!q) return true;
      return (
        entry.code.toLowerCase().includes(q) ||
        entry.label.toLowerCase().includes(q) ||
        entry.note.toLowerCase().includes(q)
      );
    });
  }, [kindFilter, query]);

  const active = GEO_CODE_MAP[selectedCode] ?? GEO_CODE_ENTRIES[0];

  return (
    <div className="flex flex-col gap-3">
      <div className="hw-well flex flex-wrap items-center justify-between gap-2 px-3 py-2">
        <div className="flex items-center gap-1.5">
          {(['ALL', 'IATA', 'ISO'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKindFilter(k)}
              className={
                kindFilter === k
                  ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                  : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
              }
            >
              {k === 'ALL' ? 'ALL (40)' : k === 'IATA' ? 'IATA-3' : 'ISO-2 / .TLD'}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="FILTER CODE OR CITY..."
          className="w-48 rounded-[2px] border border-[#262626] bg-[#141414] px-2.5 py-1 font-mono text-xs text-[#F5F5F5] outline-none focus:border-[#FF5500]"
        />
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_1.15fr]">
        {/* Luggage Tag / TLD Inspector */}
        <div className="hw-well flex flex-col justify-between gap-3 p-4 font-mono">
          <div className="flex items-center justify-between text-[10px] text-[#888888]">
            <span className="flex items-center gap-1.5">
              {active.kind === 'IATA' ? (
                <Plane className="h-3.5 w-3.5 text-[#FF5500]" />
              ) : (
                <Globe className="h-3.5 w-3.5 text-[#FF5500]" />
              )}
              {active.kind === 'IATA' ? 'BAGGAGE TAG INSPECTOR' : 'ISO-3166 / .TLD INSPECTOR'}
            </span>
            <span className="text-[#FF5500]">{active.region.toUpperCase()}</span>
          </div>

          <div className="rounded-[2px] border border-[#262626] bg-[#141414] p-4">
            <div className="flex items-baseline justify-between border-b border-[#262626] pb-2">
              <span className="text-4xl font-bold tracking-widest text-[#FF5500]">
                {active.kind === 'ISO' ? `.${active.code}` : active.code}
              </span>
              <span className="text-[10px] text-[#888888]">
                {active.kind === 'IATA' ? 'IATA-3' : 'ISO-3166-1'}
              </span>
            </div>

            <div className="mt-3 text-base font-bold text-[#F5F5F5]">
              {active.label}
            </div>
            <div className="mt-1 text-xs text-[#888888]">
              ORIGIN: {active.note}
            </div>

            {/* Hardware Barcode Strip */}
            <div className="mt-4 flex h-6 items-stretch gap-[2px] border-t border-[#262626] pt-2">
              {[3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2].map((w, i) => (
                <div
                  key={i}
                  className="bg-[#F5F5F5]"
                  style={{ width: `${w * 3}px`, opacity: i % 2 === 0 ? 0.85 : 0.35 }}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onStartDrill}
            className="hw-keycap-primary py-2 text-xs"
          >
            [ LAUNCH 60S DRILL ]
          </button>
        </div>

        {/* Code Selector Matrix */}
        <div className="hw-well grid max-h-[290px] grid-cols-3 gap-1.5 overflow-y-auto p-3 sm:grid-cols-4">
          {filtered.map((entry) => {
            const isSelected = entry.code === active.code;
            return (
              <button
                key={entry.code}
                type="button"
                onClick={() => {
                  void audioEngine.unlockAudio();
                  audioEngine.playClick({ frequency: 1200, durationMs: 14 });
                  setSelectedCode(entry.code);
                }}
                className={`rounded-[2px] border px-2 py-2 text-left font-mono transition ${
                  isSelected
                    ? 'border-[#FF5500] bg-[#FF5500] text-black'
                    : 'border-[#262626] bg-[#141414] text-[#F5F5F5] hover:border-[#FF5500]'
                }`}
              >
                <div className="text-xs font-bold">
                  {entry.kind === 'ISO' ? `.${entry.code}` : entry.code}
                </div>
                <div
                  className={`truncate text-[9px] ${
                    isSelected ? 'text-black/80' : 'text-[#888888]'
                  }`}
                >
                  {entry.label}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function GeoCodesDrill({
  isPaused,
  scheduledItems,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [kindFilter, setKindFilter] = useState<'ALL' | GeoCodeKind>('ALL');
  const [target, setTarget] = useState<GeoCodeEntry>(() => {
    const code = nextDueItem ? codeFromGeoItemId(nextDueItem.itemId) : 'ORD';
    return GEO_CODE_MAP[code] ?? GEO_CODE_ENTRIES[0];
  });
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(
    null
  );

  const questionStartRef = useRef<number>(performance.now());

  const pool = useMemo(
    () =>
      kindFilter === 'ALL'
        ? GEO_CODE_ENTRIES
        : GEO_CODE_ENTRIES.filter((e) => e.kind === kindFilter),
    [kindFilter]
  );

  const pickNext = useCallback(
    (excludeCode?: string) => {
      const poolCodes = new Set(pool.map((e) => e.code));
      const dueInPool = scheduledItems
        .filter((item) => poolCodes.has(codeFromGeoItemId(item.itemId)))
        .sort(
          (a, b) => new Date(a.card.dueAt).getTime() - new Date(b.card.dueAt).getTime()
        );

      let chosen = pool[Math.floor(Math.random() * pool.length)];
      if (dueInPool.length > 0 && Math.random() < 0.7) {
        const candidate = GEO_CODE_MAP[codeFromGeoItemId(dueInPool[0].itemId)];
        if (candidate && candidate.code !== excludeCode) {
          chosen = candidate;
        }
      } else if (chosen.code === excludeCode && pool.length > 1) {
        const others = pool.filter((e) => e.code !== excludeCode);
        chosen = others[Math.floor(Math.random() * others.length)];
      }

      setTarget(chosen);
      questionStartRef.current = performance.now();
    },
    [pool, scheduledItems]
  );

  const choices = useMemo(() => getGeoChoices(target), [target]);

  const handleChoice = useCallback(
    (guess: GeoCodeEntry) => {
      if (isPaused) return;
      void audioEngine.unlockAudio();

      const correct = guess.code === target.code;
      const elapsed = Math.round(performance.now() - questionStartRef.current);

      onRecordResult({
        itemId: `geo_${target.code}`,
        prompt: target.kind === 'ISO' ? `.${target.code}` : target.code,
        expected: target.label,
        actual: guess.label,
        correct,
        responseTimeMs: elapsed,
      });

      if (correct) {
        audioEngine.playFeedback('success');
        setFeedback({
          correct: true,
          message: `[HIT] ${target.code} = ${target.label.toUpperCase()}`,
        });
        pickNext(target.code);
      } else {
        audioEngine.playFeedback('error');
        setFeedback({
          correct: false,
          message: `[MISS] ${target.code} IS ${target.label.toUpperCase()}`,
        });
      }
    },
    [isPaused, onRecordResult, pickNext, target]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        if (choices[idx]) {
          e.preventDefault();
          handleChoice(choices[idx]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [choices, handleChoice, isPaused]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] pb-3 font-mono text-[11px]">
        <div className="flex items-center gap-1.5">
          {(['ALL', 'IATA', 'ISO'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setKindFilter(k);
                const nextPool =
                  k === 'ALL'
                    ? GEO_CODE_ENTRIES
                    : GEO_CODE_ENTRIES.filter((e) => e.kind === k);
                setTarget(nextPool[Math.floor(Math.random() * nextPool.length)]);
              }}
              className={
                kindFilter === k
                  ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                  : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
              }
            >
              {k}
            </button>
          ))}
        </div>
        <span className="text-[#888888]">PRESS [1–4] TO MATCH CODE</span>
      </div>

      <div className="hw-well mx-auto flex max-w-md flex-col items-center p-5 font-mono">
        <div className="text-[10px] uppercase tracking-widest text-[#888888]">
          {target.kind === 'IATA' ? 'LUGGAGE TAG // IATA-3' : 'DOMAIN & LABEL // ISO-3166'}
        </div>
        <div className="mt-2 text-5xl font-bold tracking-[0.2em] text-[#FF5500]">
          {target.kind === 'ISO' ? `.${target.code}` : target.code}
        </div>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {choices.map((entry, idx) => (
          <button
            key={entry.code}
            type="button"
            onClick={() => handleChoice(entry)}
            className="hw-keycap-secondary flex items-center justify-between px-4 py-3.5 text-left text-xs"
          >
            <span className="font-bold text-[#F5F5F5]">{entry.label}</span>
            <span className="ml-2 text-[10px] text-[#888888]">[{idx + 1}]</span>
          </button>
        ))}
      </div>

      {feedback && (
        <div
          className={`rounded-[2px] border px-3 py-2 text-center font-mono text-xs ${
            feedback.correct
              ? 'border-[#262626] bg-[#0B0B0B] text-[#F5F5F5]'
              : 'border-[#FF5500] bg-[#0B0B0B] text-[#FF5500]'
          }`}
        >
          {feedback.message}
        </div>
      )}
    </div>
  );
}
