import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Flame,
  Wrench,
  Radio,
  ShieldAlert,
  Leaf,
  Wind,
  X,
  PowerOff,
} from 'lucide-react';
import { Translations } from '../game/i18n';
import {
  DISASTER_BASE_CONFIG,
  evaluateCurrentDailyOperatingFlow,
  getEpaCleanDecayRate,
  getExpLevelInfo,
  getPlantPerks,
} from '../game/simulation';
import {
  BANKRUPTCY_NEGATIVE_DAYS,
  COMMODITIES,
  COMMODITY_ORDER,
  CommodityId,
  EPA_AUDIT_THRESHOLD,
  GameState,
  UNITS,
} from '../game/types';

type WarningHelpKey = 'insolvency' | 'flaring' | 'turnaround' | 'utility' | 'emissions';

interface TickerAndAlertsProps {
  t: Translations;
  state: GameState;
  onSelectHardTurnaroundUnit: (unitId: string) => void;
  onDispatchDisaster: () => void;
  onShutdownDisaster: () => void;
  onFocusDisasterUnit: (unitId: string) => void;
  onOpenMarket?: () => void;
  onEpaGaugeClick?: () => void;
}

export const TickerAndAlerts: React.FC<TickerAndAlertsProps> = ({
  t,
  state,
  onSelectHardTurnaroundUnit,
  onDispatchDisaster,
  onShutdownDisaster,
  onFocusDisasterUnit,
  onOpenMarket,
  onEpaGaugeClick,
}) => {
  const [showEpaPopover, setShowEpaPopover] = useState(false);
  const [openWarningHelp, setOpenWarningHelp] = useState<WarningHelpKey | null>(null);
  const [popoverLeft, setPopoverLeft] = useState<number>(12);
  const warningBarRef = useRef<HTMLDivElement | null>(null);

  const { market, lastReport, units, utilities, epa } = state;
  const perks = getPlantPerks(state);
  const expInfo = getExpLevelInfo(state.exp);
  const liveFlow = useMemo(() => evaluateCurrentDailyOperatingFlow(state), [state]);
  const emissions = liveFlow.emissions;

  const activeEvent = perks.marketEventsUnlocked ? market.activeEvent : null;
  const hardTurnaroundUnits = units.filter(
    (u) => UNITS[u.type].kind === 'process' && u.status === 'HARD_TURNAROUND'
  );
  const isFlaring = lastReport.flaredTons > 0.1;
  const isThrottled =
    utilities.throttleFactor < 0.99 &&
    units.some((u) => UNITS[u.type].kind === 'process' && u.status === 'RUNNING');
  const isOverQuota = perks.epaRegulationUnlocked && emissions.dailyOverageCo2 > 0.05;
  const hasInsolvencyRisk = state.cash < 0 || state.negativeCashDays > 0;
  const overdraftDayCount = Math.min(
    BANKRUPTCY_NEGATIVE_DAYS,
    state.cash < 0 ? state.negativeCashDays + 1 : state.negativeCashDays
  );
  const activeDisaster = state.disaster?.active ?? null;
  const disasterUnit = activeDisaster
    ? units.find((u) => u.id === activeDisaster.unitId) ?? null
    : null;
  const hasAlerts =
    !!activeDisaster ||
    hasInsolvencyRisk ||
    isOverQuota ||
    isFlaring ||
    hardTurnaroundUnits.length > 0 ||
    isThrottled;

  // Auto-close warning help popover if its underlying warning clears
  useEffect(() => {
    if (!openWarningHelp) return;
    if (
      (openWarningHelp === 'insolvency' && !hasInsolvencyRisk) ||
      (openWarningHelp === 'emissions' && !isOverQuota) ||
      (openWarningHelp === 'flaring' && !isFlaring) ||
      (openWarningHelp === 'turnaround' && hardTurnaroundUnits.length === 0) ||
      (openWarningHelp === 'utility' && !isThrottled)
    ) {
      setOpenWarningHelp(null);
    }
  }, [
    openWarningHelp,
    hasInsolvencyRisk,
    isOverQuota,
    isFlaring,
    hardTurnaroundUnits.length,
    isThrottled,
  ]);

  // Outside click and Escape key close the open warning help popover
  useEffect(() => {
    if (!openWarningHelp) return;
    const onMouseDown = (e: MouseEvent) => {
      if (warningBarRef.current && !warningBarRef.current.contains(e.target as Node)) {
        setOpenWarningHelp(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenWarningHelp(null);
      }
    };
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [openWarningHelp]);

  const handleToggleWarningHelp = (
    key: WarningHelpKey,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.stopPropagation();
    if (openWarningHelp === key) {
      setOpenWarningHelp(null);
      return;
    }
    const barRect = warningBarRef.current?.getBoundingClientRect();
    const btnRect = e.currentTarget.getBoundingClientRect();
    const popoverWidth = Math.min(344, window.innerWidth - 24);
    if (barRect) {
      const rawLeft = btnRect.left - barRect.left - 24;
      const clamped = Math.max(8, Math.min(barRect.width - popoverWidth - 8, rawLeft));
      setPopoverLeft(Math.round(clamped));
    } else {
      setPopoverLeft(12);
    }
    setOpenWarningHelp(key);
  };

  // Hide strip at Lv 1-3 when prices are fixed, EPA not active, and no alerts are active
  if (!perks.spotVolatilityUnlocked && !perks.epaRegulationUnlocked && !hasAlerts) {
    return null;
  }

  // Only scroll commodities unlocked at or below current player level
  const unlockedCommodities = COMMODITY_ORDER.filter(
    (id) => COMMODITIES[id].unlockLevel <= expInfo.level
  );

  const tickerItems = unlockedCommodities.map((id) => {
    const cur = market.prices[id] ?? COMMODITIES[id].basePrice;
    const prev = market.prevPrices[id] ?? cur;
    const diff = cur - prev;
    const pct = prev > 0 ? (diff / prev) * 100 : 0;
    const unitLabel = COMMODITIES[id].unitLabel;
    return {
      id,
      name: t.commodities[id],
      price: cur,
      unitLabel,
      diff,
      pct,
    };
  });

  const gauge = Math.max(0, Math.min(100, epa.carbonGauge));
  const epaCritical = gauge >= 85;
  const epaRisk = gauge >= EPA_AUDIT_THRESHOLD && !epaCritical;
  const epaStatusText = epaCritical
    ? t.epaStatusCritical
    : isOverQuota
      ? t.epaStatusOverQuota
      : epaRisk
        ? t.epaStatusRisk
        : t.epaStatusClean;
  const epaTextColor =
    epaCritical || isOverQuota
      ? 'text-rose-400'
      : epaRisk
        ? 'text-amber-300'
        : 'text-emerald-400';
  const epaBarColor =
    epaCritical || isOverQuota
      ? 'bg-rose-500'
      : epaRisk
        ? 'bg-amber-400'
        : 'bg-emerald-400';
  const decayInfo = perks.epaRegulationUnlocked
    ? getEpaCleanDecayRate(state.units, state.research)
    : null;

  const renderHelpButton = (
    key: WarningHelpKey,
    accentClass: string,
    activeClass: string
  ) => {
    const isActive = openWarningHelp === key;
    return (
      <button
        type="button"
        onClick={(e) => handleToggleWarningHelp(key, e)}
        title={t.warningHelpBtnTitle}
        aria-label={t.warningHelpBtnTitle}
        aria-expanded={isActive}
        className={`w-5 h-5 flex items-center justify-center border font-mono text-[11px] font-bold leading-none transition-colors cursor-pointer shrink-0 ${
          isActive ? activeClass : accentClass
        }`}
      >
        ?
      </button>
    );
  };

  const renderWarningDiagnosticPopover = () => {
    if (!openWarningHelp) return null;
    const copy = t.warningHelp[openWarningHelp];

    const accentMap: Record<
      WarningHelpKey,
      { border: string; title: string; num: string; icon: React.ReactNode }
    > = {
      utility: {
        border: 'border-amber-500/80',
        title: 'text-amber-300',
        num: 'text-amber-400',
        icon: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />,
      },
      flaring: {
        border: 'border-orange-500/80',
        title: 'text-orange-300',
        num: 'text-orange-400',
        icon: <Flame className="w-4 h-4 text-orange-400 shrink-0" />,
      },
      turnaround: {
        border: 'border-rose-500/80',
        title: 'text-rose-300',
        num: 'text-rose-400',
        icon: <Wrench className="w-4 h-4 text-rose-400 shrink-0" />,
      },
      insolvency: {
        border: 'border-red-500/85',
        title: 'text-red-300',
        num: 'text-red-400',
        icon: <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />,
      },
      emissions: {
        border: 'border-rose-500/80',
        title: 'text-rose-300',
        num: 'text-emerald-400',
        icon: <Wind className="w-4 h-4 text-rose-400 shrink-0" />,
      },
    };
    const style = accentMap[openWarningHelp];

    const utilityRows = [
      { key: 'steam', label: t.steam, sup: Math.round(utilities.steamSupplied), req: Math.round(utilities.steamRequired) },
      { key: 'power', label: t.power, sup: Math.round(utilities.powerSupplied), req: Math.round(utilities.powerRequired) },
      { key: 'cw', label: t.cw, sup: Math.round(utilities.cwSupplied), req: Math.round(utilities.cwRequired) },
    ];

    const flaredEntries = (
      Object.entries(lastReport.flaredByCommodity) as Array<[CommodityId, number]>
    )
      .filter(([, tons]) => tons > 0.05)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);

    return (
      <div
        role="dialog"
        aria-label={copy.title}
        style={{ left: popoverLeft }}
        className={`absolute top-full mt-1 w-[336px] max-w-[calc(100vw-24px)] bg-slate-950/98 border ${style.border} shadow-2xl z-50 text-xs font-sans`}
      >
        {/* Header */}
        <div className="px-3 py-2 bg-slate-900/85 border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {style.icon}
            <span className={`font-display font-bold text-xs truncate ${style.title}`}>
              {copy.title}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOpenWarningHelp(null)}
            aria-label={t.guideDismiss}
            className="p-0.5 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-3 space-y-2.5">
          <p className="text-[11px] text-slate-300 leading-snug">{copy.summary}</p>

          {/* Live Cause Telemetry */}
          <div className="pt-2 border-t border-slate-800 space-y-1.5">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {t.warningHelpCauseLabel}
            </div>

            {openWarningHelp === 'utility' && (
              <div className="space-y-1 font-mono text-[11px] tabular-nums">
                {utilityRows.map((row) => {
                  const deficit = row.req - row.sup;
                  const isShort = deficit > 0;
                  return (
                    <div key={row.key} className="flex items-center justify-between gap-2">
                      <span className="text-slate-400">{row.label}</span>
                      <span className={isShort ? 'text-amber-300 font-bold' : 'text-emerald-400'}>
                        {row.sup} / {row.req}
                      </span>
                      <span
                        className={`text-[10px] font-bold w-16 text-right ${
                          isShort ? 'text-rose-400' : 'text-emerald-400'
                        }`}
                      >
                        {isShort ? `−${deficit} ${t.warningHelpShortLabel}` : t.warningHelpOkLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {openWarningHelp === 'flaring' && (
              <div className="space-y-1 font-mono text-[11px] tabular-nums">
                <div className="flex items-center justify-between text-orange-300 font-bold">
                  <span>{t.warningHelpFlaredItemsLabel}</span>
                  <span>
                    {lastReport.flaredTons.toFixed(1)} t/d · −${lastReport.flaringPenalty.toLocaleString()}/d
                  </span>
                </div>
                {flaredEntries.map(([cid, tons]) => (
                  <div key={cid} className="flex items-center justify-between text-slate-300 pl-2">
                    <span>{t.commodities[cid]}</span>
                    <span className="text-rose-300">{tons.toFixed(1)} t/d</span>
                  </div>
                ))}
              </div>
            )}

            {openWarningHelp === 'turnaround' && (
              <div className="space-y-1 font-mono text-[11px] tabular-nums">
                <div className="text-slate-400 text-[10px]">{t.warningHelpOfflineUnitsLabel}:</div>
                {hardTurnaroundUnits.slice(0, 4).map((u) => (
                  <div key={u.id} className="flex items-center justify-between text-rose-300">
                    <span className="font-semibold truncate">
                      {t.units[u.type].short} (LV {u.level || 1})
                    </span>
                    <span className="text-slate-300 shrink-0">
                      {Math.max(1, u.turnaroundDaysLeft)} {t.daysLeftLabel}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {openWarningHelp === 'insolvency' && (
              <div className="space-y-1 font-mono text-[11px] tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{t.warningHelpCashLabel}</span>
                  <span className="text-red-400 font-bold">
                    ${Math.round(state.cash).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{t.warningHelpDailyNetLabel}</span>
                  <span
                    className={
                      lastReport.netCashflow >= 0
                        ? 'text-emerald-400 font-bold'
                        : 'text-rose-400 font-bold'
                    }
                  >
                    {lastReport.netCashflow >= 0 ? '+' : ''}$
                    {Math.round(lastReport.netCashflow).toLocaleString()}/d
                  </span>
                </div>
              </div>
            )}

            {openWarningHelp === 'emissions' && (
              <div className="space-y-1 font-mono text-[11px] tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{t.epaFossilCo2Label}</span>
                  <span className="text-slate-200">+{emissions.dailyFossilCo2.toFixed(1)} t/d</span>
                </div>
                {emissions.dailyFlaringCo2 > 0.05 && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">{t.epaFlaringCo2Label}</span>
                    <span className="text-orange-300">+{emissions.dailyFlaringCo2.toFixed(1)} t/d</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{t.epaAbatementLabel}</span>
                  <span className="text-emerald-400">−{emissions.dailyAbatementCo2.toFixed(1)} t/d</span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
                  <span className="text-slate-300 font-semibold">{t.epaNetCo2Label} / {t.epaQuotaLabel}</span>
                  <span className="text-rose-300 font-bold">
                    {emissions.dailyNetCo2.toFixed(1)} / {Math.round(emissions.dailyQuotaCo2)} t/d
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{t.epaOverageLabel}</span>
                  <span className="text-rose-400 font-bold">+{emissions.dailyOverageCo2.toFixed(1)} t/d</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{t.epaEscalationLabel}</span>
                  <span className="text-amber-300 font-bold">×{emissions.fineEscalationMult.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">{t.epaDailyFineLabel}</span>
                  <span className="text-rose-400 font-bold">
                    −${emissions.projectedOverageFine.toLocaleString()}/d
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Actionable Fix Steps */}
          <div className="pt-2 border-t border-slate-800 space-y-1.5">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {t.warningHelpFixLabel}
            </div>
            <ol className="space-y-1.5">
              {copy.steps.map((step, idx) => (
                <li key={idx} className="text-[11px] text-slate-200 leading-snug flex gap-2">
                  <span className={`font-mono font-bold shrink-0 ${style.num}`}>{idx + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative z-20 shrink-0">
      {/* Scrolling Commodity Spot Price Ticker Strip (Unlocks at Lv 4) + Inline EPA Carbon Compliance Widget (Lv 15+) */}
      {(perks.spotVolatilityUnlocked || perks.epaRegulationUnlocked) && (
        <div
          data-tutorial-target="market-ticker"
          onClick={() => {
            if (onOpenMarket) onOpenMarket();
          }}
          className={`relative h-7 bg-slate-900 border-b border-slate-800 flex items-center ${
            onOpenMarket ? 'cursor-pointer' : ''
          }`}
        >
          {/* Inline EPA Carbon Quota & Pollution Gauge (Active at Level 15+) */}
          {perks.epaRegulationUnlocked && (
            <div
              className="relative h-full shrink-0 border-r border-slate-800"
              onClick={(e) => e.stopPropagation()}
              onMouseEnter={() => setShowEpaPopover(true)}
              onMouseLeave={() => setShowEpaPopover(false)}
            >
              <button
                type="button"
                data-tutorial-target="epa-gauge"
                onClick={() => {
                  setShowEpaPopover((v) => !v);
                  if (onEpaGaugeClick) onEpaGaugeClick();
                }}
                className="flex items-center gap-2 px-3 h-full bg-slate-950/75 hover:bg-slate-950 font-mono text-[11px] tabular-nums transition-colors cursor-pointer whitespace-nowrap"
              >
                {epaCritical || isOverQuota || epaRisk ? (
                  <ShieldAlert className={`w-3.5 h-3.5 shrink-0 ${epaTextColor}`} />
                ) : (
                  <Leaf className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                )}
                <span className="text-slate-400">CO₂</span>
                <span className={`font-bold ${isOverQuota ? 'text-rose-400' : 'text-emerald-300'}`}>
                  {Math.round(emissions.dailyNetCo2)}/{Math.round(emissions.dailyQuotaCo2)}t
                </span>
                <span className="text-slate-600">|</span>
                <span className="text-slate-400 hidden sm:inline">{t.epaGaugeLabel}</span>
                <span className={`font-bold ${epaTextColor}`}>{Math.round(gauge)}%</span>
                <div className="w-10 h-1.5 bg-slate-800 overflow-hidden shrink-0 hidden md:block">
                  <div
                    className={`h-full origin-left ${epaBarColor}`}
                    style={{ transform: `scaleX(${Math.max(gauge > 0 ? 0.04 : 0, gauge / 100)})` }}
                  />
                </div>
                <span className={`text-[10px] font-bold ${epaTextColor}`}>{epaStatusText}</span>
                {isOverQuota && emissions.fineEscalationMult > 1.01 && (
                  <span className="px-1 py-0.25 bg-rose-500/20 border border-rose-500/50 text-rose-300 text-[9px] font-bold">
                    ×{emissions.fineEscalationMult.toFixed(2)}
                  </span>
                )}
              </button>

              {showEpaPopover && decayInfo && (
                <div className="absolute left-0 top-full mt-1 w-84 bg-slate-950 border border-slate-700 shadow-2xl p-3 z-50 text-xs">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                    <span className="font-display font-bold text-slate-100">{t.epaPopoverTitle}</span>
                    <span className={`font-mono font-bold tabular-nums ${epaTextColor}`}>
                      {epaStatusText} · {gauge.toFixed(1)}%
                    </span>
                  </div>

                  {/* Daily Carbon Quota Breakdown */}
                  <div className="space-y-1 font-mono text-[11px] tabular-nums pb-2 mb-2 border-b border-slate-800">
                    <div className="flex justify-between">
                      <span className="text-slate-400">{t.epaFossilCo2Label}</span>
                      <span className="text-slate-200">+{emissions.dailyFossilCo2.toFixed(1)} t/d</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">{t.epaFlaringCo2Label}</span>
                      <span className={emissions.dailyFlaringCo2 > 0.05 ? 'text-orange-300 font-semibold' : 'text-slate-500'}>
                        +{emissions.dailyFlaringCo2.toFixed(1)} t/d
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">{t.epaAbatementLabel}</span>
                      <span className="text-emerald-400 font-semibold">
                        −{emissions.dailyAbatementCo2.toFixed(1)} t/d
                      </span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-slate-800/70">
                      <span className="text-slate-300 font-semibold">{t.epaNetCo2Label} / {t.epaQuotaLabel}</span>
                      <span className={isOverQuota ? 'text-rose-400 font-bold' : 'text-emerald-300 font-bold'}>
                        {emissions.dailyNetCo2.toFixed(1)} / {Math.round(emissions.dailyQuotaCo2)} t/d
                      </span>
                    </div>
                    {isOverQuota && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-rose-300">{t.epaOverageLabel}</span>
                          <span className="text-rose-400 font-bold">
                            +{emissions.dailyOverageCo2.toFixed(1)} t/d
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">{t.epaEscalationLabel}</span>
                          <span className="text-amber-300 font-bold">
                            ×{emissions.fineEscalationMult.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">{t.epaDailyFineLabel}</span>
                          <span className="text-rose-400 font-bold">
                            −${emissions.projectedOverageFine.toLocaleString()}/d
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  {/* 15-Day Audit & Decay Breakdown */}
                  <div className="space-y-1.5 font-mono text-[11px] tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-slate-400">{t.epaNextAuditLabel}</span>
                      <span className="text-slate-100 font-bold">
                        {epa.daysUntilAudit} {t.daysLeftLabel}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">{t.epaDailyDecayLabel}</span>
                      <span className="text-emerald-400 font-bold">
                        −{decayInfo.totalDecay.toFixed(1)}%/d
                      </span>
                    </div>
                    <div className="pl-2 space-y-0.5 text-[10px] text-slate-400 border-l border-slate-800">
                      <div className="flex justify-between">
                        <span>{t.epaDecayCleanBase}</span>
                        <span>−{decayInfo.baseDecay}/d</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{t.epaDecayGreenUnits}</span>
                        <span className={decayInfo.greenDecay > 0 ? 'text-emerald-300' : ''}>
                          −{decayInfo.greenDecay}/d
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>{t.epaDecayTrees}</span>
                        <span className={decayInfo.treeDecay > 0 ? 'text-emerald-300' : ''}>
                          −{decayInfo.treeDecay.toFixed(1)}/d
                        </span>
                      </div>
                      {decayInfo.researchDecay > 0 && (
                        <div className="flex justify-between">
                          <span>{t.epaDecayResearch}</span>
                          <span className="text-cyan-300">−{decayInfo.researchDecay}/d</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-1.5 mt-1.5 border-t border-slate-800 flex justify-between">
                      <span className="text-slate-400">{t.epaCleanAuditsLabel}</span>
                      <span className="text-emerald-300 font-bold">
                        {state.achievements.cleanAuditStreak}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">{t.epaTotalFinesLabel}</span>
                      <span className={epa.totalFinesPaid > 0 ? 'text-rose-400 font-bold' : 'text-slate-400'}>
                        ${epa.totalFinesPaid.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-slate-800 space-y-1 text-[10px] text-slate-400 leading-snug">
                    <p>{t.epaThresholdNote}</p>
                    <p className="text-amber-300/90">{t.epaCriticalNote}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeEvent && (
            <div
              className={`flex items-center gap-1.5 px-3 h-full border-r font-mono text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                activeEvent.id === 'market_crash'
                  ? 'bg-rose-600/25 border-rose-500/60 text-rose-200'
                  : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
              }`}
            >
              <Radio
                className={`w-3.5 h-3.5 shrink-0 ${
                  activeEvent.id === 'market_crash' ? 'text-rose-400' : 'text-amber-400'
                }`}
              />
              <span>{t.events[activeEvent.id]?.name ?? activeEvent.id}</span>
              <span
                className={`tabular-nums ${
                  activeEvent.id === 'market_crash' ? 'text-rose-300' : 'text-amber-400/80'
                }`}
              >
                ({activeEvent.daysLeft}d)
              </span>
            </div>
          )}

          <div className="flex-1 overflow-hidden relative">
            <div className="animate-ticker flex items-center gap-6 px-4 font-mono text-[11px] tabular-nums">
              {[...tickerItems, ...tickerItems].map((item, idx) => {
                const up = item.diff > 0.05;
                const down = item.diff < -0.05;
                return (
                  <div key={`${item.id}-${idx}`} className="flex items-center gap-1.5 whitespace-nowrap">
                    <span
                      className="inline-block w-2 h-2 shrink-0"
                      style={{ backgroundColor: COMMODITIES[item.id].color }}
                    />
                    <span className="text-slate-300 font-medium">{item.name}</span>
                    <span className="text-slate-100 font-bold">
                      ${item.price.toFixed(0)}/{item.unitLabel}
                    </span>
                    <span
                      className={
                        up ? 'text-emerald-400' : down ? 'text-rose-400' : 'text-slate-500'
                      }
                    >
                      {up ? '+' : ''}
                      {item.pct.toFixed(1)}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Urgent Dynamic Disaster Alert Banner (Level 10+) */}
      {activeDisaster && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 px-3 py-1.5 border-b font-mono text-xs ${
            activeDisaster.status === 'ACTIVE'
              ? 'bg-rose-950/95 border-rose-500/70 text-rose-100'
              : activeDisaster.status === 'SHUTDOWN'
                ? 'bg-amber-950/95 border-amber-500/70 text-amber-100'
                : 'bg-sky-950/95 border-sky-500/60 text-sky-100'
          }`}
        >
          <button
            type="button"
            onClick={() => onFocusDisasterUnit(activeDisaster.unitId)}
            className="flex flex-wrap items-center gap-2 text-left hover:underline underline-offset-2 cursor-pointer"
          >
            {activeDisaster.status === 'REPAIRING' ? (
              <Wrench className="w-4 h-4 text-sky-400 shrink-0" />
            ) : activeDisaster.status === 'SHUTDOWN' ? (
              <PowerOff className="w-4 h-4 text-amber-400 shrink-0" />
            ) : activeDisaster.kind === 'mini_fire' ? (
              <Flame className="w-4 h-4 text-orange-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span
              className={`font-bold uppercase tracking-wide ${
                activeDisaster.status === 'ACTIVE'
                  ? 'text-rose-300'
                  : activeDisaster.status === 'SHUTDOWN'
                    ? 'text-amber-300'
                    : 'text-sky-300'
              }`}
            >
              {t.disasterBannerPrefix}:
            </span>
            <span className="font-bold text-white">
              {t.disasterKinds[activeDisaster.kind].name}
            </span>
            {disasterUnit && (
              <span className="text-amber-300 font-semibold">
                [{t.units[disasterUnit.type].short}]
              </span>
            )}
            {activeDisaster.status === 'ACTIVE' && (
              <span className="text-rose-200/90 hidden lg:inline tabular-nums">
                · −${DISASTER_BASE_CONFIG[activeDisaster.kind].dailyPenalty.toLocaleString()}/d · −
                {Math.round(DISASTER_BASE_CONFIG[activeDisaster.kind].dailyStockLossRatio * 100)}% {t.disasterStockLossLabel}
                {(activeDisaster.totalStockLostTons ?? 0) > 0.5
                  ? ` (−${Math.round(activeDisaster.totalStockLostTons!)}t)`
                  : ''}
              </span>
            )}
            {activeDisaster.status === 'SHUTDOWN' && (
              <span className="text-amber-200/90 hidden md:inline">
                · {t.disasterNeedRepairNote}
              </span>
            )}
            {activeDisaster.status === 'REPAIRING' && (
              <span className="text-sky-200/90 hidden md:inline">
                · {t.disasterKinds[activeDisaster.kind].effect}
              </span>
            )}
          </button>

          <div className="flex items-center gap-2 shrink-0 tabular-nums">
            {activeDisaster.status === 'ACTIVE' ? (
              <>
                <span className="text-[11px] font-bold text-amber-300 whitespace-nowrap">
                  {activeDisaster.daysUntilEscalate} {t.disasterEscalateCountdown}
                </span>
                <button
                  type="button"
                  onClick={onShutdownDisaster}
                  className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400 text-amber-200 font-display font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <PowerOff className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.disasterShutdownBtn}</span>
                </button>
                <button
                  type="button"
                  data-tutorial-target="disaster-dispatch-btn"
                  onClick={onDispatchDisaster}
                  className="px-2.5 py-1 bg-rose-500 hover:bg-rose-400 border border-rose-300 text-slate-950 font-display font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Wrench className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {t.disasterDispatchBtn} (${activeDisaster.dispatchCost.toLocaleString()})
                  </span>
                </button>
              </>
            ) : activeDisaster.status === 'SHUTDOWN' ? (
              <>
                <span className="px-2 py-0.5 bg-amber-500/20 border border-amber-400/70 text-amber-200 font-bold text-[11px] whitespace-nowrap">
                  {t.disasterShutdownTag}
                </span>
                <button
                  type="button"
                  data-tutorial-target="disaster-dispatch-btn"
                  onClick={onDispatchDisaster}
                  className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 border border-amber-200 text-slate-950 font-display font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Wrench className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {t.disasterDispatchBtn} (${activeDisaster.dispatchCost.toLocaleString()})
                  </span>
                </button>
              </>
            ) : (
              <span className="px-2.5 py-0.5 bg-sky-500/20 border border-sky-400/60 text-sky-200 font-bold text-[11px] whitespace-nowrap">
                {t.disasterRepairingTag} · {activeDisaster.repairDaysLeft} {t.daysLeftLabel}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Operational Warning Banners (Insolvency / Emissions Over Quota / Flaring / Hard Turnaround / Utility Deficit) with Inline "?" Diagnostics */}
      {(hasInsolvencyRisk || isOverQuota || isFlaring || hardTurnaroundUnits.length > 0 || isThrottled) && (
        <div
          ref={warningBarRef}
          className="relative flex flex-wrap items-center gap-x-5 gap-y-1 px-3 py-1.5 bg-slate-950/95 border-b border-slate-800 text-xs font-mono"
        >
          {hasInsolvencyRisk && (
            <div className="flex items-center gap-2 text-red-400 font-bold tabular-nums">
              <ShieldAlert className="w-4 h-4 text-red-500 shrink-0" />
              <span>
                {t.insolvencyBanner}: {overdraftDayCount}/{BANKRUPTCY_NEGATIVE_DAYS}d
              </span>
              {renderHelpButton(
                'insolvency',
                'bg-slate-900 border-red-500/60 text-red-300 hover:bg-red-500/20 hover:border-red-400',
                'bg-red-500 border-red-300 text-slate-950'
              )}
            </div>
          )}

          {isOverQuota && (
            <div className="flex items-center gap-2 text-rose-300 font-semibold tabular-nums">
              <Wind className="w-4 h-4 text-rose-400 shrink-0" />
              <span>
                {t.emissionsBanner}:{' '}
                <span className="text-rose-400 font-bold">
                  +{emissions.dailyOverageCo2.toFixed(1)}t (−${emissions.projectedOverageFine.toLocaleString()}/d · ×{emissions.fineEscalationMult.toFixed(2)})
                </span>
              </span>
              {renderHelpButton(
                'emissions',
                'bg-slate-900 border-rose-500/60 text-rose-300 hover:bg-rose-500/20 hover:border-rose-400',
                'bg-rose-500 border-rose-300 text-slate-950'
              )}
            </div>
          )}

          {isFlaring && (
            <div className="flex items-center gap-2 text-red-300 font-semibold">
              <Flame className="w-4 h-4 text-orange-500 shrink-0" />
              <span>
                {t.flaringBanner}:{' '}
                <span className="text-orange-300 tabular-nums">
                  {lastReport.flaredTons.toFixed(1)} t (-${lastReport.flaringPenalty.toLocaleString()})
                </span>
              </span>
              {renderHelpButton(
                'flaring',
                'bg-slate-900 border-orange-500/60 text-orange-300 hover:bg-orange-500/20 hover:border-orange-400',
                'bg-orange-400 border-orange-200 text-slate-950'
              )}
            </div>
          )}

          {hardTurnaroundUnits.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSelectHardTurnaroundUnit(hardTurnaroundUnits[0].id)}
                className="flex items-center gap-2 text-rose-300 hover:text-rose-200 underline underline-offset-2 font-semibold cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5 text-red-500 shrink-0" />
                <span>
                  {t.turnaroundBanner} ({hardTurnaroundUnits.length})
                </span>
              </button>
              {renderHelpButton(
                'turnaround',
                'bg-slate-900 border-rose-500/60 text-rose-300 hover:bg-rose-500/20 hover:border-rose-400',
                'bg-rose-400 border-rose-200 text-slate-950'
              )}
            </div>
          )}

          {isThrottled && (
            <div className="flex items-center gap-2 text-amber-300 font-semibold">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>
                {t.throttleBanner}:{' '}
                <span className="tabular-nums">{Math.round(utilities.throttleFactor * 100)}%</span>
              </span>
              {renderHelpButton(
                'utility',
                'bg-slate-900 border-amber-500/60 text-amber-300 hover:bg-amber-500/20 hover:border-amber-400',
                'bg-amber-400 border-amber-200 text-slate-950'
              )}
            </div>
          )}

          {renderWarningDiagnosticPopover()}
        </div>
      )}
    </div>
  );
};
