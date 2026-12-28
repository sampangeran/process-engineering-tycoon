import React from 'react';
import { Translations } from '../game/i18n';
import { GameState } from '../game/types';

interface BankruptcyModalProps {
  t: Translations;
  state: GameState;
  onRestart: () => void;
  onReturnTitle: () => void;
}

export const BankruptcyModal: React.FC<BankruptcyModalProps> = ({
  t,
  state,
  onRestart,
  onReturnTitle,
}) => {
  const cum = state.cumulative;
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto hud-scroll bg-slate-900 border-2 border-red-500 shadow-2xl p-5 sm:p-6 space-y-5">
        <div className="pb-3 border-b border-slate-800">
          <h2 className="font-display font-bold text-lg text-red-400 tracking-wide">
            {t.bankruptTitle}
          </h2>
        </div>

        {/* Financial Breakdown Stats */}
        <div className="space-y-2 font-mono text-xs tabular-nums bg-slate-950 border border-slate-800 p-4">
          <div className="flex justify-between">
            <span className="text-slate-400">{t.daysSurvived}</span>
            <span className="text-slate-100 font-bold">{state.day}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">{t.peakCash}</span>
            <span className="text-amber-400 font-bold">${cum.peakCash.toLocaleString()}</span>
          </div>
          <div className="h-px bg-slate-800 my-1" />
          <div className="flex justify-between">
            <span className="text-slate-400">{t.cumSales}</span>
            <span className="text-emerald-400">+${cum.totalSales.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">{t.cumFeedstock}</span>
            <span className="text-rose-300">-${cum.totalFeedstock.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">{t.cumOverhead}</span>
            <span className="text-rose-300">-${cum.totalOverhead.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">{t.cumTurnaround}</span>
            <span className="text-amber-300">-${cum.totalTurnaround.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">{t.cumFlaring}</span>
            <span className="text-red-400 font-bold">-${cum.totalFlaring.toLocaleString()}</span>
          </div>
          {cum.totalEpaFines > 0 && (
            <div className="flex justify-between">
              <span className="text-slate-400">{t.cumEpaFines}</span>
              <span className="text-red-400 font-bold">-${cum.totalEpaFines.toLocaleString()}</span>
            </div>
          )}
          <div className="h-px bg-slate-800 my-1" />
          <div className="flex justify-between font-bold text-sm">
            <span className="text-slate-200">{t.cashLabel}</span>
            <span className="text-red-400">-${Math.abs(state.cash).toLocaleString()}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onRestart}
            className="min-h-[44px] py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm transition-colors cursor-pointer"
          >
            {t.restartSandbox}
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="min-h-[44px] py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600 font-display font-bold text-sm transition-colors cursor-pointer"
          >
            {t.returnTitle}
          </button>
        </div>
      </div>
    </div>
  );
};
