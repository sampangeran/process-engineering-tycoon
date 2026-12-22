import React from 'react';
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
      <div className="pointer-events-auto relative w-full max-w-[400px] bg-slate-950/92 border-r border-slate-700/80 flex flex-col justify-between p-8 shadow-2xl">
        {/* Top Row: Language Switch */}
        <div className="flex items-center justify-end">
          <div className="flex items-center bg-slate-900 border border-slate-700 p-0.5">
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`px-2.5 py-1 text-xs font-mono font-semibold transition-colors whitespace-nowrap cursor-pointer ${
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
              className={`px-2.5 py-1 text-xs font-mono font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                language === 'id'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              ID
            </button>
          </div>
        </div>

        {/* Center: Clean Typographic Title + Launch Actions */}
        <div className="my-auto py-8 space-y-8">
          <div aria-label="Process Engineering Tycoon">
            <div className="font-display font-bold text-lg leading-none tracking-[0.14em] text-slate-400">
              PROCESS
            </div>
            <div className="font-display font-bold text-3xl leading-[1.08] tracking-[0.04em] text-slate-50 mt-1">
              ENGINEERING
            </div>
            <div className="mt-2">
              <span className="inline-block px-2.5 py-0.5 bg-amber-400 text-slate-950 font-mono font-bold text-xs tracking-[0.12em]">
                TYCOON
              </span>
            </div>
          </div>

          {/* Launch Mode Buttons */}
          <div className="space-y-3">
            {savedGame && (
              <button
                type="button"
                onClick={onContinue}
                className="w-full px-4 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold transition-colors border border-emerald-300 text-left cursor-pointer"
              >
                <div className="font-display font-bold text-base leading-tight">
                  {t.continueSaved}
                </div>
                <div className="text-xs font-mono text-slate-900/85 tabular-nums mt-1">
                  {t.savedDayLabel} {savedGame.gameState.day} · $
                  {savedGame.gameState.cash.toLocaleString()} · {savedGame.gameState.units.length}{' '}
                  {t.activeUnitsLabel}
                </div>
              </button>
            )}

            <button
              type="button"
              onClick={onStartStarter}
              className={`w-full px-4 py-3.5 font-semibold transition-colors border text-left cursor-pointer ${
                savedGame
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-600'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-300'
              }`}
            >
              <div className="font-display font-bold text-base leading-tight">
                {t.startStarterPlant}
              </div>
            </button>

            <button
              type="button"
              onClick={onStartEmpty}
              className="w-full px-4 py-3.5 bg-slate-900 hover:bg-slate-800 text-slate-100 border border-slate-700 transition-colors text-left cursor-pointer"
            >
              <div className="font-display font-bold text-base leading-tight">
                {t.startEmptyPad}
              </div>
            </button>
          </div>
        </div>

        <div />
      </div>

      {/* Subtle right vignette gradient for readability without blocking live coastal view */}
      <div className="flex-1 bg-gradient-to-r from-slate-950/35 via-transparent to-transparent" />
    </div>
  );
};
