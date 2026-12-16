import React from 'react';
import { Play, Factory, Square, RotateCcw } from 'lucide-react';
import { Translations } from '../game/i18n';
import { Language, SavePayload } from '../game/types';

interface TitleScreenProps {
  t: Translations;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  savedGame: SavePayload | null;
  onContinue: () => void;
  onStartStarter: () => void;
  onStartEmpty: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  t,
  language,
  onChangeLanguage,
  savedGame,
  onContinue,
  onStartStarter,
  onStartEmpty,
}) => {
  return (
    <div className="fixed inset-0 z-40 flex items-stretch pointer-events-none">
      {/* Left Control-Room Launch Panel — leaves >62% of the live coastal refinery viewport open */}
      <div className="pointer-events-auto relative w-full max-w-[440px] bg-slate-950/92 border-r border-slate-700/80 flex flex-col justify-between p-8 shadow-2xl">
        {/* Top Row: Language Switch */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono tracking-wider text-slate-400">
            16-BIT PROCESS SIMULATION
          </span>
          <div className="flex items-center bg-slate-900 border border-slate-700 p-0.5">
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`px-2.5 py-1 text-xs font-mono font-semibold transition-colors whitespace-nowrap ${
                language === 'en'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('id')}
              className={`px-2.5 py-1 text-xs font-mono font-semibold transition-colors whitespace-nowrap ${
                language === 'id'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              ID
            </button>
          </div>
        </div>

        {/* Center: Bespoke Inline SVG Title Lockup + Launch Actions */}
        <div className="my-auto py-8 space-y-8">
          <div className="space-y-3">
            {/* Bespoke Retro-Industrial SVG Wordmark Lockup */}
            <svg
              viewBox="0 0 380 96"
              className="w-full max-w-[380px] h-auto"
              role="img"
              aria-label="Process Engineering Tycoon"
            >
              {/* Pixelated distillation column emblem */}
              <g>
                <rect x="4" y="10" width="44" height="76" fill="#1e293b" stroke="#475569" strokeWidth="2" />
                <rect x="18" y="18" width="16" height="58" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2" />
                <rect x="20" y="20" width="4" height="54" fill="#f8fafc" />
                <rect x="14" y="31" width="24" height="4" fill="#eab308" stroke="#0f172a" strokeWidth="1" />
                <rect x="14" y="47" width="24" height="4" fill="#eab308" stroke="#0f172a" strokeWidth="1" />
                <rect x="14" y="63" width="24" height="4" fill="#f97316" stroke="#0f172a" strokeWidth="1" />
                <rect x="24" y="12" width="4" height="6" fill="#f97316" />
              </g>
              {/* Primary Display Wordmark */}
              <text
                x="60"
                y="34"
                fill="#cbd5e1"
                fontFamily="Chakra Petch, sans-serif"
                fontWeight="700"
                fontSize="21"
                letterSpacing="1.6"
              >
                PROCESS
              </text>
              <text
                x="60"
                y="58"
                fill="#f8fafc"
                fontFamily="Chakra Petch, sans-serif"
                fontWeight="700"
                fontSize="27"
                letterSpacing="1.1"
              >
                ENGINEERING
              </text>
              {/* Accent TYCOON Block */}
              <rect x="60" y="66" width="96" height="22" fill="#eab308" />
              <text
                x="108"
                y="82"
                textAnchor="middle"
                fill="#0f172a"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
                fontSize="14"
                letterSpacing="1.2"
              >
                TYCOON
              </text>
              <text
                x="166"
                y="82"
                fill="#94a3b8"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="600"
                fontSize="12"
                letterSpacing="1.1"
              >
                2.5D PLANT SIM
              </text>
            </svg>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              {t.appSubtitle}
            </p>
          </div>

          {/* Launch Mode Buttons */}
          <div className="space-y-3">
            {savedGame && (
              <button
                type="button"
                onClick={onContinue}
                className="w-full flex items-center justify-between px-4 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold transition-colors border border-emerald-300 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Play className="w-5 h-5 fill-current shrink-0" />
                  <div>
                    <div className="font-display font-bold text-base leading-tight">
                      {t.continueSaved}
                    </div>
                    <div className="text-xs font-mono text-slate-900/85 tabular-nums mt-0.5">
                      {t.savedDayLabel} {savedGame.gameState.day} · $
                      {savedGame.gameState.cash.toLocaleString()} · {savedGame.gameState.units.length}{' '}
                      {t.activeUnitsLabel}
                    </div>
                  </div>
                </div>
                <RotateCcw className="w-4 h-4 opacity-70 shrink-0" />
              </button>
            )}

            <button
              type="button"
              onClick={onStartStarter}
              className={`w-full flex items-center gap-3 px-4 py-3.5 font-semibold transition-colors border text-left cursor-pointer ${
                savedGame
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-600'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-300'
              }`}
            >
              <Factory className="w-5 h-5 shrink-0" />
              <div>
                <div className="font-display font-bold text-base leading-tight">
                  {t.startStarterPlant}
                </div>
                <div
                  className={`text-xs font-mono tabular-nums mt-0.5 ${
                    savedGame ? 'text-slate-400' : 'text-slate-900/85'
                  }`}
                >
                  {t.starterPlantHint}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={onStartEmpty}
              className="w-full flex items-center gap-3 px-4 py-3.5 bg-slate-900 hover:bg-slate-800 text-slate-100 border border-slate-700 transition-colors text-left cursor-pointer"
            >
              <Square className="w-5 h-5 text-slate-400 shrink-0" />
              <div>
                <div className="font-display font-bold text-base leading-tight">
                  {t.startEmptyPad}
                </div>
                <div className="text-xs font-mono text-slate-400 tabular-nums mt-0.5">
                  {t.emptyPadHint}
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Bottom Single Flat Control Hint Line */}
        <div className="pt-4 border-t border-slate-800 text-xs font-mono text-slate-400">
          {t.controlsHint}
        </div>
      </div>

      {/* Subtle right vignette gradient for readability without blocking live coastal view */}
      <div className="flex-1 bg-gradient-to-r from-slate-950/35 via-transparent to-transparent" />
    </div>
  );
};
