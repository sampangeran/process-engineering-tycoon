import React, { useState } from 'react';
import {
  Power,
  PowerOff,
  Wrench,
  AlertTriangle,
  Sliders,
  BarChart3,
  Trash2,
  Lock,
  Unlock,
  Radio,
  PanelRightClose,
  ArrowUpCircle,
  ArrowRight,
  BookOpen,
  FlaskConical,
  Leaf,
  Radar,
  ShieldAlert,
  Flame,
} from 'lucide-react';
import { Translations } from '../game/i18n';
import {
  calcDailyWear,
  calcUtilityMultiplier,
  DISASTER_BASE_CONFIG,
  getAccessoriesCoveringUnit,
  getAccessoryRadius,
  getBuildingBonusMultiplier,
  getDailyResearchPoints,
  getExpLevelInfo,
  getExportCapacityForUnit,
  getLocalUnitPerks,
  getPlantPerks,
  getResearchSpeedMultiplier,
  getTankCapacityForUnit,
  getUnitOutputMultiplier,
  getUnitTurnaroundCost,
  getUnitTurnaroundDays,
  getUnitsAffectedByAccessory,
  getUnitUpgradeCost,
  getUnitWearMultiplier,
  isUnitUpgradeable,
  UnitHourlyEarnings,
} from '../game/simulation';
import { SpriteAtlas } from '../game/sprites';
import {
  COMMODITIES,
  COMMODITY_ORDER,
  CommodityId,
  DEMOLISH_REFUND_RATIO,
  GameState,
  MAX_UNIT_LEVEL,
  PlacedUnit,
  STORABLE_COMMODITIES,
  TankMode,
  UNITS,
} from '../game/types';

interface RightPanelProps {
  t: Translations;
  atlas: SpriteAtlas;
  state: GameState;
  selectedUnit: PlacedUnit | null;
  unitHourlyEarnings?: Record<string, UnitHourlyEarnings>;
  activeTab: 'inspector' | 'market';
  isOpen: boolean;
  onToggleOpen: () => void;
  onSetTab: (tab: 'inspector' | 'market') => void;
  onToggleUnitHalt: (unitId: string) => void;
  onSetUnitLoad: (unitId: string, load: number) => void;
  onInitiateTurnaround: (unitId: string) => void;
  onUpgradeUnit: (unitId: string) => void;
  onSetTankCommodity: (unitId: string, commodity: CommodityId) => void;
  onSetTankMode: (unitId: string, mode: TankMode) => void;
  onDemolishUnit: (unitId: string) => void;
  onOpenEncyclopedia: (commodity?: CommodityId) => void;
  onOpenResearch: () => void;
  onUpdateAutoTurnaround: (enabled: boolean, threshold: number) => void;
  onDispatchDisaster: () => void;
  onShutdownDisaster: () => void;
}

export const RightPanel: React.FC<RightPanelProps> = ({
  t,
  atlas,
  state,
  selectedUnit,
  unitHourlyEarnings,
  activeTab,
  isOpen,
  onToggleOpen,
  onSetTab,
  onToggleUnitHalt,
  onSetUnitLoad,
  onInitiateTurnaround,
  onUpgradeUnit,
  onSetTankCommodity,
  onSetTankMode,
  onDemolishUnit,
  onOpenEncyclopedia,
  onOpenResearch,
  onUpdateAutoTurnaround,
  onDispatchDisaster,
  onShutdownDisaster,
}) => {
  const [selectedCommodity, setSelectedCommodity] = useState<CommodityId>('urea');
  const [showAllCommodities, setShowAllCommodities] = useState(false);

  const renderSparkline = (commodityId: CommodityId) => {
    const def = COMMODITIES[commodityId];
    const series = state.market.history[commodityId] ?? [def.basePrice];
    const w = 248;
    const h = 86;
    const padX = 6;
    const padY = 10;
    const minV = def.minPrice;
    const maxV = def.maxPrice;
    const range = Math.max(1, maxV - minV);

    const points = series.map((val, i) => {
      const x = padX + (i / Math.max(1, series.length - 1)) * (w - padX * 2);
      const y = h - padY - ((val - minV) / range) * (h - padY * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    const baseY = h - padY - ((def.basePrice - minV) / range) * (h - padY * 2);
    const lastVal = series[series.length - 1] ?? def.basePrice;
    const lastY = h - padY - ((lastVal - minV) / range) * (h - padY * 2);

    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-22 bg-slate-950 border border-slate-800">
        <line
          x1={padX}
          y1={baseY}
          x2={w - padX}
          y2={baseY}
          stroke="#475569"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <polyline fill="none" stroke={def.color} strokeWidth="2" points={points.join(' ')} />
        <circle cx={w - padX} cy={lastY} r="3" fill={def.color} stroke="#0f172a" strokeWidth="1.5" />
        <text x="6" y="11" fill="#64748b" fontSize="9" fontFamily="JetBrains Mono, monospace">
          ${maxV}
        </text>
        <text x="6" y={h - 3} fill="#64748b" fontSize="9" fontFamily="JetBrains Mono, monospace">
          ${minV}
        </text>
      </svg>
    );
  };

  const renderUpgradeSection = (unit: PlacedUnit) => {
    const def = UNITS[unit.type];
    if (!isUnitUpgradeable(unit.type)) return null;

    const lv = unit.level || 1;
    const isMax = lv >= MAX_UNIT_LEVEL;
    const nextLv = Math.min(MAX_UNIT_LEVEL, lv + 1);
    const cost = isMax ? 0 : getUnitUpgradeCost(unit.type, lv);
    const canAfford = !isMax && state.cash >= cost;

    return (
      <div className="pt-3 border-t border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-200">{t.unitLevelLabel}</span>
          <span className="font-mono font-bold text-amber-300 tabular-nums">
            LV {lv} / {MAX_UNIT_LEVEL}
          </span>
        </div>

        {isMax ? (
          <div className="py-1.5 px-2.5 border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 font-mono text-[11px] font-bold text-center">
            {t.upgradeMaxLabel}
          </div>
        ) : (
          <>
            {/* Current -> Next Visual Preview */}
            <div className="flex items-center justify-between gap-2 py-1.5 px-2 bg-slate-900/70 border border-slate-800">
              <div className="flex items-center gap-2">
                <img
                  src={atlas.getUpgradedUnitIcon(unit.type, lv)}
                  alt={`Lv ${lv}`}
                  className="w-9 h-9 object-contain pixelated"
                />
                <ArrowRight className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <img
                  src={atlas.getUpgradedUnitIcon(unit.type, nextLv)}
                  alt={`Lv ${nextLv}`}
                  className="w-9 h-9 object-contain pixelated"
                />
              </div>
              <div className="text-right font-mono text-[10px] tabular-nums leading-snug">
                {def.kind === 'building' ? (
                  <>
                    <div className="text-emerald-300 font-semibold">
                      {Math.round(getBuildingBonusMultiplier(lv) * 100)}% →{' '}
                      {Math.round(getBuildingBonusMultiplier(nextLv) * 100)}%
                    </div>
                    <div className="text-amber-300">
                      {t.radiusUpgradeLabel}: {getAccessoryRadius(unit.type, lv).toFixed(1)} →{' '}
                      {getAccessoryRadius(unit.type, nextLv).toFixed(1)} {t.tilesUnit}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-emerald-300 font-semibold">
                      {t.upgradeThroughputBonus}: {Math.round(getUnitOutputMultiplier(lv) * 100)}% →{' '}
                      {Math.round(getUnitOutputMultiplier(nextLv) * 100)}%
                    </div>
                    <div className="text-sky-300">
                      {t.upgradeWearReduction}: {Math.round(getUnitWearMultiplier(lv) * 100)}% →{' '}
                      {Math.round(getUnitWearMultiplier(nextLv) * 100)}%
                    </div>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={!canAfford}
              onClick={() => onUpgradeUnit(unit.id)}
              className={`w-full py-1.5 px-2.5 border font-mono text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                canAfford
                  ? 'bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-500 text-emerald-200 cursor-pointer'
                  : 'bg-slate-950 border-slate-800 text-slate-600 cursor-not-allowed'
              }`}
            >
              <ArrowUpCircle className="w-3.5 h-3.5" />
              <span>
                {t.upgradeUnitBtn} {nextLv} (${cost.toLocaleString()})
              </span>
            </button>
          </>
        )}
      </div>
    );
  };

  const renderInspector = () => {
    if (!selectedUnit) {
      return (
        <div className="p-3 space-y-4">
          <div className="py-5 text-center space-y-1 border-b border-slate-800">
            <div className="text-xs font-semibold text-slate-200">{t.selectUnitPrompt}</div>
            <p className="text-[11px] text-slate-400">{t.selectUnitSub}</p>
          </div>

          <div className="space-y-1.5 font-mono text-xs tabular-nums">
            <div className="text-[11px] font-sans font-semibold text-slate-400 pb-1">
              {t.plantOverviewTitle}
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{t.activeUnitsLabel}</span>
              <span className="text-slate-100">{state.units.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{t.gridSizeLabel}</span>
              <span className="text-slate-100">
                {state.gridSize}×{state.gridSize}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{t.exportThroughputLabel}</span>
              <span className="text-emerald-400">
                {state.lastReport.exportedTons.toFixed(1)} t
              </span>
            </div>
          </div>

          {state.units.length > 0 &&
            !state.units.some((u) => u.type === 'export' || u.type === 'mega_export') && (
              <div className="p-2.5 bg-amber-500/10 border border-amber-500/40 text-amber-300 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{t.noExportWarning}</span>
              </div>
            )}
        </div>
      );
    }

    const perks = getPlantPerks(state);
    const def = UNITS[selectedUnit.type];
    const copy = t.units[selectedUnit.type];
    const lv = selectedUnit.level || 1;
    const effectiveOverhead = Math.round(def.fixedOverhead * perks.overheadMult);
    const refund = Math.round(def.capEx * DEMOLISH_REFUND_RATIO);

    const recipeCommodity =
      def.outputs[0]?.commodity ?? def.inputs[0]?.commodity ?? selectedUnit.tankCommodity;

    // Decorative Prop Inspector (clean, zero process clutter)
    if (def.kind === 'prop') {
      return (
        <div className="p-3 space-y-3">
          <div className="flex items-start gap-2.5 pb-3 border-b border-slate-800">
            <img
              src={atlas.icons[selectedUnit.type]}
              alt={copy.name}
              className="w-11 h-11 pixelated bg-slate-900 border border-slate-800 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <h3 className="font-display font-bold text-sm text-slate-100 leading-tight">
                {copy.name}
              </h3>
              <div className="text-[11px] font-mono text-slate-400 mt-1">
                {t.cosmeticPropLabel} · {def.width}×{def.height}
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-300">{copy.desc}</p>
          <div className="text-[11px] font-mono text-slate-400">{t.cosmeticPropNote}</div>

          <div className="pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => onDemolishUnit(selectedUnit.id)}
              className="w-full py-1.5 px-3 bg-slate-900 hover:bg-red-950/60 border border-slate-700 hover:border-red-500/70 text-slate-300 hover:text-red-300 text-xs font-mono flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>
                {t.demolishTool} (+${refund.toLocaleString()})
              </span>
            </button>
          </div>
        </div>
      );
    }

    // Support Building Inspector
    if (def.kind === 'building') {
      const installedCount = state.units.filter((u) => u.type === selectedUnit.type).length;
      const bonusMult = getBuildingBonusMultiplier(lv);
      const radiusTiles = getAccessoryRadius(selectedUnit.type, lv);
      const targetScope = def.buildingBonus?.effectTarget ?? 'process';
      const affectedUnits = getUnitsAffectedByAccessory(selectedUnit, state.units);
      return (
        <div className="p-3 space-y-3">
          <div className="flex items-start gap-2.5 pb-3 border-b border-slate-800">
            <img
              src={atlas.getUpgradedUnitIcon(selectedUnit.type, lv)}
              alt={copy.name}
              className="w-11 h-11 pixelated bg-slate-900 border border-slate-800 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-sm text-slate-100 leading-tight truncate">
                  {copy.name}
                </h3>
                <span className="font-mono text-[10px] font-bold text-amber-300 shrink-0">
                  LV {lv}
                </span>
              </div>
              <div className="text-[11px] font-mono text-slate-400 mt-1 tabular-nums">
                {t.overheadLabel}: ${effectiveOverhead.toLocaleString()}{t.perDay} · {def.width}×{def.height}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-emerald-400">
              {t.buildingActiveBonusTitle}
            </div>
            <p className="text-xs text-slate-200">{copy.desc}</p>
            <div className="flex justify-between font-mono text-[11px] text-slate-400 tabular-nums pt-1">
              <span>{t.buildingInstalledCount}</span>
              <span className="text-slate-100">
                {installedCount} / {def.buildingBonus?.maxStacks ?? 4} · {Math.round(bonusMult * 100)}%
              </span>
            </div>
          </div>

          {/* Localized Effect Radius & Live Covered Units */}
          {radiusTiles > 0 && (
            <div className="p-2.5 bg-slate-900/75 border border-amber-500/45 space-y-1.5 font-mono text-[11px] tabular-nums">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-amber-300 font-bold">
                  <Radar className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.effectRadiusLabel}</span>
                </span>
                <span className="text-amber-300 font-bold">
                  {radiusTiles.toFixed(1)} {t.tilesUnit}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[10px]">
                <span className="text-slate-400">{t.targetScopeLabel}</span>
                <span className="text-slate-200 font-semibold">{t.targetScopes[targetScope]}</span>
              </div>
              <div className="pt-1 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <span
                  className={
                    affectedUnits.length > 0
                      ? 'text-sky-300 font-bold'
                      : 'text-amber-400/90 font-semibold'
                  }
                >
                  {affectedUnits.length > 0
                    ? `${affectedUnits.length} ${t.unitsInRangeLabel}`
                    : t.noUnitsInRangeLabel}
                </span>
              </div>
              {affectedUnits.length > 0 && (
                <div className="text-[10px] text-sky-200/85 leading-snug">
                  {affectedUnits
                    .slice(0, 5)
                    .map((u) => t.units[u.type].short)
                    .join(' · ')}
                  {affectedUnits.length > 5 ? ` +${affectedUnits.length - 5}` : ''}
                </div>
              )}
            </div>
          )}

          {def.buildingBonus?.co2ScrubRate && (
            <div className="p-2.5 bg-emerald-950/35 border border-emerald-500/40 space-y-1 font-mono text-[11px] tabular-nums">
              <div className="flex items-center gap-1.5 text-emerald-300 font-bold">
                <Leaf className="w-3.5 h-3.5 shrink-0" />
                <span>{t.inspectorCo2ScrubLabel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t.epaAbatementLabel}</span>
                <span className="text-emerald-300 font-bold">
                  −{Math.round(def.buildingBonus.co2ScrubRate * bonusMult)} tCO₂/d
                </span>
              </div>
              {(def.buildingBonus.epaBuildDisc ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-400">{t.epaGaugeLabel}</span>
                  <span className="text-cyan-300 font-semibold">
                    −{Math.round((def.buildingBonus.epaBuildDisc ?? 0) * bonusMult * 100)}%
                  </span>
                </div>
              )}
            </div>
          )}

          {(() => {
            const ue = unitHourlyEarnings?.[selectedUnit.id];
            const isLab = selectedUnit.type === 'research_lab' || selectedUnit.type === 'rd_center';
            const hasEarnings =
              isLab ||
              (!!ue && (ue.cashPerHour > 0.01 || ue.expPerHour > 0.01 || ue.rpPerHour > 0.005));
            if (!hasEarnings) return null;
            const cashHr = ue?.cashPerHour ?? 0;
            const expHr = ue?.expPerHour ?? 0;
            const rpHr = ue?.rpPerHour ?? 0;
            return (
              <div className="p-2.5 bg-slate-900/75 border border-slate-700/80 space-y-1 font-mono text-[11px] tabular-nums">
                <div className="font-sans text-[11px] font-semibold text-amber-300">
                  {t.liveHourlyEarningsTitle}
                </div>
                {cashHr > 0.01 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">{t.hourlyRevenueLabel}</span>
                    <span className="text-emerald-400 font-bold text-right">
                      +${Math.round(cashHr).toLocaleString()}
                      {t.perHour}{' '}
                      <span className="text-[10px] text-slate-400 font-normal">
                        (+${Math.round(cashHr * 24).toLocaleString()}
                        {t.perDay})
                      </span>
                    </span>
                  </div>
                )}
                {expHr > 0.01 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">{t.hourlyExpLabel}</span>
                    <span className="text-sky-400 font-bold text-right">
                      +{expHr >= 10 ? expHr.toFixed(1) : expHr.toFixed(2)} EXP{t.perHour}{' '}
                      <span className="text-[10px] text-slate-400 font-normal">
                        (+{Math.round(expHr * 24)}
                        {t.perDay})
                      </span>
                    </span>
                  </div>
                )}
                {(rpHr > 0.005 || isLab) && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">{t.hourlyRpLabel}</span>
                    <span className="text-cyan-300 font-bold text-right">
                      +{rpHr.toFixed(2)} {t.researchRpShort}
                      {t.perHour}{' '}
                      <span className="text-[10px] text-slate-400 font-normal">
                        (+{Math.round(rpHr * 24)}
                        {t.perDay})
                      </span>
                    </span>
                  </div>
                )}
              </div>
            );
          })()}

          {(selectedUnit.type === 'research_lab' || selectedUnit.type === 'rd_center') && (
            <div className="pt-3 border-t border-slate-800 space-y-2">
              <div className="flex items-center justify-between font-mono text-[11px] tabular-nums">
                <span className="text-slate-400">{t.researchPointsLabel}</span>
                <span className="font-bold text-cyan-300">
                  {state.research.points.toLocaleString()} {t.researchRpShort} (+
                  {(getDailyResearchPoints(state.units) / 24).toFixed(2)}
                  {t.perHour})
                </span>
              </div>
              <div className="flex items-center justify-between font-mono text-[11px] tabular-nums">
                <span className="text-slate-400">{t.researchSpeedLabel}</span>
                <span className="font-bold text-cyan-300">
                  {getResearchSpeedMultiplier(state.units).toFixed(2)}x
                </span>
              </div>
              {state.research.active && (
                <div className="space-y-1">
                  <div className="flex justify-between font-mono text-[10px] text-cyan-300 tabular-nums">
                    <span className="truncate">{t.researchTechs[state.research.active.id].name}</span>
                    <span>
                      {Math.min(
                        100,
                        Math.round(
                          (state.research.active.progressDays /
                            Math.max(1, state.research.active.totalDays)) *
                            100
                        )
                      )}
                      %
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-900 border border-slate-800 overflow-hidden">
                    <div
                      className="h-full origin-left bg-cyan-400"
                      style={{
                        transform: `scaleX(${Math.max(
                          0.04,
                          Math.min(
                            1,
                            state.research.active.progressDays /
                              Math.max(1, state.research.active.totalDays)
                          )
                        )})`,
                      }}
                    />
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={onOpenResearch}
                className="w-full py-1.5 px-2.5 border border-cyan-500/70 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 font-mono text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>{t.researchOpenTreeBtn}</span>
              </button>
            </div>
          )}

          {renderUpgradeSection(selectedUnit)}

          <div className="pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => onDemolishUnit(selectedUnit.id)}
              className="w-full py-1.5 px-3 bg-slate-900 hover:bg-red-950/60 border border-slate-700 hover:border-red-500/70 text-slate-300 hover:text-red-300 text-xs font-mono flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>
                {t.demolishTool} (+${refund.toLocaleString()})
              </span>
            </button>
          </div>
        </div>
      );
    }

    // Process Unit Inspector
    const localPerks = getLocalUnitPerks(state, selectedUnit);
    const coveringAccessories = getAccessoriesCoveringUnit(selectedUnit, state.units);
    const localOverhead = Math.round(def.fixedOverhead * localPerks.overheadMult);
    const unitDisaster =
      state.disaster?.active && state.disaster.active.unitId === selectedUnit.id
        ? state.disaster.active
        : null;
    const loadPct = Math.round(selectedUnit.operatingLoad * 100);
    const outMult = getUnitOutputMultiplier(lv);
    const wearLvMult = getUnitWearMultiplier(lv);
    const utilMult = def.supportsLoadSlider ? calcUtilityMultiplier(selectedUnit.operatingLoad) : 1;
    const steamNow = Math.round(def.steamReq * utilMult * perks.steamReqMult);
    const powerNow = Math.round(def.powerReq * utilMult * perks.powerReqMult);
    const cwNow = Math.round(def.cwReq * utilMult * perks.cwReqMult);
    const dailyWear =
      selectedUnit.status === 'RUNNING'
        ? calcDailyWear(selectedUnit.operatingLoad) * localPerks.wearMult * wearLvMult
        : 0;
    const turnaroundCost = getUnitTurnaroundCost(state, selectedUnit.type, selectedUnit);
    const turnaroundDays = getUnitTurnaroundDays(state, selectedUnit);
    const canTurnaround =
      selectedUnit.status !== 'TURNAROUND_IN_PROGRESS' &&
      selectedUnit.condition < 99.5 &&
      state.cash >= turnaroundCost;

    const statusConfig = {
      RUNNING: { label: t.statusRunning, color: 'text-emerald-400' },
      HALTED: { label: t.statusHalted, color: 'text-slate-400' },
      HARD_TURNAROUND: { label: t.statusHardTurnaround, color: 'text-red-400' },
      TURNAROUND_IN_PROGRESS: { label: t.statusTurnaroundProgress, color: 'text-amber-300' },
    }[selectedUnit.status];

    return (
      <div className="p-3 space-y-3">
        {/* Unit Title Header */}
        <div className="flex items-start gap-2.5 pb-2.5 border-b border-slate-800">
          <img
            src={atlas.getUpgradedUnitIcon(selectedUnit.type, lv)}
            alt={copy.name}
            className="w-11 h-11 pixelated bg-slate-900 border border-slate-800 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1.5">
              <h3 className="font-display font-bold text-sm text-slate-100 leading-tight truncate">
                {copy.name}
              </h3>
              <span className="font-mono text-[10px] font-bold text-amber-300 shrink-0 tabular-nums">
                LV {lv}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 mt-1">
              <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                ${localOverhead.toLocaleString()}{t.perDay} · {def.width}×{def.height}
              </span>
              {recipeCommodity && (
                <button
                  type="button"
                  onClick={() => onOpenEncyclopedia(recipeCommodity)}
                  className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-amber-400 hover:text-amber-300 cursor-pointer"
                >
                  <BookOpen className="w-3 h-3" />
                  <span>{t.viewRecipeBtn}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Dedicated Emergency Incident Response Panel when this unit is affected */}
        {unitDisaster && (
          <div
            className={`p-2.5 border space-y-2 font-mono text-[11px] tabular-nums ${
              unitDisaster.status === 'ACTIVE'
                ? 'bg-rose-950/60 border-rose-500/80 text-rose-100'
                : unitDisaster.status === 'SHUTDOWN'
                  ? 'bg-amber-950/50 border-amber-500/75 text-amber-100'
                  : 'bg-sky-950/50 border-sky-500/70 text-sky-100'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-bold uppercase tracking-wide text-[10px]">
                {unitDisaster.status === 'REPAIRING' ? (
                  <Wrench className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                ) : unitDisaster.status === 'SHUTDOWN' ? (
                  <PowerOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                ) : unitDisaster.kind === 'mini_fire' ? (
                  <Flame className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                ) : (
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                )}
                <span>{t.disasterEmergencyPanelTitle}</span>
              </span>
              {unitDisaster.status === 'ACTIVE' && (
                <span className="text-amber-300 font-bold text-[10px]">
                  {unitDisaster.daysUntilEscalate} {t.disasterEscalateCountdown}
                </span>
              )}
            </div>

            <div className="font-sans font-bold text-xs text-white">
              {t.disasterKinds[unitDisaster.kind].name}
            </div>

            {unitDisaster.status === 'ACTIVE' && (
              <>
                <div className="space-y-0.5 text-[10px] text-rose-200/90">
                  <div className="flex justify-between">
                    <span>{t.epaDailyFineLabel}:</span>
                    <span className="font-bold text-rose-300">
                      −${DISASTER_BASE_CONFIG[unitDisaster.kind].dailyPenalty.toLocaleString()}{t.perDay}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t.disasterStockLossLabel}:</span>
                    <span className="font-bold text-orange-300">
                      −{Math.round(DISASTER_BASE_CONFIG[unitDisaster.kind].dailyStockLossRatio * 100)}%{t.perDay}
                      {(unitDisaster.totalStockLostTons ?? 0) > 0.5
                        ? ` (−${Math.round(unitDisaster.totalStockLostTons!)}t)`
                        : ''}
                    </span>
                  </div>
                </div>
                <div className="space-y-1.5 pt-1">
                  <button
                    type="button"
                    onClick={onShutdownDisaster}
                    className="w-full py-1.5 px-2.5 bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400 text-amber-200 font-display font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <PowerOff className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.disasterShutdownBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onDispatchDisaster}
                    className="w-full py-1.5 px-2.5 bg-rose-500 hover:bg-rose-400 border border-rose-300 text-slate-950 font-display font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Wrench className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {t.disasterDispatchBtn} (${unitDisaster.dispatchCost.toLocaleString()})
                    </span>
                  </button>
                </div>
              </>
            )}

            {unitDisaster.status === 'SHUTDOWN' && (
              <>
                <div className="text-[10px] font-bold text-amber-300">{t.disasterShutdownTag}</div>
                <p className="font-sans text-[11px] text-amber-200/90 leading-snug">
                  {t.disasterNeedRepairNote}
                </p>
                <button
                  type="button"
                  onClick={onDispatchDisaster}
                  className="w-full py-1.5 px-2.5 bg-amber-400 hover:bg-amber-300 border border-amber-200 text-slate-950 font-display font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Wrench className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {t.disasterDispatchBtn} (${unitDisaster.dispatchCost.toLocaleString()})
                  </span>
                </button>
              </>
            )}

            {unitDisaster.status === 'REPAIRING' && (
              <div className="text-[11px] font-bold text-sky-200">
                {t.disasterRepairingTag} · {unitDisaster.repairDaysLeft} {t.daysLeftLabel}
              </div>
            )}
          </div>
        )}

        {/* Status + RUN / HALT Toggle */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">{t.statusLabel}</span>
            <span className={`font-bold ${statusConfig.color}`}>{statusConfig.label}</span>
          </div>

          {selectedUnit.status !== 'HARD_TURNAROUND' &&
            selectedUnit.status !== 'TURNAROUND_IN_PROGRESS' &&
            (!unitDisaster || unitDisaster.status === 'ACTIVE') && (
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => onToggleUnitHalt(selectedUnit.id)}
                  className={`w-full py-1.5 px-3 border font-mono text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    selectedUnit.status === 'RUNNING'
                      ? 'bg-rose-600/20 border-rose-500 text-rose-200 hover:bg-rose-600/35'
                      : 'bg-emerald-600/25 border-emerald-500 text-emerald-200 hover:bg-emerald-600/40'
                  }`}
                >
                  {selectedUnit.status === 'RUNNING' ? (
                    <>
                      <PowerOff className="w-3.5 h-3.5" />
                      <span>{t.btnHalt}</span>
                    </>
                  ) : (
                    <>
                      <Power className="w-3.5 h-3.5" />
                      <span>{t.btnRun}</span>
                    </>
                  )}
                </button>
                <p className="text-[10px] text-slate-500 leading-snug">{t.haltNote}</p>
              </div>
            )}
        </div>

        {/* Operating Load Slider (50% to 120%) */}
        {def.supportsLoadSlider && (
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200">{t.operatingLoadLabel}</span>
              <span
                className={`font-mono font-bold tabular-nums ${
                  loadPct > 100 ? 'text-orange-400' : 'text-amber-400'
                }`}
              >
                {loadPct}%
              </span>
            </div>
            <input
              type="range"
              min={50}
              max={120}
              step={5}
              value={loadPct}
              onChange={(e) => onSetUnitLoad(selectedUnit.id, Number(e.target.value) / 100)}
              className="w-full industrial-slider"
            />
            <div className="flex justify-between font-mono text-[10px] text-slate-500">
              <span>50%</span>
              <span>100%</span>
              <span className="text-orange-400">120%</span>
            </div>

            {loadPct > 100 && (
              <div className="text-[11px] text-orange-300 flex items-start gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-orange-400" />
                <span>{t.overdriveWarning}</span>
              </div>
            )}

            <div className="space-y-1 font-mono text-[11px] tabular-nums">
              {def.isUtilityGenerator ? (
                <div className="flex justify-between">
                  <span className="text-slate-400">Supply</span>
                  <span className="text-emerald-400">
                    +{Math.round(def.steamSupply * selectedUnit.operatingLoad * outMult)}S / +
                    {Math.round(def.powerSupply * selectedUnit.operatingLoad * outMult)}P / +
                    {Math.round(def.cwSupply * selectedUnit.operatingLoad * outMult)}CW
                  </span>
                </div>
              ) : (
                <div className="flex justify-between">
                  <span className="text-slate-400">{t.utilityDrawLabel}</span>
                  <span className="text-slate-200">
                    {steamNow}S · {powerNow}P · {cwNow}CW
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-400">{t.dailyWearLabel}</span>
                <span className={loadPct > 100 ? 'text-orange-400 font-semibold' : 'text-slate-200'}>
                  -{dailyWear.toFixed(2)}%{t.perDay}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* CO2 Abatement & Fine Shield Readout for Scrubbers / Carbon Capture Modules */}
        {def.co2ScrubRate && def.co2ScrubRate > 0 && (
          <div className="pt-3 border-t border-slate-800">
            <div className="p-2.5 bg-emerald-950/35 border border-emerald-500/40 space-y-1 font-mono text-[11px] tabular-nums">
              <div className="flex items-center gap-1.5 text-emerald-300 font-bold">
                <Leaf className="w-3.5 h-3.5 shrink-0" />
                <span>{t.inspectorCo2ScrubLabel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t.epaAbatementLabel}</span>
                <span className="text-emerald-300 font-bold">
                  {selectedUnit.status === 'RUNNING'
                    ? `−${(def.co2ScrubRate * outMult * selectedUnit.operatingLoad).toFixed(1)} tCO₂/d`
                    : `0.0 / −${Math.round(def.co2ScrubRate * outMult)} tCO₂/d`}
                </span>
              </div>
              {(def.overageFineDisc ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-400">{t.inspectorFineShieldLabel}</span>
                  <span className="text-cyan-300 font-bold">
                    −{Math.round((def.overageFineDisc ?? 0) * 100)}%
                  </span>
                </div>
              )}
              {(def.epaDecayBonus ?? 0) > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-400">{t.epaDailyDecayLabel}</span>
                  <span className="text-emerald-300">−{def.epaDecayBonus}%/d</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Real-Time Hourly Earnings & Export Capacity for Export Terminals */}
        {(selectedUnit.type === 'export' || selectedUnit.type === 'mega_export') && (() => {
          const ue = unitHourlyEarnings?.[selectedUnit.id];
          const cashHr = ue?.cashPerHour ?? 0;
          const expHr = ue?.expPerHour ?? 0;
          const tonsHr = ue?.exportedTonsPerHour ?? 0;
          const capDaily = Math.round(
            (getExportCapacityForUnit(selectedUnit) + localPerks.exportTonsFlat) * perks.exportCapMult
          );
          return (
            <div className="pt-3 border-t border-slate-800 space-y-2">
              <div className="p-2.5 bg-slate-900/75 border border-slate-700/80 space-y-1.5 font-mono text-[11px] tabular-nums">
                <div className="font-sans text-[11px] font-semibold text-amber-300">
                  {t.liveHourlyEarningsTitle}
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">{t.hourlyRevenueLabel}</span>
                  <span className={cashHr > 0.01 ? 'text-emerald-400 font-bold text-right' : 'text-slate-500 text-right'}>
                    +${Math.round(cashHr).toLocaleString()}
                    {t.perHour}{' '}
                    <span className="text-[10px] text-slate-400 font-normal">
                      (+${Math.round(cashHr * 24).toLocaleString()}
                      {t.perDay})
                    </span>
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">{t.hourlyExpLabel}</span>
                  <span className={expHr > 0.01 ? 'text-sky-400 font-bold text-right' : 'text-slate-500 text-right'}>
                    +{expHr >= 10 ? expHr.toFixed(1) : expHr.toFixed(2)} EXP{t.perHour}{' '}
                    <span className="text-[10px] text-slate-400 font-normal">
                      (+{Math.round(expHr * 24)}
                      {t.perDay})
                    </span>
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">{t.hourlyThroughputLabel}</span>
                  <span className={tonsHr > 0.01 ? 'text-slate-100 font-semibold text-right' : 'text-slate-500 text-right'}>
                    {tonsHr.toFixed(1)} t{t.perHour}{' '}
                    <span className="text-[10px] text-slate-400 font-normal">
                      ({Math.round(tonsHr * 24)}/{capDaily} t{t.perDay})
                    </span>
                  </span>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Condition & Turnaround */}
        <div className="pt-3 border-t border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200">{t.conditionLabel}</span>
            <span
              className={`font-mono font-bold tabular-nums ${
                selectedUnit.condition <= 0
                  ? 'text-red-400'
                  : selectedUnit.condition < 30
                    ? 'text-orange-400'
                    : 'text-emerald-400'
              }`}
            >
              {selectedUnit.condition.toFixed(1)}%
            </span>
          </div>
          <div className="w-full h-2 bg-slate-900 border border-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all ${
                selectedUnit.condition <= 0
                  ? 'bg-red-500'
                  : selectedUnit.condition < 30
                    ? 'bg-orange-500'
                    : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.max(0, Math.min(100, selectedUnit.condition))}%` }}
            />
          </div>

          {selectedUnit.status === 'TURNAROUND_IN_PROGRESS' ? (
            <div className="text-xs font-mono text-amber-300 flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 shrink-0" />
              <span>
                {selectedUnit.turnaroundDaysLeft}
                {t.turnaroundDaysRemaining}
              </span>
            </div>
          ) : (
            <div className="space-y-1">
              <button
                type="button"
                disabled={!canTurnaround}
                onClick={() => onInitiateTurnaround(selectedUnit.id)}
                className={`w-full py-1.5 px-2.5 border font-mono text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                  selectedUnit.status === 'HARD_TURNAROUND' && canTurnaround
                    ? 'bg-red-600 hover:bg-red-500 border-red-400 text-white cursor-pointer'
                    : canTurnaround
                      ? 'bg-amber-500/20 hover:bg-amber-500/30 border-amber-500 text-amber-200 cursor-pointer'
                      : 'bg-slate-950 border-slate-800 text-slate-600 cursor-not-allowed'
                }`}
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>
                  {t.initiateTurnaround} (${turnaroundCost.toLocaleString()})
                </span>
              </button>
              <div className="text-[10px] font-mono text-slate-500 text-center">
                {t.turnaroundCostHint} · {turnaroundDays}d
              </div>
            </div>
          )}

          {perks.autoTurnaroundUnlocked && (
            <div className="mt-2 pt-2 border-t border-slate-800/80 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-sky-300">{t.autoTurnaroundTitle}</span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateAutoTurnaround(
                      !state.research.autoTurnaroundEnabled,
                      state.research.autoTurnaroundThreshold
                    )
                  }
                  className={`px-2 py-0.5 border font-mono text-[10px] font-bold transition-colors cursor-pointer ${
                    state.research.autoTurnaroundEnabled
                      ? 'border-emerald-500/70 bg-emerald-950/70 text-emerald-300'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  {state.research.autoTurnaroundEnabled
                    ? t.autoTurnaroundEnabled
                    : t.autoTurnaroundDisabled}
                </button>
              </div>
              <div className="flex items-center gap-2">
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
                  className="flex-1 h-1.5 accent-sky-400 cursor-pointer"
                />
                <span className="font-mono text-[11px] font-bold text-sky-300 tabular-nums w-9 text-right">
                  ≤{state.research.autoTurnaroundThreshold}%
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Unit Lv 1..10 Upgrade Section */}
        {renderUpgradeSection(selectedUnit)}

        {/* Tank Farm Storage Controls */}
        {selectedUnit.type === 'tank' && selectedUnit.tankCommodity && (
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <div className="text-xs font-semibold text-slate-200">{t.tankSectionTitle}</div>
            <select
              value={selectedUnit.tankCommodity}
              onChange={(e) => onSetTankCommodity(selectedUnit.id, e.target.value as CommodityId)}
              className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-xs font-mono px-2 py-1.5 focus:outline-none focus:border-amber-400"
            >
              {STORABLE_COMMODITIES.map((cid) => (
                <option key={cid} value={cid}>
                  {t.commodities[cid]}
                </option>
              ))}
            </select>

            {(() => {
              const cap = getTankCapacityForUnit(selectedUnit, perks.tankCapMult);
              return (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono tabular-nums">
                    <span className="text-slate-400">{t.tankLevelLabel}</span>
                    <span className="text-slate-100 font-semibold">
                      {selectedUnit.tankStored.toFixed(1)} / {Math.round(cap)} t
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-900 border border-slate-800 overflow-hidden">
                    <div
                      className="h-full"
                      style={{
                        width: `${Math.min(100, (selectedUnit.tankStored / Math.max(1, cap)) * 100)}%`,
                        backgroundColor: COMMODITIES[selectedUnit.tankCommodity!].color,
                      }}
                    />
                  </div>
                </div>
              );
            })()}

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onSetTankMode(selectedUnit.id, 'HOLD')}
                className={`py-1.5 px-2 border text-[11px] font-mono font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                  selectedUnit.tankMode === 'HOLD'
                    ? 'bg-amber-500 text-slate-950 border-amber-300'
                    : 'bg-slate-950 text-slate-400 border-slate-700 hover:text-slate-100'
                }`}
              >
                <Lock className="w-3 h-3" />
                <span>{t.tankModeHold}</span>
              </button>
              <button
                type="button"
                onClick={() => onSetTankMode(selectedUnit.id, 'RELEASE')}
                className={`py-1.5 px-2 border text-[11px] font-mono font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                  selectedUnit.tankMode === 'RELEASE'
                    ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                    : 'bg-slate-950 text-slate-400 border-slate-700 hover:text-slate-100'
                }`}
              >
                <Unlock className="w-3 h-3" />
                <span>{t.tankModeRelease}</span>
              </button>
            </div>
            <p className="text-[10px] text-slate-500 leading-snug">
              {selectedUnit.tankMode === 'HOLD' ? t.tankHoldDesc : t.tankReleaseDesc}
            </p>
          </div>
        )}

        {/* Mass Balance Telemetry */}
        {(def.inputs.length > 0 || def.outputs.length > 0) && selectedUnit.type !== 'intake' && (
          <div className="pt-3 border-t border-slate-800 space-y-1.5 font-mono text-[11px] tabular-nums">
            <div className="text-slate-300 font-semibold font-sans text-xs">{t.massBalanceLabel}</div>
            {def.inputs.map((inp) => (
              <div key={inp.commodity} className="flex justify-between text-rose-300">
                <button
                  type="button"
                  onClick={() => onOpenEncyclopedia(inp.commodity)}
                  className="hover:underline text-left cursor-pointer"
                >
                  − {t.commodities[inp.commodity]}
                </button>
                <span>
                  {(inp.amount * selectedUnit.lastEffectiveRate).toFixed(1)}{' '}
                  {COMMODITIES[inp.commodity].unitLabel}/d
                </span>
              </div>
            ))}
            {def.outputs.map((out) => (
              <div key={out.commodity} className="flex justify-between text-emerald-300">
                <button
                  type="button"
                  onClick={() => onOpenEncyclopedia(out.commodity)}
                  className="hover:underline text-left cursor-pointer"
                >
                  + {t.commodities[out.commodity]}
                </button>
                <span>
                  {(out.amount * selectedUnit.lastEffectiveRate * perks.yieldMult).toFixed(1)}{' '}
                  {COMMODITIES[out.commodity].unitLabel}/d
                </span>
              </div>
            ))}
            <div className="pt-1 flex justify-between text-[10px]">
              <span className="text-slate-500">{t.limitingLabel}</span>
              <span
                className={
                  selectedUnit.lastLimitingReason === 'NONE' ? 'text-emerald-400' : 'text-amber-400'
                }
              >
                {t.limitingReasons[selectedUnit.lastLimitingReason]}
              </span>
            </div>
          </div>
        )}

        {/* Local Support Accessories Covering This Unit */}
        {coveringAccessories.length > 0 && (
          <div className="pt-3 border-t border-slate-800 space-y-1.5">
            <div className="flex items-center gap-1.5 font-sans text-[11px] font-semibold text-sky-300">
              <Radar className="w-3.5 h-3.5 shrink-0" />
              <span>{t.activeLocalPerksTitle}</span>
            </div>
            <div className="flex flex-wrap gap-1 font-mono text-[10px]">
              {coveringAccessories.map((acc) => (
                <span
                  key={acc.id}
                  className="px-1.5 py-0.5 bg-sky-950/60 border border-sky-500/50 text-sky-200"
                >
                  {t.units[acc.type].short} LV{acc.level || 1}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Demolish Button */}
        <div className="pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={() => onDemolishUnit(selectedUnit.id)}
            className="w-full py-1.5 px-3 bg-slate-900 hover:bg-red-950/60 border border-slate-700 hover:border-red-500/70 text-slate-300 hover:text-red-300 text-xs font-mono flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>
              {t.demolishTool} (+${refund.toLocaleString()})
            </span>
          </button>
        </div>
      </div>
    );
  };

  const renderMarket = () => {
    const perks = getPlantPerks(state);
    const expInfo = getExpLevelInfo(state.exp);
    const activeEvent = perks.marketEventsUnlocked ? state.market.activeEvent : null;
    const def = COMMODITIES[selectedCommodity];
    const price = state.market.prices[selectedCommodity] ?? def.basePrice;
    const prev = state.market.prevPrices[selectedCommodity] ?? price;
    const delta = price - prev;

    const visibleCommodities = showAllCommodities
      ? COMMODITY_ORDER
      : COMMODITY_ORDER.filter((cid) => COMMODITIES[cid].unlockLevel <= expInfo.level);

    return (
      <div className="p-3 space-y-3">
        {/* Market Variability / Events Gate Banner */}
        {!perks.spotVolatilityUnlocked ? (
          <div className="pb-2.5 border-b border-slate-800 space-y-1">
            <div className="flex items-center gap-1.5 font-mono font-bold text-[11px] text-amber-300">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>{t.marketFixedContractTitle}</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">{t.marketFixedContractDesc}</p>
          </div>
        ) : !perks.marketEventsUnlocked ? (
          <div className="pb-2.5 border-b border-slate-800 space-y-1">
            <div className="flex items-center gap-1.5 font-mono font-bold text-[11px] text-sky-300">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>{t.marketEventsLockedTitle}</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">{t.marketEventsLockedDesc}</p>
          </div>
        ) : (
          <div className="pb-2.5 border-b border-slate-800 text-xs">
            <div className="flex items-center justify-between font-mono font-bold text-[11px] mb-1">
              <span className="flex items-center gap-1.5 text-amber-300">
                <Radio className="w-3.5 h-3.5 shrink-0" />
                <span>{activeEvent ? t.events[activeEvent.id]?.name : t.activeEventLabel}</span>
              </span>
              {activeEvent && (
                <span className="text-amber-300 tabular-nums">
                  {activeEvent.daysLeft} {t.daysLeftLabel}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              {activeEvent ? t.events[activeEvent.id]?.desc : t.noActiveEvent}
            </p>
          </div>
        )}

        {/* 30-Day Price Sparkline Chart */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5 truncate">
              <span className="w-2.5 h-2.5 inline-block shrink-0" style={{ backgroundColor: def.color }} />
              <span className="truncate">{t.commodities[selectedCommodity]}</span>
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono text-xs font-bold tabular-nums text-slate-100">
                ${price.toFixed(0)}/{def.unitLabel}{' '}
                <span className={delta >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                  ({delta >= 0 ? '+' : ''}
                  {delta.toFixed(1)})
                </span>
              </span>
              <button
                type="button"
                onClick={() => onOpenEncyclopedia(selectedCommodity)}
                className="text-[10px] font-mono font-semibold text-amber-400 hover:text-amber-300 cursor-pointer"
                title={t.encyclopediaTitle}
              >
                {t.viewRecipeBtn}
              </button>
            </div>
          </div>
          {renderSparkline(selectedCommodity)}
          <div className="flex justify-between font-mono text-[10px] text-slate-500 tabular-nums">
            <span>{t.thirtyDayHistory}</span>
            <span>
              Base ${def.basePrice} · ${def.minPrice}–${def.maxPrice}
            </span>
          </div>
        </div>

        {/* Commodity Spot List with Unlocked / All Filter */}
        <div className="space-y-1">
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
            <span className="text-[11px] font-semibold text-slate-400">{t.spotPricesTitle}</span>
            <button
              type="button"
              onClick={() => setShowAllCommodities((v) => !v)}
              className="text-[10px] font-mono text-sky-400 hover:text-sky-300 cursor-pointer"
            >
              {showAllCommodities ? t.marketUnlockedOnly : t.marketShowAll}
            </button>
          </div>

          <div className="divide-y divide-slate-800/60">
            {visibleCommodities.map((cid) => {
              const cDef = COMMODITIES[cid];
              const cPrice = state.market.prices[cid] ?? cDef.basePrice;
              const cPrev = state.market.prevPrices[cid] ?? cPrice;
              const cDiff = cPrice - cPrev;
              const isSel = cid === selectedCommodity;
              const locked = cDef.unlockLevel > expInfo.level;
              return (
                <button
                  key={cid}
                  type="button"
                  onClick={() => setSelectedCommodity(cid)}
                  className={`w-full flex items-center justify-between px-2 py-1.5 font-mono text-xs tabular-nums transition-colors cursor-pointer ${
                    isSel
                      ? 'bg-slate-800/90 text-slate-50 border-l-2 border-l-amber-400'
                      : 'hover:bg-slate-900 text-slate-300 border-l-2 border-l-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2 font-sans text-xs font-medium truncate">
                    <span
                      className="w-2 h-2 shrink-0"
                      style={{ backgroundColor: cDef.color }}
                    />
                    <span className={`truncate ${locked ? 'text-slate-500' : ''}`}>
                      {t.commodities[cid]}
                    </span>
                  </span>
                  <span className="flex items-center gap-2 shrink-0">
                    <span className="font-bold text-slate-100">
                      ${cPrice.toFixed(0)}/{cDef.unitLabel}
                    </span>
                    <span
                      className={`w-10 text-right text-[10px] ${
                        cDiff > 0.05
                          ? 'text-emerald-400'
                          : cDiff < -0.05
                            ? 'text-rose-400'
                            : 'text-slate-500'
                      }`}
                    >
                      {cDiff >= 0 ? '+' : ''}
                      {cDiff.toFixed(1)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  if (!isOpen) {
    return null;
  }

  return (
    <aside className="w-[292px] bg-slate-950/95 border-l border-slate-800 flex flex-col shrink-0 z-20 overflow-hidden">
      {/* Segmented Inspector / Market Tabs + Hide Panel Button */}
      <div className="flex items-stretch border-b border-slate-800 bg-slate-950 shrink-0">
        <div className="flex-1 grid grid-cols-2">
          <button
            type="button"
            onClick={() => onSetTab('inspector')}
            className={`py-2.5 text-xs font-display font-bold tracking-wide flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'inspector'
                ? 'border-amber-400 text-amber-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{t.tabInspector}</span>
          </button>
          <button
            type="button"
            data-tutorial-target="market-tab"
            onClick={() => onSetTab('market')}
            className={`py-2.5 text-xs font-display font-bold tracking-wide flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'market'
                ? 'border-amber-400 text-amber-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>{t.tabMarket}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleOpen}
          title={t.hidePanel}
          aria-label={t.hidePanel}
          className="px-2.5 border-l border-slate-800 text-slate-400 hover:text-amber-400 hover:bg-slate-900 transition-colors cursor-pointer shrink-0"
        >
          <PanelRightClose className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto hud-scroll">
        {activeTab === 'inspector' ? renderInspector() : renderMarket()}
      </div>
    </aside>
  );
};
