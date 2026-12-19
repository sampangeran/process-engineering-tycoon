import React, { useEffect, useState } from 'react';
import { Hammer, X, ArrowRight, Lock, Power, PowerOff, Check, FlaskConical, Trophy } from 'lucide-react';
import { Translations } from '../game/i18n';
import { getAccessoryRadius, getExpLevelInfo, getMissingPrerequisites, isUnitUnlocked } from '../game/simulation';
import { SpriteAtlas } from '../game/sprites';
import {
  ACCESSORY_CATEGORIES,
  COMMODITIES,
  EraId,
  GameState,
  getEraForLevel,
  PROCESS_CATEGORIES,
  UNIT_ORDER,
  UNITS,
  UnitCategory,
  UnitTypeId,
} from '../game/types';

interface BuildPaletteProps {
  t: Translations;
  atlas: SpriteAtlas;
  state: GameState;
  activeTool: UnitTypeId | 'demolish' | null;
  highlightedUnitId?: UnitTypeId | null;
  onSelectTool: (tool: UnitTypeId | 'demolish' | null) => void;
  onOpenRoadmapEra: (era: EraId) => void;
  onOpenResearch: () => void;
  onOpenAchievements?: () => void;
  onToggleHaltAll: () => void;
}

type ShopMode = 'process' | 'accessories';

export const BuildPalette: React.FC<BuildPaletteProps> = ({
  t,
  atlas,
  state,
  activeTool,
  highlightedUnitId = null,
  onSelectTool,
  onOpenRoadmapEra,
  onOpenResearch,
  onOpenAchievements,
  onToggleHaltAll,
}) => {
  const [shopMode, setShopMode] = useState<ShopMode>('process');
  const [categoryFilter, setCategoryFilter] = useState<'all' | UnitCategory>('all');
  const [hoveredUnit, setHoveredUnit] = useState<UnitTypeId | null>(null);

  const cash = state.cash;
  const levelInfo = getExpLevelInfo(state.exp);

  // Ensure a tutorial-highlighted or externally selected unit is visible
  useEffect(() => {
    const focusId = highlightedUnitId ?? (activeTool && activeTool !== 'demolish' ? activeTool : null);
    if (!focusId) return;
    const def = UNITS[focusId];
    const targetMode: ShopMode = def.kind === 'process' ? 'process' : 'accessories';
    if (shopMode !== targetMode) {
      setShopMode(targetMode);
      setCategoryFilter('all');
    } else if (categoryFilter !== 'all' && def.category !== categoryFilter) {
      setCategoryFilter('all');
    }

    const timer = window.setTimeout(() => {
      const el = document.querySelector(`[data-tutorial-target="unit-${focusId}"]`);
      if (el instanceof HTMLElement) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [highlightedUnitId, activeTool]);

  const categories = shopMode === 'process' ? PROCESS_CATEGORIES : ACCESSORY_CATEGORIES;

  const visibleUnits = UNIT_ORDER.filter((id) => {
    const def = UNITS[id];
    const inMode = shopMode === 'process' ? def.kind === 'process' : def.kind !== 'process';
    if (!inMode) return false;
    if (categoryFilter === 'all') return true;
    return def.category === categoryFilter;
  });

  const hoveredDef = hoveredUnit ? UNITS[hoveredUnit] : null;
  const hoveredCopy = hoveredUnit ? t.units[hoveredUnit] : null;
  const hoveredUnlocked = hoveredUnit ? isUnitUnlocked(state, hoveredUnit) : true;
  const hoveredMissingPrereqs = hoveredUnit ? getMissingPrerequisites(state, hoveredUnit) : [];

  const processUnits = state.units.filter((u) => UNITS[u.type].kind === 'process');
  const runningProcessCount = processUnits.filter((u) => u.status === 'RUNNING').length;

  return (
    <section className="relative z-30 bg-slate-950 border-t border-slate-800 shrink-0 select-none">
      {/* Upward-Anchored Engineering Popover */}
      {hoveredUnit && hoveredDef && hoveredCopy && (
        <div className="pointer-events-none absolute bottom-full left-3 mb-2 w-[380px] max-w-[calc(100vw-24px)] bg-slate-950/97 border border-slate-600 shadow-2xl p-3.5 z-50">
          <div className="flex items-start gap-3 pb-2.5 border-b border-slate-800">
            <img
              src={atlas.icons[hoveredUnit]}
              alt={hoveredCopy.name}
              className="w-11 h-11 pixelated bg-slate-900 border border-slate-800 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold text-sm text-amber-300 leading-tight truncate">
                  {hoveredCopy.name}
                </span>
                <span className="font-mono text-[10px] text-slate-400 shrink-0 tabular-nums">
                  {hoveredDef.requiredAchievement
                    ? t.monumentFreeBadge
                    : hoveredDef.requiredResearch
                      ? t.researchExclusiveBadge
                      : `Lv ${hoveredDef.unlockLevel}`}
                </span>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400 mt-1 tabular-nums">
                <span className={cash >= hoveredDef.capEx ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                  {hoveredDef.capEx === 0 && hoveredDef.requiredAchievement
                    ? t.monumentFreeBadge
                    : `$${hoveredDef.capEx.toLocaleString()}`}
                </span>
                <span>·</span>
                <span>
                  {t.overheadLabel} ${hoveredDef.fixedOverhead.toLocaleString()}{t.perDay}
                </span>
                <span>·</span>
                <span>
                  {hoveredDef.width}×{hoveredDef.height}
                </span>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-200 leading-relaxed mt-2">{hoveredCopy.desc}</p>

          {/* Level, Achievement, or R&D Tech Lock Banner */}
          {!hoveredUnlocked && (
            <div
              className={`mt-2 pt-2 border-t border-slate-800 flex items-center justify-between font-mono text-[11px] tabular-nums ${
                hoveredDef.requiredAchievement
                  ? 'text-amber-300'
                  : hoveredDef.requiredResearch
                    ? 'text-cyan-300'
                    : 'text-amber-300'
              }`}
            >
              {hoveredDef.requiredAchievement ? (
                <span className="flex items-center gap-1.5 font-bold">
                  <Trophy className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                  {t.monumentLockedPrefix}: {t.achievements[hoveredDef.requiredAchievement].title}
                </span>
              ) : hoveredDef.requiredResearch ? (
                <>
                  <span className="flex items-center gap-1.5 font-bold">
                    <FlaskConical className="w-3.5 h-3.5 shrink-0" />
                    {t.unlockViaResearch}: {t.researchTechs[hoveredDef.requiredResearch].name}
                  </span>
                </>
              ) : (
                <>
                  <span className="flex items-center gap-1.5 font-bold">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    {t.unlockAtLv} {hoveredDef.unlockLevel}
                  </span>
                  <span className="text-slate-400">
                    (LV {levelInfo.level}/{hoveredDef.unlockLevel})
                  </span>
                </>
              )}
            </div>
          )}

          {/* Prerequisites */}
          {hoveredDef.requiresUnits && hoveredDef.requiresUnits.length > 0 && (
            <div className="mt-2 pt-2 border-t border-slate-800 flex items-center flex-wrap gap-2 font-mono text-[11px]">
              <span className="text-slate-500">{t.prereqLabel}:</span>
              {hoveredDef.requiresUnits.map((reqId) => {
                const met = !hoveredMissingPrereqs.includes(reqId);
                return (
                  <span
                    key={reqId}
                    className={`inline-flex items-center gap-1 font-semibold ${
                      met ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {met ? <Check className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                    {t.units[reqId].short}
                  </span>
                );
              })}
            </div>
          )}

          {/* Process Recipe Equation */}
          {hoveredDef.kind === 'process' &&
            (hoveredDef.inputs.length > 0 || hoveredDef.outputs.length > 0) &&
            hoveredUnit !== 'intake' && (
              <div className="mt-2 pt-2 border-t border-slate-800 font-mono text-[11px] tabular-nums flex flex-wrap items-center gap-1.5">
                {hoveredDef.inputs.length > 0 && (
                  <span className="text-rose-300">
                    {hoveredDef.inputs
                      .map(
                        (inp) =>
                          `${inp.amount} ${COMMODITIES[inp.commodity].unitLabel} ${t.commodities[inp.commodity]}`
                      )
                      .join(' + ')}
                  </span>
                )}
                {hoveredDef.inputs.length > 0 && hoveredDef.outputs.length > 0 && (
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                )}
                {hoveredDef.outputs.length > 0 && (
                  <span className="text-emerald-300">
                    {hoveredDef.outputs
                      .map(
                        (out) =>
                          `${out.amount} ${COMMODITIES[out.commodity].unitLabel} ${t.commodities[out.commodity]}`
                      )
                      .join(' + ')}
                  </span>
                )}
              </div>
            )}

          {/* Support Building Bonus & Localized Radius Info */}
          {hoveredDef.kind === 'building' && hoveredDef.buildingBonus && (
            <div className="mt-2 pt-2 border-t border-slate-800 space-y-1 font-mono text-[11px] tabular-nums">
              <div className="flex items-center justify-between">
                <span className="text-amber-300 font-semibold">
                  {t.effectRadiusLabel}: {getAccessoryRadius(hoveredUnit, 1).toFixed(1)} {t.tilesUnit}
                </span>
                <span className="text-sky-300">
                  {t.targetScopes[hoveredDef.buildingBonus.effectTarget ?? 'process']}
                </span>
              </div>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-emerald-400 font-semibold">{t.buildingPerkLabel}</span>
                <span className="text-slate-400">
                  {t.maxStacksLabel}: {hoveredDef.buildingBonus.maxStacks}
                </span>
              </div>
            </div>
          )}

          {/* Cosmetic Prop Info */}
          {hoveredDef.kind === 'prop' && (
            <div className="mt-2 pt-2 border-t border-slate-800 font-mono text-[11px] text-slate-400">
              {hoveredDef.requiredAchievement && hoveredUnlocked ? (
                <span className="text-amber-300 font-semibold flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 shrink-0" />
                  {t.monumentUnlockedPrefix}: {t.achievements[hoveredDef.requiredAchievement].title}
                </span>
              ) : (
                t.cosmeticPropNote
              )}
            </div>
          )}

          {/* Utilities Readout (Process Units Only) */}
          {hoveredDef.kind === 'process' && (
            <div className="mt-2 pt-2 border-t border-slate-800 flex items-center justify-between font-mono text-[11px] tabular-nums">
              <span className="text-slate-500">{t.utilitiesShortLabel}</span>
              {hoveredDef.isUtilityGenerator ? (
                <span className="text-emerald-400 font-semibold">
                  +{hoveredDef.steamSupply} {t.steam} · +{hoveredDef.powerSupply} {t.power} · +
                  {hoveredDef.cwSupply} {t.cw}
                </span>
              ) : (
                <span className="text-slate-200">
                  {hoveredDef.steamReq} {t.steam} · {hoveredDef.powerReq} {t.power} ·{' '}
                  {hoveredDef.cwReq} {t.cw}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Top Row: Mode Toggle + Sub-Category Tabs + Active Tool Cancel */}
      <div className="px-3 py-1.5 border-b border-slate-800/90 flex items-center justify-between gap-3 bg-slate-900/70">
        <div className="flex items-center gap-2 overflow-x-auto hud-scroll">
          {/* Primary Shop Mode Toggle */}
          <div className="flex items-center bg-slate-950 border border-slate-700 p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setShopMode('process');
                setCategoryFilter('all');
              }}
              className={`px-2.5 py-0.5 text-[11px] font-mono font-bold transition-colors whitespace-nowrap cursor-pointer ${
                shopMode === 'process'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {t.shopProcessTab}
            </button>
            <button
              type="button"
              data-tutorial-target="shop-accessories-tab"
              onClick={() => {
                setShopMode('accessories');
                setCategoryFilter('all');
              }}
              className={`px-2.5 py-0.5 text-[11px] font-mono font-bold transition-colors whitespace-nowrap cursor-pointer ${
                shopMode === 'accessories'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {t.shopAccessoriesTab}
            </button>
          </div>

          <div className="h-4 w-px bg-slate-800 shrink-0" />

          {/* Sub-Category Filters */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-2 py-0.5 text-[11px] font-mono font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === 'all'
                  ? 'bg-slate-800 text-amber-300 border border-slate-600'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              {t.categoryAll}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2 py-0.5 text-[11px] font-mono font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-slate-800 text-amber-300 border border-slate-600'
                    : 'text-slate-400 hover:text-slate-100 border border-transparent'
                }`}
              >
                {t.categories[cat]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {activeTool && (
            <button
              type="button"
              onClick={() => onSelectTool(null)}
              className="flex items-center gap-1 px-2 py-0.5 bg-amber-500/15 border border-amber-500/60 text-[11px] font-mono text-amber-300 hover:bg-amber-500/25 whitespace-nowrap cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>{t.cancelTool}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Horizontal Unit Strip + Pinned Halt All + Demolish */}
      <div className="px-3 py-2 flex items-center gap-2">
        <div className="flex-1 flex items-center gap-2 overflow-x-auto hud-scroll pb-0.5">
          {visibleUnits.map((unitId) => {
            const def = UNITS[unitId];
            const copy = t.units[unitId];
            const unlocked = isUnitUnlocked(state, unitId);
            const missingPrereqs = unlocked ? getMissingPrerequisites(state, unitId) : [];
            const prereqBlocked = unlocked && missingPrereqs.length > 0;
            const selected = activeTool === unitId;
            const affordable = cash >= def.capEx;
            const isTutorialTarget = unlocked && !prereqBlocked && highlightedUnitId === unitId && !selected;

            const priceStr =
              def.capEx >= 1000
                ? `$${(def.capEx / 1000).toFixed(def.capEx % 1000 === 0 ? 0 : 1)}k`
                : `$${def.capEx}`;

            return (
              <button
                key={unitId}
                type="button"
                data-tutorial-target={`unit-${unitId}`}
                onClick={() => {
                  if (!unlocked) {
                    if (def.requiredAchievement) {
                      onOpenAchievements?.();
                    } else if (def.requiredResearch) {
                      onOpenResearch();
                    } else {
                      onOpenRoadmapEra(getEraForLevel(def.unlockLevel));
                    }
                    return;
                  }
                  if (prereqBlocked) {
                    const firstReq = missingPrereqs[0];
                    if (isUnitUnlocked(state, firstReq)) {
                      onSelectTool(firstReq);
                    } else if (UNITS[firstReq].requiredResearch) {
                      onOpenResearch();
                    } else {
                      onOpenRoadmapEra(getEraForLevel(UNITS[firstReq].unlockLevel));
                    }
                    return;
                  }
                  onSelectTool(selected ? null : unitId);
                }}
                onMouseEnter={() => setHoveredUnit(unitId)}
                onMouseLeave={() => setHoveredUnit((prev) => (prev === unitId ? null : prev))}
                className={`relative flex items-center gap-2 px-2 py-1.5 border text-left transition-colors shrink-0 w-[168px] cursor-pointer ${
                  !unlocked
                    ? def.requiredAchievement
                      ? 'bg-slate-950/90 border-amber-800/70 text-slate-400 hover:border-amber-400/80 opacity-85'
                      : def.requiredResearch
                        ? 'bg-slate-950/90 border-cyan-900/70 text-slate-400 hover:border-cyan-400/70 opacity-85'
                        : 'bg-slate-950/90 border-slate-800/80 text-slate-500 hover:border-amber-500/50 opacity-80'
                    : prereqBlocked
                      ? 'bg-slate-950 border-amber-500/40 text-slate-300 hover:border-amber-400'
                      : selected
                        ? 'bg-amber-500/20 border-amber-400 text-slate-50'
                        : isTutorialTarget
                          ? 'bg-amber-500/15 border-amber-400 text-amber-100'
                          : def.requiredAchievement
                            ? 'bg-amber-950/35 border-amber-500/50 hover:border-amber-300 text-amber-100'
                            : affordable
                              ? 'bg-slate-900 border-slate-800 hover:border-slate-500 text-slate-200'
                              : 'bg-slate-900/40 border-slate-800/60 text-slate-500 hover:border-slate-700'
                }`}
              >
                <div className="relative w-9 h-9 shrink-0">
                  <img
                    src={atlas.icons[unitId]}
                    alt={copy.short}
                    className={`w-9 h-9 object-contain pixelated bg-slate-950 border border-slate-800 ${
                      !unlocked ? 'grayscale opacity-35' : prereqBlocked ? 'opacity-65' : ''
                    }`}
                  />
                  {!unlocked && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-950/45">
                      {def.requiredAchievement ? (
                        <Trophy className="w-3.5 h-3.5 text-amber-400" />
                      ) : def.requiredResearch ? (
                        <FlaskConical className="w-3.5 h-3.5 text-cyan-400" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-amber-400" />
                      )}
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold truncate leading-tight">
                    {copy.short}
                  </div>
                  <div className="flex items-center justify-between font-mono text-[10px] tabular-nums mt-1 gap-1">
                    {!unlocked ? (
                      def.requiredAchievement ? (
                        <>
                          <span className="text-amber-400 font-bold truncate">TROPHY</span>
                          <span className="text-slate-500">{t.lockedLabel}</span>
                        </>
                      ) : def.requiredResearch ? (
                        <>
                          <span className="text-cyan-400 font-bold">{t.researchExclusiveBadge}</span>
                          <span className="text-slate-500">{t.lockedLabel}</span>
                        </>
                      ) : (
                        <>
                          <span className="text-amber-400/90 font-bold">Lv {def.unlockLevel}</span>
                          <span className="text-slate-600">{t.lockedLabel}</span>
                        </>
                      )
                    ) : prereqBlocked ? (
                      <span className="text-amber-400 truncate">
                        {t.prereqMissingPrefix} {t.units[missingPrereqs[0]].short}
                      </span>
                    ) : (
                      <>
                        <span className={def.requiredAchievement ? 'text-amber-300 font-bold' : affordable ? 'text-amber-400 font-bold' : 'text-rose-400'}>
                          {def.capEx === 0 && def.requiredAchievement ? t.monumentFreeBadge : priceStr}
                        </span>
                        <span className="text-slate-400">
                          {def.width}×{def.height}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Pinned Halt All + Demolish */}
        <div className="h-10 w-px bg-slate-800 shrink-0" />
        <button
          type="button"
          onClick={onToggleHaltAll}
          disabled={processUnits.length === 0}
          className={`flex flex-col items-center justify-center px-2.5 py-1.5 border text-xs font-semibold transition-colors shrink-0 min-w-[84px] ${
            processUnits.length === 0
              ? 'bg-slate-900/50 border-slate-800 text-slate-600 cursor-not-allowed'
              : state.allHalted
                ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300 hover:bg-emerald-600/30 cursor-pointer'
                : 'bg-slate-900 border-slate-700 text-rose-300 hover:border-rose-500/70 hover:bg-rose-950/40 cursor-pointer'
          }`}
        >
          <span className="flex items-center gap-1 whitespace-nowrap">
            {state.allHalted ? <Power className="w-3.5 h-3.5" /> : <PowerOff className="w-3.5 h-3.5" />}
            <span>{state.allHalted ? t.resumeAll : t.haltAll}</span>
          </span>
          <span className="font-mono text-[10px] text-slate-400 mt-0.5 whitespace-nowrap tabular-nums">
            {runningProcessCount}/{processUnits.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTool(activeTool === 'demolish' ? null : 'demolish')}
          title={t.demolishDesc}
          className={`flex flex-col items-center justify-center px-3 py-1.5 border text-xs font-semibold transition-colors shrink-0 cursor-pointer min-w-[88px] ${
            activeTool === 'demolish'
              ? 'bg-red-600/25 border-red-500 text-red-200'
              : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-red-500/70 hover:text-red-300'
          }`}
        >
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <Hammer className="w-3.5 h-3.5 text-red-400" />
            <span>{t.demolishTool}</span>
          </span>
          <span className="font-mono text-[10px] text-slate-400 mt-0.5 whitespace-nowrap">50% CapEx</span>
        </button>
      </div>
    </section>
  );
};
