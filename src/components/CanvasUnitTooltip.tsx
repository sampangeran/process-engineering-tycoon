import React from 'react';
import { Translations } from '../game/i18n';
import {
  calcUtilityMultiplier,
  getAccessoryRadius,
  getBuildingBonusMultiplier,
  getTankCapacityForUnit,
  getUnitOutputMultiplier,
  UnitHourlyEarnings,
} from '../game/simulation';
import { SpriteAtlas } from '../game/sprites';
import { PlacedUnit, UNITS } from '../game/types';

interface CanvasUnitTooltipProps {
  t: Translations;
  atlas: SpriteAtlas;
  unit: PlacedUnit;
  hourlyEarnings?: UnitHourlyEarnings;
  affectedUnitsCount?: number;
  x: number;
  y: number;
  viewportW: number;
  viewportH: number;
}

export const CanvasUnitTooltip: React.FC<CanvasUnitTooltipProps> = ({
  t,
  atlas,
  unit,
  hourlyEarnings,
  affectedUnitsCount,
  x,
  y,
  viewportW,
  viewportH,
}) => {
  const def = UNITS[unit.type];
  const copy = t.units[unit.type];
  const isEarningUnit =
    unit.type === 'export' ||
    unit.type === 'mega_export' ||
    unit.type === 'research_lab' ||
    unit.type === 'rd_center';
  const hasHourlyEarnings =
    isEarningUnit ||
    (!!hourlyEarnings &&
      (hourlyEarnings.cashPerHour > 0.01 ||
        hourlyEarnings.expPerHour > 0.01 ||
        hourlyEarnings.rpPerHour > 0.005 ||
        hourlyEarnings.exportedTonsPerHour > 0.01));

  const cardW = 296;
  const cardH = hasHourlyEarnings ? 256 : 196;

  const left = x + 18 + cardW > viewportW - 8 ? Math.max(8, x - cardW - 14) : x + 18;
  const top = y + 16 + cardH > viewportH - 8 ? Math.max(8, y - cardH - 12) : y + 16;

  const lv = unit.level || 1;
  const utilMult = def.supportsLoadSlider ? calcUtilityMultiplier(unit.operatingLoad) : 1;
  const outMult = getUnitOutputMultiplier(lv);
  const statusMap = {
    RUNNING: { text: t.statusRunning, cls: 'text-emerald-400' },
    HALTED: { text: t.statusHalted, cls: 'text-slate-300' },
    HARD_TURNAROUND: { text: t.statusHardTurnaround, cls: 'text-red-400' },
    TURNAROUND_IN_PROGRESS: { text: t.statusTurnaroundProgress, cls: 'text-amber-300' },
  }[unit.status];

  const cashHr = hourlyEarnings?.cashPerHour ?? 0;
  const expHr = hourlyEarnings?.expPerHour ?? 0;
  const rpHr = hourlyEarnings?.rpPerHour ?? 0;
  const tonsHr = hourlyEarnings?.exportedTonsPerHour ?? 0;

  return (
    <div
      className="pointer-events-none absolute z-40 w-[296px] bg-slate-950/95 border border-slate-600 shadow-2xl p-3"
      style={{ transform: `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)` }}
    >
      {/* Header */}
      <div className="flex items-start gap-2.5 pb-2 border-b border-slate-800">
        <img
          src={atlas.getUpgradedUnitIcon(unit.type, lv)}
          alt={copy.name}
          className="w-10 h-10 pixelated bg-slate-900 border border-slate-700 shrink-0"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display font-bold text-xs text-slate-100 leading-tight truncate">
              {copy.name}
            </span>
            {def.kind !== 'prop' && (
              <span className="font-mono text-[10px] font-bold text-amber-300 shrink-0 tabular-nums">
                LV {lv}
              </span>
            )}
          </div>
          <div className="flex items-center justify-between font-mono text-[10px] mt-1 tabular-nums">
            {def.kind === 'process' ? (
              <>
                <span className={`font-bold ${statusMap.cls}`}>{statusMap.text}</span>
                <span className="text-slate-400">
                  {t.conditionLabel}: {unit.condition.toFixed(0)}%
                </span>
              </>
            ) : def.kind === 'building' ? (
              <>
                <span className="text-emerald-400 font-bold">{t.buildingPerkLabel}</span>
                <span className="text-slate-400">
                  {Math.round(getBuildingBonusMultiplier(lv) * 100)}%
                </span>
              </>
            ) : (
              <span className="text-slate-400">{t.cosmeticPropLabel}</span>
            )}
          </div>
        </div>
      </div>

      {/* Description */}
      <p className="text-[11px] text-slate-300 leading-snug mt-2">{copy.desc}</p>

      {/* Support Building Effect Radius & Live Coverage */}
      {def.kind === 'building' && def.buildingBonus && (
        <div className="mt-2 pt-2 border-t border-slate-800 space-y-1 font-mono text-[10px] tabular-nums">
          <div className="flex justify-between">
            <span className="text-slate-400">{t.effectRadiusLabel}</span>
            <span className="text-amber-300 font-bold">
              {getAccessoryRadius(unit.type, lv).toFixed(1)} {t.tilesUnit}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">{t.targetScopeLabel}</span>
            <span className="text-slate-200">
              {t.targetScopes[def.buildingBonus.effectTarget ?? 'process']}
            </span>
          </div>
          {typeof affectedUnitsCount === 'number' && (
            <div className="flex justify-between">
              <span className="text-slate-400">Coverage</span>
              <span className={affectedUnitsCount > 0 ? 'text-sky-300 font-bold' : 'text-amber-400'}>
                {affectedUnitsCount > 0
                  ? `${affectedUnitsCount} ${t.unitsInRangeLabel}`
                  : t.noUnitsInRangeLabel}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Real-Time Hourly Earnings Readout */}
      {hasHourlyEarnings && (
        <div className="mt-2 pt-2 border-t border-slate-800 space-y-1 font-mono text-[10px] tabular-nums">
          <div className="font-sans text-[10px] font-semibold text-amber-300">
            {t.liveHourlyEarningsTitle}
          </div>
          {(cashHr > 0.01 || unit.type === 'export' || unit.type === 'mega_export') && (
            <div className="flex justify-between">
              <span className="text-slate-400">{t.hourlyRevenueLabel}</span>
              <span className={cashHr > 0.01 ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                +${Math.round(cashHr).toLocaleString()}
                {t.perHour}
              </span>
            </div>
          )}
          {(tonsHr > 0.01 || unit.type === 'export' || unit.type === 'mega_export') && (
            <div className="flex justify-between">
              <span className="text-slate-400">{t.hourlyThroughputLabel}</span>
              <span className={tonsHr > 0.01 ? 'text-slate-100 font-semibold' : 'text-slate-500'}>
                {tonsHr.toFixed(1)} t{t.perHour}
              </span>
            </div>
          )}
          {(expHr > 0.01 || unit.type === 'export' || unit.type === 'mega_export') && (
            <div className="flex justify-between">
              <span className="text-slate-400">{t.hourlyExpLabel}</span>
              <span className={expHr > 0.01 ? 'text-sky-400 font-bold' : 'text-slate-500'}>
                +{expHr >= 10 ? expHr.toFixed(1) : expHr.toFixed(2)} EXP{t.perHour}
              </span>
            </div>
          )}
          {(rpHr > 0.005 || unit.type === 'research_lab' || unit.type === 'rd_center') && (
            <div className="flex justify-between">
              <span className="text-slate-400">{t.hourlyRpLabel}</span>
              <span className={rpHr > 0.005 ? 'text-cyan-300 font-bold' : 'text-slate-500'}>
                +{rpHr.toFixed(2)} {t.researchRpShort}
                {t.perHour}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Process Live Stats */}
      {def.kind === 'process' && (
        <div className="mt-2 pt-2 border-t border-slate-800 space-y-1 font-mono text-[10px] tabular-nums">
          {def.supportsLoadSlider && (
            <div className="flex justify-between">
              <span className="text-slate-400">{t.operatingLoadLabel}</span>
              <span className={unit.operatingLoad > 1 ? 'text-orange-400 font-bold' : 'text-amber-300 font-bold'}>
                {Math.round(unit.operatingLoad * 100)}%
              </span>
            </div>
          )}

          {unit.type === 'tank' && unit.tankCommodity && (
            <div className="flex justify-between">
              <span className="text-slate-400">{t.commodities[unit.tankCommodity]}</span>
              <span className="text-slate-100 font-semibold">
                {unit.tankStored.toFixed(0)}/{Math.round(getTankCapacityForUnit(unit))} t · {unit.tankMode}
              </span>
            </div>
          )}

          {def.isUtilityGenerator ? (
            <div className="flex justify-between">
              <span className="text-slate-400">Supply</span>
              <span className="text-emerald-400">
                +{Math.round(def.steamSupply * unit.operatingLoad * outMult)}S / +
                {Math.round(def.powerSupply * unit.operatingLoad * outMult)}P / +
                {Math.round(def.cwSupply * unit.operatingLoad * outMult)}CW
              </span>
            </div>
          ) : (
            (def.steamReq > 0 || def.powerReq > 0 || def.cwReq > 0) && (
              <div className="flex justify-between">
                <span className="text-slate-400">{t.utilityDrawLabel}</span>
                <span className="text-slate-200">
                  {Math.round(def.steamReq * utilMult)}S · {Math.round(def.powerReq * utilMult)}P ·{' '}
                  {Math.round(def.cwReq * utilMult)}CW
                </span>
              </div>
            )
          )}

          {def.outputs.length > 0 && unit.type !== 'intake' && (
            <div className="flex justify-between text-emerald-300">
              <span>{t.outputsLabel}</span>
              <span className="truncate max-w-[180px] text-right">
                {def.outputs
                  .map(
                    (o) =>
                      `${(o.amount * unit.lastEffectiveRate).toFixed(1)}t ${t.commodities[o.commodity]}`
                  )
                  .join(', ')}
              </span>
            </div>
          )}
        </div>
      )}

      {def.kind === 'prop' && (
        <div className="mt-2 pt-2 border-t border-slate-800 text-[10px] font-mono text-slate-400">
          {t.cosmeticPropNote}
        </div>
      )}

      <div className="mt-2 pt-1.5 border-t border-slate-800/80 text-[10px] font-mono text-amber-400/90">
        {t.hoverClickInspect}
      </div>
    </div>
  );
};
