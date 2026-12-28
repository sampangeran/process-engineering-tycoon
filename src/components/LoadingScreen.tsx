import React from 'react';
import { LoadingStageKey, Translations } from '../game/i18n';

interface LoadingScreenProps {
  t: Translations;
  progress: number;
  stage: LoadingStageKey;
  fadingOut?: boolean;
  subtitle?: string | null;
}

const STEAM_PUFFS = [
  { cx: 53, cy: 26, r: 5.5, drift: '-7px', delay: '0s' },
  { cx: 56, cy: 24, r: 6.5, drift: '1px', delay: '-0.65s' },
  { cx: 59, cy: 26, r: 5, drift: '8px', delay: '-1.3s' },
] as const;

const ROTOR_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  t,
  progress,
  stage,
  fadingOut = false,
  subtitle = null,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));
  const stageText = t.loadingStages[stage];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy={!fadingOut}
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-slate-950 px-6 select-none transition-opacity duration-300 ease-out ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="w-full max-w-xs sm:max-w-sm flex flex-col items-center text-center">
        {/* Spinning Industrial Steam Turbine with Rising Steam Puffs */}
        <div className="relative flex items-center justify-center" aria-hidden="true">
          <svg
            viewBox="0 0 112 108"
            className="w-28 h-28 overflow-visible"
            fill="none"
          >
            {/* Rising Steam Puffs */}
            {STEAM_PUFFS.map((puff, idx) => (
              <g
                key={idx}
                className="animate-steam-puff"
                style={
                  {
                    animationDelay: puff.delay,
                    '--steam-drift': puff.drift,
                  } as React.CSSProperties
                }
              >
                <circle cx={puff.cx} cy={puff.cy} r={puff.r} fill="#cbd5e1" fillOpacity="0.65" />
                <circle
                  cx={puff.cx + (idx === 0 ? -3 : 3)}
                  cy={puff.cy + 1.5}
                  r={puff.r * 0.65}
                  fill="#94a3b8"
                  fillOpacity="0.5"
                />
              </g>
            ))}

            {/* Exhaust Vent Stack & Flange */}
            <rect x="49" y="30" width="14" height="10" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
            <rect x="46" y="28" width="20" height="3.5" rx="1" fill="#334155" stroke="#64748b" strokeWidth="1" />

            {/* Heavy Mounting Base Feet */}
            <path
              d="M36 92 L43 85 L69 85 L76 92 L76 96 L36 96 Z"
              fill="#1e293b"
              stroke="#475569"
              strokeWidth="1.5"
            />
            <rect x="33" y="95" width="46" height="3" fill="#334155" />

            {/* Outer Turbine Housing */}
            <circle cx="56" cy="66" r="27" fill="#0f172a" stroke="#475569" strokeWidth="2" />
            <circle cx="56" cy="66" r="22" fill="#020617" stroke="#334155" strokeWidth="1.25" />

            {/* Housing Perimeter Bolts */}
            <circle cx="37" cy="47" r="1.6" fill="#64748b" />
            <circle cx="75" cy="47" r="1.6" fill="#64748b" />
            <circle cx="37" cy="85" r="1.6" fill="#64748b" />
            <circle cx="75" cy="85" r="1.6" fill="#64748b" />

            {/* Spinning 8-Blade Turbine Rotor */}
            <g className="animate-turbine-spin">
              {ROTOR_ANGLES.map((angle, idx) => (
                <path
                  key={angle}
                  d="M54 66 L53 47 L58.5 48.5 L57.5 66 Z"
                  fill={idx % 2 === 0 ? '#cbd5e1' : '#94a3b8'}
                  transform={`rotate(${angle} 56 66)`}
                />
              ))}
              {/* Inner Rotor Ring & Amber Drive Hub */}
              <circle cx="56" cy="66" r="9.5" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
              <circle cx="56" cy="66" r="6" fill="#f59e0b" />
              <circle cx="56" cy="66" r="2.2" fill="#0f172a" />
            </g>
          </svg>
        </div>

        {/* Title */}
        <h1 className="mt-3 font-display text-lg sm:text-xl font-bold tracking-tight text-slate-100">
          {t.appTitle}
        </h1>
        {subtitle && (
          <p className="mt-1 text-xs text-slate-400 truncate max-w-full">
            {subtitle}
          </p>
        )}

        {/* Determinate Progress Track */}
        <div
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={stageText}
          className="mt-5 h-1.5 w-full overflow-hidden bg-slate-900 border border-slate-800"
        >
          <div
            className="h-full w-full origin-left bg-amber-400 transition-transform duration-150 ease-out"
            style={{ transform: `scaleX(${Math.max(0.02, clamped / 100)})` }}
          />
        </div>

        {/* Live Stage Label & Tabular Percentage */}
        <div className="mt-2.5 flex w-full items-center justify-between gap-3 text-xs">
          <span className="truncate text-left text-slate-400">{stageText}</span>
          <span className="shrink-0 font-mono font-semibold text-amber-300 tabular-nums">
            {clamped}%
          </span>
        </div>
      </div>
    </div>
  );
};
