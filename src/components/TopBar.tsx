import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FastForward,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Menu,
  ChevronDown,
  HelpCircle,
} from './PixelIcons';
import { Translations } from '../game/i18n';
import { evaluateCurrentDailyOperatingFlow, getExpLevelInfo } from '../game/simulation';
import {
  BANKRUPTCY_NEGATIVE_DAYS,
  GameState,
  Language,
  RESEARCH_LAB_UNLOCK_LEVEL,
  SaveSlotId,
  SimSpeed,
} from '../game/types';

interface TopBarProps {
  t: Translations;
  state: GameState;
  speed: SimSpeed;
  muted: boolean;
  language: Language;
  activeSaveSlot: SaveSlotId;
  hasUnsavedChanges: boolean;
  justSaved: boolean;
  onSaveGame: () => void;
  onSetSpeed: (s: SimSpeed) => void;
  onToggleMute: () => void;
  onChangeLanguage: (lang: Language) => void;
  onOpenMenu: () => void;
  onOpenTutorial: () => void;
  dayProgress: number;
  onOpenEncyclopedia: () => void;
  onOpenResearch: () => void;
  highlightPlayButton?: boolean;
}

function fmtMoney(val: number): string {
  const sign = val < 0 ? '-' : '';
  return `${sign}$${Math.abs(Math.round(val)).toLocaleString()}`;
}

export const TopBar: React.FC<TopBarProps> = ({
  t,
  state,
  speed,
  muted,
  language,
  activeSaveSlot,
  hasUnsavedChanges,
  justSaved,
  onSaveGame,
  onSetSpeed,
  onToggleMute,
  onChangeLanguage,
  onOpenMenu,
  onOpenTutorial,
  dayProgress,
  onOpenEncyclopedia,
  onOpenResearch,
  highlightPlayButton = false,
}) => {
  const [showPnl, setShowPnl] = useState(false);
  const [pnlLeft, setPnlLeft] = useState(12);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const pnlTriggerRef = useRef<HTMLDivElement | null>(null);
  const pnlPopoverRef = useRef<HTMLDivElement | null>(null);

  const updateScrollHint = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);

  const updatePnlPosition = useCallback(() => {
    const trigger = pnlTriggerRef.current;
    const header = headerRef.current;
    if (!trigger || !header) return;
    const triggerRect = trigger.getBoundingClientRect();
    const headerRect = header.getBoundingClientRect();
    const popoverWidth = Math.min(320, Math.max(240, window.innerWidth - 16));
    const rawLeft = triggerRect.left - headerRect.left;
    const maxLeft = Math.max(8, headerRect.width - popoverWidth - 8);
    setPnlLeft(Math.max(8, Math.min(maxLeft, rawLeft)));
  }, []);

  useEffect(() => {
    updateScrollHint();
    const el = scrollRef.current;
    if (!el) return;

    const handleResize = () => {
      updateScrollHint();
      if (showPnl) updatePnlPosition();
    };

    window.addEventListener('resize', handleResize);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateScrollHint);
      ro.observe(el);
      if (el.firstElementChild) {
        ro.observe(el.firstElementChild);
      }
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (ro) ro.disconnect();
    };
  }, [showPnl, updatePnlPosition, updateScrollHint, state.cash, state.day, language, hasUnsavedChanges]);

  useEffect(() => {
    if (!showPnl) return;
    updatePnlPosition();
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (pnlTriggerRef.current?.contains(target)) return;
      if (pnlPopoverRef.current?.contains(target)) return;
      setShowPnl(false);
    };
    window.addEventListener('pointerdown', handlePointerDown);
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, [showPnl, updatePnlPosition]);

  const expInfo = getExpLevelInfo(state.exp);
  const report = state.lastReport;
  const liveFlow = evaluateCurrentDailyOperatingFlow(state);
  const hourlyNetRounded = Math.round(liveFlow.hourlyNet);
  const dailyProjectedRounded = Math.round(liveFlow.dailyOperatingNet);

  const clampedProg = Math.max(0, Math.min(0.999, dayProgress));
  const totalMinutes = Math.floor(clampedProg * 24 * 60);
  const clockHours = Math.floor(totalMinutes / 60);
  const clockMins = totalMinutes % 60;
  const clockStr = `${String(clockHours).padStart(2, '0')}:${String(clockMins).padStart(2, '0')}`;

  const activeResearch = state.research.active;
  const activeResearchRatio = activeResearch
    ? Math.max(0.05, Math.min(1, activeResearch.progressDays / Math.max(1, activeResearch.totalDays)))
    : 0;
  const labUnlocked = expInfo.level >= RESEARCH_LAB_UNLOCK_LEVEL;
  const hasResearchFacility = state.units.some(
    (unit) => unit.type === 'research_lab' || unit.type === 'rd_center'
  );

  const inOverdraft = state.cash < 0 || state.negativeCashDays > 0;
  const overdraftDayCount = Math.min(
    BANKRUPTCY_NEGATIVE_DAYS,
    state.cash < 0 ? state.negativeCashDays + 1 : state.negativeCashDays
  );

  return (
    <header
      ref={headerRef}
      className="relative z-30 h-11 bg-slate-950 border-b border-slate-800 shrink-0"
    >
      {/* Unified horizontally scrollable navbar track (scrollbar visually hidden) */}
      <div
        ref={scrollRef}
        onScroll={() => {
          updateScrollHint();
          if (showPnl) setShowPnl(false);
        }}
        className="h-full w-full overflow-x-auto overflow-y-hidden no-scrollbar touch-pan-x px-3 flex items-center"
      >
        <div className="min-w-full w-max flex items-center justify-between gap-4">
          {/* Zone 1 (Left): Brand/Menu, Day, Cash/Net P&L */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenMenu}
              title={t.menu}
              className="flex items-center gap-2 text-slate-100 hover:text-amber-400 transition-colors shrink-0 cursor-pointer"
            >
              <Menu className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="font-display font-bold text-sm tracking-wide whitespace-nowrap">
                PROCESS ENGINEERING <span className="text-amber-400">TYCOON</span>
              </span>
            </button>

            <div className="h-4 w-px bg-slate-800 shrink-0" />

            {/* Day Counter + 24h Shift Clock & 2px GPU Intraday Progress Bar */}
            <div
              className="flex flex-col justify-center shrink-0"
              title={t.shiftClockTooltip}
            >
              <div className="flex items-baseline gap-1.5 font-mono tabular-nums leading-none">
                <span className="text-[10px] text-slate-500">{t.dayLabel}</span>
                <span className="text-xs font-bold text-slate-100">{state.day}</span>
                <span className="text-[11px] font-semibold text-slate-400">{clockStr}</span>
              </div>
              <div className="mt-1 h-[2px] w-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full origin-left ${
                    speed > 0 ? 'bg-emerald-400' : 'bg-amber-400/70'
                  }`}
                  style={{ transform: `scaleX(${clampedProg})` }}
                />
              </div>
            </div>

            {/* Cash Balance + Live Hourly Rate Trigger */}
            <div
              ref={pnlTriggerRef}
              className="flex items-center gap-1.5 shrink-0"
              onMouseEnter={() => {
                updatePnlPosition();
                setShowPnl(true);
              }}
              onMouseLeave={() => setShowPnl(false)}
            >
              <span
                className={`font-mono text-sm font-bold tabular-nums whitespace-nowrap ${
                  state.cash < 0
                    ? 'text-red-400'
                    : state.cash < 25000
                      ? 'text-amber-400'
                      : 'text-emerald-400'
                }`}
              >
                {fmtMoney(state.cash)}
              </span>
              {inOverdraft && (
                <span
                  className="font-mono text-[10px] font-bold text-red-400 whitespace-nowrap tabular-nums"
                  title={t.overdraftWarningTooltip}
                >
                  {t.overdraftCountdownPrefix} {overdraftDayCount}/{BANKRUPTCY_NEGATIVE_DAYS}d
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  updatePnlPosition();
                  setShowPnl((v) => !v);
                }}
                title={t.pnlBreakdownTitle}
                className="flex items-center gap-0.5 px-1 py-0.5 text-[11px] font-mono tabular-nums text-slate-300 hover:bg-slate-900 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span
                  className={`font-semibold ${
                    hourlyNetRounded > 0
                      ? 'text-emerald-400'
                      : hourlyNetRounded < 0
                        ? 'text-rose-400'
                        : 'text-slate-400'
                  }`}
                >
                  {hourlyNetRounded >= 0 ? '+' : ''}
                  {fmtMoney(hourlyNetRounded)}
                  {t.perHour}
                </span>
                <ChevronDown className="w-3 h-3 text-slate-500" />
              </button>
            </div>
          </div>

          {/* Zone 2 (Right): Speed Controls, Save, Research, Encyclopedia, Guide, Mute, EN|ID */}
          <div className="flex items-center gap-1.5 shrink-0 pr-1">
            <div className="flex items-center bg-slate-900 border border-slate-700 p-0.5 gap-0.5">
              <button
                type="button"
                data-tutorial-target="speed-play-pause"
                onClick={() => onSetSpeed(speed === 0 ? 1 : 0)}
                title={speed === 0 ? t.speedPlayTooltip : t.speedPauseTooltip}
                className={`px-2 py-1 text-xs font-mono font-bold transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                  speed === 0
                    ? highlightPlayButton
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-amber-500 text-slate-950'
                    : speed === 1
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800'
                }`}
              >
                {speed === 0 ? (
                  <>
                    <Play className="w-3 h-3 fill-current shrink-0" />
                    <span>1x</span>
                  </>
                ) : speed === 1 ? (
                  <>
                    <Pause className="w-3 h-3 shrink-0" />
                    <span>1x</span>
                  </>
                ) : (
                  <Pause className="w-3.5 h-3.5 shrink-0" />
                )}
              </button>

              <button
                type="button"
                data-tutorial-target="speed-fast-forward"
                onClick={() => onSetSpeed(speed === 2 ? 4 : 2)}
                title={t.speedFastTooltip}
                className={`px-2 py-1 text-xs font-mono font-bold transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                  speed === 4
                    ? 'bg-cyan-400 text-slate-950'
                    : speed === 2
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                }`}
              >
                <FastForward
                  className={`w-3.5 h-3.5 shrink-0 ${speed >= 2 ? 'fill-current' : ''}`}
                />
                <span>{speed === 4 ? '4x' : '2x'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onSaveGame}
              title={`${t.saveTooltip} (${t.saveSlotLabel} ${activeSaveSlot})`}
              className={`relative flex items-center gap-1.5 px-2 py-1 border text-xs font-mono font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                justSaved
                  ? 'bg-emerald-950/70 border-emerald-500/80 text-emerald-300'
                  : hasUnsavedChanges
                    ? 'bg-slate-900 border-amber-500/70 text-amber-200 hover:border-amber-400 hover:text-amber-100'
                    : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-emerald-400 hover:text-emerald-300'
              }`}
            >
              <span>{justSaved ? t.savedBtn : `${t.saveBtn} S${activeSaveSlot}`}</span>
              {hasUnsavedChanges && !justSaved && (
                <span
                  aria-label={t.saveUnsavedBadge}
                  className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0"
                />
              )}
            </button>

            <button
              type="button"
              data-tutorial-target="research-btn"
              onClick={onOpenResearch}
              title={t.researchModalTitle}
              className={`relative flex items-center gap-1 px-2 py-1 bg-slate-900 border text-xs font-mono font-semibold transition-colors cursor-pointer whitespace-nowrap overflow-hidden ${
                activeResearch
                  ? 'border-cyan-500/70 text-cyan-200 hover:border-cyan-400'
                  : labUnlocked
                    ? 'border-slate-700 text-slate-200 hover:border-cyan-400 hover:text-cyan-300'
                    : 'border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
              }`}
            >
              <span>{t.researchBtn}</span>
              {(hasResearchFacility || state.research.points > 0) && (
                <span className="text-[11px] font-bold text-cyan-300 tabular-nums">
                  {state.research.points} {t.researchRpShort}
                </span>
              )}
              {activeResearch && (
                <span
                  className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-cyan-400"
                  style={{ transform: `scaleX(${activeResearchRatio})` }}
                />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenEncyclopedia}
              title={t.encyclopediaTitle}
              className="flex items-center px-2 py-1 bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-400 hover:text-amber-300 text-xs font-mono font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{t.encyclopediaBtn}</span>
            </button>

            <button
              type="button"
              onClick={onOpenTutorial}
              title={t.guideTitle}
              className="p-1.5 bg-slate-900 border border-slate-700 text-slate-300 hover:border-amber-400 hover:text-amber-300 transition-colors cursor-pointer shrink-0"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? t.unmute : t.mute}
              className="p-1.5 bg-slate-900 border border-slate-700 text-slate-300 hover:text-amber-400 transition-colors cursor-pointer shrink-0"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>

            <div className="flex items-center bg-slate-900 border border-slate-700 p-0.5 shrink-0">
              <button
                type="button"
                onClick={() => onChangeLanguage('en')}
                className={`px-1.5 py-0.5 text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                  language === 'en' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage('id')}
                className={`px-1.5 py-0.5 text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                  language === 'id' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                ID
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle right-edge fade hint when more navbar controls exist off-screen */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-slate-950 via-slate-950/85 to-transparent transition-opacity duration-200 ${
          canScrollRight ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Unclipped Cash P&L Popover anchored outside the horizontal scroll container */}
      {showPnl && (
        <div
          ref={pnlPopoverRef}
          onMouseEnter={() => setShowPnl(true)}
          onMouseLeave={() => setShowPnl(false)}
          style={{ left: `${pnlLeft}px` }}
          className="absolute top-full mt-1.5 w-80 max-w-[calc(100vw-16px)] bg-slate-950 border border-slate-700 shadow-2xl p-3 z-50"
        >
          {/* Live Hourly & Projected Daily Operating Run Rate */}
          <div className="pb-2.5 mb-2.5 border-b border-slate-800">
            <div className="flex items-center justify-between font-display font-bold text-xs text-slate-200 mb-1.5">
              <span>{t.pnlLiveRateTitle}</span>
              <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                {String(state.intraday.hour).padStart(2, '0')}:00 / 24:00
              </span>
            </div>
            <div className="space-y-1 font-mono text-xs tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-400">{t.pnlHourlyRateLabel}</span>
                <span
                  className={`font-bold ${
                    hourlyNetRounded >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {hourlyNetRounded >= 0 ? '+' : ''}
                  {fmtMoney(hourlyNetRounded)}
                  {t.perHour}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t.pnlProjectedDailyLabel}</span>
                <span
                  className={
                    dailyProjectedRounded >= 0 ? 'text-emerald-300' : 'text-rose-300'
                  }
                >
                  {dailyProjectedRounded >= 0 ? '+' : ''}
                  {fmtMoney(dailyProjectedRounded)}
                  {t.perDay}
                </span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-500">{t.pnlSettledTodayLabel}</span>
                <span className="text-slate-300">
                  {state.intraday.netSettled >= 0 ? '+' : ''}
                  {fmtMoney(state.intraday.netSettled)}
                </span>
              </div>
            </div>
          </div>

          {/* Last Completed Full-Day P&L Breakdown */}
          <div className="font-display font-bold text-xs text-slate-200 pb-1.5 mb-1.5 border-b border-slate-800/80 flex justify-between">
            <span>{t.pnlBreakdownTitle}</span>
            <span className="font-mono text-slate-400">
              {t.dayLabel} {Math.max(1, report.day)}
            </span>
          </div>
          <div className="space-y-1.5 font-mono text-xs tabular-nums">
            <div className="flex justify-between">
              <span className="text-slate-400">{t.pnlSales}</span>
              <span className="text-emerald-400">+{fmtMoney(report.sales)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{t.pnlFeedstock}</span>
              <span className="text-rose-300">-{fmtMoney(report.feedstockCost)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{t.pnlOverhead}</span>
              <span className="text-rose-300">-{fmtMoney(report.fixedOverhead)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{t.pnlTurnaround}</span>
              <span className={report.turnaroundCost > 0 ? 'text-amber-400' : 'text-slate-500'}>
                -{fmtMoney(report.turnaroundCost)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{t.pnlFlaring}</span>
              <span className={report.flaringPenalty > 0 ? 'text-red-400 font-bold' : 'text-slate-500'}>
                -{fmtMoney(report.flaringPenalty)}
              </span>
            </div>
            {report.epaFine > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-400">{t.pnlEpaFines}</span>
                <span className="text-red-400 font-bold">-{fmtMoney(report.epaFine)}</span>
              </div>
            )}
            <div className="pt-2 mt-2 border-t border-slate-800 flex justify-between font-bold">
              <span className="text-slate-200">{t.pnlNet}</span>
              <span className={report.netCashflow >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                {report.netCashflow >= 0 ? '+' : ''}
                {fmtMoney(report.netCashflow)}
              </span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
