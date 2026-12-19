import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Flame,
  FlaskConical,
  Leaf,
  Lock,
  Maximize2,
  MousePointerClick,
  Radio,
  ShieldAlert,
  Wrench,
  X,
} from 'lucide-react';
import { Translations } from '../game/i18n';
import { getExpLevelInfo } from '../game/simulation';
import { SpriteAtlas } from '../game/sprites';
import {
  GameState,
  MILESTONE_TUTORIAL_ORDER,
  MILESTONE_TUTORIALS,
  MilestoneTutorialId,
  SimSpeed,
  UnitTypeId,
} from '../game/types';

export type GuideTab = 'startup' | 'milestones';

export const TUTORIAL_UNIT_SEQUENCE: UnitTypeId[] = [
  'intake',
  'cogen',
  'smr',
  'urea',
  'export',
];

export interface LiveTutorialProgress {
  /** 0..4 = place unit, 5 = unpause clock, 6 = wait for profit, 7 = profit achieved */
  stepIndex: number;
  targetUnitId: UnitTypeId | null;
  highlightPlay: boolean;
  completedChecklist: {
    intake: boolean;
    cogen: boolean;
    smr: boolean;
    urea: boolean;
    export: boolean;
    unpause: boolean;
    profit: boolean;
  };
}

export function computeLiveTutorialProgress(
  state: GameState,
  speed: SimSpeed,
  profitAchieved: boolean
): LiveTutorialProgress {
  const has = (type: UnitTypeId) => state.units.some((u) => u.type === type);
  const intake = has('intake');
  const cogen = has('cogen');
  const smr = has('smr');
  const urea = has('urea');
  const expUnit = has('export') || has('mega_export');
  const allBuilt = intake && cogen && smr && urea && expUnit;
  const isProfitableNow = state.lastReport.netCashflow > 0;
  const profit = profitAchieved || isProfitableNow;
  const unpause = profit || (allBuilt && speed > 0);

  let stepIndex = 7;
  let targetUnitId: UnitTypeId | null = null;
  let highlightPlay = false;

  if (!profit) {
    if (!intake) {
      stepIndex = 0;
      targetUnitId = 'intake';
    } else if (!cogen) {
      stepIndex = 1;
      targetUnitId = 'cogen';
    } else if (!smr) {
      stepIndex = 2;
      targetUnitId = 'smr';
    } else if (!urea) {
      stepIndex = 3;
      targetUnitId = 'urea';
    } else if (!expUnit) {
      stepIndex = 4;
      targetUnitId = 'export';
    } else if (speed === 0) {
      stepIndex = 5;
      highlightPlay = true;
    } else {
      stepIndex = 6;
    }
  }

  return {
    stepIndex,
    targetUnitId,
    highlightPlay,
    completedChecklist: {
      intake,
      cogen,
      smr,
      urea,
      export: expUnit,
      unpause,
      profit,
    },
  };
}

const MILESTONE_ICON: Record<
  MilestoneTutorialId,
  React.ComponentType<{ className?: string }>
> = {
  first_accessories: Wrench,
  live_market: BarChart3,
  disaster_response: Flame,
  market_events: Radio,
  land_permits: Maximize2,
  research_lab: FlaskConical,
  green_tech: Leaf,
  epa_regulation: ShieldAlert,
};

const MILESTONE_SPOTLIGHT_KEYS: Record<MilestoneTutorialId, string[]> = {
  first_accessories: ['unit-assembly_point', 'shop-accessories-tab'],
  live_market: ['market-button', 'market-tab'],
  disaster_response: ['disaster-dispatch-btn', 'research-btn'],
  market_events: ['market-ticker', 'market-button'],
  land_permits: ['expand-pad-btn'],
  research_lab: ['research-btn'],
  green_tech: ['unit-solar_grid', 'research-btn'],
  epa_regulation: ['epa-gauge', 'unit-industrial_filter'],
};

const ACCENT_STYLES: Record<
  'amber' | 'emerald' | 'cyan' | 'rose',
  {
    border: string;
    ring: string;
    corner: string;
    kicker: string;
    title: string;
    bulletNum: string;
    actionBtn: string;
    iconBox: string;
  }
> = {
  amber: {
    border: 'border-amber-500/80',
    ring: 'border-amber-400',
    corner: 'border-amber-300',
    kicker: 'text-amber-400',
    title: 'text-amber-300',
    bulletNum: 'text-amber-400',
    actionBtn: 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-300',
    iconBox: 'bg-amber-950/60 border-amber-500/40 text-amber-300',
  },
  emerald: {
    border: 'border-emerald-500/80',
    ring: 'border-emerald-400',
    corner: 'border-emerald-300',
    kicker: 'text-emerald-400',
    title: 'text-emerald-300',
    bulletNum: 'text-emerald-400',
    actionBtn: 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-300',
    iconBox: 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300',
  },
  cyan: {
    border: 'border-cyan-500/80',
    ring: 'border-cyan-400',
    corner: 'border-cyan-300',
    kicker: 'text-cyan-400',
    title: 'text-cyan-300',
    bulletNum: 'text-cyan-400',
    actionBtn: 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 border-cyan-300',
    iconBox: 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300',
  },
  rose: {
    border: 'border-rose-500/85',
    ring: 'border-rose-400',
    corner: 'border-rose-300',
    kicker: 'text-rose-400',
    title: 'text-rose-300',
    bulletNum: 'text-rose-400',
    actionBtn: 'bg-rose-500 hover:bg-rose-400 text-slate-950 border-rose-300',
    iconBox: 'bg-rose-950/60 border-rose-500/40 text-rose-300',
  },
};

interface MeasuredRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

interface TutorialModalProps {
  t: Translations;
  atlas: SpriteAtlas;
  state: GameState;
  speed: SimSpeed;
  activeTool: UnitTypeId | 'demolish' | null;
  progress: LiveTutorialProgress;
  activeTab: GuideTab;
  activeMilestoneId: MilestoneTutorialId | null;
  isAutoTriggeredBriefing: boolean;
  queuedRemainingCount: number;
  willResumeClockOnDismiss: boolean;
  onChangeTab: (tab: GuideTab) => void;
  onOpenMilestoneReplay: (id: MilestoneTutorialId) => void;
  onBackToMilestoneList: () => void;
  onAcknowledgeMilestone: () => void;
  onClose: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({
  t,
  atlas,
  state,
  activeTool,
  progress,
  activeTab,
  activeMilestoneId,
  isAutoTriggeredBriefing,
  queuedRemainingCount,
  willResumeClockOnDismiss,
  onChangeTab,
  onOpenMilestoneReplay,
  onBackToMilestoneList,
  onAcknowledgeMilestone,
  onClose,
}) => {
  const [minimized, setMinimized] = useState(false);
  const [targetRect, setTargetRect] = useState<MeasuredRect | null>(null);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 720,
  }));
  const cardRef = useRef<HTMLElement | null>(null);
  const [cardSize, setCardSize] = useState({ w: 340, h: 260 });

  // Un-minimize automatically whenever a new auto-triggered briefing arrives
  useEffect(() => {
    if (isAutoTriggeredBriefing && activeMilestoneId) {
      setMinimized(false);
    }
  }, [isAutoTriggeredBriefing, activeMilestoneId]);

  const playerLevel = getExpLevelInfo(state.exp).level;
  const isMilestoneUnlocked = (id: MilestoneTutorialId): boolean => {
    const def = MILESTONE_TUTORIALS[id];
    if (state.seenMilestoneTutorials.includes(id)) return true;
    if (id === 'disaster_response' && state.disaster?.active) return true;
    return !def.eventTriggeredOnly && playerLevel >= def.unlockLevel;
  };
  const unlockedMilestoneCount = MILESTONE_TUTORIAL_ORDER.filter(isMilestoneUnlocked).length;

  const { stepIndex, targetUnitId, completedChecklist } = progress;
  const isComplete = stepIndex >= 7;
  const currentStepCopy = !isComplete ? t.guideSteps[stepIndex] : null;
  const anyHalted =
    stepIndex === 6 && state.units.some((u) => u.status === 'HALTED');

  const stepsDone = [
    completedChecklist.intake,
    completedChecklist.cogen,
    completedChecklist.smr,
    completedChecklist.urea,
    completedChecklist.export,
    completedChecklist.unpause,
    completedChecklist.profit,
  ];
  const completedCount = stepsDone.filter(Boolean).length;
  const isTargetSelected = targetUnitId !== null && activeTool === targetUnitId;

  // Startup steps 0..4 auto-hide the dark spotlight scrim once the player picks the target unit so they can place it freely on the concrete pad!
  const isPlacingStartupUnit =
    !activeMilestoneId && activeTab === 'startup' && targetUnitId !== null && isTargetSelected;

  // Compute target selector keys for interactive dark spotlight cutout
  const spotlightKeys = useMemo<string[] | null>(() => {
    if (minimized) return null;
    if (activeMilestoneId) {
      return MILESTONE_SPOTLIGHT_KEYS[activeMilestoneId] ?? null;
    }
    if (activeTab === 'startup') {
      if (stepIndex <= 4 && targetUnitId) {
        if (isTargetSelected) return null; // Auto-hide dark overlay while placing
        return [`unit-${targetUnitId}`];
      }
      if (stepIndex === 5) {
        return ['speed-play-pause'];
      }
    }
    return null;
  }, [minimized, activeMilestoneId, activeTab, stepIndex, targetUnitId, isTargetSelected]);

  const spotlightKeysSig = spotlightKeys ? spotlightKeys.join('|') : '';

  // Measure target element rect continuously (resize, scroll, layout shifts, dock auto-scroll)
  useEffect(() => {
    if (!spotlightKeys || spotlightKeys.length === 0) {
      setTargetRect(null);
      return;
    }

    let observedEl: HTMLElement | null = null;
    let resizeObs: ResizeObserver | null = null;

    const findAndMeasure = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
      let found: HTMLElement | null = null;
      for (const key of spotlightKeys) {
        const el = document.querySelector(`[data-tutorial-target="${key}"]`);
        if (el instanceof HTMLElement) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            found = el;
            break;
          }
        }
      }

      if (found) {
        const r = found.getBoundingClientRect();
        setTargetRect({
          left: r.left,
          top: r.top,
          right: r.right,
          bottom: r.bottom,
          width: r.width,
          height: r.height,
        });
        if (found !== observedEl) {
          resizeObs?.disconnect();
          observedEl = found;
          if (typeof ResizeObserver !== 'undefined') {
            resizeObs = new ResizeObserver(() => {
              if (!observedEl) return;
              const nr = observedEl.getBoundingClientRect();
              if (nr.width > 0 && nr.height > 0) {
                setTargetRect({
                  left: nr.left,
                  top: nr.top,
                  right: nr.right,
                  bottom: nr.bottom,
                  width: nr.width,
                  height: nr.height,
                });
              }
            });
            resizeObs.observe(found);
          }
        }
      } else {
        setTargetRect(null);
      }
    };

    findAndMeasure();
    const rafId = window.requestAnimationFrame(findAndMeasure);
    const t1 = window.setTimeout(findAndMeasure, 110);
    const t2 = window.setTimeout(findAndMeasure, 280);
    const t3 = window.setTimeout(findAndMeasure, 520);

    window.addEventListener('resize', findAndMeasure);
    window.addEventListener('scroll', findAndMeasure, true);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener('resize', findAndMeasure);
      window.removeEventListener('scroll', findAndMeasure, true);
      resizeObs?.disconnect();
    };
  }, [spotlightKeysSig, state.disaster?.active?.status, state.gridSize]);

  // Measure rendered card size for collision-free placement near spotlight target
  useLayoutEffect(() => {
    if (!cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      setCardSize((prev) =>
        Math.abs(prev.w - r.width) > 4 || Math.abs(prev.h - r.height) > 4
          ? { w: r.width, h: r.height }
          : prev
      );
    }
  }, [activeMilestoneId, activeTab, stepIndex, minimized, isComplete, targetRect?.left, targetRect?.top]);

  // Accent theme for spotlight ring
  const spotlightAccent = activeMilestoneId
    ? ACCENT_STYLES[MILESTONE_TUTORIALS[activeMilestoneId].accent]
    : ACCENT_STYLES.amber;

  // Compute smart card screen coordinates when spotlighting an item
  const spotlightCardStyle = useMemo<React.CSSProperties | undefined>(() => {
    if (!targetRect) return undefined;
    const pad = 16;
    const cw = Math.min(cardSize.w, viewport.w - 24);
    const ch = cardSize.h;
    const centerY = (targetRect.top + targetRect.bottom) / 2;
    const centerX = (targetRect.left + targetRect.right) / 2;

    let left: number;
    let top: number;

    // Right-edge floating button (e.g. Market button mid-height): place card to its left
    if (targetRect.left > viewport.w - 240 && centerY > 110 && centerY < viewport.h - 170) {
      left = Math.max(12, targetRect.left - cw - pad);
      top = Math.max(56, Math.min(viewport.h - ch - 16, centerY - ch / 2));
    } else if (centerY > viewport.h * 0.52) {
      // Bottom dock / lower canvas target: place card above the target
      top = Math.max(56, targetRect.top - ch - pad);
      left = Math.max(12, Math.min(viewport.w - cw - 12, centerX - cw / 2));
    } else {
      // Top bar / ticker / alert banner target: place card below the target
      top = Math.min(viewport.h - ch - 16, targetRect.bottom + pad);
      left = Math.max(12, Math.min(viewport.w - cw - 12, centerX - cw / 2));
    }

    return {
      position: 'fixed',
      left: Math.round(left),
      top: Math.round(top),
    };
  }, [targetRect, cardSize.w, cardSize.h, viewport.w, viewport.h]);

  // === PLACEMENT MODE AUTO-HIDE BANNER (Startup Steps 0..4 once unit selected) ===
  if (isPlacingStartupUnit && targetUnitId) {
    return (
      <div className="fixed inset-x-0 top-14 z-40 pointer-events-none flex justify-center px-3">
        <div className="pointer-events-auto flex items-center gap-2.5 bg-slate-950/92 border border-emerald-500/80 shadow-2xl px-3 py-1.5 max-w-[92vw]">
          <img
            src={atlas.icons[targetUnitId]}
            alt={t.units[targetUnitId].short}
            className="w-7 h-7 object-contain pixelated bg-slate-900 border border-slate-800 shrink-0"
          />
          <div className="min-w-0">
            <div className="font-display font-bold text-xs text-emerald-300 leading-tight">
              {stepIndex + 1}/7 · {t.units[targetUnitId].short}
            </div>
            <div className="text-[11px] text-slate-200 leading-tight mt-0.5">
              {t.placementOverlayBanner}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Helper to render the 4-panel dark cutout scrim around `targetRect` (pointer pass-through hole!)
  const renderDarkSpotlightScrim = () => {
    const showFullDimWithoutHole =
      !minimized &&
      !targetRect &&
      (activeMilestoneId !== null || activeTab === 'milestones');

    if (showFullDimWithoutHole) {
      return (
        <div
          className="fixed inset-0 bg-slate-950/72 pointer-events-auto transition-opacity"
          onClick={
            activeMilestoneId
              ? isAutoTriggeredBriefing
                ? onAcknowledgeMilestone
                : onBackToMilestoneList
              : onClose
          }
        />
      );
    }

    if (!targetRect) return null;

    const PAD = 6;
    const hLeft = Math.max(0, Math.floor(targetRect.left - PAD));
    const hTop = Math.max(0, Math.floor(targetRect.top - PAD));
    const hRight = Math.min(viewport.w, Math.ceil(targetRect.right + PAD));
    const hBottom = Math.min(viewport.h, Math.ceil(targetRect.bottom + PAD));
    const hWidth = Math.max(0, hRight - hLeft);
    const hHeight = Math.max(0, hBottom - hTop);

    return (
      <>
        {/* 4 surrounding dark panels leaving an exact pointer-pass-through hole */}
        <div
          className="fixed left-0 right-0 top-0 bg-slate-950/78 pointer-events-auto"
          style={{ height: hTop }}
        />
        <div
          className="fixed left-0 right-0 bottom-0 bg-slate-950/78 pointer-events-auto"
          style={{ top: hBottom }}
        />
        <div
          className="fixed left-0 bg-slate-950/78 pointer-events-auto"
          style={{ top: hTop, width: hLeft, height: hHeight }}
        />
        <div
          className="fixed right-0 bg-slate-950/78 pointer-events-auto"
          style={{ top: hTop, left: hRight, height: hHeight }}
        />

        {/* Crisp pointer-events-none spotlight reticle frame + industrial corner ticks */}
        <div
          className={`fixed pointer-events-none border-2 ${spotlightAccent.ring}`}
          style={{
            left: hLeft,
            top: hTop,
            width: hWidth,
            height: hHeight,
            boxShadow: '0 0 0 1px rgba(15,23,42,0.9), 0 0 22px rgba(251,191,36,0.28)',
          }}
        >
          <span className={`absolute -top-1 -left-1 w-2.5 h-2.5 border-t-2 border-l-2 ${spotlightAccent.corner}`} />
          <span className={`absolute -top-1 -right-1 w-2.5 h-2.5 border-t-2 border-r-2 ${spotlightAccent.corner}`} />
          <span className={`absolute -bottom-1 -left-1 w-2.5 h-2.5 border-b-2 border-l-2 ${spotlightAccent.corner}`} />
          <span className={`absolute -bottom-1 -right-1 w-2.5 h-2.5 border-b-2 border-r-2 ${spotlightAccent.corner}`} />
        </div>
      </>
    );
  };

  // === ACTIVE MILESTONE BRIEFING VIEW ===
  if (activeMilestoneId) {
    const def = MILESTONE_TUTORIALS[activeMilestoneId];
    const copy = t.milestoneTutorials[activeMilestoneId];
    const accent = ACCENT_STYLES[def.accent];
    const MilestoneIcon = MILESTONE_ICON[activeMilestoneId];

    const fallbackPosClass = targetRect
      ? ''
      : minimized
        ? 'fixed top-14 left-3'
        : 'fixed top-20 left-1/2 -translate-x-1/2';

    return (
      <div className="fixed inset-0 z-[45] pointer-events-none">
        {renderDarkSpotlightScrim()}
        <aside
          ref={cardRef}
          style={spotlightCardStyle}
          aria-label={copy.title}
          className={`${fallbackPosClass} z-10 w-[348px] max-w-[calc(100vw-24px)] bg-slate-950/97 border ${
            isAutoTriggeredBriefing ? accent.border : 'border-slate-600'
          } shadow-2xl pointer-events-auto`}
        >
          {/* Briefing Header */}
          <div className="px-3 py-2 border-b border-slate-800 flex items-center justify-between gap-2 bg-slate-900/85">
            <div className="flex items-center gap-1.5 min-w-0 font-mono text-[10px] font-bold tracking-wider uppercase tabular-nums">
              <span className={`truncate ${accent.kicker}`}>
                {activeMilestoneId === 'disaster_response'
                  ? t.disasterBannerPrefix
                  : t.milestoneBriefingKicker}
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-200 whitespace-nowrap">
                {t.levelShort} {def.unlockLevel}
              </span>
              {isAutoTriggeredBriefing && willResumeClockOnDismiss && (
                <>
                  <span className="text-slate-600">·</span>
                  <span className="text-amber-300 whitespace-nowrap">
                    {t.milestonePausedTag}
                  </span>
                </>
              )}
              {isAutoTriggeredBriefing && queuedRemainingCount > 1 && (
                <>
                  <span className="text-slate-600">·</span>
                  <span className="text-slate-400 whitespace-nowrap">
                    1/{queuedRemainingCount}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setMinimized((v) => !v)}
                title={minimized ? t.guideExpand : t.guideMinimize}
                className="p-1 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
              >
                {minimized ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronUp className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={isAutoTriggeredBriefing ? onAcknowledgeMilestone : onClose}
                title={t.guideDismiss}
                className="p-1 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {minimized ? (
            <div className="px-3 py-2 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-100 truncate">
                {copy.title}
              </span>
              <button
                type="button"
                onClick={() => setMinimized(false)}
                className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono font-bold text-[10px] shrink-0 cursor-pointer"
              >
                {t.milestoneReadBtn}
              </button>
            </div>
          ) : (
            <div className="p-3 space-y-2.5">
              {!isAutoTriggeredBriefing && (
                <button
                  type="button"
                  onClick={onBackToMilestoneList}
                  className="flex items-center gap-1 font-mono text-[11px] text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>{t.milestoneBackToList}</span>
                </button>
              )}

              {/* Visual Header */}
              <div className="flex items-start gap-2.5">
                {def.previewUnitId ? (
                  <img
                    src={atlas.icons[def.previewUnitId]}
                    alt={copy.title}
                    className="w-11 h-11 object-contain pixelated bg-slate-900 border border-slate-800 shrink-0"
                  />
                ) : (
                  <div
                    className={`w-11 h-11 flex items-center justify-center border shrink-0 ${accent.iconBox}`}
                  >
                    <MilestoneIcon className="w-5 h-5" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h3 className={`font-display font-bold text-sm leading-tight ${accent.title}`}>
                    {copy.title}
                  </h3>
                  <p className="text-xs text-slate-200 mt-1 leading-snug">
                    {copy.summary}
                  </p>
                </div>
              </div>

              {/* 3 Scannable Tactical Points */}
              <ul className="space-y-1.5 pt-2 border-t border-slate-800">
                {copy.bullets.map((bullet, idx) => (
                  <li
                    key={idx}
                    className="text-[11px] text-slate-300 leading-snug flex gap-2"
                  >
                    <span className={`font-mono font-bold shrink-0 ${accent.bulletNum}`}>
                      {idx + 1}.
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              {targetRect && (
                <div className="flex items-center gap-1.5 font-mono text-[10px] text-amber-300/90 bg-slate-900/90 border border-slate-800 px-2 py-1.5">
                  <MousePointerClick className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.spotlightDirectClickHint}</span>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    );
  }

  // === UNIFIED GUIDE CARD (STARTUP SPOTLIGHT + MILESTONE HANDBOOK) ===
  const nonSpotlightPositionClass = targetRect
    ? ''
    : activeTab === 'milestones' && !minimized
      ? 'fixed top-20 left-1/2 -translate-x-1/2'
      : 'fixed top-14 left-3';

  return (
    <div className="fixed inset-0 z-[45] pointer-events-none">
      {renderDarkSpotlightScrim()}
      <aside
        ref={cardRef}
        style={spotlightCardStyle}
        aria-label={t.guideTitle}
        className={`${nonSpotlightPositionClass} z-10 w-[336px] max-w-[calc(100vw-24px)] bg-slate-950/97 border ${
          targetRect ? 'border-amber-500/80' : 'border-slate-700'
        } shadow-2xl pointer-events-auto`}
      >
        {/* Header Bar */}
        <div className="px-3 py-2 border-b border-slate-800 flex items-center justify-between gap-2 bg-slate-900/80">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-display font-bold text-xs tracking-wide text-slate-100 truncate">
              {t.guideTitle}
            </span>
            <span className="font-mono text-[10px] text-amber-400 tabular-nums shrink-0">
              {activeTab === 'startup'
                ? `${completedCount}/7`
                : `${unlockedMilestoneCount}/${MILESTONE_TUTORIAL_ORDER.length}`}
            </span>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setMinimized((v) => !v)}
              title={minimized ? t.guideExpand : t.guideMinimize}
              className="p-1 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
            >
              {minimized ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              title={t.guideDismiss}
              className="p-1 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Segmented Tab Switcher: Startup | Milestones */}
        {!minimized && (
          <div className="grid grid-cols-2 border-b border-slate-800 bg-slate-900/40 font-mono text-[11px] tabular-nums">
            <button
              type="button"
              onClick={() => onChangeTab('startup')}
              className={`py-1.5 px-2.5 font-semibold transition-colors cursor-pointer whitespace-nowrap border-b-2 ${
                activeTab === 'startup'
                  ? 'border-amber-400 text-amber-300 bg-slate-900/70'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.guideTabStartup} · {completedCount}/7
            </button>
            <button
              type="button"
              onClick={() => onChangeTab('milestones')}
              className={`py-1.5 px-2.5 font-semibold transition-colors cursor-pointer whitespace-nowrap border-b-2 ${
                activeTab === 'milestones'
                  ? 'border-amber-400 text-amber-300 bg-slate-900/70'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.guideTabMilestones} · {unlockedMilestoneCount}/{MILESTONE_TUTORIAL_ORDER.length}
            </button>
          </div>
        )}

        {minimized ? (
          <div className="px-3 py-2 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-slate-200 truncate">
              {activeTab === 'milestones'
                ? `${t.guideTabMilestones} (${unlockedMilestoneCount}/${MILESTONE_TUTORIAL_ORDER.length})`
                : isComplete
                  ? t.guideProfitAchievedTitle
                  : currentStepCopy?.title}
            </span>
          </div>
        ) : activeTab === 'milestones' ? (
          <div className="flex flex-col">
            <p className="px-3 py-2 text-[11px] text-slate-400 border-b border-slate-800/80 leading-snug">
              {t.milestoneHandbookHint}
            </p>
            <div className="max-h-[340px] overflow-y-auto divide-y divide-slate-800/80">
              {MILESTONE_TUTORIAL_ORDER.map((id) => {
                const def = MILESTONE_TUTORIALS[id];
                const copy = t.milestoneTutorials[id];
                const unlocked = isMilestoneUnlocked(id);
                const MilestoneIcon = MILESTONE_ICON[id];

                if (!unlocked) {
                  return (
                    <div
                      key={id}
                      className="px-3 py-2 flex items-center justify-between gap-2 opacity-60"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-400 truncate">
                            {copy.title}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-[10px] text-slate-500 whitespace-nowrap tabular-nums shrink-0">
                        {t.unlockAtLv} {def.unlockLevel}
                      </span>
                    </div>
                  );
                }

                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onOpenMilestoneReplay(id)}
                    className="w-full px-3 py-2 hover:bg-slate-900/90 transition-colors flex items-center justify-between gap-2 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MilestoneIcon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          id === 'disaster_response' ? 'text-rose-400' : 'text-amber-400'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-mono text-[10px] font-bold text-amber-400 tabular-nums shrink-0">
                            {t.levelShort} {def.unlockLevel}
                          </span>
                          <span className="text-xs font-semibold text-slate-100 truncate">
                            {copy.title}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          {copy.summary}
                        </p>
                      </div>
                    </div>
                    <span className="flex items-center gap-0.5 font-mono text-[10px] font-bold text-slate-300 shrink-0 whitespace-nowrap">
                      <span>{t.milestoneReadBtn}</span>
                      <ChevronRight className="w-3 h-3 text-slate-500" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            {/* Single Minimal 7-Segment Progress Strip */}
            <div className="grid grid-cols-7 gap-0.5 px-3 pt-2">
              {stepsDone.map((done, i) => (
                <div
                  key={i}
                  className={`h-1 transition-colors ${
                    done ? 'bg-emerald-500' : i === stepIndex ? 'bg-amber-400' : 'bg-slate-800'
                  }`}
                />
              ))}
            </div>

            <div className="p-3 space-y-2.5">
              {isComplete ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm text-emerald-400">
                      {t.guideProfitAchievedTitle}
                    </span>
                    {state.lastReport.netCashflow > 0 && (
                      <span className="font-mono font-bold text-xs text-emerald-300 tabular-nums">
                        +${state.lastReport.netCashflow.toLocaleString()}{t.perDay}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300">{t.guideProfitAchievedDesc}</p>

                  <ul className="space-y-1.5 pt-2 border-t border-slate-800">
                    {t.guideHandoverItems.map((item, i) => (
                      <li key={i} className="text-[11px] text-slate-300 leading-snug flex gap-1.5">
                        <span className="font-mono text-amber-400 font-bold shrink-0">{i + 1}.</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{t.guideContinueBtn}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    {targetUnitId && (
                      <img
                        src={atlas.icons[targetUnitId]}
                        alt={t.units[targetUnitId].short}
                        className="w-10 h-10 object-contain pixelated bg-slate-900 border border-slate-800 shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display font-bold text-xs text-amber-300 leading-tight">
                        {stepIndex + 1}. {currentStepCopy?.title}
                      </h3>
                      <p className="text-xs text-slate-100 mt-0.5 leading-snug">
                        {currentStepCopy?.action}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                        {stepIndex === 6
                          ? anyHalted
                            ? t.guideHaltedWarning
                            : t.guideWaitingProfitNote
                          : currentStepCopy?.note}
                      </p>
                    </div>
                  </div>

                  {targetRect && (
                    <div className="flex items-center gap-1.5 font-mono text-[10px] text-amber-300/90 bg-slate-900/90 border border-slate-800 px-2 py-1.5">
                      <MousePointerClick className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.spotlightDirectClickHint}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
};
