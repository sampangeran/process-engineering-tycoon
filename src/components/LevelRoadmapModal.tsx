import React, { useMemo, useState } from 'react';
import { X } from './PixelIcons';
import { getLevelRankTitle, Translations } from '../game/i18n';
import { getExpLevelInfo, getPlantPerks } from '../game/simulation';
import { getSpriteAtlas } from '../game/sprites';
import {
  EraId,
  GameState,
  getEraForLevel,
  Language,
  LEVEL_TABLE,
  MAX_PLAYER_LEVEL,
  UNITS,
} from '../game/types';

interface LevelRoadmapModalProps {
  state: GameState;
  t: Translations;
  lang: Language;
  initialEra?: EraId;
  onClose: () => void;
}

type RoadmapFilter = 'all' | 'process' | 'accessories' | 'permits';

const ERAS: EraId[] = [1, 2, 3, 4];

export const LevelRoadmapModal: React.FC<LevelRoadmapModalProps> = ({
  state,
  t,
  lang,
  initialEra,
  onClose,
}) => {
  const atlas = useMemo(() => getSpriteAtlas(), []);
  const levelInfo = useMemo(() => getExpLevelInfo(state.exp), [state.exp]);
  const perks = useMemo(() => getPlantPerks(state), [state]);

  const [selectedEra, setSelectedEra] = useState<EraId>(
    initialEra ?? getEraForLevel(levelInfo.level)
  );
  const [filter, setFilter] = useState<RoadmapFilter>('all');

  const nextLevelDef =
    levelInfo.level < MAX_PLAYER_LEVEL ? LEVEL_TABLE[levelInfo.level] : null;

  const nextProcessLevelDef = useMemo(() => {
    return (
      LEVEL_TABLE.find(
        (d) =>
          d.level > levelInfo.level &&
          d.unlockUnits.some((uId) => UNITS[uId].kind === 'process')
      ) ?? null
    );
  }, [levelInfo.level]);

  const eraRows = useMemo(() => {
    return LEVEL_TABLE.filter((row) => {
      if (row.era !== selectedEra) return false;
      if (filter === 'all') return true;
      if (filter === 'process') {
        return (
          row.unlockUnits.some((u) => UNITS[u].kind === 'process') ||
          Boolean(row.marketFeature)
        );
      }
      if (filter === 'accessories') {
        return row.unlockUnits.some((u) => UNITS[u].kind !== 'process');
      }
      if (filter === 'permits') {
        return Boolean(row.landPermit);
      }
      return true;
    });
  }, [selectedEra, filter]);

  const rankTitle = getLevelRankTitle(levelInfo.level, lang);
  const isMaxLevel = levelInfo.nextTierExp === null;
  const expPct = isMaxLevel ? 100 : Math.min(100, Math.round(levelInfo.progressRatio * 100));

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl h-[100dvh] sm:h-[84vh] sm:max-h-[740px] bg-slate-950 border-0 sm:border border-slate-700 shadow-2xl flex flex-col overflow-hidden text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Compact Pinned Header */}
        <div className="px-3.5 py-2.5 sm:px-4 sm:py-3 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between gap-3 shrink-0">
          <h2 className="text-sm font-bold uppercase tracking-wide truncate">{t.levelModalTitle}</h2>
          <button
            onClick={onClose}
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors cursor-pointer shrink-0"
            title={t.levelCloseBtn}
            aria-label={t.levelCloseBtn}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Unified Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto hud-scroll">
          {/* Current Rank + Progress + Cumulative Perks */}
          <div className="px-3.5 py-3 sm:px-4 border-b border-slate-800 bg-slate-900/40 space-y-2.5">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-base font-bold text-amber-400 tabular-nums">
                {t.levelShort} {levelInfo.level} / {MAX_PLAYER_LEVEL}
              </span>
              <span className="text-xs font-semibold text-slate-200">{rankTitle}</span>
            </div>
            <div className="text-xs font-mono text-slate-300 tabular-nums">
              {isMaxLevel ? (
                <span className="text-emerald-400">{t.levelMaxReached}</span>
              ) : (
                <>
                  {state.exp.toLocaleString()} / {levelInfo.nextTierExp?.toLocaleString()} {t.expLabel}{' '}
                  <span className="text-slate-500">
                    ({(levelInfo.nextTierExp! - state.exp).toLocaleString()} {t.levelExpRemaining})
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Crisp flat progress bar */}
          <div className="w-full h-1.5 bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${expPct}%` }}
            />
          </div>

          {/* Cumulative Active Bonuses Strip */}
          <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-[11px] font-mono text-slate-400 tabular-nums pt-0.5">
            <span className="text-slate-500 uppercase text-[10px]">{t.levelActivePerksTitle}:</span>
            <span>
              Overhead <strong className="text-emerald-400">−{Math.round((1 - perks.overheadMult) * 100)}%</strong>
            </span>
            <span>
              Wear <strong className="text-emerald-400">−{Math.round((1 - perks.wearMult) * 100)}%</strong>
            </span>
            <span>
              Turnaround <strong className="text-emerald-400">−{Math.round((1 - perks.turnaroundCostMult) * 100)}%</strong>{' '}
              ({perks.turnaroundDays}d)
            </span>
            <span>
              Export Cap <strong className="text-emerald-400">+{Math.round((perks.exportCapMult - 1) * 100)}%</strong>
              {perks.exportTonsFlat > 0 ? ` +${Math.round(perks.exportTonsFlat)}t` : ''}
            </span>
            {perks.exportPriceMult > 1 && (
              <span>
                Sales <strong className="text-emerald-400">+{Math.round((perks.exportPriceMult - 1) * 100)}%</strong>
              </span>
            )}
            {perks.yieldMult > 1 && (
              <span>
                Yield <strong className="text-violet-300">+{Math.round((perks.yieldMult - 1) * 100)}%</strong>
              </span>
            )}
            {perks.pipeSpeedMult > 1 && (
              <span>
                Pipe Flow <strong className="text-teal-300">+{Math.round((perks.pipeSpeedMult - 1) * 100)}%</strong>
              </span>
            )}
            {perks.expMult > 1 && (
              <span>
                EXP <strong className="text-amber-300">+{Math.round((perks.expMult - 1) * 100)}%</strong>
              </span>
            )}
          </div>
        </div>

        {/* Dual Spotlight Strip */}
        {!isMaxLevel && (
          <div className="grid grid-cols-1 md:grid-cols-2 border-b border-slate-800 divide-y md:divide-y-0 md:divide-x divide-slate-800 bg-slate-950">
            {/* Next Immediate Level */}
            <div className="px-4 py-2.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                  {t.levelNextLevelLabel}
                </div>
                {nextLevelDef && (
                  <div className="text-xs font-semibold text-slate-100 mt-0.5 truncate">
                    Lv {nextLevelDef.level}:{' '}
                    {nextLevelDef.unlockUnits.length > 0
                      ? nextLevelDef.unlockUnits.map((u) => t.units[u].short).join(', ')
                      : nextLevelDef.landPermit
                        ? `${t.landPermitLabel} (${nextLevelDef.landPermit.targetGridSize}×${nextLevelDef.landPermit.targetGridSize})`
                        : nextLevelDef.cashGrant
                          ? `+$${(nextLevelDef.cashGrant / 1000).toFixed(0)}k ${t.masteryLabels.grant}`
                          : t.masteryLabels[nextLevelDef.masteryKind]}
                  </div>
                )}
              </div>
              {nextLevelDef && (
                <span className="shrink-0 text-[11px] font-mono text-amber-400 tabular-nums">
                  +{Math.max(0, nextLevelDef.minExp - state.exp).toLocaleString()} EXP
                </span>
              )}
            </div>

            {/* Next Process Plant */}
            <div className="px-4 py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {nextProcessLevelDef && (() => {
                  const procId = nextProcessLevelDef.unlockUnits.find(
                    (u) => UNITS[u].kind === 'process'
                  )!;
                  return (
                    <>
                      <img
                        src={atlas.icons[procId]}
                        alt={t.units[procId].short}
                        className="w-8 h-8 shrink-0 object-contain bg-slate-900 border border-slate-800"
                        style={{ imageRendering: 'pixelated' }}
                      />
                      <div className="min-w-0">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                          {t.levelNextProcessLabel}
                        </div>
                        <div className="text-xs font-semibold text-slate-100 truncate">
                          Lv {nextProcessLevelDef.level}: {t.units[procId].name}
                        </div>
                      </div>
                    </>
                  );
                })()}
                {!nextProcessLevelDef && (
                  <div className="text-xs text-emerald-400 font-medium">
                    {t.levelMaxReached}
                  </div>
                )}
              </div>
              {nextProcessLevelDef && (
                <button
                  onClick={() => setSelectedEra(nextProcessLevelDef.era)}
                  className="shrink-0 text-[11px] font-mono text-sky-400 hover:text-sky-300 tabular-nums whitespace-nowrap"
                >
                  Lv {nextProcessLevelDef.level} →
                </button>
              )}
            </div>
          </div>
        )}

        {/* Era Tabs + Type Filters */}
        <div className="px-3.5 py-2.5 sm:px-4 sm:py-2 border-b border-slate-800 bg-slate-900/60 space-y-2 lg:space-y-0 lg:flex lg:items-center lg:justify-between lg:gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {ERAS.map((era) => {
              const active = selectedEra === era;
              return (
                <button
                  key={era}
                  onClick={() => setSelectedEra(era)}
                  className={`min-h-[34px] shrink-0 px-2.5 py-1 text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  {t.eras[era].name}{' '}
                  <span className={active ? 'text-slate-900/80 font-mono text-[10px]' : 'text-slate-500 font-mono text-[10px]'}>
                    ({t.eras[era].range})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar text-[11px]">
            {(
              [
                ['all', t.levelFilterAll],
                ['process', t.levelFilterProcess],
                ['accessories', t.levelFilterAccessories],
                ['permits', t.levelFilterPermits],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setFilter(id)}
                className={`min-h-[34px] shrink-0 px-2.5 py-1 font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                  filter === id
                    ? 'border-sky-500 bg-sky-500/15 text-sky-300'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Level List */}
        <div className="divide-y divide-slate-800/70">
          {eraRows.map((row) => {
            const isCurrent = row.level === levelInfo.level;
            const isUnlocked = row.level <= levelInfo.level;
            const isNext = row.level === levelInfo.level + 1;

            const statusBadge = isCurrent ? (
              <span className="text-amber-400 font-bold">{t.levelStatusCurrent}</span>
            ) : isUnlocked ? (
              <span className="text-emerald-500">{t.levelStatusUnlocked}</span>
            ) : isNext ? (
              <span className="text-sky-400 font-bold">{t.levelStatusNext}</span>
            ) : (
              <span className="text-slate-600">{t.levelStatusLocked}</span>
            );

            return (
              <div
                key={row.level}
                className={`px-3.5 py-3 sm:px-4 sm:py-2.5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs ${
                  isCurrent
                    ? 'bg-amber-500/10 border-l-2 border-l-amber-400'
                    : isNext
                      ? 'bg-sky-500/5 border-l-2 border-l-sky-400'
                      : 'border-l-2 border-l-transparent'
                }`}
              >
                {/* Level Number & Mobile Inline Status */}
                <div className="flex items-center justify-between gap-2 sm:block sm:w-28 sm:shrink-0">
                  <div className="flex items-baseline gap-2 sm:block">
                    <div className="font-mono font-bold tabular-nums">
                      <span className={isCurrent ? 'text-amber-400' : isUnlocked ? 'text-slate-100' : 'text-slate-400'}>
                        LV {row.level}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 tabular-nums whitespace-nowrap">
                      {row.minExp.toLocaleString()} EXP
                    </div>
                  </div>
                  <div className="sm:hidden shrink-0 font-mono text-[10px] uppercase tracking-wider">
                    {statusBadge}
                  </div>
                </div>

                {/* Unlocked Content */}
                <div className="flex-1 flex items-center flex-wrap gap-2.5 min-w-0">
                  {row.unlockUnits.map((uId) => {
                    const uDef = UNITS[uId];
                    const kindColor =
                      uDef.kind === 'process'
                        ? 'border-sky-500/40 bg-sky-500/10 text-sky-200'
                        : uDef.kind === 'building'
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                          : 'border-slate-700 bg-slate-900 text-slate-300';
                    return (
                      <div
                        key={uId}
                        className={`flex items-center gap-2 pr-2.5 pl-1 py-0.5 border ${kindColor}`}
                      >
                        <img
                          src={atlas.icons[uId]}
                          alt={t.units[uId].short}
                          className="w-6 h-6 object-contain"
                          style={{ imageRendering: 'pixelated' }}
                        />
                        <div className="leading-tight">
                          <div className="text-[11px] font-semibold">{t.units[uId].short}</div>
                          <div className="text-[9px] font-mono opacity-75">
                            {uDef.kind === 'process'
                              ? t.levelFilterProcess
                              : uDef.kind === 'building'
                                ? t.categories.support_building
                                : t.categories.site_prop}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {row.landPermit && (
                    <div className="px-2.5 py-1 border border-amber-500/50 bg-amber-500/15 text-amber-200 font-mono text-[11px]">
                      {t.landPermitLabel} → {row.landPermit.targetGridSize}×{row.landPermit.targetGridSize} ($
                      {(row.landPermit.cost / 1000).toFixed(0)}k)
                    </div>
                  )}

                  {row.marketFeature === 'volatility' && (
                    <div className="px-2 py-1 border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-[11px] font-mono">
                      Live Spot Market Volatility
                    </div>
                  )}

                  {row.marketFeature === 'events' && (
                    <div className="px-2 py-1 border border-amber-500/40 bg-amber-500/10 text-amber-300 text-[11px] font-mono">
                      10-Day Market Events
                    </div>
                  )}

                  {row.epaRegulationUnlocked && (
                    <div className="px-2 py-1 border border-emerald-500/40 bg-emerald-950/60 text-emerald-300 text-[11px] font-mono">
                      {t.epaRoadmapBadge}
                    </div>
                  )}

                  {row.cashGrant && (
                    <div className="px-2 py-1 border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-[11px] font-mono tabular-nums">
                      +${(row.cashGrant / 1000).toFixed(0)}k {t.masteryLabels.grant}
                    </div>
                  )}

                  {row.unlockUnits.length === 0 &&
                    !row.landPermit &&
                    !row.marketFeature &&
                    !row.cashGrant &&
                    row.masteryKind !== 'none' && (
                      <span className="text-[11px] font-mono text-slate-400">
                        {t.masteryLabels[row.masteryKind]}
                      </span>
                    )}
                </div>

                {/* Desktop Status Tag */}
                <div className="hidden sm:block shrink-0 font-mono text-[10px] uppercase tracking-wider">
                  {statusBadge}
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
