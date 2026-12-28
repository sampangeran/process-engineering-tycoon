import React, { useState } from 'react';
import { X } from './PixelIcons';
import { Translations } from '../game/i18n';
import {
  canStartResearch,
  getDailyResearchPoints,
  getPlantPerks,
  getResearchSpeedMultiplier,
  getTankStockForCommodity,
} from '../game/simulation';
import {
  COMMODITIES,
  GameState,
  RESEARCH_BRANCHES,
  RESEARCH_LAB_UNLOCK_LEVEL,
  RESEARCH_ORDER,
  RESEARCH_TECHS,
  ResearchBranchId,
  ResearchId,
} from '../game/types';

interface ResearchModalProps {
  state: GameState;
  t: Translations;
  onClose: () => void;
  onStartResearch: (techId: ResearchId) => void;
  onSelectBuildLab: () => void;
  onUpdateAutoTurnaround: (enabled: boolean, threshold: number) => void;
  onToggleEsd: (enabled: boolean) => void;
}

function fmtMoney(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (abs >= 10_000) return `$${Math.round(n / 1_000)}k`;
  return `$${Math.round(n).toLocaleString()}`;
}

const BRANCH_META: Record<
  ResearchBranchId,
  { accentText: string; accentBorder: string; accentBg: string }
> = {
  metallurgy: {
    accentText: 'text-amber-300',
    accentBorder: 'border-amber-500/40',
    accentBg: 'bg-amber-950/30',
  },
  automation: {
    accentText: 'text-sky-300',
    accentBorder: 'border-sky-500/40',
    accentBg: 'bg-sky-950/30',
  },
  piping: {
    accentText: 'text-teal-300',
    accentBorder: 'border-teal-500/40',
    accentBg: 'bg-teal-950/30',
  },
  catalysis: {
    accentText: 'text-violet-300',
    accentBorder: 'border-violet-500/40',
    accentBg: 'bg-violet-950/30',
  },
  utilities: {
    accentText: 'text-emerald-300',
    accentBorder: 'border-emerald-500/40',
    accentBg: 'bg-emerald-950/30',
  },
  safety_env: {
    accentText: 'text-rose-300',
    accentBorder: 'border-rose-500/40',
    accentBg: 'bg-rose-950/30',
  },
};

export const ResearchModal: React.FC<ResearchModalProps> = ({
  state,
  t,
  onClose,
  onStartResearch,
  onSelectBuildLab,
  onUpdateAutoTurnaround,
  onToggleEsd,
}) => {
  const perks = getPlantPerks(state);
  const labUnits = state.units.filter((u) => u.type === 'research_lab' || u.type === 'rd_center');
  const labsCount = labUnits.length;
  const speedMult = getResearchSpeedMultiplier(state.units);
  const dailyRp = getDailyResearchPoints(state.units);
  const completedCount = state.research.completedIds.length;
  const totalCount = RESEARCH_ORDER.length;
  const active = state.research.active;
  const isLabUnlocked = perks.level >= RESEARCH_LAB_UNLOCK_LEVEL;
  const autoUnlocked = perks.autoTurnaroundUnlocked;

  const activeDef = active ? RESEARCH_TECHS[active.id] : null;
  const activePct = active
    ? Math.min(100, Math.round((active.progressDays / Math.max(1, active.totalDays)) * 100))
    : 0;
  const activeRemainingDays = active
    ? Math.max(0, Math.ceil((active.totalDays - active.progressDays) / Math.max(0.1, speedMult)))
    : 0;
  const activeProductReq = active?.productRequired ?? 0;
  const activeProductDeliv = active?.productDelivered ?? 0;
  const activeProductPct =
    active && activeProductReq > 0
      ? Math.min(100, Math.round((activeProductDeliv / activeProductReq) * 100))
      : 100;

  const [selectedBranch, setSelectedBranch] = useState<'all' | ResearchBranchId>('all');
  const visibleBranches =
    selectedBranch === 'all' ? RESEARCH_BRANCHES : [selectedBranch];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-0 sm:p-3 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-[100dvh] sm:h-auto sm:max-h-[92vh] w-full max-w-7xl flex-col overflow-hidden rounded-none sm:rounded-lg border-0 sm:border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Compact Pinned Header */}
        <div className="flex items-center justify-between gap-2.5 border-b border-slate-800 bg-slate-950/90 px-3.5 py-2.5 sm:px-5 sm:py-3.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <h2 className="text-sm sm:text-base font-bold tracking-tight text-white truncate">
              {t.researchModalTitle}
            </h2>
            <span className="font-mono text-xs font-semibold text-cyan-300 tabular-nums shrink-0">
              {completedCount}/{totalCount}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Desktop Inline Research Points + Lab Speed & Count Readout */}
            <div className="hidden md:flex items-center gap-3 rounded border border-slate-800 bg-slate-900 px-3 py-1.5 font-mono text-xs tabular-nums">
              <div>
                <span className="text-[10px] tracking-wide text-slate-400">
                  {t.researchPointsLabel}
                </span>
                <div className="font-bold text-cyan-300">
                  {state.research.points.toLocaleString()} {t.researchRpShort}
                  <span className="ml-1.5 text-[10px] font-semibold text-emerald-400">
                    +{dailyRp}{t.perDay}
                  </span>
                </div>
              </div>
              <div className="h-6 w-px bg-slate-800" />
              <div>
                <span className="text-[10px] tracking-wide text-slate-400">
                  {t.researchLabsPlacedLabel}
                </span>
                <div className="font-bold text-slate-100">
                  {labsCount}
                  {labsCount > 0 && (
                    <span className="ml-1 text-[10px] font-normal text-slate-400">
                      (Max Lv {Math.max(...labUnits.map((u) => u.level || 1))})
                    </span>
                  )}
                </div>
              </div>
              <div className="h-6 w-px bg-slate-800" />
              <div>
                <span className="text-[10px] tracking-wide text-slate-400">
                  {t.researchSpeedLabel}
                </span>
                <div className="font-bold text-amber-300">{speedMult.toFixed(2)}x</div>
              </div>
            </div>

            <button
              onClick={onClose}
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded border border-slate-700 bg-slate-800 p-1.5 text-slate-300 transition hover:bg-slate-700 hover:text-white cursor-pointer"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Unified Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto hud-scroll">
          {/* Mobile Compact Metrics Strip */}
          <div className="grid grid-cols-3 gap-2 border-b border-slate-800 bg-slate-950/60 px-3.5 py-2.5 md:hidden font-mono text-xs tabular-nums">
            <div className="rounded border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 min-w-0">
              <div className="text-[10px] text-slate-400 truncate">{t.researchPointsLabel}</div>
              <div className="font-bold text-cyan-300 truncate">
                {state.research.points.toLocaleString()} {t.researchRpShort}
              </div>
              <div className="text-[10px] font-semibold text-emerald-400">
                +{dailyRp}{t.perDay}
              </div>
            </div>
            <div className="rounded border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 min-w-0">
              <div className="text-[10px] text-slate-400 truncate">{t.researchLabsPlacedLabel}</div>
              <div className="font-bold text-slate-100">{labsCount}</div>
              {labsCount > 0 && (
                <div className="text-[10px] text-slate-400">
                  Lv {Math.max(...labUnits.map((u) => u.level || 1))}
                </div>
              )}
            </div>
            <div className="rounded border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 min-w-0">
              <div className="text-[10px] text-slate-400 truncate">{t.researchSpeedLabel}</div>
              <div className="font-bold text-amber-300">{speedMult.toFixed(2)}x</div>
            </div>
          </div>

          {/* Status / Lab Callout / Active Research Bar */}
          <div className="border-b border-slate-800 bg-slate-900/90 px-3.5 py-3 sm:px-5">
            {!isLabUnlocked ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-amber-500/35 bg-amber-950/30 px-3.5 py-2 text-xs text-amber-200">
                <span className="font-bold">{t.researchUnlockAtLv20}</span>
                <span className="font-mono text-amber-300/80 tabular-nums">
                  {t.levelShort} {perks.level} / {RESEARCH_LAB_UNLOCK_LEVEL}
                </span>
              </div>
          ) : labsCount === 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-cyan-500/35 bg-cyan-950/30 px-3.5 py-2">
              <div className="text-xs font-bold text-cyan-200">{t.researchNeedLabTitle}</div>
              <button
                onClick={() => {
                  onSelectBuildLab();
                  onClose();
                }}
                className="shrink-0 whitespace-nowrap rounded border border-cyan-400/50 bg-cyan-500/20 px-3 py-1.5 text-xs font-bold text-cyan-200 transition hover:bg-cyan-500/30 cursor-pointer"
              >
                {t.researchSelectLabBtn} ($32k)
              </button>
            </div>
          ) : active && activeDef ? (
            <div className="border border-cyan-500/40 bg-slate-950/75 px-3.5 py-2.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 truncate">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                    {t.researchActiveProject}
                  </span>
                  <span className="truncate font-bold text-white">
                    {t.researchTechs[active.id].name}
                  </span>
                </div>
                <div className="shrink-0 font-mono text-[11px] text-cyan-300 tabular-nums">
                  {activeRemainingDays > 0
                    ? `~${activeRemainingDays} ${t.researchDaysLabel}`
                    : t.researchCompleted}
                </div>
              </div>

              {/* Dual Progress Bars: Lab Research Days + Chemical Delivery */}
              <div
                className={`grid gap-3 ${
                  activeProductReq > 0 && activeDef.productCost
                    ? 'grid-cols-1 md:grid-cols-2'
                    : 'grid-cols-1'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between font-mono text-[10px] tabular-nums">
                    <span className="text-slate-400">{t.researchDaysProgressLabel}</span>
                    <span className="font-bold text-cyan-300">
                      {Math.min(active.totalDays, active.progressDays).toFixed(1)} / {active.totalDays}d ({activePct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden bg-slate-800">
                    <div
                      className="h-full origin-left bg-cyan-400 transition-transform duration-300"
                      style={{ transform: `scaleX(${Math.max(0.02, activePct / 100)})` }}
                    />
                  </div>
                </div>

                {activeProductReq > 0 && activeDef.productCost && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between font-mono text-[10px] tabular-nums">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <span
                          className="inline-block h-2 w-2 shrink-0"
                          style={{
                            backgroundColor: COMMODITIES[activeDef.productCost.commodity].color,
                          }}
                        />
                        <span>
                          {t.researchProductDeliveredLabel}:{' '}
                          {t.commodities[activeDef.productCost.commodity]}
                        </span>
                      </span>
                      <span
                        className={`font-bold ${
                          activeProductPct >= 100 ? 'text-emerald-300' : 'text-amber-300'
                        }`}
                      >
                        {Math.round(activeProductDeliv).toLocaleString()} /{' '}
                        {activeProductReq.toLocaleString()} t ({activeProductPct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden bg-slate-800">
                      <div
                        className={`h-full origin-left transition-transform duration-300 ${
                          activeProductPct >= 100 ? 'bg-emerald-400' : 'bg-amber-400'
                        }`}
                        style={{
                          transform: `scaleX(${Math.max(activeProductPct > 0 ? 0.02 : 0, activeProductPct / 100)})`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="text-xs text-slate-400">{t.researchNoActiveProject}</div>
          )}

          {/* Automated Turnaround Config Strip (shown once auto_turnaround is researched) */}
          {autoUnlocked && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded border border-sky-500/35 bg-sky-950/25 px-3.5 py-2">
              <div className="flex items-center gap-2 text-xs font-bold text-sky-200">
                <span>{t.autoTurnaroundTitle}</span>
                <button
                  onClick={() =>
                    onUpdateAutoTurnaround(
                      !state.research.autoTurnaroundEnabled,
                      state.research.autoTurnaroundThreshold
                    )
                  }
                  className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold transition cursor-pointer ${
                    state.research.autoTurnaroundEnabled
                      ? 'border-emerald-400/60 bg-emerald-950/70 text-emerald-300'
                      : 'border-slate-600 bg-slate-800 text-slate-400'
                  }`}
                >
                  {state.research.autoTurnaroundEnabled
                    ? t.autoTurnaroundEnabled
                    : t.autoTurnaroundDisabled}
                </button>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[11px] text-slate-300">
                  {t.autoTurnaroundThresholdLabel}:
                </span>
                <input
                  type="range"
                  min={10}
                  max={60}
                  step={5}
                  value={state.research.autoTurnaroundThreshold}
                  onChange={(e) =>
                    onUpdateAutoTurnaround(
                      state.research.autoTurnaroundEnabled,
                      Number(e.target.value)
                    )
                  }
                  className="h-1.5 w-28 cursor-pointer accent-sky-400"
                />
                <span className="w-10 text-right font-mono text-xs font-bold text-sky-300 tabular-nums">
                  {state.research.autoTurnaroundThreshold}%
                </span>
              </div>
            </div>
          )}

          {/* Automated Emergency Shutdown (ESD) Control Strip (shown once esd_system is researched) */}
          {perks.esdUnlocked && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded border border-rose-500/35 bg-rose-950/25 px-3.5 py-2">
              <div className="flex items-center gap-2 text-xs font-bold text-rose-200">
                <span>{t.esdTitle}</span>
                <button
                  type="button"
                  onClick={() => onToggleEsd(!state.research.esdEnabled)}
                  className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold transition cursor-pointer ${
                    state.research.esdEnabled
                      ? 'border-emerald-400/60 bg-emerald-950/70 text-emerald-300'
                      : 'border-slate-600 bg-slate-800 text-slate-400'
                  }`}
                >
                  {state.research.esdEnabled ? t.esdEnabledLabel : t.esdDisabledLabel}
                </button>
              </div>
            </div>
          )}
        </div>

          {/* Horizontal Branch Filter Bar */}
          <div className="border-b border-slate-800 bg-slate-950/60 px-3.5 py-2 sm:px-5">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setSelectedBranch('all')}
                className={`min-h-[34px] shrink-0 whitespace-nowrap rounded border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  selectedBranch === 'all'
                    ? 'border-cyan-400/70 bg-cyan-950/50 text-cyan-200'
                    : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {t.researchAllBranches} ({RESEARCH_BRANCHES.length})
              </button>
              {RESEARCH_BRANCHES.map((branchId) => {
                const activeBranch = selectedBranch === branchId;
                const meta = BRANCH_META[branchId];
                return (
                  <button
                    key={branchId}
                    type="button"
                    onClick={() => setSelectedBranch(branchId)}
                    className={`min-h-[34px] shrink-0 whitespace-nowrap rounded border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                      activeBranch
                        ? `${meta.accentBorder} ${meta.accentBg} ${meta.accentText}`
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {t.researchBranches[branchId].name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6-Branch × 3-Tier Tech Tree Body */}
          <div
            className={`grid gap-3.5 p-3.5 sm:p-4 ${
              selectedBranch === 'all'
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                : 'grid-cols-1 max-w-xl'
            }`}
          >
            {visibleBranches.map((branchId) => {
            const meta = BRANCH_META[branchId];
            const branchInfo = t.researchBranches[branchId];
            const branchTechs = RESEARCH_ORDER.map((id) => RESEARCH_TECHS[id])
              .filter((def) => def.branch === branchId)
              .sort((a, b) => a.tier - b.tier);

            return (
              <div
                key={branchId}
                className="flex flex-col rounded-md border border-slate-800 bg-slate-950/60 p-3"
              >
                {/* Branch Header */}
                <div className="mb-3 border-b border-slate-800 pb-2">
                  <h3 className={`truncate text-xs font-bold ${meta.accentText}`}>
                    {branchInfo.name}
                  </h3>
                </div>

                {/* Tier 1 -> 2 -> 3 Nodes */}
                <div className="flex flex-1 flex-col">
                  {branchTechs.map((tech, idx) => {
                    const copy = t.researchTechs[tech.id];
                    const isCompleted = state.research.completedIds.includes(tech.id);
                    const isActive = active?.id === tech.id;
                    const prereqMet =
                      !tech.prereq || state.research.completedIds.includes(tech.prereq);
                    const check = canStartResearch(state, tech.id);
                    const estDays = Math.max(
                      1,
                      Math.ceil(tech.durationDays / Math.max(0.1, speedMult))
                    );

                    const cardBorder = isCompleted
                      ? 'border-emerald-500/50 bg-emerald-950/20'
                      : isActive
                        ? 'border-cyan-400/70 bg-cyan-950/25'
                        : prereqMet && isLabUnlocked && labsCount > 0
                          ? 'border-slate-700 bg-slate-900/90 hover:border-slate-500'
                          : 'border-slate-800/90 bg-slate-900/45 opacity-80';

                    return (
                      <React.Fragment key={tech.id}>
                        {idx > 0 && (
                          <div className="flex justify-center py-1">
                            <div
                              className={`h-3.5 w-0.5 ${
                                prereqMet ? 'bg-emerald-500/60' : 'bg-slate-700'
                              }`}
                            />
                          </div>
                        )}
                        <div className={`flex flex-col rounded border p-3 transition ${cardBorder}`}>
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              T{tech.tier}
                            </span>
                            {isCompleted ? (
                              <span className="font-mono text-[10px] font-bold text-emerald-400">
                                {t.researchCompleted}
                              </span>
                            ) : isActive ? (
                              <span className="font-mono text-[10px] font-bold text-cyan-300 tabular-nums">
                                {activePct}%
                              </span>
                            ) : !prereqMet ? (
                              <span className="font-mono text-[10px] text-slate-500">
                                T{tech.tier - 1}
                              </span>
                            ) : null}
                          </div>

                          <div className="mt-1 text-xs font-bold text-slate-100">{copy.name}</div>

                          <div className="mt-2 border border-slate-800 bg-slate-950/70 px-2 py-1 font-mono text-[10px] font-semibold text-emerald-300">
                            {copy.effectSummary}
                          </div>

                          {tech.effect.unlockUnit && (
                            <div className="mt-1.5 border border-amber-500/40 bg-amber-950/35 px-2 py-1 font-mono text-[10px] font-bold text-amber-200 truncate">
                              {t.units[tech.effect.unlockUnit].name}
                            </div>
                          )}

                          {/* Tri-Resource Cost (Cash + RP + Chemical Quota) & Duration + Action */}
                          {!isCompleted && (
                            <div className="mt-2.5 flex items-end justify-between gap-2 border-t border-slate-800/80 pt-2">
                              <div className="min-w-0 font-mono text-[11px] tabular-nums space-y-0.5">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={
                                      state.cash >= tech.cost
                                        ? 'font-bold text-amber-300'
                                        : 'font-bold text-rose-400'
                                    }
                                  >
                                    {fmtMoney(tech.cost)}
                                  </span>
                                  <span className="text-slate-600">·</span>
                                  <span
                                    className={
                                      state.research.points >= tech.rpCost
                                        ? 'font-bold text-cyan-300'
                                        : 'font-bold text-rose-400'
                                    }
                                  >
                                    {tech.rpCost} {t.researchRpShort}
                                  </span>
                                </div>
                                {tech.productCost && (() => {
                                  const tankStock = getTankStockForCommodity(
                                    state.units,
                                    tech.productCost.commodity
                                  );
                                  const hasFullStock = tankStock >= tech.productCost.amount;
                                  return (
                                    <div className="flex items-center gap-1 text-[10px] text-slate-300">
                                      <span className="truncate">
                                        {tech.productCost.amount}t{' '}
                                        {t.commodities[tech.productCost.commodity]}
                                      </span>
                                      <span
                                        className={
                                          hasFullStock
                                            ? 'text-emerald-400 shrink-0'
                                            : tankStock > 0
                                              ? 'text-amber-300 shrink-0'
                                              : 'text-slate-500 shrink-0'
                                        }
                                      >
                                        ({Math.floor(tankStock)}t {t.researchProductInTanks})
                                      </span>
                                    </div>
                                  );
                                })()}
                                <div className="text-[10px] text-slate-400">
                                  {estDays} {t.researchDaysLabel}
                                  {speedMult > 1.01 && (
                                    <span className="ml-1 text-slate-500 line-through">
                                      {tech.durationDays}d
                                    </span>
                                  )}
                                </div>
                              </div>

                              {isActive ? (
                                <span className="shrink-0 border border-cyan-500/40 bg-cyan-950/60 px-2.5 py-1.5 font-mono text-[10px] font-bold text-cyan-300">
                                  {t.researchInProgress}
                                </span>
                              ) : (
                                <button
                                  disabled={!check.ok}
                                  onClick={() => onStartResearch(tech.id)}
                                  className={`min-h-[34px] shrink-0 whitespace-nowrap border px-3 py-1 font-mono text-[10px] font-bold transition ${
                                    check.ok
                                      ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200 hover:bg-cyan-500/35 cursor-pointer'
                                      : 'cursor-not-allowed border-slate-700 bg-slate-800/70 text-slate-500'
                                  }`}
                                >
                                  {!prereqMet
                                    ? t.researchLockedPrereq
                                    : check.reason === 'funds'
                                      ? t.insufficientFunds
                                      : check.reason === 'rp'
                                        ? t.researchInsufficientRp
                                        : t.researchStartBtn}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            );
          })}
          </div>
        </div>
      </div>
    </div>
  );
};
