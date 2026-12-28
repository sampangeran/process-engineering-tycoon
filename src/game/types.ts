export type Language = 'en' | 'id';

export type GameMode = 'TITLE' | 'PLAYING' | 'BANKRUPT';

export type SimSpeed = 0 | 1 | 2 | 4;

export type Rotation = 0 | 1 | 2 | 3;

export type CommodityCategory =
  | 'feedstock'
  | 'refining'
  | 'petrochem'
  | 'fertilizer_specialty'
  | 'green_tech';

export type CommodityId =
  | 'crude_oil'
  | 'natural_gas'
  | 'fuel_gas'
  | 'naphtha'
  | 'diesel'
  | 'ulsd'
  | 'jet_fuel'
  | 'ethylene'
  | 'hdpe'
  | 'btx'
  | 'propylene'
  | 'pp_resin'
  | 'pet_resin'
  | 'pvc'
  | 'ammonia'
  | 'urea'
  | 'npk'
  | 'methanol'
  | 'resin'
  | 'green_h2'
  | 'e_methanol'
  | 'saf';

export type ProcessUnitTypeId =
  | 'intake'
  | 'cogen'
  | 'smr'
  | 'urea'
  | 'export'
  | 'tank'
  | 'cdu'
  | 'cracker'
  | 'poly'
  | 'hdt'
  | 'reformer'
  | 'methanol'
  | 'fcc'
  | 'pp_unit'
  | 'hcu'
  | 'pet_plant'
  | 'npk_plant'
  | 'resin_unit'
  | 'pvc_plant'
  | 'ccgt_utility'
  | 'mega_export'
  | 'solar_grid'
  | 'electrolyzer'
  | 'ccus_emethanol'
  | 'saf_plant'
  | 'clean_core'
  | 'he_cracker'
  | 'dcc_unit'
  | 'h2_fuel_cell'
  | 'carbon_scrubber'
  | 'carbon_capture_module'
  | 'adv_distillation'
  | 'heavy_cracker';

export type SupportBuildingTypeId =
  | 'assembly_point'
  | 'control_room'
  | 'admin_office'
  | 'security_gate'
  | 'industrial_filter'
  | 'research_lab'
  | 'fire_station'
  | 'qc_lab'
  | 'workshop'
  | 'weighbridge'
  | 'canteen'
  | 'rd_center';

export type PropTypeId =
  | 'rubber_cones'
  | 'asphalt_road'
  | 'hazard_bollards'
  | 'security_fence'
  | 'floodlight'
  | 'buffer_trees'
  | 'windsock'
  | 'parking_lot'
  | 'pipe_arch'
  | 'safety_shower'
  | 'drum_yard'
  | 'flagpole'
  | 'helipad'
  | 'turbine_plaza'
  | 'safety_bell_monument'
  | 'crisis_memorial'
  | 'eco_fountain'
  | 'golden_molecular_spire';

export type UnitTypeId = ProcessUnitTypeId | SupportBuildingTypeId | PropTypeId;

export type UnitKind = 'process' | 'building' | 'prop';

export type ProcessCategory =
  | 'feed_utility'
  | 'refining_petrochem'
  | 'fertilizer_specialty'
  | 'green_tech'
  | 'storage_export';

export type AccessoryCategory = 'support_building' | 'site_prop';

export type UnitCategory = ProcessCategory | AccessoryCategory;

export type UnitStatus =
  | 'RUNNING'
  | 'HALTED'
  | 'HARD_TURNAROUND'
  | 'TURNAROUND_IN_PROGRESS';

export type TankMode = 'HOLD' | 'RELEASE';

export type EraId = 1 | 2 | 3 | 4;

export interface CommodityDef {
  id: CommodityId;
  category: CommodityCategory;
  unitLabel: 'bbl' | 't';
  basePrice: number;
  minPrice: number;
  maxPrice: number;
  color: string;
  pipeColor: string;
  unlockLevel: number;
  isFeedstockOnly?: boolean;
}

export interface UnitIO {
  commodity: CommodityId;
  amount: number; // units per day at 100% load, Unit Lv 1
}

export type AccessoryTargetScope = 'process' | 'export' | 'process_and_export';

export interface BuildingBonusSpec {
  turnaroundCostDisc?: number; // e.g., 0.02 = -2% per base unit
  wearDisc?: number; // e.g., 0.04 = -4% per base unit
  overheadDisc?: number; // e.g., 0.03 = -3% per base unit
  expBoost?: number; // e.g., 0.05 = +5% per base unit
  flaringDisc?: number; // e.g., 0.10 = -10% per base unit
  turnaroundDaysFlat?: number; // e.g., 1 = -1 day turnaround time
  exportPriceBonus?: number; // e.g., 0.02 = +2% sales revenue
  exportTonsFlat?: number; // e.g., 25 = +25 t/d export capacity
  co2ScrubRate?: number; // e.g., 35 = -35 tCO2/day passive abatement
  epaBuildDisc?: number; // e.g., 0.12 = -12% EPA buildup per stack
  maxStacks: number; // reference soft stack limit for cap
  effectRadius: number; // base Euclidean radius in grid tiles at Lv 1
  effectTarget: AccessoryTargetScope; // which unit types inside the radius receive this perk
}

export interface UnitDef {
  id: UnitTypeId;
  kind: UnitKind;
  category: UnitCategory;
  unlockLevel: number;
  width: number;
  height: number;
  capEx: number;
  fixedOverhead: number;
  steamReq: number;
  powerReq: number;
  cwReq: number;
  steamSupply: number;
  powerSupply: number;
  cwSupply: number;
  supportsLoadSlider: boolean;
  isUtilityGenerator?: boolean;
  exportCapacity?: number;
  tankCapacity?: number;
  flaringReduction?: number; // e.g., CCUS E-Methanol reduces flaring penalty
  co2ScrubRate?: number; // tCO2/day scrubbed at 100% load (Lv 1)
  overageFineDisc?: number; // e.g., 0.18 = -18% EPA overage fine per running unit
  epaDecayBonus?: number; // extra daily EPA gauge decay while running
  requiresIntake?: boolean;
  requiresUnits?: UnitTypeId[];
  requiredResearch?: ResearchId;
  requiredAchievement?: AchievementId;
  inputs: UnitIO[];
  outputs: UnitIO[];
  buildingBonus?: BuildingBonusSpec;
}

export interface PlacedUnit {
  id: string;
  type: UnitTypeId;
  gx: number;
  gy: number;
  facing?: Rotation; // 0..3 unit-local 90° orientation (defaults to 0)
  level: number; // 1..10 (props always 1)
  operatingLoad: number; // 0.50 to 1.20
  condition: number; // 0 to 100
  status: UnitStatus;
  turnaroundDaysLeft: number; // 0 to 5
  // Tank Farm specific
  tankCommodity: CommodityId;
  tankStored: number;
  tankMode: TankMode;
  // Last tick runtime telemetry for inspector
  lastEffectiveRate: number; // effective multiplier (includes load * unitLvScale * throttle * feed)
  lastLimitingReason: 'NONE' | 'UTILITY' | 'FEEDSTOCK' | 'HALTED' | 'TURNAROUND' | 'NO_INTAKE';
  lastFlaredTons: number;
}

export interface PipeSegment {
  fromUnitId: string;
  toUnitId: string;
  commodity: CommodityId;
  color: string;
  tiles: Array<{ gx: number; gy: number }>;
  activeFlow: number;
}

export interface MarketEventDef {
  id: string;
  minLevel: number;
  multipliers: Partial<Record<CommodityId, number>>;
  duration: number;
}

export interface ActiveMarketEvent {
  id: string;
  daysLeft: number;
  multipliers: Partial<Record<CommodityId, number>>;
}

export interface CommodityMarketState {
  prices: Record<CommodityId, number>;
  prevPrices: Record<CommodityId, number>;
  history: Record<CommodityId, number[]>;
  activeEvent: ActiveMarketEvent | null;
  daysUntilNextEvent: number;
}

export interface DailyReport {
  day: number;
  sales: number;
  feedstockCost: number;
  fixedOverhead: number;
  turnaroundCost: number;
  flaringPenalty: number;
  epaFine: number;
  flaredTons: number;
  flaredByCommodity: Partial<Record<CommodityId, number>>;
  netCashflow: number;
  exportedTons: number;
  exportedByCommodity: Partial<Record<CommodityId, number>>;
}

export interface CumulativeStats {
  totalSales: number;
  totalFeedstock: number;
  totalOverhead: number;
  totalTurnaround: number;
  totalFlaring: number;
  totalEpaFines: number;
  totalCapEx: number;
  totalExportedTons: number;
  totalFlaredTons: number;
  peakCash: number;
}

export interface UtilitySummary {
  steamSupplied: number;
  steamRequired: number;
  powerSupplied: number;
  powerRequired: number;
  cwSupplied: number;
  cwRequired: number;
  throttleFactor: number;
}

// === RESEARCH LAB & TECH TREE (6 BRANCHES × 3 TIERS = 18 NODES) ===

export type ResearchBranchId =
  | 'metallurgy'
  | 'automation'
  | 'piping'
  | 'catalysis'
  | 'utilities'
  | 'safety_env';

export type ResearchId =
  | 'corrosion_alloys'
  | 'vibration_sensors'
  | 'ceramic_reactors'
  | 'auto_turnaround'
  | 'hot_swap_crews'
  | 'digital_twin_ai'
  | 'booster_pumps'
  | 'loop_manifolds'
  | 'cryo_super_headers'
  | 'zeolite_catalysts'
  | 'noble_bimetallics'
  | 'nano_supercatalysts'
  | 'pinch_heat_exchangers'
  | 'smart_grid_vfd'
  | 'h2_fuel_cell_tech'
  | 'esd_system'
  | 'wet_scrubbers'
  | 'thermal_scrubbers';

export interface ResearchEffect {
  wearDisc?: number;
  turnaroundCostDisc?: number;
  turnaroundDaysFlat?: number;
  overheadDisc?: number;
  unlockAutoTurnaround?: boolean;
  unlockTurnaroundDrones?: boolean;
  unlockEsdSystem?: boolean;
  pipeSpeedBonus?: number;
  exportCapBonus?: number;
  tankCapBonus?: number;
  flaringDisc?: number;
  epaFlareBuildDisc?: number;
  yieldBonus?: number;
  exportPriceBonus?: number;
  steamReqDisc?: number;
  powerReqDisc?: number;
  cwReqDisc?: number;
  unlockUnit?: UnitTypeId;
  epaDecayBonus?: number;
}

export interface ResearchDef {
  id: ResearchId;
  branch: ResearchBranchId;
  tier: 1 | 2 | 3;
  cost: number;
  rpCost: number;
  durationDays: number;
  productCost?: { commodity: CommodityId; amount: number };
  prereq?: ResearchId;
  effect: ResearchEffect;
}

export interface ActiveResearchProject {
  id: ResearchId;
  progressDays: number;
  totalDays: number;
  productDelivered: number;
  productRequired: number;
}

export interface ResearchState {
  completedIds: ResearchId[];
  active: ActiveResearchProject | null;
  points: number;
  totalPointsEarned: number;
  autoTurnaroundEnabled: boolean;
  autoTurnaroundThreshold: number; // 10..60 (% condition)
  esdEnabled: boolean;
}

// === PLANT-WIDE COSMETIC BUILDING SKINS (UNLOCKED VIA ACHIEVEMENTS) ===

export type BuildingSkinId =
  | 'industrial_steel'
  | 'eco_emerald'
  | 'cobalt_master'
  | 'obsidian_stealth'
  | 'billionaire_gold';

export interface BuildingSkinDef {
  id: BuildingSkinId;
  unlockAchievement: AchievementId | null;
  swatchPrimary: string;
  swatchAccent: string;
  tintColor: string;
  tintAlpha: number;
  trimColor: string;
}

// === TIERED ACHIEVEMENT SYSTEM ===

export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export type AchievementCategory = 'finance' | 'operations' | 'engineering' | 'expansion';

export type AchievementId =
  | 'first_profit'
  | 'production_1k'
  | 'zero_flare_milestone'
  | 'automated_plant'
  | 'first_breakthrough'
  | 'clean_audit'
  | 'half_million'
  | 'revenue_1m'
  | 'survive_market_crash'
  | 'market_event_master'
  | 'crisis_responder'
  | 'clean_skies_30'
  | 'redline_overdrive'
  | 'production_25k'
  | 'exporter_10k'
  | 'peak_engineering'
  | 'survive_1yr'
  | 'millionaire'
  | 'profit_streak_30d'
  | 'crash_veteran_3'
  | 'efficiency_10d'
  | 'full_petrochem_chain'
  | 'revenue_25m'
  | 'hdpe_no_ta_2500'
  | 'sustained_redline'
  | 'survive_2yr'
  | 'green_frontier'
  | 'clean_energy_pioneer'
  | 'max_footprint'
  | 'epa_gold_standard'
  | 'petrochem_mogul'
  | 'zero_flare_century'
  | 'megaplex_50d_no_ta'
  | 'exporter_100k'
  | 'petrochem_tycoon'
  | 'survive_5yr'
  | 'master_of_rd'
  | 'first_billion';

export interface AchievementDef {
  id: AchievementId;
  tier: AchievementTier;
  category: AchievementCategory;
  rewardCash: number;
  rewardExp: number;
  targetValue: number;
  unlockSkin?: BuildingSkinId;
  unlockProp?: PropTypeId;
}

export interface AchievementState {
  unlocked: Partial<Record<AchievementId, number>>; // maps AchievementId -> day unlocked
  flareFreeStreak: number;
  maxFlareFreeStreak: number;
  efficiencyStreak: number;
  maxEfficiencyStreak: number;
  petrochemChainCompleted: boolean;
  marketCrashesSurvived: number;
  activeEventProfit: number;
  profitableMarketEventsHandled: number;
  disastersContained: number;
  redlineDays: number;
  redlineNoTurnaroundStreak: number;
  maxRedlineNoTurnaroundStreak: number;
  megaplexOptimizedStreak: number;
  maxMegaplexOptimizedStreak: number;
  autoTurnaroundsTriggered: number;
  cleanAuditStreak: number;
  maxCleanAuditStreak: number;
  hdpeNoTurnaroundTons: number;
  maxHdpeNoTurnaroundTons: number;
  totalProducedTons: number;
  profitableStreak: number;
  maxProfitableStreak: number;
  totalRewardCash: number;
  totalRewardExp: number;
}

// === DYNAMIC DISASTER EVENTS (UNLOCKS LV 10+) ===

export type DisasterKind = 'pipeline_rupture' | 'cw_pump_failure' | 'mini_fire';

export interface ActiveDisaster {
  id: string;
  kind: DisasterKind;
  unitId: string;
  status: 'ACTIVE' | 'SHUTDOWN' | 'REPAIRING';
  daysUntilEscalate: number;
  repairDaysLeft: number;
  dispatchCost: number;
  totalPenaltyAccrued: number;
  totalStockLostTons?: number;
  startedDay: number;
}

export interface DisasterState {
  active: ActiveDisaster | null;
  daysUntilNext: number;
  resolvedCount: number;
  escalatedCount: number;
}

// === EPA ENVIRONMENTAL REGULATION & DAILY CARBON QUOTAS (UNLOCKS LV 15+) ===

export interface EpaComplianceState {
  carbonGauge: number; // 0..100 Pollution Index
  daysUntilAudit: number; // counts down from 15
  lastAuditFine: number;
  lastAuditDay: number | null;
  totalFinesPaid: number;
  auditCount: number;
  criticalCount: number;
  lastDailyDelta: number;
  // Daily Carbon Quota & Escalating Fine Telemetry (tCO2/day)
  dailyFossilCo2: number;
  dailyFlaringCo2: number;
  dailyAbatementCo2: number;
  dailyNetCo2: number;
  dailyQuotaCo2: number;
  dailyOverageCo2: number;
  consecutiveOverQuotaDays: number;
  lastDailyOverageFine: number;
  fineEscalationMult: number;
}

// === HOURLY INTRADAY CASH SETTLEMENT LEDGER ===

export interface IntradayLedger {
  hour: number; // 0..23 completed hours in current day
  cashRemainder: number; // fractional dollar carry across hours
  expRemainder: number; // fractional EXP carry across hours
  expSettled: number; // operating EXP settled during hours 01:00..23:00
  rpRemainder: number; // fractional RP carry across hours
  rpSettled: number; // RP settled during hours 01:00..23:00
  sales: number;
  feedstockCost: number;
  fixedOverhead: number;
  flaringPenalty: number;
  netSettled: number;
}

export interface GameState {
  day: number;
  cash: number;
  gridSize: number; // 16, 24, 32, 40, or 48
  units: PlacedUnit[];
  pipes: PipeSegment[];
  market: CommodityMarketState;
  lastReport: DailyReport;
  cumulative: CumulativeStats;
  utilities: UtilitySummary;
  allHalted: boolean;
  pendingTurnaroundSpend: number;
  exp: number;
  lockDownstream: boolean;
  research: ResearchState;
  achievements: AchievementState;
  activeBuildingSkin: BuildingSkinId;
  epa: EpaComplianceState;
  disaster: DisasterState;
  intraday: IntradayLedger;
  negativeCashDays: number; // Consecutive 24:00 closes with cash < $0 (bankrupt at 7)
  seenMilestoneTutorials: MilestoneTutorialId[]; // Already-triggered milestone briefings (still replayable in Handbook)
}

export interface SavePayload {
  version: number;
  savedAt: number;
  gameState: GameState;
  rotation: Rotation;
  language: Language;
  muted: boolean;
}

export type SaveSlotId = 1 | 2 | 3;

export const SAVE_SLOT_IDS: SaveSlotId[] = [1, 2, 3];

export interface SaveSlotSummary {
  slotId: SaveSlotId;
  savedAt: number;
  day: number;
  cash: number;
  unitCount: number;
  level: number;
  gridSize: number;
  achievementsUnlocked: number;
}

export interface SaveSlotRecord {
  slotId: SaveSlotId;
  payload: SavePayload;
  summary: SaveSlotSummary;
}

export interface SaveSlotsStore {
  version: number;
  slots: Record<SaveSlotId, SaveSlotRecord | null>;
}

// Core Economic & Scaling Constants
export const INITIAL_CASH = 250_000;
export const BANKRUPTCY_NEGATIVE_DAYS = 7;
export const DISASTER_UNLOCK_LEVEL = 10;
export const DAYS_PER_YEAR = 365;
export const INITIAL_GRID_SIZE = 16;
export const MAX_GRID_SIZE = 48;
export const EXPANSION_STEP = 8;
export const TANK_CAPACITY = 300;
export const EXPORT_CAPACITY_PER_TERMINAL = 150;
export const FLARING_PENALTY_PER_TON = 35;
export const TURNAROUND_COST_RATIO = 0.25;
export const TURNAROUND_DAYS = 5;
export const DEMOLISH_REFUND_RATIO = 0.5;
export const DAY_DURATION_MS_1X = 30_000;
export const HOUR_DURATION_MS_1X = DAY_DURATION_MS_1X / 24;
export const EXP_CURVE_MULTIPLIER = 1;
export const RESEARCH_LAB_BASE_RP_PER_DAY = 10;
export const RD_CENTER_BASE_RP_PER_DAY = 30;

export const MAX_PLAYER_LEVEL = 100;
export const MAX_UNIT_LEVEL = 10;
export const UNIT_LEVEL_OUTPUT_STEP = 0.12; // +12% output/capacity per upgrade level
export const UNIT_LEVEL_WEAR_STEP = 0.03; // -3% daily wear per upgrade level
export const BUILDING_LEVEL_BONUS_STEP = 0.15; // +15% building perk strength per upgrade level
export const BUILDING_RADIUS_LEVEL_STEP = 0.3; // +0.3 tile AoE radius per upgrade level

export const MARKET_VOLATILITY_UNLOCK_LEVEL = 4;
export const MARKET_EVENTS_UNLOCK_LEVEL = 12;
export const EPA_REGULATION_UNLOCK_LEVEL = 15; // Daily carbon quotas & Industrial Filter unlock
export const RESEARCH_LAB_UNLOCK_LEVEL = 20;
export const EPA_AUDIT_INTERVAL_DAYS = 15;
export const EPA_AUDIT_THRESHOLD = 50;
export const EPA_CRITICAL_FINE = 85_000;
export const EPA_CRITICAL_RESET_GAUGE = 65;
export const EPA_BASE_QUOTA_CO2 = 120;
export const EPA_QUOTA_PER_LEVEL = 4;
export const EPA_OVERAGE_FINE_PER_TON = 35;
export const EPA_ESCALATION_STEP = 0.35;
export const EPA_MAX_ESCALATION_MULT = 4.0;

export const BUILDING_SKIN_ORDER: BuildingSkinId[] = [
  'industrial_steel',
  'eco_emerald',
  'cobalt_master',
  'obsidian_stealth',
  'billionaire_gold',
];

export const BUILDING_SKINS: Record<BuildingSkinId, BuildingSkinDef> = {
  industrial_steel: {
    id: 'industrial_steel',
    unlockAchievement: null,
    swatchPrimary: '#94a3b8',
    swatchAccent: '#eab308',
    tintColor: '#000000',
    tintAlpha: 0,
    trimColor: '#eab308',
  },
  eco_emerald: {
    id: 'eco_emerald',
    unlockAchievement: 'zero_flare_milestone',
    swatchPrimary: '#10b981',
    swatchAccent: '#6ee7b7',
    tintColor: '#059669',
    tintAlpha: 0.2,
    trimColor: '#34d399',
  },
  cobalt_master: {
    id: 'cobalt_master',
    unlockAchievement: 'full_petrochem_chain',
    swatchPrimary: '#0284c7',
    swatchAccent: '#38bdf8',
    tintColor: '#0284c7',
    tintAlpha: 0.22,
    trimColor: '#38bdf8',
  },
  obsidian_stealth: {
    id: 'obsidian_stealth',
    unlockAchievement: 'millionaire',
    swatchPrimary: '#1e293b',
    swatchAccent: '#f97316',
    tintColor: '#0f172a',
    tintAlpha: 0.34,
    trimColor: '#fb923c',
  },
  billionaire_gold: {
    id: 'billionaire_gold',
    unlockAchievement: 'first_billion',
    swatchPrimary: '#d97706',
    swatchAccent: '#fef08a',
    tintColor: '#f59e0b',
    tintAlpha: 0.24,
    trimColor: '#fde047',
  },
};

export interface LandPermitDef {
  tier: 1 | 2 | 3 | 4;
  unlockLevel: number;
  targetGridSize: 24 | 32 | 40 | 48;
  cost: number;
}

export const LAND_PERMITS: LandPermitDef[] = [
  { tier: 1, unlockLevel: 13, targetGridSize: 24, cost: 40_000 },
  { tier: 2, unlockLevel: 26, targetGridSize: 32, cost: 60_000 },
  { tier: 3, unlockLevel: 46, targetGridSize: 40, cost: 85_000 },
  { tier: 4, unlockLevel: 72, targetGridSize: 48, cost: 110_000 },
];

export const COMMODITY_ORDER: CommodityId[] = [
  'crude_oil',
  'natural_gas',
  'fuel_gas',
  'naphtha',
  'diesel',
  'ulsd',
  'jet_fuel',
  'ethylene',
  'hdpe',
  'btx',
  'propylene',
  'pp_resin',
  'pet_resin',
  'pvc',
  'ammonia',
  'urea',
  'npk',
  'methanol',
  'resin',
  'green_h2',
  'e_methanol',
  'saf',
];

export const STORABLE_COMMODITIES: CommodityId[] = COMMODITY_ORDER.filter(
  (c) => c !== 'crude_oil' && c !== 'natural_gas'
);

export const COMMODITIES: Record<CommodityId, CommodityDef> = {
  crude_oil: {
    id: 'crude_oil',
    category: 'feedstock',
    unitLabel: 'bbl',
    basePrice: 75,
    minPrice: 48,
    maxPrice: 115,
    color: '#475569',
    pipeColor: '#334155',
    unlockLevel: 1,
    isFeedstockOnly: true,
  },
  natural_gas: {
    id: 'natural_gas',
    category: 'feedstock',
    unitLabel: 't',
    basePrice: 45,
    minPrice: 25,
    maxPrice: 80,
    color: '#38bdf8',
    pipeColor: '#0ea5e9',
    unlockLevel: 1,
    isFeedstockOnly: true,
  },
  fuel_gas: {
    id: 'fuel_gas',
    category: 'refining',
    unitLabel: 't',
    basePrice: 35,
    minPrice: 20,
    maxPrice: 60,
    color: '#fb923c',
    pipeColor: '#f97316',
    unlockLevel: 1,
  },
  naphtha: {
    id: 'naphtha',
    category: 'refining',
    unitLabel: 't',
    basePrice: 110,
    minPrice: 75,
    maxPrice: 165,
    color: '#facc15',
    pipeColor: '#eab308',
    unlockLevel: 8,
  },
  diesel: {
    id: 'diesel',
    category: 'refining',
    unitLabel: 't',
    basePrice: 135,
    minPrice: 95,
    maxPrice: 195,
    color: '#d97706',
    pipeColor: '#b45309',
    unlockLevel: 8,
  },
  ulsd: {
    id: 'ulsd',
    category: 'refining',
    unitLabel: 't',
    basePrice: 215,
    minPrice: 155,
    maxPrice: 295,
    color: '#f59e0b',
    pipeColor: '#d97706',
    unlockLevel: 20,
  },
  jet_fuel: {
    id: 'jet_fuel',
    category: 'refining',
    unitLabel: 't',
    basePrice: 245,
    minPrice: 175,
    maxPrice: 340,
    color: '#0284c7',
    pipeColor: '#0369a1',
    unlockLevel: 45,
  },
  ethylene: {
    id: 'ethylene',
    category: 'petrochem',
    unitLabel: 't',
    basePrice: 185,
    minPrice: 130,
    maxPrice: 260,
    color: '#2dd4bf',
    pipeColor: '#14b8a6',
    unlockLevel: 12,
  },
  hdpe: {
    id: 'hdpe',
    category: 'petrochem',
    unitLabel: 't',
    basePrice: 275,
    minPrice: 195,
    maxPrice: 390,
    color: '#a78bfa',
    pipeColor: '#8b5cf6',
    unlockLevel: 16,
  },
  btx: {
    id: 'btx',
    category: 'petrochem',
    unitLabel: 't',
    basePrice: 225,
    minPrice: 160,
    maxPrice: 320,
    color: '#e879f9',
    pipeColor: '#c026d3',
    unlockLevel: 25,
  },
  propylene: {
    id: 'propylene',
    category: 'petrochem',
    unitLabel: 't',
    basePrice: 195,
    minPrice: 140,
    maxPrice: 275,
    color: '#22d3ee',
    pipeColor: '#06b6d4',
    unlockLevel: 35,
  },
  pp_resin: {
    id: 'pp_resin',
    category: 'petrochem',
    unitLabel: 't',
    basePrice: 295,
    minPrice: 215,
    maxPrice: 410,
    color: '#818cf8',
    pipeColor: '#6366f1',
    unlockLevel: 40,
  },
  pet_resin: {
    id: 'pet_resin',
    category: 'petrochem',
    unitLabel: 't',
    basePrice: 380,
    minPrice: 280,
    maxPrice: 520,
    color: '#f472b6',
    pipeColor: '#db2777',
    unlockLevel: 50,
  },
  pvc: {
    id: 'pvc',
    category: 'petrochem',
    unitLabel: 't',
    basePrice: 345,
    minPrice: 250,
    maxPrice: 470,
    color: '#fb7185',
    pipeColor: '#e11d48',
    unlockLevel: 65,
  },
  ammonia: {
    id: 'ammonia',
    category: 'fertilizer_specialty',
    unitLabel: 't',
    basePrice: 160,
    minPrice: 110,
    maxPrice: 230,
    color: '#60a5fa',
    pipeColor: '#3b82f6',
    unlockLevel: 1,
  },
  urea: {
    id: 'urea',
    category: 'fertilizer_specialty',
    unitLabel: 't',
    basePrice: 230,
    minPrice: 160,
    maxPrice: 330,
    color: '#4ade80',
    pipeColor: '#22c55e',
    unlockLevel: 1,
  },
  npk: {
    id: 'npk',
    category: 'fertilizer_specialty',
    unitLabel: 't',
    basePrice: 335,
    minPrice: 245,
    maxPrice: 460,
    color: '#84cc16',
    pipeColor: '#65a30d',
    unlockLevel: 55,
  },
  methanol: {
    id: 'methanol',
    category: 'fertilizer_specialty',
    unitLabel: 't',
    basePrice: 175,
    minPrice: 120,
    maxPrice: 250,
    color: '#34d399',
    pipeColor: '#10b981',
    unlockLevel: 30,
  },
  resin: {
    id: 'resin',
    category: 'fertilizer_specialty',
    unitLabel: 't',
    basePrice: 360,
    minPrice: 260,
    maxPrice: 495,
    color: '#fbbf24',
    pipeColor: '#d97706',
    unlockLevel: 60,
  },
  green_h2: {
    id: 'green_h2',
    category: 'green_tech',
    unitLabel: 't',
    basePrice: 310,
    minPrice: 230,
    maxPrice: 440,
    color: '#67e8f9',
    pipeColor: '#06b6d4',
    unlockLevel: 85,
  },
  e_methanol: {
    id: 'e_methanol',
    category: 'green_tech',
    unitLabel: 't',
    basePrice: 430,
    minPrice: 320,
    maxPrice: 590,
    color: '#10b981',
    pipeColor: '#059669',
    unlockLevel: 90,
  },
  saf: {
    id: 'saf',
    category: 'green_tech',
    unitLabel: 't',
    basePrice: 540,
    minPrice: 410,
    maxPrice: 740,
    color: '#2dd4bf',
    pipeColor: '#0d9488',
    unlockLevel: 95,
  },
};

export const PROCESS_UNIT_ORDER: ProcessUnitTypeId[] = [
  'intake',
  'cogen',
  'smr',
  'urea',
  'export',
  'tank',
  'cdu',
  'cracker',
  'poly',
  'hdt',
  'reformer',
  'methanol',
  'fcc',
  'pp_unit',
  'hcu',
  'pet_plant',
  'npk_plant',
  'resin_unit',
  'pvc_plant',
  'ccgt_utility',
  'mega_export',
  'solar_grid',
  'electrolyzer',
  'carbon_scrubber',
  'ccus_emethanol',
  'saf_plant',
  'clean_core',
  'he_cracker',
  'dcc_unit',
  'adv_distillation',
  'heavy_cracker',
  'carbon_capture_module',
  'h2_fuel_cell',
];

export const BUILDING_UNIT_ORDER: SupportBuildingTypeId[] = [
  'assembly_point',
  'control_room',
  'admin_office',
  'security_gate',
  'industrial_filter',
  'research_lab',
  'fire_station',
  'qc_lab',
  'workshop',
  'weighbridge',
  'canteen',
  'rd_center',
];

export const MILESTONE_PROP_ORDER: PropTypeId[] = [
  'safety_bell_monument',
  'crisis_memorial',
  'eco_fountain',
  'golden_molecular_spire',
];

export const PROP_UNIT_ORDER: PropTypeId[] = [
  'rubber_cones',
  'asphalt_road',
  'hazard_bollards',
  'security_fence',
  'floodlight',
  'buffer_trees',
  'windsock',
  'parking_lot',
  'pipe_arch',
  'safety_shower',
  'drum_yard',
  'flagpole',
  'helipad',
  'turbine_plaza',
  ...MILESTONE_PROP_ORDER,
];

export const ACCESSORY_UNIT_ORDER: UnitTypeId[] = [
  ...BUILDING_UNIT_ORDER,
  ...PROP_UNIT_ORDER,
];

export const UNIT_ORDER: UnitTypeId[] = [
  ...PROCESS_UNIT_ORDER,
  ...ACCESSORY_UNIT_ORDER,
];

export const PROCESS_CATEGORIES: ProcessCategory[] = [
  'feed_utility',
  'refining_petrochem',
  'fertilizer_specialty',
  'green_tech',
  'storage_export',
];

export const ACCESSORY_CATEGORIES: AccessoryCategory[] = [
  'support_building',
  'site_prop',
];

export const UNITS: Record<UnitTypeId, UnitDef> = {
  // === ERA 1: CORE FERTILIZER & REFINING ===
  intake: {
    id: 'intake',
    kind: 'process',
    category: 'feed_utility',
    unlockLevel: 1,
    width: 2,
    height: 2,
    capEx: 15_000,
    fixedOverhead: 400,
    steamReq: 0,
    powerReq: 10,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [
      { commodity: 'crude_oil', amount: 0 },
      { commodity: 'natural_gas', amount: 0 },
    ],
  },
  cogen: {
    id: 'cogen',
    kind: 'process',
    category: 'feed_utility',
    unlockLevel: 1,
    width: 2,
    height: 2,
    capEx: 35_000,
    fixedOverhead: 900,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 100,
    powerSupply: 100,
    cwSupply: 100,
    supportsLoadSlider: true,
    isUtilityGenerator: true,
    inputs: [{ commodity: 'fuel_gas', amount: 15 }],
    outputs: [],
  },
  smr: {
    id: 'smr',
    kind: 'process',
    category: 'fertilizer_specialty',
    unlockLevel: 1,
    width: 3,
    height: 2,
    capEx: 70_000,
    fixedOverhead: 1_800,
    steamReq: 45,
    powerReq: 50,
    cwReq: 45,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresIntake: true,
    inputs: [
      { commodity: 'natural_gas', amount: 30 },
      { commodity: 'fuel_gas', amount: 10 },
    ],
    outputs: [{ commodity: 'ammonia', amount: 35 }],
  },
  urea: {
    id: 'urea',
    kind: 'process',
    category: 'fertilizer_specialty',
    unlockLevel: 1,
    width: 2,
    height: 2,
    capEx: 50_000,
    fixedOverhead: 1_300,
    steamReq: 25,
    powerReq: 30,
    cwReq: 25,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresUnits: ['smr'],
    inputs: [{ commodity: 'ammonia', amount: 35 }],
    outputs: [{ commodity: 'urea', amount: 48 }],
  },
  export: {
    id: 'export',
    kind: 'process',
    category: 'storage_export',
    unlockLevel: 1,
    width: 2,
    height: 2,
    capEx: 25_000,
    fixedOverhead: 600,
    steamReq: 0,
    powerReq: 15,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    exportCapacity: EXPORT_CAPACITY_PER_TERMINAL,
    inputs: [],
    outputs: [],
  },
  tank: {
    id: 'tank',
    kind: 'process',
    category: 'storage_export',
    unlockLevel: 4,
    width: 2,
    height: 2,
    capEx: 20_000,
    fixedOverhead: 300,
    steamReq: 0,
    powerReq: 5,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    tankCapacity: TANK_CAPACITY,
    inputs: [],
    outputs: [],
  },
  cdu: {
    id: 'cdu',
    kind: 'process',
    category: 'refining_petrochem',
    unlockLevel: 8,
    width: 2,
    height: 3,
    capEx: 45_000,
    fixedOverhead: 1_200,
    steamReq: 30,
    powerReq: 20,
    cwReq: 35,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresIntake: true,
    inputs: [{ commodity: 'crude_oil', amount: 100 }],
    outputs: [
      { commodity: 'naphtha', amount: 40 },
      { commodity: 'diesel', amount: 35 },
      { commodity: 'fuel_gas', amount: 20 },
    ],
  },
  cracker: {
    id: 'cracker',
    kind: 'process',
    category: 'refining_petrochem',
    unlockLevel: 12,
    width: 2,
    height: 2,
    capEx: 55_000,
    fixedOverhead: 1_500,
    steamReq: 55,
    powerReq: 30,
    cwReq: 50,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresUnits: ['cdu'],
    inputs: [{ commodity: 'naphtha', amount: 40 }],
    outputs: [
      { commodity: 'ethylene', amount: 28 },
      { commodity: 'fuel_gas', amount: 12 },
    ],
  },
  poly: {
    id: 'poly',
    kind: 'process',
    category: 'refining_petrochem',
    unlockLevel: 16,
    width: 2,
    height: 2,
    capEx: 60_000,
    fixedOverhead: 1_600,
    steamReq: 20,
    powerReq: 45,
    cwReq: 40,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresUnits: ['cracker'],
    inputs: [{ commodity: 'ethylene', amount: 28 }],
    outputs: [{ commodity: 'hdpe', amount: 26 }],
  },
  hdt: {
    id: 'hdt',
    kind: 'process',
    category: 'refining_petrochem',
    unlockLevel: 20,
    width: 2,
    height: 2,
    capEx: 68_000,
    fixedOverhead: 1_650,
    steamReq: 35,
    powerReq: 30,
    cwReq: 30,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresIntake: true,
    requiresUnits: ['cdu'],
    inputs: [
      { commodity: 'diesel', amount: 35 },
      { commodity: 'natural_gas', amount: 8 },
    ],
    outputs: [{ commodity: 'ulsd', amount: 34 }],
  },

  // === ERA 2: ADVANCED PETROCHEM (Lv 21–45) ===
  reformer: {
    id: 'reformer',
    kind: 'process',
    category: 'refining_petrochem',
    unlockLevel: 25,
    width: 3,
    height: 2,
    capEx: 82_000,
    fixedOverhead: 1_900,
    steamReq: 40,
    powerReq: 35,
    cwReq: 40,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresUnits: ['cdu'],
    inputs: [{ commodity: 'naphtha', amount: 36 }],
    outputs: [
      { commodity: 'btx', amount: 28 },
      { commodity: 'fuel_gas', amount: 8 },
    ],
  },
  methanol: {
    id: 'methanol',
    kind: 'process',
    category: 'fertilizer_specialty',
    unlockLevel: 30,
    width: 2,
    height: 2,
    capEx: 76_000,
    fixedOverhead: 1_700,
    steamReq: 35,
    powerReq: 35,
    cwReq: 40,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresIntake: true,
    requiresUnits: ['intake'],
    inputs: [{ commodity: 'natural_gas', amount: 35 }],
    outputs: [{ commodity: 'methanol', amount: 40 }],
  },
  fcc: {
    id: 'fcc',
    kind: 'process',
    category: 'refining_petrochem',
    unlockLevel: 35,
    width: 3,
    height: 3,
    capEx: 98_000,
    fixedOverhead: 2_200,
    steamReq: 45,
    powerReq: 40,
    cwReq: 55,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresIntake: true,
    requiresUnits: ['intake'],
    inputs: [{ commodity: 'crude_oil', amount: 110 }],
    outputs: [
      { commodity: 'propylene', amount: 32 },
      { commodity: 'diesel', amount: 35 },
      { commodity: 'fuel_gas', amount: 18 },
    ],
  },
  pp_unit: {
    id: 'pp_unit',
    kind: 'process',
    category: 'refining_petrochem',
    unlockLevel: 40,
    width: 2,
    height: 2,
    capEx: 88_000,
    fixedOverhead: 1_950,
    steamReq: 25,
    powerReq: 50,
    cwReq: 45,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresUnits: ['fcc'],
    inputs: [{ commodity: 'propylene', amount: 30 }],
    outputs: [{ commodity: 'pp_resin', amount: 28 }],
  },
  hcu: {
    id: 'hcu',
    kind: 'process',
    category: 'refining_petrochem',
    unlockLevel: 45,
    width: 3,
    height: 2,
    capEx: 115_000,
    fixedOverhead: 2_500,
    steamReq: 55,
    powerReq: 45,
    cwReq: 50,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresIntake: true,
    requiresUnits: ['cdu'],
    inputs: [
      { commodity: 'crude_oil', amount: 100 },
      { commodity: 'fuel_gas', amount: 15 },
    ],
    outputs: [
      { commodity: 'jet_fuel', amount: 44 },
      { commodity: 'naphtha', amount: 24 },
    ],
  },

  // === ERA 3: SPECIALTY & MEGA-SCALE (Lv 46–75) ===
  pet_plant: {
    id: 'pet_plant',
    kind: 'process',
    category: 'refining_petrochem',
    unlockLevel: 50,
    width: 3,
    height: 2,
    capEx: 130_000,
    fixedOverhead: 2_700,
    steamReq: 45,
    powerReq: 55,
    cwReq: 45,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresUnits: ['reformer', 'cracker'],
    inputs: [
      { commodity: 'btx', amount: 24 },
      { commodity: 'ethylene', amount: 14 },
    ],
    outputs: [{ commodity: 'pet_resin', amount: 34 }],
  },
  npk_plant: {
    id: 'npk_plant',
    kind: 'process',
    category: 'fertilizer_specialty',
    unlockLevel: 55,
    width: 2,
    height: 2,
    capEx: 110_000,
    fixedOverhead: 2_300,
    steamReq: 30,
    powerReq: 40,
    cwReq: 30,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresUnits: ['smr', 'urea'],
    inputs: [
      { commodity: 'ammonia', amount: 16 },
      { commodity: 'urea', amount: 28 },
    ],
    outputs: [{ commodity: 'npk', amount: 42 }],
  },
  resin_unit: {
    id: 'resin_unit',
    kind: 'process',
    category: 'fertilizer_specialty',
    unlockLevel: 60,
    width: 2,
    height: 2,
    capEx: 122_000,
    fixedOverhead: 2_450,
    steamReq: 35,
    powerReq: 45,
    cwReq: 40,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresUnits: ['methanol'],
    inputs: [{ commodity: 'methanol', amount: 36 }],
    outputs: [{ commodity: 'resin', amount: 30 }],
  },
  pvc_plant: {
    id: 'pvc_plant',
    kind: 'process',
    category: 'refining_petrochem',
    unlockLevel: 65,
    width: 3,
    height: 2,
    capEx: 138_000,
    fixedOverhead: 2_800,
    steamReq: 35,
    powerReq: 80,
    cwReq: 50,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresUnits: ['cracker'],
    inputs: [{ commodity: 'ethylene', amount: 26 }],
    outputs: [{ commodity: 'pvc', amount: 32 }],
  },
  ccgt_utility: {
    id: 'ccgt_utility',
    kind: 'process',
    category: 'feed_utility',
    unlockLevel: 70,
    width: 3,
    height: 2,
    capEx: 110_000,
    fixedOverhead: 2_100,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 250,
    powerSupply: 250,
    cwSupply: 250,
    supportsLoadSlider: true,
    isUtilityGenerator: true,
    inputs: [{ commodity: 'fuel_gas', amount: 30 }],
    outputs: [],
  },
  mega_export: {
    id: 'mega_export',
    kind: 'process',
    category: 'storage_export',
    unlockLevel: 75,
    width: 3,
    height: 2,
    capEx: 95_000,
    fixedOverhead: 1_500,
    steamReq: 0,
    powerReq: 35,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    exportCapacity: 450,
    inputs: [],
    outputs: [],
  },

  // === ERA 4: GREEN TECH FRONTIER (Lv 76–100) ===
  solar_grid: {
    id: 'solar_grid',
    kind: 'process',
    category: 'green_tech',
    unlockLevel: 80,
    width: 3,
    height: 2,
    capEx: 125_000,
    fixedOverhead: 650,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 120,
    cwSupply: 60,
    supportsLoadSlider: false,
    isUtilityGenerator: true,
    inputs: [],
    outputs: [],
  },
  electrolyzer: {
    id: 'electrolyzer',
    kind: 'process',
    category: 'green_tech',
    unlockLevel: 85,
    width: 2,
    height: 2,
    capEx: 145_000,
    fixedOverhead: 2_200,
    steamReq: 0,
    powerReq: 95,
    cwReq: 35,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    inputs: [],
    outputs: [{ commodity: 'green_h2', amount: 24 }],
  },
  ccus_emethanol: {
    id: 'ccus_emethanol',
    kind: 'process',
    category: 'green_tech',
    unlockLevel: 90,
    width: 3,
    height: 2,
    capEx: 175_000,
    fixedOverhead: 2_800,
    steamReq: 35,
    powerReq: 60,
    cwReq: 45,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresUnits: ['electrolyzer'],
    flaringReduction: 0.2,
    inputs: [{ commodity: 'green_h2', amount: 18 }],
    outputs: [{ commodity: 'e_methanol', amount: 28 }],
  },
  saf_plant: {
    id: 'saf_plant',
    kind: 'process',
    category: 'green_tech',
    unlockLevel: 95,
    width: 3,
    height: 2,
    capEx: 210_000,
    fixedOverhead: 3_200,
    steamReq: 50,
    powerReq: 65,
    cwReq: 55,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresUnits: ['electrolyzer', 'hdt'],
    inputs: [
      { commodity: 'green_h2', amount: 14 },
      { commodity: 'ulsd', amount: 24 },
    ],
    outputs: [{ commodity: 'saf', amount: 34 }],
  },
  clean_core: {
    id: 'clean_core',
    kind: 'process',
    category: 'green_tech',
    unlockLevel: 100,
    width: 3,
    height: 3,
    capEx: 320_000,
    fixedOverhead: 1_800,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 500,
    powerSupply: 500,
    cwSupply: 500,
    supportsLoadSlider: true,
    isUtilityGenerator: true,
    inputs: [],
    outputs: [],
  },

  // === R&D-EXCLUSIVE ADVANCED UNITS (UNLOCKED VIA TECH TREE) ===
  he_cracker: {
    id: 'he_cracker',
    kind: 'process',
    category: 'refining_petrochem',
    unlockLevel: RESEARCH_LAB_UNLOCK_LEVEL,
    requiredResearch: 'zeolite_catalysts',
    width: 2,
    height: 2,
    capEx: 140_000,
    fixedOverhead: 2_300,
    steamReq: 26,
    powerReq: 18,
    cwReq: 26,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresUnits: ['cdu'],
    inputs: [{ commodity: 'naphtha', amount: 40 }],
    outputs: [
      { commodity: 'ethylene', amount: 36 },
      { commodity: 'fuel_gas', amount: 10 },
    ],
  },
  dcc_unit: {
    id: 'dcc_unit',
    kind: 'process',
    category: 'refining_petrochem',
    unlockLevel: RESEARCH_LAB_UNLOCK_LEVEL,
    requiredResearch: 'noble_bimetallics',
    width: 3,
    height: 2,
    capEx: 165_000,
    fixedOverhead: 3_100,
    steamReq: 55,
    powerReq: 65,
    cwReq: 60,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresUnits: ['cdu'],
    inputs: [{ commodity: 'naphtha', amount: 45 }],
    outputs: [
      { commodity: 'propylene', amount: 26 },
      { commodity: 'ethylene', amount: 20 },
      { commodity: 'btx', amount: 14 },
    ],
  },
  h2_fuel_cell: {
    id: 'h2_fuel_cell',
    kind: 'process',
    category: 'green_tech',
    unlockLevel: RESEARCH_LAB_UNLOCK_LEVEL,
    requiredResearch: 'h2_fuel_cell_tech',
    width: 2,
    height: 2,
    capEx: 185_000,
    fixedOverhead: 1_200,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 180,
    powerSupply: 280,
    cwSupply: 80,
    supportsLoadSlider: true,
    isUtilityGenerator: true,
    requiresUnits: ['electrolyzer'],
    inputs: [{ commodity: 'green_h2', amount: 12 }],
    outputs: [],
  },
  carbon_scrubber: {
    id: 'carbon_scrubber',
    kind: 'process',
    category: 'green_tech',
    unlockLevel: 25,
    width: 2,
    height: 2,
    capEx: 48_000,
    fixedOverhead: 480,
    steamReq: 0,
    powerReq: 35,
    cwReq: 30,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    co2ScrubRate: 140,
    overageFineDisc: 0.18,
    epaDecayBonus: 3.5,
    inputs: [],
    outputs: [],
  },
  carbon_capture_module: {
    id: 'carbon_capture_module',
    kind: 'process',
    category: 'green_tech',
    unlockLevel: RESEARCH_LAB_UNLOCK_LEVEL,
    requiredResearch: 'wet_scrubbers',
    width: 2,
    height: 2,
    capEx: 115_000,
    fixedOverhead: 950,
    steamReq: 0,
    powerReq: 50,
    cwReq: 40,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    co2ScrubRate: 280,
    overageFineDisc: 0.28,
    epaDecayBonus: 6.0,
    inputs: [],
    outputs: [],
  },
  adv_distillation: {
    id: 'adv_distillation',
    kind: 'process',
    category: 'refining_petrochem',
    unlockLevel: RESEARCH_LAB_UNLOCK_LEVEL,
    requiredResearch: 'cryo_super_headers',
    width: 3,
    height: 2,
    capEx: 185_000,
    fixedOverhead: 3_100,
    steamReq: 48,
    powerReq: 38,
    cwReq: 55,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresIntake: true,
    inputs: [{ commodity: 'crude_oil', amount: 160 }],
    outputs: [
      { commodity: 'naphtha', amount: 70 },
      { commodity: 'diesel', amount: 58 },
      { commodity: 'fuel_gas', amount: 24 },
      { commodity: 'btx', amount: 14 },
    ],
  },
  heavy_cracker: {
    id: 'heavy_cracker',
    kind: 'process',
    category: 'refining_petrochem',
    unlockLevel: RESEARCH_LAB_UNLOCK_LEVEL,
    requiredResearch: 'nano_supercatalysts',
    width: 3,
    height: 2,
    capEx: 240_000,
    fixedOverhead: 3_600,
    steamReq: 65,
    powerReq: 42,
    cwReq: 60,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: true,
    requiresUnits: ['cdu'],
    inputs: [
      { commodity: 'diesel', amount: 60 },
      { commodity: 'naphtha', amount: 35 },
    ],
    outputs: [
      { commodity: 'ethylene', amount: 44 },
      { commodity: 'propylene', amount: 32 },
      { commodity: 'btx', amount: 18 },
      { commodity: 'fuel_gas', amount: 12 },
    ],
  },

  // === FUNCTIONAL SUPPORT BUILDINGS ===
  assembly_point: {
    id: 'assembly_point',
    kind: 'building',
    category: 'support_building',
    unlockLevel: 3,
    width: 1,
    height: 1,
    capEx: 2_500,
    fixedOverhead: 25,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
    buildingBonus: { turnaroundCostDisc: 0.02, maxStacks: 5, effectRadius: 4.5, effectTarget: 'process' },
  },
  control_room: {
    id: 'control_room',
    kind: 'building',
    category: 'support_building',
    unlockLevel: 6,
    width: 2,
    height: 2,
    capEx: 18_000,
    fixedOverhead: 250,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
    buildingBonus: { wearDisc: 0.04, maxStacks: 5, effectRadius: 6.0, effectTarget: 'process' },
  },
  admin_office: {
    id: 'admin_office',
    kind: 'building',
    category: 'support_building',
    unlockLevel: 10,
    width: 2,
    height: 2,
    capEx: 14_000,
    fixedOverhead: 200,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
    buildingBonus: { overheadDisc: 0.03, maxStacks: 5, effectRadius: 6.0, effectTarget: 'process' },
  },
  industrial_filter: {
    id: 'industrial_filter',
    kind: 'building',
    category: 'support_building',
    unlockLevel: EPA_REGULATION_UNLOCK_LEVEL,
    width: 1,
    height: 1,
    capEx: 12_000,
    fixedOverhead: 160,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
    buildingBonus: { co2ScrubRate: 35, epaBuildDisc: 0.12, maxStacks: 8, effectRadius: 4.5, effectTarget: 'process' },
  },
  security_gate: {
    id: 'security_gate',
    kind: 'building',
    category: 'support_building',
    unlockLevel: 14,
    width: 2,
    height: 1,
    capEx: 6_000,
    fixedOverhead: 60,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
    buildingBonus: { expBoost: 0.05, maxStacks: 4, effectRadius: 5.0, effectTarget: 'process' },
  },
  research_lab: {
    id: 'research_lab',
    kind: 'building',
    category: 'support_building',
    unlockLevel: 20,
    width: 2,
    height: 2,
    capEx: 32_000,
    fixedOverhead: 320,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
    buildingBonus: { expBoost: 0.04, maxStacks: 3, effectRadius: 6.0, effectTarget: 'process' },
  },
  fire_station: {
    id: 'fire_station',
    kind: 'building',
    category: 'support_building',
    unlockLevel: 22,
    width: 2,
    height: 2,
    capEx: 22_000,
    fixedOverhead: 300,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
    buildingBonus: { flaringDisc: 0.1, turnaroundDaysFlat: 1, maxStacks: 3, effectRadius: 7.0, effectTarget: 'process' },
  },
  qc_lab: {
    id: 'qc_lab',
    kind: 'building',
    category: 'support_building',
    unlockLevel: 32,
    width: 2,
    height: 1,
    capEx: 20_000,
    fixedOverhead: 220,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
    buildingBonus: { exportPriceBonus: 0.02, maxStacks: 5, effectRadius: 5.5, effectTarget: 'export' },
  },
  workshop: {
    id: 'workshop',
    kind: 'building',
    category: 'support_building',
    unlockLevel: 42,
    width: 2,
    height: 2,
    capEx: 24_000,
    fixedOverhead: 260,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
    buildingBonus: { turnaroundCostDisc: 0.04, wearDisc: 0.03, maxStacks: 3, effectRadius: 6.0, effectTarget: 'process' },
  },
  weighbridge: {
    id: 'weighbridge',
    kind: 'building',
    category: 'support_building',
    unlockLevel: 52,
    width: 2,
    height: 1,
    capEx: 16_000,
    fixedOverhead: 120,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
    buildingBonus: { exportTonsFlat: 25, maxStacks: 6, effectRadius: 5.5, effectTarget: 'export' },
  },
  canteen: {
    id: 'canteen',
    kind: 'building',
    category: 'support_building',
    unlockLevel: 62,
    width: 2,
    height: 2,
    capEx: 26_000,
    fixedOverhead: 240,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
    buildingBonus: { expBoost: 0.06, overheadDisc: 0.02, maxStacks: 3, effectRadius: 6.5, effectTarget: 'process' },
  },
  rd_center: {
    id: 'rd_center',
    kind: 'building',
    category: 'support_building',
    unlockLevel: 78,
    width: 3,
    height: 2,
    capEx: 55_000,
    fixedOverhead: 500,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
    buildingBonus: { exportPriceBonus: 0.03, expBoost: 0.1, maxStacks: 2, effectRadius: 8.0, effectTarget: 'process_and_export' },
  },

  // === 14 DECORATIVE SITE PROPS (Zero upkeep, zero utilities, purely visual) ===
  rubber_cones: {
    id: 'rubber_cones',
    kind: 'prop',
    category: 'site_prop',
    unlockLevel: 2,
    width: 1,
    height: 1,
    capEx: 250,
    fixedOverhead: 0,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
  },
  asphalt_road: {
    id: 'asphalt_road',
    kind: 'prop',
    category: 'site_prop',
    unlockLevel: 5,
    width: 1,
    height: 1,
    capEx: 400,
    fixedOverhead: 0,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
  },
  hazard_bollards: {
    id: 'hazard_bollards',
    kind: 'prop',
    category: 'site_prop',
    unlockLevel: 7,
    width: 1,
    height: 1,
    capEx: 500,
    fixedOverhead: 0,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
  },
  security_fence: {
    id: 'security_fence',
    kind: 'prop',
    category: 'site_prop',
    unlockLevel: 9,
    width: 1,
    height: 1,
    capEx: 600,
    fixedOverhead: 0,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
  },
  floodlight: {
    id: 'floodlight',
    kind: 'prop',
    category: 'site_prop',
    unlockLevel: 11,
    width: 1,
    height: 1,
    capEx: 1_200,
    fixedOverhead: 0,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
  },
  buffer_trees: {
    id: 'buffer_trees',
    kind: 'prop',
    category: 'site_prop',
    unlockLevel: 15,
    width: 1,
    height: 1,
    capEx: 800,
    fixedOverhead: 0,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
  },
  windsock: {
    id: 'windsock',
    kind: 'prop',
    category: 'site_prop',
    unlockLevel: 18,
    width: 1,
    height: 1,
    capEx: 1_500,
    fixedOverhead: 0,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
  },
  parking_lot: {
    id: 'parking_lot',
    kind: 'prop',
    category: 'site_prop',
    unlockLevel: 24,
    width: 2,
    height: 1,
    capEx: 2_200,
    fixedOverhead: 0,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
  },
  pipe_arch: {
    id: 'pipe_arch',
    kind: 'prop',
    category: 'site_prop',
    unlockLevel: 28,
    width: 1,
    height: 1,
    capEx: 1_800,
    fixedOverhead: 0,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
  },
  safety_shower: {
    id: 'safety_shower',
    kind: 'prop',
    category: 'site_prop',
    unlockLevel: 38,
    width: 1,
    height: 1,
    capEx: 1_400,
    fixedOverhead: 0,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
  },
  drum_yard: {
    id: 'drum_yard',
    kind: 'prop',
    category: 'site_prop',
    unlockLevel: 48,
    width: 1,
    height: 1,
    capEx: 1_600,
    fixedOverhead: 0,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
  },
  flagpole: {
    id: 'flagpole',
    kind: 'prop',
    category: 'site_prop',
    unlockLevel: 58,
    width: 1,
    height: 1,
    capEx: 3_500,
    fixedOverhead: 0,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
  },
  helipad: {
    id: 'helipad',
    kind: 'prop',
    category: 'site_prop',
    unlockLevel: 68,
    width: 2,
    height: 2,
    capEx: 12_000,
    fixedOverhead: 0,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
  },
  turbine_plaza: {
    id: 'turbine_plaza',
    kind: 'prop',
    category: 'site_prop',
    unlockLevel: 88,
    width: 2,
    height: 2,
    capEx: 18_000,
    fixedOverhead: 0,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
  },
  // === 4 EXCLUSIVE ACHIEVEMENT MILESTONE MONUMENTS ($0 CapEx, $0 Upkeep) ===
  safety_bell_monument: {
    id: 'safety_bell_monument',
    kind: 'prop',
    category: 'site_prop',
    unlockLevel: 1,
    requiredAchievement: 'first_profit',
    width: 1,
    height: 1,
    capEx: 0,
    fixedOverhead: 0,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
  },
  crisis_memorial: {
    id: 'crisis_memorial',
    kind: 'prop',
    category: 'site_prop',
    unlockLevel: 1,
    requiredAchievement: 'crisis_responder',
    width: 1,
    height: 1,
    capEx: 0,
    fixedOverhead: 0,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
  },
  eco_fountain: {
    id: 'eco_fountain',
    kind: 'prop',
    category: 'site_prop',
    unlockLevel: 1,
    requiredAchievement: 'epa_gold_standard',
    width: 2,
    height: 2,
    capEx: 0,
    fixedOverhead: 0,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
  },
  golden_molecular_spire: {
    id: 'golden_molecular_spire',
    kind: 'prop',
    category: 'site_prop',
    unlockLevel: 1,
    requiredAchievement: 'petrochem_tycoon',
    width: 2,
    height: 2,
    capEx: 0,
    fixedOverhead: 0,
    steamReq: 0,
    powerReq: 0,
    cwReq: 0,
    steamSupply: 0,
    powerSupply: 0,
    cwSupply: 0,
    supportsLoadSlider: false,
    inputs: [],
    outputs: [],
  },
};

export function getUnitFootprint(
  type: UnitTypeId,
  facing: Rotation = 0
): { width: number; height: number } {
  const def = UNITS[type];
  return facing % 2 === 1
    ? { width: def.height, height: def.width }
    : { width: def.width, height: def.height };
}

export const MARKET_EVENTS: MarketEventDef[] = [
  {
    id: 'market_crash',
    minLevel: 12,
    duration: 10,
    multipliers: {
      urea: 0.72,
      ammonia: 0.74,
      diesel: 0.72,
      ulsd: 0.74,
      jet_fuel: 0.72,
      hdpe: 0.7,
      ethylene: 0.72,
      pp_resin: 0.72,
      pet_resin: 0.72,
      pvc: 0.74,
      methanol: 0.74,
      npk: 0.74,
      resin: 0.72,
      btx: 0.74,
      crude_oil: 1.08,
      natural_gas: 1.06,
    },
  },
  {
    id: 'crude_spike',
    minLevel: 12,
    duration: 10,
    multipliers: { crude_oil: 1.38, naphtha: 1.15, diesel: 1.18, ulsd: 1.15 },
  },
  {
    id: 'polymer_boom',
    minLevel: 12,
    duration: 10,
    multipliers: { hdpe: 1.34, ethylene: 1.24, pp_resin: 1.3, pet_resin: 1.28, pvc: 1.22 },
  },
  {
    id: 'fertilizer_shortage',
    minLevel: 12,
    duration: 10,
    multipliers: { urea: 1.35, ammonia: 1.28, npk: 1.36 },
  },
  {
    id: 'natgas_glut',
    minLevel: 12,
    duration: 10,
    multipliers: { natural_gas: 0.65, fuel_gas: 0.72, methanol: 0.9 },
  },
  {
    id: 'diesel_crunch',
    minLevel: 12,
    duration: 10,
    multipliers: { diesel: 1.32, ulsd: 1.35, jet_fuel: 1.26, crude_oil: 1.12 },
  },
  {
    id: 'aviation_surge',
    minLevel: 45,
    duration: 10,
    multipliers: { jet_fuel: 1.38, saf: 1.4, ulsd: 1.14 },
  },
  {
    id: 'specialty_supercycle',
    minLevel: 50,
    duration: 10,
    multipliers: { pet_resin: 1.32, resin: 1.35, btx: 1.24, pvc: 1.28 },
  },
  {
    id: 'green_carbon_boom',
    minLevel: 85,
    duration: 10,
    multipliers: { green_h2: 1.36, e_methanol: 1.4, saf: 1.42 },
  },
];

// === 1..100 PROGRESSION TABLE ===

export type LevelMasteryKind =
  | 'overhead'
  | 'wear'
  | 'export'
  | 'turnaround'
  | 'grant'
  | 'none';

export interface LevelDef {
  level: number;
  era: EraId;
  minExp: number;
  unlockUnits: UnitTypeId[];
  landPermit?: LandPermitDef;
  marketFeature?: 'volatility' | 'events';
  epaRegulationUnlocked?: boolean;
  masteryKind: LevelMasteryKind;
  cashGrant?: number;
}

export function expForLevel(level: number): number {
  const clamped = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(level)));
  if (clamped === 1) return 0;
  const n = clamped - 1;
  return Math.round(60 * n + 16 * Math.pow(n, 1.85)) * EXP_CURVE_MULTIPLIER;
}

export function getEraForLevel(level: number): EraId {
  if (level <= 20) return 1;
  if (level <= 45) return 2;
  if (level <= 75) return 3;
  return 4;
}

export const LEVEL_TABLE: LevelDef[] = Array.from({ length: MAX_PLAYER_LEVEL }, (_, idx) => {
  const level = idx + 1;
  const era = getEraForLevel(level);
  const minExp = expForLevel(level);
  const unlockUnits = UNIT_ORDER.filter((id) => UNITS[id].unlockLevel === level);
  const landPermit = LAND_PERMITS.find((p) => p.unlockLevel === level);
  const marketFeature: 'volatility' | 'events' | undefined =
    level === MARKET_VOLATILITY_UNLOCK_LEVEL
      ? 'volatility'
      : level === MARKET_EVENTS_UNLOCK_LEVEL
        ? 'events'
        : undefined;
  const epaRegulationUnlocked = level === EPA_REGULATION_UNLOCK_LEVEL;

  let masteryKind: LevelMasteryKind = 'none';
  let cashGrant: number | undefined;

  if (level > 1 && level % 10 === 0) {
    masteryKind = 'grant';
    cashGrant = level * 2_500; // $25k at Lv10 .. $250k at Lv100
  } else if (unlockUnits.length === 0 && !landPermit && level > 1) {
    const cycle: LevelMasteryKind[] = ['overhead', 'wear', 'export', 'turnaround'];
    masteryKind = cycle[level % cycle.length];
  }

  return {
    level,
    era,
    minExp,
    unlockUnits,
    landPermit,
    marketFeature,
    epaRegulationUnlocked,
    masteryKind,
    cashGrant,
  };
});

export const STARTER_PLANT_START_LEVEL = 16;
export const STARTER_PLANT_START_EXP = expForLevel(STARTER_PLANT_START_LEVEL);

export const EXP_REWARDS = {
  placeProcessUnit: 18,
  placeBuilding: 12,
  placeProp: 3,
  upgradePerLevel: 10, // multiplied by new unit level (Lv 2 = +20, Lv 10 = +100)
  profitableDay: 18,
  turnaroundComplete: 35,
  expandPad: 80,
  tonsPerExp: 5,
} as const;

// === RESEARCH TREE CATALOG (5 BRANCHES × 3 TIERS = 15 UPGRADES) ===

export const RESEARCH_BRANCHES: ResearchBranchId[] = [
  'metallurgy',
  'automation',
  'piping',
  'catalysis',
  'utilities',
  'safety_env',
];

export const RESEARCH_ORDER: ResearchId[] = [
  'corrosion_alloys',
  'vibration_sensors',
  'ceramic_reactors',
  'auto_turnaround',
  'hot_swap_crews',
  'digital_twin_ai',
  'booster_pumps',
  'loop_manifolds',
  'cryo_super_headers',
  'zeolite_catalysts',
  'noble_bimetallics',
  'nano_supercatalysts',
  'pinch_heat_exchangers',
  'smart_grid_vfd',
  'h2_fuel_cell_tech',
  'esd_system',
  'wet_scrubbers',
  'thermal_scrubbers',
];

export const RESEARCH_TECHS: Record<ResearchId, ResearchDef> = {
  // Branch 1: Metallurgy & Wear
  corrosion_alloys: {
    id: 'corrosion_alloys',
    branch: 'metallurgy',
    tier: 1,
    cost: 35_000,
    rpCost: 30,
    durationDays: 5,
    productCost: { commodity: 'urea', amount: 40 },
    effect: { wearDisc: 0.15 },
  },
  vibration_sensors: {
    id: 'vibration_sensors',
    branch: 'metallurgy',
    tier: 2,
    cost: 85_000,
    rpCost: 90,
    durationDays: 8,
    productCost: { commodity: 'hdpe', amount: 55 },
    prereq: 'corrosion_alloys',
    effect: { wearDisc: 0.14 },
  },
  ceramic_reactors: {
    id: 'ceramic_reactors',
    branch: 'metallurgy',
    tier: 3,
    cost: 180_000,
    rpCost: 200,
    durationDays: 12,
    productCost: { commodity: 'btx', amount: 85 },
    prereq: 'vibration_sensors',
    effect: { wearDisc: 0.16, turnaroundCostDisc: 0.15 },
  },

  // Branch 2: Process Automation & Turnaround Drones
  auto_turnaround: {
    id: 'auto_turnaround',
    branch: 'automation',
    tier: 1,
    cost: 45_000,
    rpCost: 40,
    durationDays: 6,
    productCost: { commodity: 'ammonia', amount: 45 },
    effect: { unlockAutoTurnaround: true },
  },
  hot_swap_crews: {
    id: 'hot_swap_crews',
    branch: 'automation',
    tier: 2,
    cost: 110_000,
    rpCost: 110,
    durationDays: 9,
    productCost: { commodity: 'ethylene', amount: 65 },
    prereq: 'auto_turnaround',
    effect: { turnaroundDaysFlat: 1, turnaroundCostDisc: 0.15, unlockTurnaroundDrones: true },
  },
  digital_twin_ai: {
    id: 'digital_twin_ai',
    branch: 'automation',
    tier: 3,
    cost: 220_000,
    rpCost: 220,
    durationDays: 14,
    productCost: { commodity: 'pp_resin', amount: 90 },
    prereq: 'hot_swap_crews',
    effect: { turnaroundCostDisc: 0.2, overheadDisc: 0.1 },
  },

  // Branch 3: Pipe Rack & Logistics
  booster_pumps: {
    id: 'booster_pumps',
    branch: 'piping',
    tier: 1,
    cost: 40_000,
    rpCost: 35,
    durationDays: 5,
    productCost: { commodity: 'diesel', amount: 45 },
    effect: { pipeSpeedBonus: 0.35, exportCapBonus: 0.15 },
  },
  loop_manifolds: {
    id: 'loop_manifolds',
    branch: 'piping',
    tier: 2,
    cost: 95_000,
    rpCost: 100,
    durationDays: 8,
    productCost: { commodity: 'naphtha', amount: 70 },
    prereq: 'booster_pumps',
    effect: { pipeSpeedBonus: 0.45, tankCapBonus: 0.2, exportCapBonus: 0.15 },
  },
  cryo_super_headers: {
    id: 'cryo_super_headers',
    branch: 'piping',
    tier: 3,
    cost: 210_000,
    rpCost: 210,
    durationDays: 12,
    productCost: { commodity: 'ulsd', amount: 95 },
    prereq: 'loop_manifolds',
    effect: { pipeSpeedBonus: 0.7, exportCapBonus: 0.25, flaringDisc: 0.25, unlockUnit: 'adv_distillation' },
  },

  // Branch 4: Catalysis & Advanced Reactors
  zeolite_catalysts: {
    id: 'zeolite_catalysts',
    branch: 'catalysis',
    tier: 1,
    cost: 55_000,
    rpCost: 45,
    durationDays: 6,
    productCost: { commodity: 'naphtha', amount: 55 },
    effect: { yieldBonus: 0.15, unlockUnit: 'he_cracker' },
  },
  noble_bimetallics: {
    id: 'noble_bimetallics',
    branch: 'catalysis',
    tier: 2,
    cost: 135_000,
    rpCost: 130,
    durationDays: 10,
    productCost: { commodity: 'ethylene', amount: 80 },
    prereq: 'zeolite_catalysts',
    effect: { yieldBonus: 0.1, exportPriceBonus: 0.06, unlockUnit: 'dcc_unit' },
  },
  nano_supercatalysts: {
    id: 'nano_supercatalysts',
    branch: 'catalysis',
    tier: 3,
    cost: 290_000,
    rpCost: 260,
    durationDays: 15,
    productCost: { commodity: 'propylene', amount: 110 },
    prereq: 'noble_bimetallics',
    effect: { yieldBonus: 0.12, exportPriceBonus: 0.1, unlockUnit: 'heavy_cracker' },
  },

  // Branch 5: Utility Efficiency & Clean Energy
  pinch_heat_exchangers: {
    id: 'pinch_heat_exchangers',
    branch: 'utilities',
    tier: 1,
    cost: 50_000,
    rpCost: 40,
    durationDays: 6,
    productCost: { commodity: 'urea', amount: 50 },
    effect: { steamReqDisc: 0.15, cwReqDisc: 0.15 },
  },
  smart_grid_vfd: {
    id: 'smart_grid_vfd',
    branch: 'utilities',
    tier: 2,
    cost: 120_000,
    rpCost: 115,
    durationDays: 9,
    productCost: { commodity: 'methanol', amount: 75 },
    prereq: 'pinch_heat_exchangers',
    effect: { powerReqDisc: 0.15, steamReqDisc: 0.1, cwReqDisc: 0.1 },
  },
  h2_fuel_cell_tech: {
    id: 'h2_fuel_cell_tech',
    branch: 'utilities',
    tier: 3,
    cost: 260_000,
    rpCost: 240,
    durationDays: 13,
    productCost: { commodity: 'green_h2', amount: 60 },
    prereq: 'smart_grid_vfd',
    effect: { unlockUnit: 'h2_fuel_cell', epaDecayBonus: 2 },
  },

  // Branch 6: Safety & Environment (ESD & Carbon Capture Modules)
  esd_system: {
    id: 'esd_system',
    branch: 'safety_env',
    tier: 1,
    cost: 45_000,
    rpCost: 40,
    durationDays: 5,
    productCost: { commodity: 'urea', amount: 45 },
    effect: { unlockEsdSystem: true },
  },
  wet_scrubbers: {
    id: 'wet_scrubbers',
    branch: 'safety_env',
    tier: 2,
    cost: 115_000,
    rpCost: 110,
    durationDays: 9,
    productCost: { commodity: 'methanol', amount: 70 },
    prereq: 'esd_system',
    effect: { flaringDisc: 0.3, epaFlareBuildDisc: 0.25, unlockUnit: 'carbon_capture_module' },
  },
  thermal_scrubbers: {
    id: 'thermal_scrubbers',
    branch: 'safety_env',
    tier: 3,
    cost: 240_000,
    rpCost: 220,
    durationDays: 13,
    productCost: { commodity: 'e_methanol', amount: 80 },
    prereq: 'wet_scrubbers',
    effect: { flaringDisc: 0.35, epaDecayBonus: 3 },
  },
};

// === 32-BADGE TIERED ACHIEVEMENT CATALOG (BRONZE → PLATINUM) ===

export const ACHIEVEMENT_ORDER: AchievementId[] = [
  'first_profit',
  'production_1k',
  'zero_flare_milestone',
  'automated_plant',
  'first_breakthrough',
  'clean_audit',
  'half_million',
  'revenue_1m',
  'survive_market_crash',
  'market_event_master',
  'crisis_responder',
  'clean_skies_30',
  'redline_overdrive',
  'production_25k',
  'exporter_10k',
  'peak_engineering',
  'survive_1yr',
  'millionaire',
  'profit_streak_30d',
  'crash_veteran_3',
  'efficiency_10d',
  'full_petrochem_chain',
  'revenue_25m',
  'hdpe_no_ta_2500',
  'sustained_redline',
  'survive_2yr',
  'green_frontier',
  'clean_energy_pioneer',
  'max_footprint',
  'epa_gold_standard',
  'petrochem_mogul',
  'zero_flare_century',
  'exporter_100k',
  'petrochem_tycoon',
  'survive_5yr',
  'megaplex_50d_no_ta',
  'master_of_rd',
  'first_billion',
];

export const ACHIEVEMENTS: Record<AchievementId, AchievementDef> = {
  // Bronze (6)
  first_profit: {
    id: 'first_profit',
    tier: 'bronze',
    category: 'finance',
    rewardCash: 5_000,
    rewardExp: 40,
    targetValue: 1,
    unlockProp: 'safety_bell_monument',
  },
  production_1k: {
    id: 'production_1k',
    tier: 'bronze',
    category: 'operations',
    rewardCash: 10_000,
    rewardExp: 90,
    targetValue: 1_000,
  },
  zero_flare_milestone: {
    id: 'zero_flare_milestone',
    tier: 'bronze',
    category: 'operations',
    rewardCash: 10_000,
    rewardExp: 90,
    targetValue: 10,
    unlockSkin: 'eco_emerald',
  },
  automated_plant: {
    id: 'automated_plant',
    tier: 'bronze',
    category: 'engineering',
    rewardCash: 15_000,
    rewardExp: 150,
    targetValue: 1,
  },
  first_breakthrough: {
    id: 'first_breakthrough',
    tier: 'bronze',
    category: 'engineering',
    rewardCash: 20_000,
    rewardExp: 180,
    targetValue: 1,
  },
  clean_audit: {
    id: 'clean_audit',
    tier: 'bronze',
    category: 'operations',
    rewardCash: 25_000,
    rewardExp: 200,
    targetValue: 1,
  },

  // Silver (11)
  half_million: {
    id: 'half_million',
    tier: 'silver',
    category: 'finance',
    rewardCash: 15_000,
    rewardExp: 120,
    targetValue: 500_000,
  },
  revenue_1m: {
    id: 'revenue_1m',
    tier: 'silver',
    category: 'finance',
    rewardCash: 25_000,
    rewardExp: 200,
    targetValue: 1_000_000,
  },
  survive_market_crash: {
    id: 'survive_market_crash',
    tier: 'silver',
    category: 'finance',
    rewardCash: 30_000,
    rewardExp: 250,
    targetValue: 1,
  },
  market_event_master: {
    id: 'market_event_master',
    tier: 'silver',
    category: 'finance',
    rewardCash: 35_000,
    rewardExp: 280,
    targetValue: 1,
  },
  crisis_responder: {
    id: 'crisis_responder',
    tier: 'silver',
    category: 'operations',
    rewardCash: 35_000,
    rewardExp: 300,
    targetValue: 3,
    unlockProp: 'crisis_memorial',
  },
  clean_skies_30: {
    id: 'clean_skies_30',
    tier: 'silver',
    category: 'operations',
    rewardCash: 18_000,
    rewardExp: 220,
    targetValue: 30,
  },
  redline_overdrive: {
    id: 'redline_overdrive',
    tier: 'silver',
    category: 'operations',
    rewardCash: 25_000,
    rewardExp: 250,
    targetValue: 1,
  },
  production_25k: {
    id: 'production_25k',
    tier: 'silver',
    category: 'operations',
    rewardCash: 35_000,
    rewardExp: 320,
    targetValue: 25_000,
  },
  exporter_10k: {
    id: 'exporter_10k',
    tier: 'silver',
    category: 'expansion',
    rewardCash: 25_000,
    rewardExp: 320,
    targetValue: 10_000,
  },
  peak_engineering: {
    id: 'peak_engineering',
    tier: 'silver',
    category: 'engineering',
    rewardCash: 30_000,
    rewardExp: 350,
    targetValue: 10,
  },
  survive_1yr: {
    id: 'survive_1yr',
    tier: 'silver',
    category: 'operations',
    rewardCash: 50_000,
    rewardExp: 450,
    targetValue: 365,
  },

  // Gold (14)
  millionaire: {
    id: 'millionaire',
    tier: 'gold',
    category: 'finance',
    rewardCash: 50_000,
    rewardExp: 400,
    targetValue: 1_000_000,
    unlockSkin: 'obsidian_stealth',
  },
  profit_streak_30d: {
    id: 'profit_streak_30d',
    tier: 'gold',
    category: 'finance',
    rewardCash: 60_000,
    rewardExp: 500,
    targetValue: 30,
  },
  crash_veteran_3: {
    id: 'crash_veteran_3',
    tier: 'gold',
    category: 'finance',
    rewardCash: 75_000,
    rewardExp: 600,
    targetValue: 3,
  },
  efficiency_10d: {
    id: 'efficiency_10d',
    tier: 'gold',
    category: 'operations',
    rewardCash: 45_000,
    rewardExp: 350,
    targetValue: 10,
  },
  full_petrochem_chain: {
    id: 'full_petrochem_chain',
    tier: 'gold',
    category: 'engineering',
    rewardCash: 55_000,
    rewardExp: 450,
    targetValue: 5,
    unlockSkin: 'cobalt_master',
  },
  revenue_25m: {
    id: 'revenue_25m',
    tier: 'gold',
    category: 'finance',
    rewardCash: 250_000,
    rewardExp: 1_200,
    targetValue: 25_000_000,
  },
  hdpe_no_ta_2500: {
    id: 'hdpe_no_ta_2500',
    tier: 'gold',
    category: 'operations',
    rewardCash: 90_000,
    rewardExp: 800,
    targetValue: 2_500,
  },
  sustained_redline: {
    id: 'sustained_redline',
    tier: 'gold',
    category: 'operations',
    rewardCash: 60_000,
    rewardExp: 600,
    targetValue: 10,
  },
  survive_2yr: {
    id: 'survive_2yr',
    tier: 'gold',
    category: 'operations',
    rewardCash: 150_000,
    rewardExp: 1_000,
    targetValue: 730,
  },
  green_frontier: {
    id: 'green_frontier',
    tier: 'gold',
    category: 'expansion',
    rewardCash: 75_000,
    rewardExp: 750,
    targetValue: 1,
  },
  clean_energy_pioneer: {
    id: 'clean_energy_pioneer',
    tier: 'gold',
    category: 'engineering',
    rewardCash: 80_000,
    rewardExp: 850,
    targetValue: 1,
  },
  max_footprint: {
    id: 'max_footprint',
    tier: 'gold',
    category: 'expansion',
    rewardCash: 100_000,
    rewardExp: 1_000,
    targetValue: 48,
  },
  epa_gold_standard: {
    id: 'epa_gold_standard',
    tier: 'gold',
    category: 'operations',
    rewardCash: 90_000,
    rewardExp: 850,
    targetValue: 5,
    unlockProp: 'eco_fountain',
  },
  petrochem_mogul: {
    id: 'petrochem_mogul',
    tier: 'gold',
    category: 'finance',
    rewardCash: 500_000,
    rewardExp: 2_200,
    targetValue: 50_000_000,
  },

  // Platinum (7)
  zero_flare_century: {
    id: 'zero_flare_century',
    tier: 'platinum',
    category: 'operations',
    rewardCash: 85_000,
    rewardExp: 1_000,
    targetValue: 100,
  },
  megaplex_50d_no_ta: {
    id: 'megaplex_50d_no_ta',
    tier: 'platinum',
    category: 'operations',
    rewardCash: 350_000,
    rewardExp: 2_800,
    targetValue: 50,
  },
  exporter_100k: {
    id: 'exporter_100k',
    tier: 'platinum',
    category: 'expansion',
    rewardCash: 120_000,
    rewardExp: 1_400,
    targetValue: 100_000,
  },
  petrochem_tycoon: {
    id: 'petrochem_tycoon',
    tier: 'platinum',
    category: 'finance',
    rewardCash: 150_000,
    rewardExp: 1_600,
    targetValue: 5_000_000,
    unlockProp: 'golden_molecular_spire',
  },
  survive_5yr: {
    id: 'survive_5yr',
    tier: 'platinum',
    category: 'operations',
    rewardCash: 750_000,
    rewardExp: 3_200,
    targetValue: 1_825,
  },
  master_of_rd: {
    id: 'master_of_rd',
    tier: 'platinum',
    category: 'engineering',
    rewardCash: 250_000,
    rewardExp: 2_400,
    targetValue: 18,
  },
  first_billion: {
    id: 'first_billion',
    tier: 'platinum',
    category: 'finance',
    rewardCash: 5_000_000,
    rewardExp: 5_000,
    targetValue: 1_000_000_000,
    unlockSkin: 'billionaire_gold',
  },
};

// === MILESTONE GAMEPLAY TUTORIALS ===

export type MilestoneTutorialId =
  | 'first_accessories'
  | 'live_market'
  | 'disaster_response'
  | 'market_events'
  | 'land_permits'
  | 'epa_regulation'
  | 'research_lab'
  | 'green_tech';

export interface MilestoneTutorialDef {
  id: MilestoneTutorialId;
  unlockLevel: number;
  previewUnitId?: UnitTypeId;
  accent: 'amber' | 'emerald' | 'cyan' | 'rose';
  /** Triggered dynamically on first occurrence of the event rather than immediately on level-up */
  eventTriggeredOnly?: boolean;
}

export const MILESTONE_TUTORIAL_ORDER: MilestoneTutorialId[] = [
  'first_accessories',
  'live_market',
  'disaster_response',
  'market_events',
  'land_permits',
  'epa_regulation',
  'research_lab',
  'green_tech',
];

export const MILESTONE_TUTORIALS: Record<MilestoneTutorialId, MilestoneTutorialDef> = {
  first_accessories: {
    id: 'first_accessories',
    unlockLevel: 3,
    previewUnitId: 'assembly_point',
    accent: 'amber',
  },
  live_market: {
    id: 'live_market',
    unlockLevel: MARKET_VOLATILITY_UNLOCK_LEVEL,
    previewUnitId: 'tank',
    accent: 'emerald',
  },
  disaster_response: {
    id: 'disaster_response',
    unlockLevel: DISASTER_UNLOCK_LEVEL,
    previewUnitId: 'fire_station',
    accent: 'rose',
    eventTriggeredOnly: true,
  },
  market_events: {
    id: 'market_events',
    unlockLevel: MARKET_EVENTS_UNLOCK_LEVEL,
    previewUnitId: 'cracker',
    accent: 'amber',
  },
  land_permits: {
    id: 'land_permits',
    unlockLevel: LAND_PERMITS[0].unlockLevel,
    accent: 'amber',
  },
  epa_regulation: {
    id: 'epa_regulation',
    unlockLevel: EPA_REGULATION_UNLOCK_LEVEL,
    previewUnitId: 'industrial_filter',
    accent: 'rose',
  },
  research_lab: {
    id: 'research_lab',
    unlockLevel: RESEARCH_LAB_UNLOCK_LEVEL,
    previewUnitId: 'research_lab',
    accent: 'cyan',
  },
  green_tech: {
    id: 'green_tech',
    unlockLevel: 80,
    previewUnitId: 'solar_grid',
    accent: 'emerald',
  },
};

