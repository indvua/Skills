import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../core/audioEngine';
import type { SkillBriefingProps, SkillDrillProps } from '../../core/types';
import {
  APPLIANCES,
  BATTERY_PRESETS,
  CIRCUIT_DRILL_BY_ID,
  CIRCUIT_DRILL_CASES,
  calcAmps,
  calcRuntimeHours,
  calcSafeContinuousAmps,
  formatAmps,
  formatRuntimeHours,
  type BreakerRating,
  type CircuitDrillCase,
  type CircuitVoltage,
} from './circuitLoadData';

function BreakerPanelSvg({
  breakerAmps,
  volts,
  totalWatts,
  tripped,
  onResetBreaker,
  hideAmpsReadout = false,
  hideWattsReadout = false,
  displayAmpsOverride,
}: {
  breakerAmps: BreakerRating;
  volts: CircuitVoltage;
  totalWatts: number;
  tripped: boolean;
  onResetBreaker?: () => void;
  hideAmpsReadout?: boolean;
  hideWattsReadout?: boolean;
  displayAmpsOverride?: number;
}) {
  const amps = displayAmpsOverride ?? calcAmps(totalWatts, volts);
  const safeAmps = calcSafeContinuousAmps(breakerAmps);
  const maxWatts = breakerAmps * volts;
  const maxMeterAmps = breakerAmps === 15 ? 24 : 30;
  const fillPct = hideAmpsReadout
    ? 0
    : Math.min(100, Math.round((amps / maxMeterAmps) * 100));
  const safePct = Math.round((safeAmps / maxMeterAmps) * 100);
  const tripPct = Math.round((breakerAmps / maxMeterAmps) * 100);
  const isOver80 = !hideAmpsReadout && amps > safeAmps;

  const meterX = 18;
  const meterW = 284;
  const safeX = meterX + (meterW * safePct) / 100;
  const tripX = meterX + (meterW * tripPct) / 100;

  return (
    <svg
      viewBox="0 0 320 212"
      className="w-full border border-[#262626] bg-[#0B0B0B] rounded-[2px]"
      role="img"
      aria-label={`${breakerAmps}A ${volts}V circuit breaker panel`}
    >
      {/* Panel Outer Frame */}
      <rect
        x={10}
        y={10}
        width={300}
        height={192}
        fill="#141414"
        stroke={tripped ? '#FF5500' : '#262626'}
        strokeWidth={tripped ? 2 : 1}
      />

      {/* Top Nameplate */}
      <text
        x={20}
        y={28}
        fill="#888888"
        fontSize="8"
        fontFamily="monospace"
        letterSpacing="1"
      >
        MAIN BRANCH BREAKER // {volts}V AC
      </text>
      <text
        x={300}
        y={28}
        textAnchor="end"
        fill={tripped ? '#FF5500' : '#F5F5F5'}
        fontSize="9"
        fontWeight="bold"
        fontFamily="monospace"
      >
        {tripped ? 'STATUS: TRIPPED' : isOver80 ? 'STATUS: >80% PEAK' : 'STATUS: NOMINAL'}
      </text>

      {/* Breaker Switch Assembly */}
      <g
        onClick={onResetBreaker}
        className={onResetBreaker ? 'cursor-pointer' : undefined}
      >
        <rect
          x={20}
          y={40}
          width={118}
          height={72}
          fill="#0B0B0B"
          stroke="#262626"
          strokeWidth={1}
        />
        {/* Breaker rating stamp */}
        <text
          x={32}
          y={62}
          fill="#FF5500"
          fontSize="20"
          fontWeight="bold"
          fontFamily="monospace"
        >
          {breakerAmps}A
        </text>
        <text x={32} y={77} fill="#888888" fontSize="8" fontFamily="monospace">
          {hideWattsReadout ? 'MAX ???W' : `MAX ${maxWatts}W`}
        </text>
        <text x={32} y={90} fill="#888888" fontSize="8" fontFamily="monospace">
          80% {safeAmps}A
        </text>
        <text x={32} y={102} fill="#666666" fontSize="8" fontFamily="monospace">
          {hideWattsReadout ? '(???W CONT)' : `(${Math.round(safeAmps * volts)}W CONT)`}
        </text>

        {/* Mechanical Rocker Track */}
        <rect
          x={96}
          y={50}
          width={30}
          height={52}
          fill="#141414"
          stroke="#333333"
          strokeWidth={1}
        />
        <rect
          x={99}
          y={tripped ? 75 : 53}
          width={24}
          height={24}
          fill={tripped ? '#FF5500' : '#F5F5F5'}
          stroke="#0B0B0B"
          strokeWidth={1}
        />
        <text
          x={111}
          y={tripped ? 90 : 68}
          textAnchor="middle"
          fill="#000000"
          fontSize="7"
          fontWeight="bold"
          fontFamily="monospace"
        >
          {tripped ? 'TRIP' : 'ON'}
        </text>
      </g>

      {/* Live Formula Telemetry Box */}
      <rect
        x={148}
        y={40}
        width={152}
        height={72}
        fill="#0B0B0B"
        stroke="#262626"
        strokeWidth={1}
      />
      <text x={158} y={56} fill="#888888" fontSize="8" fontFamily="monospace">
        LIVE DRAW (I = P / V)
      </text>
      <text
        x={158}
        y={78}
        fill={tripped || isOver80 ? '#FF5500' : '#F5F5F5'}
        fontSize="18"
        fontWeight="bold"
        fontFamily="monospace"
      >
        {hideAmpsReadout ? '??? A' : `${formatAmps(amps)} A`}
      </text>
      <text x={158} y={96} fill="#888888" fontSize="9" fontFamily="monospace">
        {hideWattsReadout ? `???W ÷ ${volts}V` : `${totalWatts}W ÷ ${volts}V`}
      </text>
      <text
        x={290}
        y={96}
        textAnchor="end"
        fill="#888888"
        fontSize="9"
        fontFamily="monospace"
      >
        {hideAmpsReadout ? '?%' : `${Math.round((amps / breakerAmps) * 100)}%`}
      </text>

      {/* Ampacity Load Bar */}
      <text x={18} y={134} fill="#888888" fontSize="8" fontFamily="monospace">
        0A
      </text>
      <text
        x={safeX}
        y={134}
        textAnchor="middle"
        fill="#888888"
        fontSize="8"
        fontFamily="monospace"
      >
        80% ({safeAmps}A)
      </text>
      <text
        x={tripX}
        y={134}
        textAnchor="middle"
        fill="#FF5500"
        fontSize="8"
        fontWeight="bold"
        fontFamily="monospace"
      >
        TRIP {breakerAmps}A
      </text>

      <rect
        x={meterX}
        y={140}
        width={meterW}
        height={22}
        fill="#0B0B0B"
        stroke="#262626"
        strokeWidth={1}
      />
      {/* 80% to 100% Caution Zone */}
      <rect
        x={safeX}
        y={141}
        width={tripX - safeX}
        height={20}
        fill="#1A120E"
      />
      {/* Active Fill Bar */}
      {!hideAmpsReadout && fillPct > 0 && (
        <rect
          x={meterX + 1}
          y={142}
          width={Math.max(2, ((meterW - 2) * fillPct) / 100)}
          height={18}
          fill={tripped || isOver80 ? '#FF5500' : '#F5F5F5'}
        />
      )}
      {/* Safe & Trip Threshold Lines */}
      <line
        x1={safeX}
        y1={137}
        x2={safeX}
        y2={166}
        stroke="#888888"
        strokeWidth={1}
        strokeDasharray="2 2"
      />
      <line
        x1={tripX}
        y1={137}
        x2={tripX}
        y2={166}
        stroke="#FF5500"
        strokeWidth={2}
      />

      <text x={18} y={186} fill="#888888" fontSize="8" fontFamily="monospace">
        {tripped
          ? 'OVERLOAD DETECTED: SHED APPLIANCE LOAD & RESET BREAKER'
          : '80% CONTINUOUS RULE PREVENTS NUISANCE THERMAL TRIPS'}
      </text>
    </svg>
  );
}

function BatteryGaugeSvg({
  wh,
  loadWatts,
  efficiency = 1,
  hideRuntime = false,
}: {
  wh: number;
  loadWatts: number;
  efficiency?: number;
  hideRuntime?: boolean;
}) {
  const hours = calcRuntimeHours(wh, loadWatts, efficiency);
  const effPct = Math.round(efficiency * 100);
  const barFillPct = Math.min(100, Math.round((wh / 2400) * 100));

  return (
    <svg
      viewBox="0 0 320 190"
      className="w-full border border-[#262626] bg-[#0B0B0B] rounded-[2px]"
      role="img"
      aria-label={`Battery ${wh}Wh runtime gauge at ${loadWatts}W`}
    >
      <rect
        x={10}
        y={10}
        width={300}
        height={170}
        fill="#141414"
        stroke="#262626"
        strokeWidth={1}
      />
      <text x={20} y={28} fill="#888888" fontSize="8" fontFamily="monospace">
        BATTERY BANK TELEMETRY // t = Wh ÷ W
      </text>
      <text
        x={300}
        y={28}
        textAnchor="end"
        fill="#FF5500"
        fontSize="8"
        fontWeight="bold"
        fontFamily="monospace"
      >
        EFF: {effPct}%
      </text>

      {/* Battery cell outline */}
      <rect
        x={20}
        y={42}
        width={136}
        height={64}
        fill="#0B0B0B"
        stroke="#F5F5F5"
        strokeWidth={1.5}
      />
      <rect x={156} y={60} width={8} height={28} fill="#F5F5F5" />
      <rect
        x={24}
        y={46}
        width={Math.max(8, (128 * barFillPct) / 100)}
        height={56}
        fill="#1A120E"
        stroke="#FF5500"
        strokeWidth={1}
      />
      <text
        x={88}
        y={72}
        textAnchor="middle"
        fill="#F5F5F5"
        fontSize="16"
        fontWeight="bold"
        fontFamily="monospace"
      >
        {wh} Wh
      </text>
      <text
        x={88}
        y={88}
        textAnchor="middle"
        fill="#888888"
        fontSize="8"
        fontFamily="monospace"
      >
        STORED ENERGY
      </text>

      {/* Arrow & Runtime readout */}
      <line x1={170} y1={74} x2={194} y2={74} stroke="#FF5500" strokeWidth={2} />
      <polygon points="190,69 200,74 190,79" fill="#FF5500" />

      <rect
        x={204}
        y={42}
        width={96}
        height={64}
        fill="#0B0B0B"
        stroke="#262626"
        strokeWidth={1}
      />
      <text x={212} y={58} fill="#888888" fontSize="8" fontFamily="monospace">
        EST. RUNTIME
      </text>
      <text
        x={212}
        y={80}
        fill="#FF5500"
        fontSize="15"
        fontWeight="bold"
        fontFamily="monospace"
      >
        {hideRuntime ? '??? h' : formatRuntimeHours(hours)}
      </text>
      <text x={212} y={96} fill="#888888" fontSize="8" fontFamily="monospace">
        @ {loadWatts}W DRAW
      </text>

      <rect
        x={20}
        y={122}
        width={280}
        height={42}
        fill="#0B0B0B"
        stroke="#262626"
        strokeWidth={1}
      />
      <text x={30} y={140} fill="#888888" fontSize="9" fontFamily="monospace">
        FORMULA: ({wh}Wh × {effPct}%) ÷ {loadWatts}W
      </text>
      <text x={30} y={156} fill="#F5F5F5" fontSize="9" fontFamily="monospace">
        {hideRuntime
          ? 'COMPUTE RUNTIME HOURS (DECIMAL OR WHOLE)'
          : `EXACT DECIMAL: ${hours.toFixed(2)} HOURS`}
      </text>
    </svg>
  );
}

function InteractiveBreakerWorkbench({
  allowVoltageSwitch,
  extraControls,
}: {
  allowVoltageSwitch: boolean;
  extraControls?: React.ReactNode;
}) {
  const [breakerAmps, setBreakerAmps] = useState<BreakerRating>(15);
  const [volts, setVolts] = useState<CircuitVoltage>(120);
  const [activeIds, setActiveIds] = useState<string[]>(['pc_rig', 'mini_fridge']);
  const [tripped, setTripped] = useState(false);

  const activeAppliances = APPLIANCES.filter((a) => activeIds.includes(a.id));
  const totalWatts = activeAppliances.reduce((sum, a) => sum + a.watts, 0);
  const totalAmps = calcAmps(totalWatts, volts);
  const isOverloaded = totalAmps > breakerAmps;

  const triggerTripSound = useCallback(() => {
    audioEngine.playNoise({ durationMs: 65, filterFreq: 850, gain: 0.1 });
    audioEngine.playTone({
      frequency: 135,
      durationMs: 130,
      type: 'sawtooth',
      gain: 0.09,
    });
  }, []);

  const toggleAppliance = useCallback(
    (appId: string) => {
      void audioEngine.unlockAudio();
      setActiveIds((prev) => {
        const exists = prev.includes(appId);
        const next = exists ? prev.filter((id) => id !== appId) : [...prev, appId];
        const nextWatts = APPLIANCES.filter((a) => next.includes(a.id)).reduce(
          (s, a) => s + a.watts,
          0
        );
        const nextAmps = calcAmps(nextWatts, volts);
        if (nextAmps > breakerAmps) {
          setTripped(true);
          triggerTripSound();
        } else {
          audioEngine.playClick({ frequency: exists ? 880 : 1220 });
        }
        return next;
      });
    },
    [breakerAmps, triggerTripSound, volts]
  );

  const handleResetBreaker = useCallback(() => {
    void audioEngine.unlockAudio();
    if (isOverloaded) {
      setTripped(true);
      triggerTripSound();
    } else {
      setTripped(false);
      audioEngine.playFeedback('success');
    }
  }, [isOverloaded, triggerTripSound]);

  const handleBreakerRatingChange = useCallback(
    (rating: BreakerRating) => {
      void audioEngine.unlockAudio();
      setBreakerAmps(rating);
      if (calcAmps(totalWatts, volts) > rating) {
        setTripped(true);
        triggerTripSound();
      } else {
        setTripped(false);
        audioEngine.playClick();
      }
    },
    [totalWatts, triggerTripSound, volts]
  );

  const handleVoltageChange = useCallback(
    (nextVolts: CircuitVoltage) => {
      void audioEngine.unlockAudio();
      setVolts(nextVolts);
      if (calcAmps(totalWatts, nextVolts) > breakerAmps) {
        setTripped(true);
        triggerTripSound();
      } else {
        setTripped(false);
        audioEngine.playClick();
      }
    },
    [breakerAmps, totalWatts, triggerTripSound]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '8') {
        e.preventDefault();
        const app = APPLIANCES[Number(e.key) - 1];
        if (app) toggleAppliance(app.id);
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        handleResetBreaker();
      } else if (e.key.toLowerCase() === 'b') {
        e.preventDefault();
        handleBreakerRatingChange(breakerAmps === 15 ? 20 : 15);
      } else if (allowVoltageSwitch && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        handleVoltageChange(volts === 120 ? 240 : 120);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    allowVoltageSwitch,
    breakerAmps,
    handleBreakerRatingChange,
    handleResetBreaker,
    handleVoltageChange,
    toggleAppliance,
    volts,
  ]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {([15, 20] as const).map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => handleBreakerRatingChange(rating)}
              className={
                breakerAmps === rating
                  ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                  : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
              }
            >
              {rating}A BREAKER
            </button>
          ))}
          {allowVoltageSwitch &&
            ([120, 240] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => handleVoltageChange(v)}
                className={
                  volts === v
                    ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                    : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
                }
              >
                {v}V
              </button>
            ))}
          <button
            type="button"
            onClick={handleResetBreaker}
            className={
              tripped
                ? 'hw-keycap-primary px-2.5 py-1 text-[10px]'
                : 'hw-keycap-secondary px-2.5 py-1 text-[10px]'
            }
          >
            {tripped ? '[ RESET BREAKER (R) ]' : 'BREAKER: LATCHED'}
          </button>
        </div>
        {extraControls}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <BreakerPanelSvg
          breakerAmps={breakerAmps}
          volts={volts}
          totalWatts={totalWatts}
          tripped={tripped}
          onResetBreaker={handleResetBreaker}
        />

        <div className="hw-well flex flex-col justify-between p-3 font-mono text-xs">
          <div>
            <div className="mb-2 flex items-center justify-between text-[10px] text-[#888888]">
              <span>APPLIANCE BRANCHES (KEYS 1–8)</span>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setActiveIds([]);
                  setTripped(false);
                }}
                className="text-[#FF5500]"
              >
                [ SHED ALL ]
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {APPLIANCES.map((app) => {
                const active = activeIds.includes(app.id);
                const appAmps = formatAmps(calcAmps(app.watts, volts));
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => toggleAppliance(app.id)}
                    className={
                      active
                        ? 'hw-keycap-primary flex items-center justify-between px-2.5 py-2 text-left text-[10px]'
                        : 'hw-keycap-secondary flex items-center justify-between px-2.5 py-2 text-left text-[10px]'
                    }
                  >
                    <span className="truncate">
                      [{app.slot}] {app.name}
                    </span>
                    <span className="ml-1 shrink-0 tabular-nums">
                      {app.watts}W · {appAmps}A
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-2.5 border-t border-[#262626] pt-2 text-[10px] tabular-nums">
            <div className="flex justify-between text-[#888888]">
              <span>TOTAL: {totalWatts}W ÷ {volts}V</span>
              <span className={tripped ? 'font-bold text-[#FF5500]' : 'font-bold text-[#F5F5F5]'}>
                {formatAmps(totalAmps)}A / {breakerAmps}.0A
              </span>
            </div>
            <div className="mt-1 text-[#888888]">
              FORMULAS: I = P / V · P = V × I · RUNTIME = Wh / W
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CircuitLoadBriefing({ onStartDrill }: SkillBriefingProps) {
  return (
    <InteractiveBreakerWorkbench
      allowVoltageSwitch={false}
      extraControls={
        <button
          type="button"
          onClick={onStartDrill}
          className="hw-keycap-primary px-3 py-1 text-[10px]"
        >
          [ 60S DRILL ]
        </button>
      }
    />
  );
}

export function CircuitLoadSandbox(_props: SkillBriefingProps) {
  const [tab, setTab] = useState<'breaker' | 'battery'>('breaker');
  const [wh, setWh] = useState(500);
  const [loadWatts, setLoadWatts] = useState(120);
  const [efficiency, setEfficiency] = useState<1 | 0.85>(1);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-1.5 border-b border-[#262626] pb-2">
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            setTab('breaker');
          }}
          className={
            tab === 'breaker'
              ? 'hw-keycap-primary px-3 py-1 text-[10px]'
              : 'hw-keycap-secondary px-3 py-1 text-[10px]'
          }
        >
          BREAKER RIG (120V / 240V)
        </button>
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            setTab('battery');
          }}
          className={
            tab === 'battery'
              ? 'hw-keycap-primary px-3 py-1 text-[10px]'
              : 'hw-keycap-secondary px-3 py-1 text-[10px]'
          }
        >
          BATTERY RUNTIME (Wh / W)
        </button>
      </div>

      {tab === 'breaker' ? (
        <InteractiveBreakerWorkbench allowVoltageSwitch />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          <BatteryGaugeSvg
            wh={wh}
            loadWatts={loadWatts}
            efficiency={efficiency}
          />

          <div className="hw-well flex flex-col justify-between p-3.5 font-mono text-xs tabular-nums">
            <div className="space-y-3">
              <div>
                <div className="mb-1 text-[10px] text-[#888888]">
                  BATTERY BANK PRESET
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {BATTERY_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setWh(p.wh);
                      }}
                      className={
                        wh === p.wh
                          ? 'hw-keycap-primary py-1.5 text-[10px]'
                          : 'hw-keycap-secondary py-1.5 text-[10px]'
                      }
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-[10px] text-[#888888]">
                  <span>CAPACITY (Wh)</span>
                  <span className="text-[#F5F5F5]">{wh} Wh</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={2400}
                  step={50}
                  value={wh}
                  onChange={(e) => setWh(Number(e.target.value))}
                  className="w-full accent-[#FF5500]"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-[10px] text-[#888888]">
                  <span>APPLIANCE DRAW (W)</span>
                  <span className="text-[#FF5500]">{loadWatts} W</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={1200}
                  step={20}
                  value={loadWatts}
                  onChange={(e) => setLoadWatts(Number(e.target.value))}
                  className="w-full accent-[#FF5500]"
                />
              </label>

              <div className="flex gap-1.5">
                {([1, 0.85] as const).map((eff) => (
                  <button
                    key={eff}
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      setEfficiency(eff);
                    }}
                    className={
                      efficiency === eff
                        ? 'hw-keycap-primary flex-1 py-1.5 text-[10px]'
                        : 'hw-keycap-secondary flex-1 py-1.5 text-[10px]'
                    }
                  >
                    {eff === 1 ? 'IDEAL (100%)' : 'AC INVERTER (85%)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 border-t border-[#262626] pt-2 text-[10px] text-[#888888]">
              TIP: 12V × 100Ah BATTERY = 1200Wh. AC INVERTERS LOSE ~15%.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TactileDecimalNumpad({
  onChar,
  onClear,
  onEnter,
}: {
  onChar: (ch: string) => void;
  onClear: () => void;
  onEnter: () => void;
}) {
  const digits = ['7', '8', '9', '4', '5', '6', '1', '2', '3'];
  return (
    <div className="mx-auto grid w-full max-w-[260px] grid-cols-3 gap-1.5">
      {digits.map((d) => (
        <button
          key={d}
          type="button"
          onClick={() => onChar(d)}
          className="hw-keycap-secondary py-2.5 text-sm font-bold"
        >
          {d}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onChar('.')}
        className="hw-keycap-secondary py-2.5 text-sm font-bold"
      >
        .
      </button>
      <button
        type="button"
        onClick={() => onChar('0')}
        className="hw-keycap-secondary py-2.5 text-sm font-bold"
      >
        0
      </button>
      <button
        type="button"
        onClick={() => {
          void audioEngine.unlockAudio();
          audioEngine.playClick({ frequency: 700 });
          onClear();
        }}
        className="hw-keycap-secondary py-2.5 text-xs text-[#888888]"
      >
        CLR
      </button>
      <button
        type="button"
        onClick={onEnter}
        className="hw-keycap-primary col-span-3 py-2.5 text-xs"
      >
        LOCK ANSWER [ENTER]
      </button>
    </div>
  );
}

export function CircuitLoadDrill({
  isPaused,
  nextDueItem,
  onRecordResult,
}: SkillDrillProps) {
  const [current, setCurrent] = useState<CircuitDrillCase>(() =>
    nextDueItem && CIRCUIT_DRILL_BY_ID[nextDueItem.itemId]
      ? CIRCUIT_DRILL_BY_ID[nextDueItem.itemId]
      : CIRCUIT_DRILL_CASES[0]
  );
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const startRef = useRef(performance.now());
  const nextDueRef = useRef(nextDueItem);
  nextDueRef.current = nextDueItem;

  const advanceCase = useCallback((excludeId?: string) => {
    const pool = CIRCUIT_DRILL_CASES.filter((c) => c.itemId !== excludeId);
    let next = pool[Math.floor(Math.random() * pool.length)] ?? CIRCUIT_DRILL_CASES[0];
    if (nextDueRef.current && Math.random() < 0.6) {
      const candidate = CIRCUIT_DRILL_BY_ID[nextDueRef.current.itemId];
      if (candidate && candidate.itemId !== excludeId) {
        next = candidate;
      }
    }
    setCurrent(next);
    setInput('');
    startRef.current = performance.now();
  }, []);

  const appendChar = useCallback(
    (ch: string) => {
      if (isPaused || current.kind === 'trip') return;
      void audioEngine.unlockAudio();
      audioEngine.playClick({ frequency: 980 });
      setInput((prev) => {
        if (ch === '.' && prev.includes('.')) return prev;
        if (prev.length >= 6) return prev;
        return prev + ch;
      });
    },
    [current.kind, isPaused]
  );

  const submitNumeric = useCallback(() => {
    if (isPaused || current.kind === 'trip') return;
    if (!input || input === '.' || current.numericAnswer === undefined) return;
    const parsed = Number(input);
    if (Number.isNaN(parsed)) return;

    const correct = Math.abs(parsed - current.numericAnswer) <= 0.05;
    const elapsed = Math.round(performance.now() - startRef.current);

    onRecordResult({
      itemId: current.itemId,
      prompt: current.prompt,
      expected: `${current.numericAnswer}${current.unit}`,
      actual: `${input}${current.unit}`,
      correct,
      responseTimeMs: elapsed,
    });

    setFeedback({
      correct,
      message: correct
        ? `[HIT] ${current.formulaHint}`
        : `[MISS] ${current.formulaHint}`,
    });
    advanceCase(current.itemId);
  }, [advanceCase, current, input, isPaused, onRecordResult]);

  const submitTrip = useCallback(
    (choice: 'SAFE' | 'TRIPS') => {
      if (isPaused || current.kind !== 'trip' || !current.tripExpected) return;
      void audioEngine.unlockAudio();
      const correct = choice === current.tripExpected;
      const elapsed = Math.round(performance.now() - startRef.current);

      onRecordResult({
        itemId: current.itemId,
        prompt: current.prompt,
        expected: current.tripExpected,
        actual: choice,
        correct,
        responseTimeMs: elapsed,
      });

      setFeedback({
        correct,
        message: correct
          ? `[HIT] ${current.formulaHint}`
          : `[MISS] ${current.formulaHint}`,
      });
      advanceCase(current.itemId);
    },
    [advanceCase, current, isPaused, onRecordResult]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (current.kind === 'trip') {
        const key = e.key.toLowerCase();
        if (key === '1' || key === 's') {
          e.preventDefault();
          submitTrip('SAFE');
        } else if (key === '2' || key === 't') {
          e.preventDefault();
          submitTrip('TRIPS');
        }
      } else {
        if ((e.key >= '0' && e.key <= '9') || e.key === '.') {
          e.preventDefault();
          appendChar(e.key);
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          setInput((prev) => prev.slice(0, -1));
        } else if (e.key === 'Enter') {
          e.preventDefault();
          submitNumeric();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendChar, current.kind, isPaused, submitNumeric, submitTrip]);

  return (
    <div className="space-y-3 font-mono">
      <div className="grid items-center gap-3 md:grid-cols-2">
        {current.kind === 'runtime' ? (
          <BatteryGaugeSvg
            wh={current.wh ?? 500}
            loadWatts={current.watts ?? 100}
            hideRuntime
          />
        ) : (
          <BreakerPanelSvg
            breakerAmps={
              current.breakerAmps ?? (current.amps === 20 || current.amps === 16 ? 20 : 15)
            }
            volts={current.volts}
            totalWatts={current.watts ?? 0}
            tripped={false}
            hideAmpsReadout={current.kind === 'amps' || current.kind === 'trip'}
            hideWattsReadout={current.kind === 'watts'}
            displayAmpsOverride={current.kind === 'watts' ? current.amps : undefined}
          />
        )}

        <div className="space-y-3">
          <div className="hw-well p-3.5 text-center">
            <div className="text-[10px] uppercase tracking-widest text-[#888888]">
              {current.kind === 'amps' && 'SOLVE CURRENT (I = P / V)'}
              {current.kind === 'watts' && 'SOLVE POWER (P = V × I)'}
              {current.kind === 'runtime' && 'SOLVE BATTERY RUNTIME (Wh / W)'}
              {current.kind === 'trip' && 'BREAKER OVERLOAD CHECK'}
            </div>
            <div className="mt-1.5 text-base font-bold text-[#F5F5F5] tabular-nums">
              {current.kind === 'trip' ? (
                <span>{current.prompt}</span>
              ) : (
                (() => {
                  const [before, after = ''] = current.prompt.split('___');
                  return (
                    <span>
                      {before}
                      <span className="text-[#FF5500]">{input || '___'}</span>
                      {after}
                    </span>
                  );
                })()
              )}
            </div>
            {current.appliancesLabel && (
              <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                {current.appliancesLabel.map((item) => (
                  <span
                    key={item}
                    className="border border-[#262626] bg-[#141414] px-2 py-0.5 text-[10px] text-[#FF5500] rounded-[2px]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            )}
          </div>

          {current.kind === 'trip' ? (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => submitTrip('SAFE')}
                className="hw-keycap-secondary py-4 text-xs"
              >
                <span className="mr-1.5 text-[#FF5500]">[1]</span>
                SAFE (HOLDS)
              </button>
              <button
                type="button"
                onClick={() => submitTrip('TRIPS')}
                className="hw-keycap-primary py-4 text-xs"
              >
                <span className="mr-1.5">[2]</span>
                OVERLOAD (TRIPS)
              </button>
            </div>
          ) : (
            <TactileDecimalNumpad
              onChar={appendChar}
              onClear={() => setInput('')}
              onEnter={submitNumeric}
            />
          )}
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
