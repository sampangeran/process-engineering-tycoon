import React from 'react';
import { AlertOctagon, RotateCcw, Home } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border-2 border-red-500 shadow-2xl p-6 space-y-5">
        <div className="flex items-start gap-3 pb-4 border-b border-slate-800">
          <div className="p-2 bg-red-600/20 border border-red-500 text-red-400 shrink-0">
            <AlertOctagon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg text-red-400 tracking-wide">
              {t.bankruptTitle}
            </h2>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">{t.bankruptSubtitle}</p>
          </div>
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

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onRestart}
            className="py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t.restartSandbox}</span>
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600 font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>{t.returnTitle}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
