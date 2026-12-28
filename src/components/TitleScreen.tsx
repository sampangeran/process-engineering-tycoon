import React, { useState } from 'react';
import { Translations } from '../game/i18n';
import {
  ACHIEVEMENT_ORDER,
  Language,
  SAVE_SLOT_IDS,
  SaveSlotId,
  SaveSlotSummary,
} from '../game/types';

interface TitleScreenProps {
  t: Translations;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  saveSlots: Record<SaveSlotId, SaveSlotSummary | null>;
  onLoadSlot: (slotId: SaveSlotId) => void;
  onDeleteSlot: (slotId: SaveSlotId) => void;
  onStartStarter: () => void;
  onStartEmpty: () => void;
}

function fmtMoney(val: number): string {
  const sign = val < 0 ? '-' : '';
  return `${sign}$${Math.abs(Math.round(val)).toLocaleString()}`;
}

function fmtSavedTimestamp(ts: number, lang: Language): string {
  try {
    return new Date(ts).toLocaleString(lang === 'id' ? 'id-ID' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  t,
  language,
  onChangeLanguage,
  saveSlots,
  onLoadSlot,
  onDeleteSlot,
  onStartStarter,
  onStartEmpty,
}) => {
  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<SaveSlotId | null>(null);
  const hasAnySave = SAVE_SLOT_IDS.some((id) => saveSlots[id] !== null);

  return (
    <div className="fixed inset-0 z-40 flex items-stretch pointer-events-none">
      {/* Left Control-Room Launch Panel — leaves >62% of the live coastal refinery viewport open */}
      <div className="pointer-events-auto relative w-full max-w-[420px] bg-slate-950/94 border-r border-slate-700/80 flex flex-col justify-between p-6 sm:p-7 shadow-2xl overflow-y-auto hud-scroll">
        {/* Top Row: Language Switch */}
        <div className="flex items-center justify-end shrink-0">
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

        {/* Center: Clean Typographic Title + New Plant Modes + 3-Slot Save Manager */}
        <div className="my-auto py-6 space-y-6">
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

          {/* 3-Slot LocalStorage Save Manager */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {t.saveSlotsTitle}
              </span>
              <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                {SAVE_SLOT_IDS.filter((id) => saveSlots[id] !== null).length}/3
              </span>
            </div>

            <div className="space-y-2">
              {SAVE_SLOT_IDS.map((slotId) => {
                const slot = saveSlots[slotId];
                const confirmingDelete = confirmDeleteSlot === slotId;

                if (!slot) {
                  return (
                    <div
                      key={slotId}
                      className="flex items-center justify-between px-3 py-2.5 bg-slate-900/50 border border-dashed border-slate-800 text-slate-500"
                    >
                      <span className="font-mono text-xs font-semibold">
                        {t.saveSlotLabel} {slotId}
                      </span>
                      <span className="font-mono text-[11px]">{t.saveSlotEmpty}</span>
                    </div>
                  );
                }

                return (
                  <div
                    key={slotId}
                    className="p-3 bg-slate-900/90 border border-slate-700 hover:border-slate-500 transition-colors space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-1.5 py-0.5 bg-emerald-950/70 border border-emerald-500/50 font-mono text-[10px] font-bold text-emerald-300 shrink-0">
                          {t.saveSlotLabel} {slotId}
                        </span>
                        <span className="font-mono text-xs font-bold text-slate-100 tabular-nums truncate">
                          {t.savedDayLabel} {slot.day} · Lv {slot.level}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-400 tabular-nums shrink-0">
                        {fmtSavedTimestamp(slot.savedAt, language)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[11px] text-slate-300 tabular-nums">
                      <span className={slot.cash < 0 ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                        {fmtMoney(slot.cash)}
                      </span>
                      <span className="text-slate-600">·</span>
                      <span>
                        {slot.unitCount} {t.activeUnitsLabel}
                      </span>
                      <span className="text-slate-600">·</span>
                      <span>
                        {slot.gridSize}×{slot.gridSize}
                      </span>
                      <span className="text-slate-600">·</span>
                      <span className="text-yellow-300">
                        {slot.achievementsUnlocked}/{ACHIEVEMENT_ORDER.length}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteSlot(null);
                          onLoadSlot(slotId);
                        }}
                        className="flex-1 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 border border-emerald-300 text-slate-950 font-display font-bold text-xs transition-colors cursor-pointer"
                      >
                        {t.saveLoadBtn}
                      </button>

                      {confirmingDelete ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteSlot(null);
                              onDeleteSlot(slotId);
                            }}
                            className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-500 border border-rose-400 text-white font-mono font-bold text-[11px] transition-colors cursor-pointer"
                          >
                            {t.saveConfirmDeleteBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteSlot(null)}
                            className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 font-mono text-[11px] transition-colors cursor-pointer"
                          >
                            {t.confirmCancel}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteSlot(slotId)}
                          className="px-2.5 py-1.5 bg-slate-950 hover:bg-rose-950/60 border border-slate-700 hover:border-rose-500/70 text-slate-400 hover:text-rose-300 font-mono text-[11px] font-semibold transition-colors cursor-pointer"
                        >
                          {t.saveDeleteBtn}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* New Plant Launch Buttons */}
          <div className="space-y-2.5 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onStartStarter}
              className={`w-full px-4 py-3 font-semibold transition-colors border text-left cursor-pointer ${
                hasAnySave
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-600'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-300'
              }`}
            >
              <div className="font-display font-bold text-sm leading-tight">
                {t.startStarterPlant}
              </div>
            </button>

            <button
              type="button"
              onClick={onStartEmpty}
              className="w-full px-4 py-3 bg-slate-900 hover:bg-slate-800 text-slate-100 border border-slate-700 transition-colors text-left cursor-pointer"
            >
              <div className="font-display font-bold text-sm leading-tight">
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
