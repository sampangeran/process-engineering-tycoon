import React, { useState } from 'react';
import { Award, Check, Lock, Palette, Sparkles, Trophy, X } from 'lucide-react';
import { Translations } from '../game/i18n';
import { getAchievementProgress, isSkinUnlocked, isUnitUnlocked } from '../game/simulation';
import { SpriteAtlas } from '../game/sprites';
import {
  ACHIEVEMENT_ORDER,
  ACHIEVEMENTS,
  AchievementCategory,
  AchievementTier,
  BUILDING_SKIN_ORDER,
  BUILDING_SKINS,
  BuildingSkinId,
  DAYS_PER_YEAR,
  GameState,
  MILESTONE_PROP_ORDER,
  PropTypeId,
  UNITS,
} from '../game/types';

interface AchievementBadgeSvgProps {
  tier: AchievementTier;
  category: AchievementCategory;
  unlocked: boolean;
  size?: number;
}

const TIER_PALETTE: Record<
  AchievementTier,
  {
    outerStroke: string;
    rimLight: string;
    rimDark: string;
    faceTop: string;
    faceBottom: string;
    emblem: string;
    textClass: string;
    borderClass: string;
    bgClass: string;
  }
> = {
  bronze: {
    outerStroke: '#92400e',
    rimLight: '#f59e0b',
    rimDark: '#78350f',
    faceTop: '#b45309',
    faceBottom: '#451a03',
    emblem: '#fde68a',
    textClass: 'text-amber-400',
    borderClass: 'border-amber-600/50',
    bgClass: 'bg-amber-950/25',
  },
  silver: {
    outerStroke: '#64748b',
    rimLight: '#f8fafc',
    rimDark: '#475569',
    faceTop: '#cbd5e1',
    faceBottom: '#334155',
    emblem: '#ffffff',
    textClass: 'text-slate-200',
    borderClass: 'border-slate-400/50',
    bgClass: 'bg-slate-800/40',
  },
  gold: {
    outerStroke: '#b45309',
    rimLight: '#fef08a',
    rimDark: '#a16207',
    faceTop: '#f59e0b',
    faceBottom: '#713f12',
    emblem: '#fefce8',
    textClass: 'text-yellow-300',
    borderClass: 'border-yellow-500/55',
    bgClass: 'bg-yellow-950/25',
  },
  platinum: {
    outerStroke: '#0284c7',
    rimLight: '#e0f2fe',
    rimDark: '#0369a1',
    faceTop: '#38bdf8',
    faceBottom: '#0c4a6e',
    emblem: '#f0f9ff',
    textClass: 'text-cyan-300',
    borderClass: 'border-cyan-400/60',
    bgClass: 'bg-cyan-950/30',
  },
};

export const AchievementBadgeSvg: React.FC<AchievementBadgeSvgProps> = ({
  tier,
  category,
  unlocked,
  size = 44,
}) => {
  const pal = TIER_PALETTE[tier];
  const gradId = `badge-${tier}-${category}-${unlocked ? 'on' : 'off'}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className="shrink-0"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${gradId}-rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={unlocked ? pal.rimLight : '#475569'} />
          <stop offset="100%" stopColor={unlocked ? pal.rimDark : '#1e293b'} />
        </linearGradient>
        <linearGradient id={`${gradId}-face`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={unlocked ? pal.faceTop : '#1e293b'} />
          <stop offset="100%" stopColor={unlocked ? pal.faceBottom : '#0f172a'} />
        </linearGradient>
      </defs>

      {/* Outer octagonal metallic medallion */}
      <polygon
        points="15,3 33,3 45,15 45,33 33,45 15,45 3,33 3,15"
        fill={`url(#${gradId}-rim)`}
        stroke={unlocked ? pal.outerStroke : '#334155'}
        strokeWidth="1.5"
      />

      {/* Recessed inner plate */}
      <polygon
        points="17,7 31,7 41,17 41,31 31,41 17,41 7,31 7,17"
        fill={`url(#${gradId}-face)`}
        stroke={unlocked ? pal.rimLight : '#334155'}
        strokeOpacity={unlocked ? 0.5 : 0.4}
        strokeWidth="1"
      />

      {/* Category-specific geometric center emblem */}
      <g
        fill="none"
        stroke={unlocked ? pal.emblem : '#64748b'}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {category === 'finance' && (
          <>
            <path d="M24 14v20" />
            <path d="M29 18.5c0-2-2.2-3-5-3s-5 1.1-5 3 2.1 2.7 5 3.3 5 1.4 5 3.4-2.2 3.3-5 3.3-5-1.2-5-3.2" />
          </>
        )}
        {category === 'operations' && (
          <>
            <path d="M24 14l9 5v10l-9 5-9-5V19z" />
            <path d="M20 24l3 3 6-6" />
          </>
        )}
        {category === 'engineering' && (
          <>
            <circle cx="24" cy="24" r="5" />
            <path d="M24 14v3M24 31v3M14 24h3M31 24h3M17 17l2.2 2.2M28.8 28.8L31 31M31 17l-2.2 2.2M19.2 28.8L17 31" />
          </>
        )}
        {category === 'expansion' && (
          <>
            <path d="M16 31V21l8-6 8 6v10z" />
            <path d="M21 31v-6h6v6" />
          </>
        )}
      </g>

      {/* Platinum crown notch */}
      {tier === 'platinum' && unlocked && (
        <polygon points="24,1 27,5 21,5" fill="#e0f2fe" />
      )}
    </svg>
  );
};

interface AchievementsModalProps {
  state: GameState;
  atlas: SpriteAtlas;
  t: Translations;
  onClose: () => void;
  onSelectSkin: (skinId: BuildingSkinId) => void;
  onSelectPlaceProp?: (propId: PropTypeId) => void;
}

function fmtMoney(n: number): string {
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 10_000) return `$${Math.round(n / 1_000)}k`;
  return `$${Math.round(n).toLocaleString()}`;
}

function fmtTargetValue(id: string, val: number): string {
  if (
    id === 'half_million' ||
    id === 'millionaire' ||
    id === 'petrochem_tycoon' ||
    id === 'petrochem_mogul' ||
    id === 'first_billion' ||
    id === 'revenue_1m' ||
    id === 'revenue_25m'
  ) {
    return fmtMoney(val);
  }
  if (id === 'exporter_10k' || id === 'exporter_100k' || id === 'hdpe_no_ta_2500') {
    return `${Math.round(val).toLocaleString()} t`;
  }
  if (
    id === 'survive_1yr' ||
    id === 'survive_2yr' ||
    id === 'survive_5yr' ||
    id === 'efficiency_10d' ||
    id === 'zero_flare_milestone' ||
    id === 'clean_skies_30' ||
    id === 'zero_flare_century' ||
    id === 'sustained_redline' ||
    id === 'megaplex_50d_no_ta'
  ) {
    return `${Math.round(val).toLocaleString()} d`;
  }
  if (id === 'max_footprint') {
    return `${Math.round(val)}×${Math.round(val)}`;
  }
  if (id === 'peak_engineering') {
    return `Lv ${Math.round(val)}`;
  }
  return Math.round(val).toLocaleString();
}

const TIERS: AchievementTier[] = ['bronze', 'silver', 'gold', 'platinum'];
const CATEGORIES: Array<'all' | AchievementCategory> = [
  'all',
  'finance',
  'operations',
  'engineering',
  'expansion',
];
type StatusFilter = 'all' | 'completed' | 'locked';
const STATUS_FILTERS: StatusFilter[] = ['all', 'completed', 'locked'];

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  state,
  atlas,
  t,
  onClose,
  onSelectSkin,
  onSelectPlaceProp,
}) => {
  const [filter, setFilter] = useState<'all' | AchievementCategory>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const unlockedMap = state.achievements.unlocked;
  const unlockedIds = ACHIEVEMENT_ORDER.filter((id) => unlockedMap[id] !== undefined);
  const totalCashClaimed = unlockedIds.reduce((sum, id) => sum + ACHIEVEMENTS[id].rewardCash, 0);
  const totalExpClaimed = unlockedIds.reduce((sum, id) => sum + ACHIEVEMENTS[id].rewardExp, 0);
  const overallRatio = unlockedIds.length / Math.max(1, ACHIEVEMENT_ORDER.length);

  const categoryIds =
    filter === 'all'
      ? ACHIEVEMENT_ORDER
      : ACHIEVEMENT_ORDER.filter((id) => ACHIEVEMENTS[id].category === filter);
  const completedInCatCount = categoryIds.filter((id) => unlockedMap[id] !== undefined).length;
  const lockedInCatCount = categoryIds.length - completedInCatCount;

  const visibleIds = categoryIds.filter((id) => {
    const isUnlocked = unlockedMap[id] !== undefined;
    if (statusFilter === 'completed' && !isUnlocked) return false;
    if (statusFilter === 'locked' && isUnlocked) return false;
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/85 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded border border-yellow-500/40 bg-yellow-950/50 text-yellow-300">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-base font-bold tracking-tight text-white">
                  {t.achievementsModalTitle}
                </h2>
                <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-bold text-yellow-300 tabular-nums">
                  {unlockedIds.length}/{ACHIEVEMENT_ORDER.length}
                </span>
              </div>
              <p className="text-xs text-slate-400">{t.achievementsModalSubtitle}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded border border-slate-700 bg-slate-800 p-1.5 text-slate-300 transition hover:bg-slate-700 hover:text-white cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Overall Milestone Progress + Tier Tally + Cumulative Rewards Claimed */}
        <div className="space-y-2.5 border-b border-slate-800 bg-slate-900/90 px-5 py-3">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400 whitespace-nowrap">
              {t.achOverallProgressLabel}
            </span>
            <div className="h-2 flex-1 overflow-hidden rounded-xs bg-slate-800">
              <div
                className="h-full origin-left bg-yellow-400"
                style={{ transform: `scaleX(${Math.max(overallRatio > 0 ? 0.02 : 0, overallRatio)})` }}
              />
            </div>
            <span className="font-mono text-xs font-bold text-yellow-300 tabular-nums whitespace-nowrap">
              {Math.round(overallRatio * 100)}%
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {TIERS.map((tier) => {
                const tierAll = ACHIEVEMENT_ORDER.filter((id) => ACHIEVEMENTS[id].tier === tier);
                const tierDone = tierAll.filter((id) => unlockedMap[id] !== undefined).length;
                const pal = TIER_PALETTE[tier];
                return (
                  <div
                    key={tier}
                    className={`flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-xs tabular-nums ${pal.borderClass} ${pal.bgClass}`}
                  >
                    <AchievementBadgeSvg
                      tier={tier}
                      category="operations"
                      unlocked={tierDone > 0}
                      size={18}
                    />
                    <span className={`font-semibold ${pal.textClass}`}>
                      {t.achievementTiers[tier]}
                    </span>
                    <span className="text-slate-300">
                      {tierDone}/{tierAll.length}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-3 rounded border border-slate-800 bg-slate-950/70 px-3 py-1.5 font-mono text-xs tabular-nums">
              <Award className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-slate-400">{t.achievementsRewardsClaimed}:</span>
              <span className="font-bold text-emerald-300">{fmtMoney(totalCashClaimed)}</span>
              <span className="text-slate-600">·</span>
              <span className="font-bold text-sky-300">
                +{totalExpClaimed.toLocaleString()} {t.expLabel}
              </span>
            </div>
          </div>

          {/* Live Milestone Metrics Strip */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 pt-1 font-mono text-xs tabular-nums">
            <div className="flex items-center justify-between rounded border border-slate-800 bg-slate-950/60 px-3 py-1.5">
              <span className="text-[11px] text-slate-400">{t.achMetricRevenue}</span>
              <span className="font-bold text-emerald-300">
                {fmtMoney(state.cumulative.totalSales)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded border border-slate-800 bg-slate-950/60 px-3 py-1.5">
              <span className="text-[11px] text-slate-400">{t.achMetricHdpeStreak}</span>
              <span className="font-bold text-amber-300">
                {Math.round(
                  Math.max(
                    state.achievements.hdpeNoTurnaroundTons,
                    state.achievements.maxHdpeNoTurnaroundTons
                  )
                ).toLocaleString()}{' '}
                t
              </span>
            </div>
            <div className="flex items-center justify-between rounded border border-slate-800 bg-slate-950/60 px-3 py-1.5">
              <span className="text-[11px] text-slate-400">{t.achMetricSurvival}</span>
              <span className="font-bold text-cyan-300">
                {(state.day / DAYS_PER_YEAR).toFixed(2)} yr · {state.day}d
              </span>
            </div>
          </div>

          {/* Unlocked Trophy Showcase Shelf */}
          <div className="pt-2 border-t border-slate-800/80">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-yellow-300/90 flex items-center gap-1.5">
                <Trophy className="h-3 w-3 text-yellow-400" />
                <span>{t.trophyShelfTitle}</span>
              </span>
              <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                {unlockedIds.length} / {ACHIEVEMENT_ORDER.length}
              </span>
            </div>
            {unlockedIds.length === 0 ? (
              <div className="border border-dashed border-slate-800 bg-slate-950/40 px-3 py-2 text-[11px] font-mono text-slate-500">
                {t.trophyEmptyShelf}
              </div>
            ) : (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 hud-scroll">
                {unlockedIds.map((id) => {
                  const def = ACHIEVEMENTS[id];
                  const pal = TIER_PALETTE[def.tier];
                  const copy = t.achievements[id];
                  return (
                    <div
                      key={id}
                      title={`${copy.title} — ${copy.desc}`}
                      className={`flex items-center gap-2 shrink-0 border px-2 py-1.5 ${pal.borderClass} ${pal.bgClass}`}
                    >
                      <AchievementBadgeSvg
                        tier={def.tier}
                        category={def.category}
                        unlocked
                        size={30}
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-white whitespace-nowrap leading-tight">
                          {copy.title}
                        </div>
                        <div className="font-mono text-[9px] text-slate-400 tabular-nums mt-0.5">
                          {t.achievementsUnlockedDay} {unlockedMap[id]}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Category & Status Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/50 px-5 py-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`whitespace-nowrap rounded border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'border-yellow-500/60 bg-yellow-950/40 text-yellow-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {cat === 'all' ? t.achievementsAllCategories : t.achievementCategories[cat]}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 font-mono text-[11px] tabular-nums">
            {STATUS_FILTERS.map((sf) => {
              const active = statusFilter === sf;
              const label =
                sf === 'all'
                  ? t.achStatusAll
                  : sf === 'completed'
                    ? t.achStatusCompleted
                    : t.achStatusLocked;
              const count =
                sf === 'all'
                  ? categoryIds.length
                  : sf === 'completed'
                    ? completedInCatCount
                    : lockedInCatCount;
              return (
                <button
                  key={sf}
                  type="button"
                  onClick={() => setStatusFilter(sf)}
                  className={`whitespace-nowrap border px-2.5 py-1 font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? sf === 'completed'
                        ? 'border-emerald-500/70 bg-emerald-950/50 text-emerald-200'
                        : sf === 'locked'
                          ? 'border-amber-500/70 bg-amber-950/45 text-amber-200'
                          : 'border-cyan-500/60 bg-cyan-950/40 text-cyan-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <span>{label}</span>
                  <span className="text-[10px] opacity-80">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Body: Plant Building Skins Switcher + Achievement Cards */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 hud-scroll">
          {/* Plant-Wide Building Skins Switcher */}
          <div className="border border-slate-800 bg-slate-950/75 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-amber-400 shrink-0" />
                <div>
                  <h3 className="text-xs font-bold text-slate-100">{t.buildingSkinsTitle}</h3>
                  <p className="text-[11px] text-slate-400">{t.buildingSkinsSubtitle}</p>
                </div>
              </div>
              <span className="font-mono text-[10px] text-amber-300 border border-amber-500/40 bg-amber-950/35 px-2 py-0.5 font-bold">
                {t.buildingSkins[state.activeBuildingSkin].name}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {BUILDING_SKIN_ORDER.map((skinId) => {
                const skinDef = BUILDING_SKINS[skinId];
                const skinCopy = t.buildingSkins[skinId];
                const skinUnlocked = isSkinUnlocked(state, skinId);
                const isEquipped = state.activeBuildingSkin === skinId;
                const reqAchTitle = skinDef.unlockAchievement
                  ? t.achievements[skinDef.unlockAchievement]?.title
                  : null;
                const swatches = [skinDef.swatchPrimary, skinDef.swatchAccent, skinDef.trimColor];

                return (
                  <div
                    key={skinId}
                    className={`flex flex-col justify-between border p-2.5 transition ${
                      isEquipped
                        ? 'border-amber-400 bg-amber-950/25'
                        : skinUnlocked
                          ? 'border-slate-700 bg-slate-900/90 hover:border-slate-500'
                          : 'border-slate-800/80 bg-slate-950/60 opacity-75'
                    }`}
                  >
                    <div>
                      <div className="flex h-2 w-full overflow-hidden border border-slate-800 mb-2">
                        {swatches.map((hex, i) => (
                          <div
                            key={i}
                            className="flex-1 h-full"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <div className="text-xs font-bold text-slate-100 leading-tight">
                        {skinCopy.name}
                      </div>
                      <p className="mt-1 text-[10px] leading-snug text-slate-400">
                        {skinCopy.desc}
                      </p>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-slate-800/70">
                      {isEquipped ? (
                        <div className="w-full py-1 px-2 border border-emerald-500/60 bg-emerald-950/50 text-emerald-300 font-mono text-[10px] font-bold flex items-center justify-center gap-1">
                          <Check className="h-3 w-3" />
                          <span>{t.skinEquippedBadge}</span>
                        </div>
                      ) : skinUnlocked ? (
                        <button
                          type="button"
                          onClick={() => onSelectSkin(skinId)}
                          className="w-full py-1 px-2 border border-amber-500/60 bg-amber-500/15 hover:bg-amber-500/30 text-amber-200 font-mono text-[10px] font-bold transition-colors cursor-pointer"
                        >
                          {t.skinEquipBtn}
                        </button>
                      ) : (
                        <div className="flex items-center gap-1 font-mono text-[10px] text-slate-500 leading-tight">
                          <Lock className="h-3 w-3 shrink-0" />
                          <span className="truncate" title={reqAchTitle ?? undefined}>
                            {t.skinLockedPrefix}: {reqAchTitle}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Exclusive Milestone Decorative Monuments Showcase */}
          <div className="border border-slate-800 bg-slate-950/75 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-yellow-400 shrink-0" />
                <div>
                  <h3 className="text-xs font-bold text-slate-100">{t.monumentShowcaseTitle}</h3>
                  <p className="text-[11px] text-slate-400">{t.monumentShowcaseDesc}</p>
                </div>
              </div>
              <span className="font-mono text-[10px] text-yellow-300 border border-yellow-500/40 bg-yellow-950/35 px-2 py-0.5 font-bold tabular-nums">
                {MILESTONE_PROP_ORDER.filter((pid) => isUnitUnlocked(state, pid)).length}/
                {MILESTONE_PROP_ORDER.length}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {MILESTONE_PROP_ORDER.map((propId) => {
                const propDef = UNITS[propId];
                const propCopy = t.units[propId];
                const unlocked = isUnitUnlocked(state, propId);
                const reqAch = propDef.requiredAchievement;
                const reqAchTitle = reqAch ? t.achievements[reqAch]?.title : null;
                const reqTier = reqAch ? ACHIEVEMENTS[reqAch].tier : 'bronze';
                const pal = TIER_PALETTE[reqTier];

                return (
                  <div
                    key={propId}
                    className={`flex flex-col justify-between border p-2.5 transition ${
                      unlocked
                        ? `${pal.borderClass} ${pal.bgClass}`
                        : 'border-slate-800/80 bg-slate-950/60 opacity-75'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <img
                        src={atlas.icons[propId]}
                        alt={propCopy.name}
                        className={`w-11 h-11 pixelated bg-slate-900 border border-slate-800 shrink-0 ${
                          unlocked ? '' : 'grayscale opacity-45'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-100 leading-tight">
                          {propCopy.name}
                        </div>
                        <div className="font-mono text-[10px] text-amber-300/90 tabular-nums mt-0.5">
                          {t.monumentFreeBadge} · {propDef.width}×{propDef.height}
                        </div>
                        <p className="mt-1 text-[10px] leading-snug text-slate-400">
                          {propCopy.desc}
                        </p>
                      </div>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-slate-800/70">
                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() => onSelectPlaceProp?.(propId)}
                          className="w-full py-1 px-2 border border-amber-400/70 bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 font-mono text-[10px] font-bold transition-colors cursor-pointer"
                        >
                          {t.shopAccessoriesTab} · {propCopy.short}
                        </button>
                      ) : (
                        <div className="flex items-center gap-1 font-mono text-[10px] text-slate-500 leading-tight">
                          <Lock className="h-3 w-3 shrink-0" />
                          <span className="truncate" title={reqAchTitle ?? undefined}>
                            {t.monumentLockedPrefix}: {reqAchTitle}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Achievement Cards Grid */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {visibleIds.length === 0 && (
              <div className="col-span-full py-10 text-center font-mono text-xs text-slate-500">
                {t.achEmptyFilter}
              </div>
            )}
            {visibleIds.map((id) => {
              const def = ACHIEVEMENTS[id];
              const copy = t.achievements[id];
              const unlockedDay = unlockedMap[id];
              const unlocked = unlockedDay !== undefined;
              const pal = TIER_PALETTE[def.tier];
              const prog = getAchievementProgress(state, id);
              const ratio = unlocked ? 1 : Math.min(1, prog.current / Math.max(1, prog.target));
              const rewardSkin = def.unlockSkin ? BUILDING_SKINS[def.unlockSkin] : null;

              return (
                <div
                  key={id}
                  className={`flex items-start gap-3.5 border p-3.5 transition ${
                    unlocked
                      ? `${pal.borderClass} ${pal.bgClass}`
                      : 'border-slate-800 bg-slate-950/60'
                  }`}
                >
                  <AchievementBadgeSvg
                    tier={def.tier}
                    category={def.category}
                    unlocked={unlocked}
                    size={48}
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`truncate text-sm font-bold ${
                              unlocked ? 'text-white' : 'text-slate-300'
                            }`}
                          >
                            {copy.title}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider">
                          <span className={unlocked ? pal.textClass : 'text-slate-500'}>
                            {t.achievementTiers[def.tier]}
                          </span>
                          <span className="text-slate-600">·</span>
                          <span className="text-slate-400">
                            {t.achievementCategories[def.category]}
                          </span>
                        </div>
                      </div>

                      {unlocked ? (
                        <span className="flex shrink-0 items-center gap-1 whitespace-nowrap border border-emerald-500/40 bg-emerald-950/60 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300 tabular-nums">
                          <Check className="h-3 w-3" />
                          {t.achievementsUnlockedDay} {unlockedDay}
                        </span>
                      ) : (
                        <span className="flex shrink-0 items-center gap-1 font-mono text-[10px] text-slate-500">
                          <Lock className="h-3 w-3" />
                          {t.lockedLabel}
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 text-xs leading-snug text-slate-400">{copy.desc}</p>

                    {(def.unlockSkin || def.unlockProp) && (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {def.unlockSkin && rewardSkin && (
                          <div className="inline-flex items-center gap-1.5 border border-amber-500/40 bg-amber-950/35 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-200">
                            <Palette className="h-3 w-3 text-amber-400 shrink-0" />
                            <span className="flex h-2 w-5 overflow-hidden border border-slate-700 shrink-0">
                              {[rewardSkin.swatchPrimary, rewardSkin.swatchAccent, rewardSkin.trimColor].map((hex, i) => (
                                <span
                                  key={i}
                                  className="flex-1 h-full"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                            </span>
                            <span>{t.buildingSkins[def.unlockSkin].name}</span>
                          </div>
                        )}
                        {def.unlockProp && (
                          <div className="inline-flex items-center gap-1.5 border border-yellow-500/45 bg-yellow-950/35 px-2 py-0.5 font-mono text-[10px] font-semibold text-yellow-200">
                            <img
                              src={atlas.icons[def.unlockProp]}
                              alt={t.units[def.unlockProp].name}
                              className="h-4 w-4 pixelated shrink-0"
                            />
                            <span>{t.units[def.unlockProp].name}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Live Progress Bar & Reward Strip */}
                    <div className="mt-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between font-mono text-[10px] text-slate-400 tabular-nums">
                          <span>
                            {fmtTargetValue(id, unlocked ? prog.target : prog.current)} /{' '}
                            {fmtTargetValue(id, prog.target)}
                          </span>
                          <span>{Math.round(ratio * 100)}%</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden bg-slate-800">
                          <div
                            className={`h-full origin-left ${
                              unlocked ? 'bg-emerald-400' : 'bg-slate-500'
                            }`}
                            style={{ transform: `scaleX(${Math.max(ratio > 0 ? 0.02 : 0, ratio)})` }}
                          />
                        </div>
                      </div>

                      <div className="shrink-0 text-right font-mono text-[10px] font-bold tabular-nums">
                        <div className="text-emerald-300">+{fmtMoney(def.rewardCash)}</div>
                        <div className="text-sky-300">
                          +{def.rewardExp.toLocaleString()} {t.expLabel}
                        </div>
                      </div>
                    </div>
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
