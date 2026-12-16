import React, { useEffect, useRef, useState } from 'react';
import { Award, ChevronDown, ChevronRight, ChevronUp, Trophy } from 'lucide-react';
import { getLevelRankTitle, Translations } from '../game/i18n';
import { evaluateCurrentDailyOperatingFlow, getExpLevelInfo } from '../game/simulation';
import { ACHIEVEMENT_ORDER, GameState, Language } from '../game/types';

interface LevelStatusOverlayProps {
  t: Translations;
  state: GameState;
  language: Language;
  onOpenLevelModal: () => void;
  onOpenAchievements: () => void;
}

export const LevelStatusOverlay: React.FC<LevelStatusOverlayProps> = ({
  t,
  state,
  language,
  onOpenLevelModal,
  onOpenAchievements,
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const expInfo = getExpLevelInfo(state.exp);
  const rankTitle = getLevelRankTitle(expInfo.level, language);
  const u = evaluateCurrentDailyOperatingFlow(state).utilities;
  const hasUtilDeficit = u.throttleFactor < 0.99;
  const severeUtilDeficit = u.throttleFactor < 0.75;

  const unlockedCount = Object.keys(state.achievements.unlocked).length;
  const totalBadges = ACHIEVEMENT_ORDER.length;
  const badgeRatio = totalBadges > 0 ? unlockedCount / totalBadges : 0;

  const utilityRows = [
    { key: 'stm', label: t.steam, sup: u.steamSupplied, req: u.steamRequired },
    { key: 'pwr', label: t.power, sup: u.powerSupplied, req: u.powerRequired },
    { key: 'cw', label: t.cw, sup: u.cwSupplied, req: u.cwRequired },
  ];

  const getUtilStatus = (sup: number, req: number) => {
    if (req === 0 || sup >= req) {
      return { text: t.overlayUtilOk, cls: 'text-emerald-400' };
    }
    if (sup >= req * 0.75) {
      return { text: t.overlayUtilLow, cls: 'text-amber-400' };
    }
    return { text: t.overlayUtilDeficit, cls: 'text-red-400' };
  };

  return (
    <div ref={rootRef} className="pointer-events-auto flex flex-col items-start">
      {/* Collapsed / Trigger Control */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        title={t.levelClickHint}
        className={`flex items-center gap-2 px-2.5 py-1.5 bg-slate-950/92 hover:bg-slate-900 border font-mono text-xs tabular-nums shadow-xl transition-colors cursor-pointer ${
          open
            ? 'border-amber-400/80 text-slate-100'
            : hasUtilDeficit
              ? 'border-amber-500/75 text-slate-100 hover:border-amber-400'
              : 'border-slate-700 text-slate-100 hover:border-amber-400/80'
        }`}
      >
        <span className="font-bold text-amber-300 whitespace-nowrap">
          {t.levelShort} {expInfo.level}
        </span>
        <div className="w-12 h-1.5 bg-slate-800 overflow-hidden shrink-0">
          <div
            className="h-full w-full origin-left bg-amber-400 transition-transform duration-300"
            style={{ transform: `scaleX(${Math.max(0.02, Math.min(1, expInfo.progressRatio))})` }}
          />
        </div>
        {hasUtilDeficit && (
          <span
            className={`text-[10px] font-bold whitespace-nowrap ${
              severeUtilDeficit ? 'text-red-400' : 'text-amber-400'
            }`}
          >
            {t.overlayUtilAlertShort}
          </span>
        )}
        {open ? (
          <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        )}
      </button>

      {/* Expanded Plant Status Dropdown */}
      {open && (
        <div className="mt-1.5 w-72 max-w-[calc(100vw-24px)] bg-slate-950/95 border border-slate-700 shadow-2xl">
          {/* Section 1: Level & Rank Progression */}
          <div className="p-3 border-b border-slate-800 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono font-bold text-sm text-amber-300 tabular-nums">
                    {t.levelShort} {expInfo.level}
                  </span>
                  <span className="text-xs font-semibold text-slate-200 truncate">
                    {rankTitle}
                  </span>
                </div>
              </div>
              <span className="font-mono text-[10px] text-slate-400 tabular-nums shrink-0">
                {expInfo.nextTierExp === null
                  ? t.maxTierLabel
                  : `${state.exp.toLocaleString()} / ${expInfo.nextTierExp.toLocaleString()}`}
              </span>
            </div>

            <div className="h-1.5 w-full bg-slate-800 overflow-hidden">
              <div
                className="h-full w-full origin-left bg-amber-400 transition-transform duration-300"
                style={{ transform: `scaleX(${Math.max(0.02, Math.min(1, expInfo.progressRatio))})` }}
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenLevelModal();
              }}
              className="w-full px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-400/70 flex items-center justify-between text-xs font-mono text-slate-200 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{t.overlayOpenRoadmap}</span>
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>
          </div>

          {/* Section 2: Plant Utilities (STM / PWR / CW) */}
          <div className="p-3 border-b border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-[11px] tracking-wider uppercase text-slate-400">
                {t.overlayUtilitiesTitle}
              </span>
              {hasUtilDeficit && (
                <span
                  className={`font-mono text-[11px] font-bold tabular-nums ${
                    severeUtilDeficit ? 'text-red-400' : 'text-amber-400'
                  }`}
                >
                  {Math.round(u.throttleFactor * 100)}%
                </span>
              )}
            </div>

            <div className="space-y-1.5 font-mono text-xs tabular-nums">
              {utilityRows.map((row) => {
                const status = getUtilStatus(row.sup, row.req);
                return (
                  <div
                    key={row.key}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="text-slate-400 w-10">{row.label}</span>
                    <span className={`font-semibold flex-1 text-right ${status.cls}`}>
                      {row.sup} / {row.req}
                    </span>
                    <span
                      className={`text-[10px] font-bold w-14 text-right ${status.cls}`}
                    >
                      {status.text}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 3: Achievements & Milestones */}
          <div className="p-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenAchievements();
              }}
              className="w-full p-2 hover:bg-slate-900 transition-colors text-left space-y-1.5 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-mono font-semibold text-slate-100">
                  <Trophy className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                  <span>{t.overlayOpenAchievements}</span>
                </span>
                <span className="flex items-center gap-1 font-mono text-xs font-bold text-yellow-300 tabular-nums">
                  <span>
                    {unlockedCount}/{totalBadges}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full w-full origin-left bg-yellow-400 transition-transform duration-300"
                  style={{ transform: `scaleX(${Math.max(0.02, Math.min(1, badgeRatio))})` }}
                />
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
