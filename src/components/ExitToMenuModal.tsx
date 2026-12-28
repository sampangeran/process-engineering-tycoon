import React, { useState } from 'react';
import { X } from './PixelIcons';
import { Translations } from '../game/i18n';
import {
  GameState,
  SAVE_SLOT_IDS,
  SaveSlotId,
  SaveSlotSummary,
} from '../game/types';

interface ExitToMenuModalProps {
  t: Translations;
  state: GameState;
  activeSaveSlot: SaveSlotId;
  hasUnsavedChanges: boolean;
  saveSlots: Record<SaveSlotId, SaveSlotSummary | null>;
  onSaveAndReturn: (slotId: SaveSlotId) => void;
  onReturnWithoutSaving: () => void;
  onCancel: () => void;
}

function fmtMoney(val: number): string {
  const sign = val < 0 ? '-' : '';
  return `${sign}$${Math.abs(Math.round(val)).toLocaleString()}`;
}

export const ExitToMenuModal: React.FC<ExitToMenuModalProps> = ({
  t,
  state,
  activeSaveSlot,
  hasUnsavedChanges,
  saveSlots,
  onSaveAndReturn,
  onReturnWithoutSaving,
  onCancel,
}) => {
  const [selectedSlot, setSelectedSlot] = useState<SaveSlotId>(activeSaveSlot);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-3 sm:p-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md max-h-[92dvh] flex flex-col bg-slate-900 border border-amber-500/75 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-2.5 sm:py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <h2 className="font-display font-bold text-sm text-slate-100 truncate">
            {t.exitConfirmTitle}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label={t.confirmCancel}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center p-1 text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto hud-scroll p-4 space-y-3.5">
          {/* Current Plant Snapshot */}
          <div className="p-3 bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-2 font-mono text-xs tabular-nums">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="font-bold text-slate-100">
                {t.savedDayLabel} {state.day}
              </span>
              <span className="text-slate-600">·</span>
              <span className={state.cash < 0 ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                {fmtMoney(state.cash)}
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-300">
                {state.units.length} {t.activeUnitsLabel}
              </span>
            </div>
            {hasUnsavedChanges && (
              <span className="px-1.5 py-0.5 bg-amber-950/60 border border-amber-500/50 text-[10px] font-bold text-amber-300 shrink-0">
                {t.saveUnsavedBadge}
              </span>
            )}
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            {hasUnsavedChanges ? t.exitConfirmUnsavedNotice : t.exitConfirmCleanNotice}
          </p>

          {/* Target Save Slot Picker */}
          <div className="space-y-1.5">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {t.exitConfirmSlotLabel}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-1.5">
              {SAVE_SLOT_IDS.map((slotId) => {
                const summary = saveSlots[slotId];
                const isSelected = selectedSlot === slotId;
                return (
                  <button
                    key={slotId}
                    type="button"
                    onClick={() => setSelectedSlot(slotId)}
                    className={`min-h-[44px] px-3 py-2 sm:p-2 border text-left transition-colors cursor-pointer font-mono tabular-nums flex sm:block items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-emerald-950/50 border-emerald-400 text-emerald-200'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="text-[11px] font-bold shrink-0">
                      {t.saveSlotLabel} {slotId}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate sm:mt-0.5">
                      {summary
                        ? `${t.savedDayLabel} ${summary.day} · ${fmtMoney(summary.cash)}`
                        : t.saveSlotEmpty}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-4 py-3 bg-slate-950 border-t border-slate-800 flex flex-col-reverse sm:flex-row sm:flex-wrap sm:items-center sm:justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[40px] px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-mono text-xs font-semibold transition-colors cursor-pointer"
          >
            {t.confirmCancel}
          </button>
          <button
            type="button"
            onClick={onReturnWithoutSaving}
            className="min-h-[40px] px-3 py-1.5 bg-rose-950/70 hover:bg-rose-900/80 border border-rose-500/70 text-rose-200 font-mono text-xs font-semibold transition-colors cursor-pointer"
          >
            {t.exitDontSaveBtn}
          </button>
          <button
            type="button"
            onClick={() => onSaveAndReturn(selectedSlot)}
            className="min-h-[40px] px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 border border-emerald-300 text-slate-950 font-display font-bold text-xs transition-colors cursor-pointer"
          >
            {t.exitSaveAndReturnBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
