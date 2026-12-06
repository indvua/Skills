import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  CLOUD_BY_ID,
  CLOUD_PROFILES,
  WEATHER_CASES,
  type BarometerTrend,
  type CloudTypeId,
  type WeatherForecastCase,
} from './cloudWeatherData';

function CloudDeckProfilerSvg({
  cloudId,
  trend,
  pressureHpa,
}: {
  cloudId: CloudTypeId;
  trend: BarometerTrend;
  pressureHpa?: number;
}) {
  const profile = CLOUD_BY_ID[cloudId];
  const trendColor = trend === 'FALLING' ? '#FF5500' : '#F5F5F5';

  return (
    <svg
      viewBox="0 0 320 200"
      className="w-full border border-[#262626] bg-[#0B0B0B] rounded-[2px]"
      role="img"
      aria-label={`${profile.name} altitude profile`}
    >
      {/* Altitude grid lines: 0km=170, 12km=26 (12px per km) */}
      {[0, 3, 6, 9, 12].map((km) => {
        const y = 170 - km * 12;
        return (
          <g key={km}>
            <line
              x1={36}
              y1={y}
              x2={250}
              y2={y}
              stroke="#1E1E1E"
              strokeWidth={1}
              strokeDasharray={km === 0 ? undefined : '2 3'}
            />
            <text
              x={30}
              y={y + 3}
              textAnchor="end"
              fill="#666666"
              fontSize="8"
              fontFamily="monospace"
            >
              {km}km
            </text>
          </g>
        );
      })}

      {/* Ground baseline */}
      <line x1={36} y1={170} x2={250} y2={170} stroke="#333333" strokeWidth={2} />

      {/* Vector Cloud Silhouettes */}
      {cloudId === 'cumulonimbus' && (
        <g>
          {/* Anvil + towering column 1km..12km */}
          <path
            d="M 76 158 L 210 158 L 200 130 L 185 95 L 185 52 L 228 34 L 224 26 L 68 26 L 78 44 L 105 56 L 100 105 L 82 135 Z"
            fill="#1A1A1A"
            stroke="#FF5500"
            strokeWidth={1.5}
          />
          {/* Lightning bolt */}
          <polyline
            points="142,158 134,166 142,166 135,176"
            fill="none"
            stroke="#FF5500"
            strokeWidth={1.5}
          />
        </g>
      )}

      {cloudId === 'cirrus' && (
        <g>
          {/* High wispy streaks 8-11km */}
          <path
            d="M 62 56 Q 110 42 162 50 Q 198 54 226 38"
            fill="none"
            stroke="#F5F5F5"
            strokeWidth={2}
          />
          <path
            d="M 74 72 Q 124 58 176 64 Q 204 66 232 52"
            fill="none"
            stroke="#888888"
            strokeWidth={1.5}
          />
          <path
            d="M 90 42 Q 134 32 184 36"
            fill="none"
            stroke="#FF5500"
            strokeWidth={1.2}
            strokeDasharray="4 2"
          />
        </g>
      )}

      {cloudId === 'nimbostratus' && (
        <g>
          {/* Thick dark deck 0.8-3.5km + rain shafts */}
          <rect
            x={54}
            y={128}
            width={182}
            height={30}
            fill="#1A1A1A"
            stroke="#FF5500"
            strokeWidth={1.5}
          />
          {[70, 94, 118, 142, 166, 190, 214].map((rx) => (
            <line
              key={rx}
              x1={rx}
              y1={158}
              x2={rx - 6}
              y2={170}
              stroke="#888888"
              strokeWidth={1.2}
            />
          ))}
        </g>
      )}

      {cloudId === 'cumulus' && (
        <g>
          {/* Flat base, puffy domes 1-2.8km */}
          <path
            d="M 70 156 L 146 156 L 146 144 Q 140 132 126 136 Q 116 122 98 130 Q 82 128 74 142 Z"
            fill="#1A1A1A"
            stroke="#F5F5F5"
            strokeWidth={1.5}
          />
          <path
            d="M 162 154 L 222 154 L 222 145 Q 214 134 200 138 Q 186 130 172 140 Z"
            fill="#141414"
            stroke="#888888"
            strokeWidth={1.5}
          />
        </g>
      )}

      {cloudId === 'stratus' && (
        <g>
          {/* Low flat blanket 0.2-1.6km */}
          <rect
            x={48}
            y={148}
            width={194}
            height={16}
            fill="#1A1A1A"
            stroke="#888888"
            strokeWidth={1.5}
          />
          <line
            x1={60}
            y1={156}
            x2={230}
            y2={156}
            stroke="#444444"
            strokeWidth={1}
            strokeDasharray="6 4"
          />
        </g>
      )}

      {/* Barometer Panel on Right */}
      <rect
        x={258}
        y={20}
        width={52}
        height={150}
        fill="#141414"
        stroke="#262626"
        strokeWidth={1}
      />
      <text
        x={284}
        y={34}
        textAnchor="middle"
        fill="#888888"
        fontSize="8"
        fontFamily="monospace"
      >
        BARO
      </text>
      <text
        x={284}
        y={48}
        textAnchor="middle"
        fill="#F5F5F5"
        fontSize="9"
        fontWeight="bold"
        fontFamily="monospace"
      >
        {pressureHpa ?? (trend === 'FALLING' ? 1002 : trend === 'RISING' ? 1022 : 1013)}
      </text>
      <text
        x={284}
        y={58}
        textAnchor="middle"
        fill="#666666"
        fontSize="7"
        fontFamily="monospace"
      >
        hPa
      </text>

      {/* Trend arrow */}
      {trend === 'RISING' && (
        <path
          d="M 284 78 L 284 128 M 284 78 L 276 88 M 284 78 L 292 88"
          stroke="#F5F5F5"
          strokeWidth={2.5}
          fill="none"
        />
      )}
      {trend === 'STEADY' && (
        <path
          d="M 268 104 L 300 104 M 292 96 L 300 104 L 292 112"
          stroke="#F5F5F5"
          strokeWidth={2.5}
          fill="none"
        />
      )}
      {trend === 'FALLING' && (
        <path
          d="M 284 78 L 284 128 M 284 128 L 276 118 M 284 128 L 292 118"
          stroke="#FF5500"
          strokeWidth={2.5}
          fill="none"
        />
      )}

      <text
        x={284}
        y={154}
        textAnchor="middle"
        fill={trendColor}
        fontSize="8"
        fontWeight="bold"
        fontFamily="monospace"
      >
        {trend}
      </text>

      {/* Footer telemetry */}
      <text x={36} y={190} fill="#FF5500" fontSize="9" fontWeight="bold" fontFamily="monospace">
        [{profile.code}] {profile.name.toUpperCase()}
      </text>
      <text x={250} y={190} textAnchor="end" fill="#888888" fontSize="8" fontFamily="monospace">
        ALT: {profile.altitudeKm}
      </text>
    </svg>
  );
}

export function CloudWeatherBriefing({ onStartDrill }: SkillBriefingProps) {
  const [cloudId, setCloudId] = useState<CloudTypeId>('cirrus');
  const [trend, setTrend] = useState<BarometerTrend>('FALLING');
  const profile = CLOUD_BY_ID[cloudId];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {CLOUD_PROFILES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                void audioEngine.unlockAudio();
                audioEngine.playClick();
                setCloudId(c.id);
                setTrend(c.defaultTrend);
              }}
              className={
                cloudId === c.id
                  ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                  : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
              }
            >
              {c.code} · {c.name}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <CloudDeckProfilerSvg cloudId={cloudId} trend={trend} />

        <div className="hw-well flex flex-col justify-between p-3.5 font-mono text-xs">
          <div className="space-y-2">
            <div className="text-[10px] uppercase tracking-widest text-[#888888]">
              BAROMETER TREND TOGGLE
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(['RISING', 'STEADY', 'FALLING'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setTrend(t);
                  }}
                  className={
                    trend === t
                      ? 'hw-keycap-primary py-1.5 text-[10px]'
                      : 'hw-keycap-secondary py-1.5 text-[10px]'
                  }
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="pt-1 text-[#888888]">{profile.appearance}</div>
            <div className="border-t border-[#262626] pt-2 text-[#FF5500] font-bold">
              6–24H FORECAST: {profile.forecastByTrend[trend]}
            </div>
          </div>
          <div className="mt-2 border-t border-[#262626] pt-2 text-[10px] text-[#888888]">
            RULE: FALLING PRESSURE + HIGH CIRRUS = FRONT IN 12–24H.
          </div>
        </div>
      </div>
    </div>
  );
}

export function CloudWeatherSandbox(_props: SkillBriefingProps) {
  const [cloudId, setCloudId] = useState<CloudTypeId>('cumulus');
  const [trend, setTrend] = useState<BarometerTrend>('STEADY');
  const [pressureHpa, setPressureHpa] = useState(1013);
  const profile = CLOUD_BY_ID[cloudId];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const idx = CLOUD_PROFILES.findIndex((c) => c.id === cloudId);
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        audioEngine.playClick();
        setCloudId(CLOUD_PROFILES[(idx + 1) % CLOUD_PROFILES.length].id);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        audioEngine.playClick();
        setCloudId(CLOUD_PROFILES[(idx - 1 + CLOUD_PROFILES.length) % CLOUD_PROFILES.length].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cloudId]);

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <CloudDeckProfilerSvg cloudId={cloudId} trend={trend} pressureHpa={pressureHpa} />

      <div className="hw-well flex flex-col justify-between p-3.5 font-mono text-xs tabular-nums">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {CLOUD_PROFILES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setCloudId(c.id);
                }}
                className={
                  cloudId === c.id
                    ? 'hw-keycap-primary px-2 py-1 text-[10px]'
                    : 'hw-keycap-secondary px-2 py-1 text-[10px]'
                }
              >
                {c.code}
              </button>
            ))}
          </div>

          <label className="block space-y-1">
            <div className="flex justify-between text-[10px] text-[#888888]">
              <span>BAROMETRIC PRESSURE</span>
              <span className="text-[#F5F5F5]">{pressureHpa} hPa</span>
            </div>
            <input
              type="range"
              min={985}
              max={1035}
              value={pressureHpa}
              onChange={(e) => {
                const next = Number(e.target.value);
                setTrend(next < pressureHpa ? 'FALLING' : next > pressureHpa ? 'RISING' : 'STEADY');
                setPressureHpa(next);
              }}
              className="w-full accent-[#FF5500]"
            />
          </label>

          <div className="grid grid-cols-3 gap-1.5">
            {(['RISING', 'STEADY', 'FALLING'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setTrend(t);
                }}
                className={
                  trend === t
                    ? 'hw-keycap-primary py-1.5 text-[10px]'
                    : 'hw-keycap-secondary py-1.5 text-[10px]'
                }
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 border-t border-[#262626] pt-2.5 space-y-1">
          <div className="text-[#F5F5F5] font-bold">{profile.name} ({profile.altitudeKm})</div>
          <div className="text-[#FF5500]">{profile.forecastByTrend[trend]}</div>
        </div>
      </div>
    </div>
  );
}

export function CloudWeatherDrill({ isPaused, onRecordResult }: SkillDrillProps) {
  const [caseIdx, setCaseIdx] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const startRef = useRef(performance.now());

  const current: WeatherForecastCase = WEATHER_CASES[caseIdx % WEATHER_CASES.length];

  const handleChoice = useCallback(
    (idx: number) => {
      if (isPaused) return;
      void audioEngine.unlockAudio();
      const correct = idx === current.correctIndex;
      const elapsed = Math.round(performance.now() - startRef.current);

      onRecordResult({
        itemId: current.itemId,
        prompt: current.label,
        expected: current.options[current.correctIndex],
        actual: current.options[idx],
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct ? `[HIT] ${current.rationale}` : `[MISS] ${current.rationale}`,
      });
      setCaseIdx((i) => (i + 1) % WEATHER_CASES.length);
      startRef.current = performance.now();
    },
    [current, isPaused, onRecordResult]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        handleChoice(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleChoice, isPaused]);

  return (
    <div className="space-y-3 font-mono">
      <div className="grid gap-3 md:grid-cols-2 items-center">
        <CloudDeckProfilerSvg
          cloudId={current.cloudId}
          trend={current.trend}
          pressureHpa={current.pressureHpa}
        />

        <div className="space-y-2">
          <div className="hw-well p-3 text-xs">
            <div className="text-[10px] text-[#888888]">6–24H FORECAST CALL</div>
            <div className="mt-1 font-bold text-[#F5F5F5]">{current.label}</div>
          </div>
          <div className="grid gap-1.5">
            {current.options.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleChoice(idx)}
                className="hw-keycap-secondary px-3 py-2.5 text-left text-xs normal-case tracking-normal"
              >
                <span className="mr-2 text-[#FF5500]">[{idx + 1}]</span>
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>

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
