import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Check, Lock, Search, X } from 'lucide-react';
import { Translations } from '../game/i18n';
import { getExpLevelInfo, getMissingPrerequisites, getUnitOutputMultiplier } from '../game/simulation';
import { getSpriteAtlas } from '../game/sprites';
import {
  COMMODITIES,
  COMMODITY_ORDER,
  CommodityCategory,
  CommodityId,
  EraId,
  GameState,
  getEraForLevel,
  UNIT_ORDER,
  UNITS,
  UnitTypeId,
} from '../game/types';

interface EncyclopediaModalProps {
  state: GameState;
  t: Translations;
  initialCommodity?: CommodityId;
  onSelectUnitToBuild: (unitType: UnitTypeId) => void;
  onOpenRoadmapEra: (era: EraId) => void;
  onClose: () => void;
}

const CATEGORY_LIST: Array<CommodityCategory | 'all'> = [
  'all',
  'feedstock',
  'refining',
  'petrochem',
  'fertilizer_specialty',
  'green_tech',
];

export const EncyclopediaModal: React.FC<EncyclopediaModalProps> = ({
  state,
  t,
  initialCommodity,
  onSelectUnitToBuild,
  onOpenRoadmapEra,
  onClose,
}) => {
  const [selected, setSelected] = useState<CommodityId>(initialCommodity ?? 'urea');
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<CommodityCategory | 'all'>('all');

  const atlas = useMemo(() => getSpriteAtlas(), []);
  const levelInfo = useMemo(() => getExpLevelInfo(state.exp), [state.exp]);

  // Pre-index producers & consumers for every commodity
  const recipeIndex = useMemo(() => {
    const producedBy: Record<CommodityId, UnitTypeId[]> = {} as Record<CommodityId, UnitTypeId[]>;
    const consumedBy: Record<CommodityId, UnitTypeId[]> = {} as Record<CommodityId, UnitTypeId[]>;
    for (const c of COMMODITY_ORDER) {
      producedBy[c] = [];
      consumedBy[c] = [];
    }
    for (const id of UNIT_ORDER) {
      const def = UNITS[id];
      if (def.kind !== 'process') continue;
      for (const out of def.outputs) {
        if (!producedBy[out.commodity].includes(id)) {
          producedBy[out.commodity].push(id);
        }
      }
      for (const inp of def.inputs) {
        if (!consumedBy[inp.commodity].includes(id)) {
          consumedBy[inp.commodity].push(id);
        }
      }
    }
    return { producedBy, consumedBy };
  }, []);

  const filteredCommodities = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMMODITY_ORDER.filter((cId) => {
      const def = COMMODITIES[cId];
      if (catFilter !== 'all' && def.category !== catFilter) return false;
      if (!q) return true;
      if (t.commodities[cId].toLowerCase().includes(q)) return true;
      if (cId.replace(/_/g, ' ').includes(q)) return true;
      const relatedUnits = [...recipeIndex.producedBy[cId], ...recipeIndex.consumedBy[cId]];
      return relatedUnits.some(
        (uId) =>
          t.units[uId].name.toLowerCase().includes(q) ||
          t.units[uId].short.toLowerCase().includes(q)
      );
    });
  }, [query, catFilter, t, recipeIndex]);

  const activeDef = COMMODITIES[selected];
  const producers = recipeIndex.producedBy[selected];
  const consumers = recipeIndex.consumedBy[selected];
  const spotPrice = state.market.prices[selected] ?? activeDef.basePrice;
  const lv10Mult = getUnitOutputMultiplier(10);

  const renderUnitRecipeRow = (unitId: UnitTypeId) => {
    const uDef = UNITS[unitId];
    const uText = t.units[unitId];
    const isUnlocked = levelInfo.level >= uDef.unlockLevel;
    const missingPrereqs = getMissingPrerequisites(state, unitId);

    return (
      <div
        key={unitId}
        className="py-3 border-b border-slate-800/80 last:border-b-0 flex flex-col gap-2"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={atlas.icons[unitId]}
              alt={uText.short}
              className="w-10 h-10 shrink-0 object-contain bg-slate-900 border border-slate-800"
              style={{ imageRendering: 'pixelated' }}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-100">{uText.name}</span>
                <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                  {uDef.width}×{uDef.height} · ${(uDef.capEx / 1000).toFixed(0)}k
                </span>
                <span
                  className={`text-[10px] font-mono tabular-nums ${
                    isUnlocked ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {t.encyclopediaUnlockLv} {uDef.unlockLevel}
                </span>
              </div>
              <div className="text-[11px] font-mono text-slate-400 mt-0.5 tabular-nums">
                {uDef.steamReq > 0 || uDef.powerReq > 0 || uDef.cwReq > 0
                  ? `${t.steam} ${uDef.steamReq} · ${t.power} ${uDef.powerReq} · ${t.cw} ${uDef.cwReq}`
                  : uDef.isUtilityGenerator
                    ? `+${uDef.steamSupply} ${t.steam} · +${uDef.powerSupply} ${t.power} · +${uDef.cwSupply} ${t.cw}`
                    : `${t.overheadLabel}: $${uDef.fixedOverhead.toLocaleString()}${t.perDay}`}
              </div>
            </div>
          </div>

          {isUnlocked ? (
            <button
              onClick={() => {
                onSelectUnitToBuild(unitId);
                onClose();
              }}
              className="shrink-0 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors whitespace-nowrap"
            >
              {t.encyclopediaSelectToBuild}
            </button>
          ) : (
            <button
              onClick={() => {
                onClose();
                onOpenRoadmapEra(getEraForLevel(uDef.unlockLevel));
              }}
              className="shrink-0 flex items-center gap-1 px-2 py-1 text-[10px] font-mono font-bold text-amber-300 border border-slate-700 hover:border-amber-500/60 bg-slate-900 whitespace-nowrap"
            >
              <Lock className="w-3 h-3" />
              Lv {uDef.unlockLevel}
            </button>
          )}
        </div>

        {/* Inputs -> Outputs Flow */}
        <div className="flex items-center flex-wrap gap-1.5 text-[11px] font-mono">
          {uDef.inputs.length > 0 ? (
            uDef.inputs.map((inp) => (
              <button
                key={inp.commodity}
                onClick={() => setSelected(inp.commodity)}
                className={`px-1.5 py-0.5 border text-left transition-colors tabular-nums ${
                  inp.commodity === selected
                    ? 'border-amber-400/70 bg-amber-500/15 text-amber-200'
                    : 'border-slate-800 bg-slate-900 text-slate-200 hover:border-slate-600'
                }`}
              >
                <span
                  className="inline-block w-1.5 h-1.5 mr-1 align-middle"
                  style={{ backgroundColor: COMMODITIES[inp.commodity].color }}
                />
                {inp.amount} {COMMODITIES[inp.commodity].unitLabel} {t.commodities[inp.commodity]}
              </button>
            ))
          ) : (
            <span className="text-slate-500 text-[10px] uppercase">{t.utilitiesShortLabel}</span>
          )}

          <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />

          {uDef.outputs.length > 0 ? (
            uDef.outputs.map((out) => (
              <button
                key={out.commodity}
                onClick={() => setSelected(out.commodity)}
                className={`px-1.5 py-0.5 border text-left transition-colors tabular-nums ${
                  out.commodity === selected
                    ? 'border-emerald-400/70 bg-emerald-500/15 text-emerald-200'
                    : 'border-slate-800 bg-slate-900 text-slate-200 hover:border-slate-600'
                }`}
              >
                <span
                  className="inline-block w-1.5 h-1.5 mr-1 align-middle"
                  style={{ backgroundColor: COMMODITIES[out.commodity].color }}
                />
                {out.amount} {COMMODITIES[out.commodity].unitLabel} {t.commodities[out.commodity]}
                <span className="text-slate-400 ml-1">
                  (Lv10: {(out.amount * lv10Mult).toFixed(0)})
                </span>
              </button>
            ))
          ) : (
            <span className="text-emerald-400 text-[11px]">
              +{uDef.steamSupply} {t.steam} / +{uDef.powerSupply} {t.power} / +{uDef.cwSupply} {t.cw}
            </span>
          )}
        </div>

        {/* Prerequisites */}
        {uDef.requiresUnits && uDef.requiresUnits.length > 0 && (
          <div className="flex items-center flex-wrap gap-2 text-[10px] font-mono">
            <span className="text-slate-500 uppercase">{t.encyclopediaRequires}:</span>
            {uDef.requiresUnits.map((reqId) => {
              const met = !missingPrereqs.includes(reqId);
              return (
                <span
                  key={reqId}
                  className={`inline-flex items-center gap-1 ${
                    met ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {met && <Check className="w-3 h-3" />}
                  {t.units[reqId].short}
                </span>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl h-[80vh] max-h-[680px] bg-slate-950 border border-slate-700 shadow-2xl flex flex-col overflow-hidden text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-900/70">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold tracking-wide uppercase">{t.encyclopediaTitle}</h2>
            <span className="text-[11px] font-mono text-slate-400 tabular-nums">
              ({COMMODITY_ORDER.length})
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-100 transition-colors"
            title={t.levelCloseBtn}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body: 2-column datasheet */}
        <div className="flex-1 flex min-h-0">
          {/* Left Index */}
          <div className="w-64 shrink-0 border-r border-slate-800 flex flex-col min-h-0 bg-slate-900/35">
            <div className="p-2.5 border-b border-slate-800 space-y-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.encyclopediaSearchPlaceholder}
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-slate-950 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>
              <div className="flex flex-wrap gap-1">
                {CATEGORY_LIST.map((cat) => {
                  const active = catFilter === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setCatFilter(cat)}
                      className={`px-2 py-0.5 text-[10px] font-semibold border transition-colors ${
                        active
                          ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {cat === 'all' ? t.encyclopediaAllCategories : t.commodityCategories[cat]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60">
              {filteredCommodities.length === 0 ? (
                <div className="p-4 text-xs text-slate-500">{t.encyclopediaNoMatches}</div>
              ) : (
                filteredCommodities.map((cId) => {
                  const def = COMMODITIES[cId];
                  const isSel = cId === selected;
                  const price = state.market.prices[cId] ?? def.basePrice;
                  const unlocked = levelInfo.level >= def.unlockLevel;
                  return (
                    <button
                      key={cId}
                      onClick={() => setSelected(cId)}
                      className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 transition-colors ${
                        isSel
                          ? 'bg-slate-800/90 border-l-2 border-l-amber-400'
                          : 'hover:bg-slate-900/80 border-l-2 border-l-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2 h-2 shrink-0"
                          style={{ backgroundColor: def.color }}
                        />
                        <span
                          className={`text-xs truncate ${
                            isSel ? 'font-bold text-slate-100' : 'text-slate-300'
                          }`}
                        >
                          {t.commodities[cId]}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 font-mono text-[10px] tabular-nums">
                        <span className="text-slate-300">${Math.round(price)}</span>
                        <span className={unlocked ? 'text-slate-500' : 'text-amber-500'}>
                          L{def.unlockLevel}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Datasheet */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Selected Chemical Header */}
            <div className="pb-4 border-b border-slate-800 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3 h-3 shrink-0"
                    style={{ backgroundColor: activeDef.color }}
                  />
                  <h3 className="text-base font-bold text-slate-50">
                    {t.commodities[selected]}
                  </h3>
                  <span className="text-[11px] font-mono text-slate-400">
                    {t.commodityCategories[activeDef.category]}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-4 text-[11px] font-mono text-slate-400 tabular-nums">
                  <span>
                    {t.encyclopediaUnlockLv} {activeDef.unlockLevel}
                  </span>
                  <span>
                    {t.baseRangeLabel}: ${activeDef.basePrice}/{activeDef.unitLabel} ($
                    {activeDef.minPrice}–${activeDef.maxPrice})
                  </span>
                </div>
              </div>

              <div className="text-right font-mono tabular-nums">
                <div className="text-[10px] uppercase text-slate-500">{t.encyclopediaSpotPrice}</div>
                <div className="text-lg font-bold text-emerald-400">
                  ${Math.round(spotPrice)}
                  <span className="text-xs text-slate-400 font-normal">/{activeDef.unitLabel}</span>
                </div>
              </div>
            </div>

            {/* Produced By */}
            <section>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 pb-2 border-b border-slate-800">
                {t.encyclopediaProducedBy}
              </div>
              {selected === 'crude_oil' || selected === 'natural_gas' ? (
                <div className="py-3 text-xs text-slate-300 flex items-center justify-between gap-3">
                  <span>{t.encyclopediaFeedstockSource}</span>
                  <button
                    onClick={() => {
                      onSelectUnitToBuild('intake');
                      onClose();
                    }}
                    className="px-2.5 py-1 text-[11px] font-bold uppercase bg-amber-500 hover:bg-amber-400 text-slate-950 whitespace-nowrap"
                  >
                    {t.encyclopediaSelectToBuild}
                  </button>
                </div>
              ) : producers.length > 0 ? (
                <div>{producers.map(renderUnitRecipeRow)}</div>
              ) : (
                <div className="py-3 text-xs text-slate-500">—</div>
              )}
            </section>

            {/* Consumed By */}
            <section>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 pb-2 border-b border-slate-800">
                {t.encyclopediaConsumedBy}
              </div>
              {consumers.length > 0 ? (
                <div>{consumers.map(renderUnitRecipeRow)}</div>
              ) : (
                <div className="py-3 text-xs text-slate-400">{t.encyclopediaEndProduct}</div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
