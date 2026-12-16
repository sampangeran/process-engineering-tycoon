import React from 'react';
import { AlertTriangle, ArrowRight, ArrowUpCircle, Maximize2, Trash2, Wrench, X } from 'lucide-react';
import { Translations } from '../game/i18n';
import {
  getBuildingBonusMultiplier,
  getNextLandExpansionInfo,
  getPlantPerks,
  getUnitOutputMultiplier,
  getUnitTurnaroundCost,
  getUnitUpgradeCost,
  getUnitWearMultiplier,
} from '../game/simulation';
import { SpriteAtlas } from '../game/sprites';
import {
  DEMOLISH_REFUND_RATIO,
  EXP_REWARDS,
  GameState,
  MAX_UNIT_LEVEL,
  UNITS,
} from '../game/types';

export type PendingConfirmAction =
  | { kind: 'expand' }
  | { kind: 'turnaround'; unitId: string }
  | { kind: 'demolish'; unitId: string }
  | { kind: 'upgrade'; unitId: string };

interface ConfirmActionModalProps {
  t: Translations;
  atlas: SpriteAtlas;
  state: GameState;
  action: PendingConfirmAction;
  onCancel: () => void;
  onConfirm: () => void;
}

function fmtMoney(val: number): string {
  const sign = val < 0 ? '-' : '';
  return `${sign}$${Math.abs(Math.round(val)).toLocaleString()}`;
}

export const ConfirmActionModal: React.FC<ConfirmActionModalProps> = ({
  t,
  atlas,
  state,
  action,
  onCancel,
  onConfirm,
}) => {
  let title = '';
  let desc = '';
  let confirmLabel = t.confirmProceed;
  let cashDelta = 0;
  let expBonus = 0;
  let accent: 'amber' | 'rose' | 'emerald' = 'amber';
  let unitSprite: string | null = null;
  let nextUnitSprite: string | null = null;
  let detailLine: string | null = null;
  let statDeltaLine: string | null = null;
  let warningLine: string | null = null;

  const perks = getPlantPerks(state);

  if (action.kind === 'expand') {
    const info = getNextLandExpansionInfo(state);
    if (info.atMaxSize || !info.nextPermit || info.lockedByLevel) return null;
    title = t.confirmExpandTitle;
    desc = t.confirmExpandDesc;
    confirmLabel = t.confirmExpandBtn;
    cashDelta = -info.cost;
    expBonus = EXP_REWARDS.expandPad;
    accent = 'amber';
    detailLine = `${state.gridSize}×${state.gridSize} → ${info.targetGridSize}×${info.targetGridSize} (${t.landPermitLabel} Lv ${info.requiredLevel})`;
  } else {
    const unit = state.units.find((u) => u.id === action.unitId);
    if (!unit) return null;
    const def = UNITS[unit.type];
    const unitCopy = t.units[unit.type];
    const curLv = unit.level || 1;
    unitSprite = atlas.getUpgradedUnitIcon(unit.type, curLv);

    if (action.kind === 'turnaround') {
      const cost = getUnitTurnaroundCost(state, unit.type);
      title = t.confirmTurnaroundTitle;
      desc = t.confirmTurnaroundDesc;
      confirmLabel = t.confirmTurnaroundBtn;
      cashDelta = -cost;
      expBonus = EXP_REWARDS.turnaroundComplete;
      accent = 'amber';
      detailLine = `${unitCopy.name} · ${unit.condition.toFixed(1)}% → 100% (${perks.turnaroundDays}d)`;
    } else if (action.kind === 'upgrade') {
      if (curLv >= MAX_UNIT_LEVEL) return null;
      const nextLv = curLv + 1;
      const cost = getUnitUpgradeCost(unit.type, curLv);
      nextUnitSprite = atlas.getUpgradedUnitIcon(unit.type, nextLv);
      title = t.confirmUpgradeTitle;
      desc = t.confirmUpgradeDesc;
      confirmLabel = `${t.upgradeUnitBtn} ${nextLv}`;
      cashDelta = -cost;
      expBonus = EXP_REWARDS.upgradePerLevel * nextLv;
      accent = 'emerald';
      detailLine = `${unitCopy.name} · Lv ${curLv} → Lv ${nextLv}`;
      if (def.kind === 'building') {
        const curB = Math.round(getBuildingBonusMultiplier(curLv) * 100);
        const nxtB = Math.round(getBuildingBonusMultiplier(nextLv) * 100);
        statDeltaLine = `${t.upgradePerkStrength}: ${curB}% → ${nxtB}%`;
      } else {
        const curOut = Math.round(getUnitOutputMultiplier(curLv) * 100);
        const nxtOut = Math.round(getUnitOutputMultiplier(nextLv) * 100);
        const curWear = Math.round(getUnitWearMultiplier(curLv) * 100);
        const nxtWear = Math.round(getUnitWearMultiplier(nextLv) * 100);
        statDeltaLine = `${t.upgradeThroughputBonus}: ${curOut}% → ${nxtOut}% · ${t.upgradeWearReduction}: ${curWear}% → ${nxtWear}%`;
      }
    } else {
      const refund = Math.round(def.capEx * DEMOLISH_REFUND_RATIO);
      title = t.confirmDemolishTitle;
      desc = t.confirmDemolishDesc;
      confirmLabel = t.confirmDemolishBtn;
      cashDelta = refund;
      accent = 'rose';
      detailLine = `${unitCopy.name} (Lv ${curLv} · ${def.width}×${def.height})`;
      if (unit.type === 'tank' && unit.tankStored > 0.1 && unit.tankCommodity) {
        warningLine = `${t.confirmDemolishTankWarn} (${unit.tankStored.toFixed(1)} t ${t.commodities[unit.tankCommodity]})`;
      }
    }
  }

  const cashAfter = state.cash + cashDelta;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        className={`w-full max-w-md bg-slate-900 border shadow-2xl overflow-hidden ${
          accent === 'rose'
            ? 'border-rose-500/80'
            : accent === 'emerald'
              ? 'border-emerald-500/80'
              : 'border-amber-500/80'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {action.kind === 'expand' && <Maximize2 className="w-4 h-4 text-amber-400 shrink-0" />}
            {action.kind === 'turnaround' && <Wrench className="w-4 h-4 text-amber-400 shrink-0" />}
            {action.kind === 'upgrade' && <ArrowUpCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
            {action.kind === 'demolish' && <Trash2 className="w-4 h-4 text-rose-400 shrink-0" />}
            <h2 className="font-display font-bold text-sm text-slate-100 truncate">{title}</h2>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label={t.confirmCancel}
            className="p-1 text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-3.5">
          {/* Side-by-side Visual Evolution Preview on Upgrade */}
          {action.kind === 'upgrade' && unitSprite && nextUnitSprite ? (
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-4 py-2 bg-slate-950 border border-slate-800">
                <div className="flex flex-col items-center gap-1">
                  <img
                    src={unitSprite}
                    alt={t.upgradeCurrentLabel}
                    className="w-14 h-14 object-contain pixelated"
                  />
                  <span className="font-mono text-[10px] text-slate-400">{t.upgradeCurrentLabel}</span>
                </div>
                <ArrowRight className="w-4 h-4 text-emerald-400 shrink-0" />
                <div className="flex flex-col items-center gap-1">
                  <img
                    src={nextUnitSprite}
                    alt={t.upgradeNextLabel}
                    className="w-14 h-14 object-contain pixelated"
                  />
                  <span className="font-mono text-[10px] text-emerald-400 font-bold">{t.upgradeNextLabel}</span>
                </div>
              </div>
              {detailLine && (
                <div className="font-mono text-xs font-bold text-emerald-300">{detailLine}</div>
              )}
              {statDeltaLine && (
                <div className="font-mono text-[11px] text-slate-200 tabular-nums">{statDeltaLine}</div>
              )}
              <p className="text-xs text-slate-400">{desc}</p>
            </div>
          ) : (
            <div className="flex items-start gap-3">
              {unitSprite && (
                <img
                  src={unitSprite}
                  alt={detailLine ?? title}
                  className="w-12 h-12 object-contain pixelated bg-slate-950 border border-slate-700 shrink-0"
                />
              )}
              <div className="space-y-1 min-w-0">
                {detailLine && (
                  <div className="font-mono text-xs font-bold text-amber-300">{detailLine}</div>
                )}
                <p className="text-xs text-slate-300 leading-relaxed">{desc}</p>
              </div>
            </div>
          )}

          {warningLine && (
            <div className="p-2.5 bg-rose-500/15 border border-rose-500/60 text-xs text-rose-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{warningLine}</span>
            </div>
          )}

          {/* Exact Financial Breakdown */}
          <div className="p-3 bg-slate-950 border border-slate-800 space-y-1.5 font-mono text-xs tabular-nums">
            <div className="flex justify-between">
              <span className="text-slate-400">{t.confirmCashBefore}</span>
              <span className="text-slate-200">{fmtMoney(state.cash)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">
                {cashDelta < 0 ? t.capExLabel : t.refundLabel}
              </span>
              <span className={cashDelta >= 0 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                {cashDelta >= 0 ? '+' : ''}
                {fmtMoney(cashDelta)}
              </span>
            </div>
            <div className="pt-1.5 mt-1 border-t border-slate-800 flex justify-between font-bold">
              <span className="text-slate-200">{t.confirmCashAfter}</span>
              <span className={cashAfter < 25000 ? 'text-amber-300' : 'text-emerald-400'}>
                {fmtMoney(cashAfter)}
              </span>
            </div>
            {expBonus > 0 && (
              <div className="flex justify-between text-amber-300 pt-0.5">
                <span>{t.confirmExpBonus}</span>
                <span>+{expBonus} {t.expLabel}</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="px-4 py-3 bg-slate-950 border-t border-slate-800 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-mono text-xs font-semibold transition-colors cursor-pointer"
          >
            {t.confirmCancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-1.5 border font-display font-bold text-xs transition-colors cursor-pointer ${
              accent === 'rose'
                ? 'bg-rose-600 hover:bg-rose-500 border-rose-400 text-white'
                : accent === 'emerald'
                  ? 'bg-emerald-500 hover:bg-emerald-400 border-emerald-300 text-slate-950'
                  : 'bg-amber-500 hover:bg-amber-400 border-amber-300 text-slate-950'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
