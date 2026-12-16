import { computeAutoPipes } from './piping';
import {
  ACHIEVEMENT_ORDER,
  ACHIEVEMENTS,
  AchievementId,
  AchievementState,
  ActiveDisaster,
  ActiveMarketEvent,
  BANKRUPTCY_NEGATIVE_DAYS,
  BUILDING_LEVEL_BONUS_STEP,
  COMMODITIES,
  COMMODITY_ORDER,
  CommodityId,
  CommodityMarketState,
  DailyReport,
  DEMOLISH_REFUND_RATIO,
  DISASTER_UNLOCK_LEVEL,
  DisasterKind,
  DisasterState,
  EPA_AUDIT_INTERVAL_DAYS,
  EPA_AUDIT_THRESHOLD,
  EPA_CRITICAL_FINE,
  EPA_CRITICAL_RESET_GAUGE,
  EPA_REGULATION_UNLOCK_LEVEL,
  EpaComplianceState,
  EraId,
  EXP_REWARDS,
  EXPANSION_STEP,
  EXPORT_CAPACITY_PER_TERMINAL,
  FLARING_PENALTY_PER_TON,
  GameState,
  getUnitFootprint,
  INITIAL_CASH,
  INITIAL_GRID_SIZE,
  IntradayLedger,
  LAND_PERMITS,
  LandPermitDef,
  Language,
  LEVEL_TABLE,
  MARKET_EVENTS,
  MARKET_EVENTS_UNLOCK_LEVEL,
  MARKET_VOLATILITY_UNLOCK_LEVEL,
  MAX_GRID_SIZE,
  MAX_UNIT_LEVEL,
  MILESTONE_TUTORIAL_ORDER,
  MILESTONE_TUTORIALS,
  MilestoneTutorialId,
  PlacedUnit,
  RD_CENTER_BASE_RP_PER_DAY,
  RESEARCH_LAB_BASE_RP_PER_DAY,
  RESEARCH_TECHS,
  ResearchId,
  ResearchState,
  Rotation,
  SavePayload,
  STARTER_PLANT_START_EXP,
  TANK_CAPACITY,
  TURNAROUND_COST_RATIO,
  TURNAROUND_DAYS,
  UNIT_LEVEL_OUTPUT_STEP,
  UNIT_LEVEL_WEAR_STEP,
  UNIT_ORDER,
  UNITS,
  UnitTypeId,
} from './types';

export const SAVE_STORAGE_KEY = 'chemworks_25d_save_v1';

// === LEVEL & EXP PROGRESSION (1..100) ===

export interface ExpLevelInfo {
  level: number;
  era: EraId;
  exp: number;
  currentTierMin: number;
  nextTierExp: number | null;
  nextTierLevel: number | null;
  nextUnlockUnits: UnitTypeId[];
  nextProcessLevel: number | null;
  nextProcessUnits: UnitTypeId[];
  progressRatio: number;
}

export function getExpLevelInfo(exp: number): ExpLevelInfo {
  let currentIdx = 0;
  for (let i = 0; i < LEVEL_TABLE.length; i++) {
    if (exp >= LEVEL_TABLE[i].minExp) {
      currentIdx = i;
    } else {
      break;
    }
  }
  const current = LEVEL_TABLE[currentIdx];
  const next = LEVEL_TABLE[currentIdx + 1] ?? null;

  const progressRatio = next
    ? Math.max(0, Math.min(1, (exp - current.minExp) / Math.max(1, next.minExp - current.minExp)))
    : 1;

  let nextProcessLevel: number | null = null;
  let nextProcessUnits: UnitTypeId[] = [];
  for (let i = currentIdx + 1; i < LEVEL_TABLE.length; i++) {
    const procUnlocks = LEVEL_TABLE[i].unlockUnits.filter((u) => UNITS[u].kind === 'process');
    if (procUnlocks.length > 0) {
      nextProcessLevel = LEVEL_TABLE[i].level;
      nextProcessUnits = procUnlocks;
      break;
    }
  }

  return {
    level: current.level,
    era: current.era,
    exp,
    currentTierMin: current.minExp,
    nextTierExp: next ? next.minExp : null,
    nextTierLevel: next ? next.level : null,
    nextUnlockUnits: next ? next.unlockUnits : [],
    nextProcessLevel,
    nextProcessUnits,
    progressRatio,
  };
}

export function getLevelUpNumber(prevExp: number, nextExp: number): number | null {
  const prevLvl = getExpLevelInfo(prevExp).level;
  const nextLvl = getExpLevelInfo(nextExp).level;
  return nextLvl > prevLvl ? nextLvl : null;
}

export function getCashGrantsBetweenExp(prevExp: number, nextExp: number): number {
  const prevLvl = getExpLevelInfo(prevExp).level;
  const nextLvl = getExpLevelInfo(nextExp).level;
  if (nextLvl <= prevLvl) return 0;
  let total = 0;
  for (let lvl = prevLvl + 1; lvl <= nextLvl; lvl++) {
    const def = LEVEL_TABLE[lvl - 1];
    if (def?.cashGrant) total += def.cashGrant;
  }
  return total;
}

export function isUnitUnlocked(
  state: Pick<GameState, 'exp' | 'lockDownstream'> & { research?: ResearchState },
  type: UnitTypeId
): boolean {
  const def = UNITS[type];
  if (def.requiredResearch) {
    return Boolean(state.research?.completedIds.includes(def.requiredResearch));
  }
  const { level } = getExpLevelInfo(state.exp);
  const reqLevel = def.unlockLevel;
  // Accessories and Tier 2+ units always follow level progression; Lv 1 units are always unlocked
  if (!state.lockDownstream && reqLevel <= 16) return true;
  return level >= reqLevel;
}

export function getNewlyUnlockedUnits(
  prevExp: number,
  nextExp: number,
  lockDownstream: boolean
): UnitTypeId[] {
  const prevLvl = getExpLevelInfo(prevExp).level;
  const nextLvl = getExpLevelInfo(nextExp).level;
  if (nextLvl <= prevLvl) return [];
  return UNIT_ORDER.filter((id) => {
    if (UNITS[id].requiredResearch) return false;
    const req = UNITS[id].unlockLevel;
    if (!lockDownstream && req <= 16) return false;
    return req > prevLvl && req <= nextLvl;
  });
}

export function getNewlyUnlockedLandPermit(
  prevExp: number,
  nextExp: number
): LandPermitDef | null {
  const prevLvl = getExpLevelInfo(prevExp).level;
  const nextLvl = getExpLevelInfo(nextExp).level;
  if (nextLvl <= prevLvl) return null;
  return LAND_PERMITS.find((p) => p.unlockLevel > prevLvl && p.unlockLevel <= nextLvl) ?? null;
}

export function getMilestoneTutorialsUpToLevel(level: number): MilestoneTutorialId[] {
  return MILESTONE_TUTORIAL_ORDER.filter(
    (id) => !MILESTONE_TUTORIALS[id].eventTriggeredOnly && MILESTONE_TUTORIALS[id].unlockLevel <= level
  );
}

export function getNewlyCrossedMilestoneTutorials(
  prevExp: number,
  nextExp: number,
  seen: MilestoneTutorialId[] = []
): MilestoneTutorialId[] {
  const prevLvl = getExpLevelInfo(prevExp).level;
  const nextLvl = getExpLevelInfo(nextExp).level;
  if (nextLvl <= prevLvl) return [];
  const seenSet = new Set(seen);
  return MILESTONE_TUTORIAL_ORDER.filter((id) => {
    const def = MILESTONE_TUTORIALS[id];
    if (def.eventTriggeredOnly) return false;
    return def.unlockLevel <= nextLvl && !seenSet.has(id);
  });
}

export function markMilestoneTutorialsSeen(
  state: GameState,
  ids: MilestoneTutorialId[]
): GameState {
  if (ids.length === 0) return state;
  const existing = state.seenMilestoneTutorials ?? [];
  const merged = Array.from(new Set([...existing, ...ids]));
  if (merged.length === existing.length) return state;
  return {
    ...state,
    seenMilestoneTutorials: merged,
  };
}

// === BUILD PREREQUISITES ===

export function getMissingPrerequisites(
  state: Pick<GameState, 'units'>,
  type: UnitTypeId
): UnitTypeId[] {
  const reqs = UNITS[type].requiresUnits;
  if (!reqs || reqs.length === 0) return [];
  const present = new Set(state.units.map((u) => u.type));
  return reqs.filter((r) => !present.has(r));
}

// === PER-UNIT UPGRADES (Lv 1..10) ===

export function isUnitUpgradeable(type: UnitTypeId): boolean {
  return UNITS[type].kind !== 'prop';
}

export function getUnitOutputMultiplier(level: number): number {
  const clamped = Math.max(1, Math.min(MAX_UNIT_LEVEL, Math.floor(level || 1)));
  return 1 + (clamped - 1) * UNIT_LEVEL_OUTPUT_STEP;
}

export function getUnitWearMultiplier(level: number): number {
  const clamped = Math.max(1, Math.min(MAX_UNIT_LEVEL, Math.floor(level || 1)));
  return Math.max(0.55, 1 - (clamped - 1) * UNIT_LEVEL_WEAR_STEP);
}

export function getBuildingBonusMultiplier(level: number): number {
  const clamped = Math.max(1, Math.min(MAX_UNIT_LEVEL, Math.floor(level || 1)));
  return 1 + (clamped - 1) * BUILDING_LEVEL_BONUS_STEP;
}

export function getUnitUpgradeCost(type: UnitTypeId, currentLevel: number): number {
  const lv = Math.max(1, Math.min(MAX_UNIT_LEVEL - 1, Math.floor(currentLevel || 1)));
  const raw = UNITS[type].capEx * 0.45 * Math.pow(1.22, lv - 1);
  return Math.round(raw / 50) * 50;
}

export function getTankCapacityForUnit(
  unit: Pick<PlacedUnit, 'type' | 'level'>,
  tankCapMult = 1
): number {
  const base = UNITS[unit.type].tankCapacity ?? TANK_CAPACITY;
  return Math.round(base * getUnitOutputMultiplier(unit.level) * tankCapMult);
}

export function getExportCapacityForUnit(unit: Pick<PlacedUnit, 'type' | 'level'>): number {
  const base = UNITS[unit.type].exportCapacity ?? EXPORT_CAPACITY_PER_TERMINAL;
  return Math.round(base * getUnitOutputMultiplier(unit.level));
}

// === SUPPORT BUILDING BONUSES & CUMULATIVE PLANT PERKS ===

export interface BuildingBonuses {
  turnaroundCostDisc: number; // capped at 0.25
  wearDisc: number; // capped at 0.28
  overheadDisc: number; // capped at 0.22
  expBoost: number; // capped at 0.45
  flaringDisc: number; // capped at 0.45 (includes CCUS)
  turnaroundDaysReduction: number; // 0 or 1
  exportPriceBonus: number; // capped at 0.16
  exportTonsFlat: number; // capped at 150
}

export function getBuildingBonuses(units: PlacedUnit[]): BuildingBonuses {
  let turnaroundCostDisc = 0;
  let wearDisc = 0;
  let overheadDisc = 0;
  let expBoost = 0;
  let flaringDisc = 0;
  let turnaroundDaysReduction = 0;
  let exportPriceBonus = 0;
  let exportTonsFlat = 0;

  // Track effective weighted stacks per building type to enforce per-building caps cleanly
  const weightedByType: Partial<Record<UnitTypeId, number>> = {};
  for (const u of units) {
    const def = UNITS[u.type];
    if (def.kind === 'building' && def.buildingBonus) {
      const potency = getBuildingBonusMultiplier(u.level);
      weightedByType[u.type] = Math.min(
        def.buildingBonus.maxStacks,
        (weightedByType[u.type] ?? 0) + potency
      );
    } else if (def.flaringReduction && u.status === 'RUNNING') {
      flaringDisc += def.flaringReduction;
    }
  }

  for (const [typeId, stacks] of Object.entries(weightedByType) as Array<[UnitTypeId, number]>) {
    const b = UNITS[typeId].buildingBonus;
    if (!b || stacks <= 0) continue;
    if (b.turnaroundCostDisc) turnaroundCostDisc += b.turnaroundCostDisc * stacks;
    if (b.wearDisc) wearDisc += b.wearDisc * stacks;
    if (b.overheadDisc) overheadDisc += b.overheadDisc * stacks;
    if (b.expBoost) expBoost += b.expBoost * stacks;
    if (b.flaringDisc) flaringDisc += b.flaringDisc * stacks;
    if (b.turnaroundDaysFlat && stacks >= 1) {
      turnaroundDaysReduction = Math.max(turnaroundDaysReduction, b.turnaroundDaysFlat);
    }
    if (b.exportPriceBonus) exportPriceBonus += b.exportPriceBonus * stacks;
    if (b.exportTonsFlat) exportTonsFlat += b.exportTonsFlat * stacks;
  }

  return {
    turnaroundCostDisc: Math.min(0.25, turnaroundCostDisc),
    wearDisc: Math.min(0.28, wearDisc),
    overheadDisc: Math.min(0.22, overheadDisc),
    expBoost: Math.min(0.45, expBoost),
    flaringDisc: Math.min(0.5, flaringDisc),
    turnaroundDaysReduction: Math.min(2, turnaroundDaysReduction),
    exportPriceBonus: Math.min(0.16, exportPriceBonus),
    exportTonsFlat: Math.min(150, Math.round(exportTonsFlat)),
  };
}

// === RESEARCH LAB, RP GENERATION, BONUSES & EPA CLEAN DECAY ===

export function createInitialResearchState(): ResearchState {
  return {
    completedIds: [],
    active: null,
    points: 0,
    totalPointsEarned: 0,
    autoTurnaroundEnabled: true,
    autoTurnaroundThreshold: 25,
    esdEnabled: true,
  };
}

export function createInitialIntradayLedger(): IntradayLedger {
  return {
    hour: 0,
    cashRemainder: 0,
    sales: 0,
    feedstockCost: 0,
    fixedOverhead: 0,
    flaringPenalty: 0,
    netSettled: 0,
  };
}

export function createInitialAchievementState(): AchievementState {
  return {
    unlocked: {},
    flareFreeStreak: 0,
    maxFlareFreeStreak: 0,
    efficiencyStreak: 0,
    maxEfficiencyStreak: 0,
    petrochemChainCompleted: false,
    marketCrashesSurvived: 0,
    disastersContained: 0,
    redlineDays: 0,
    autoTurnaroundsTriggered: 0,
    cleanAuditStreak: 0,
    maxCleanAuditStreak: 0,
    hdpeNoTurnaroundTons: 0,
    maxHdpeNoTurnaroundTons: 0,
    totalRewardCash: 0,
    totalRewardExp: 0,
  };
}

export function createInitialDisasterState(initialDelay = 10): DisasterState {
  return {
    active: null,
    daysUntilNext: initialDelay,
    resolvedCount: 0,
    escalatedCount: 0,
  };
}

export function getFireStationDisasterMods(units: PlacedUnit[]): {
  stationCount: number;
  costMult: number;
  repairDays: number;
  graceBonusDays: number;
} {
  const stationCount = Math.min(3, units.filter((u) => u.type === 'fire_station').length);
  const costMult = Math.max(0.4, 1 - stationCount * 0.25);
  const repairDays = stationCount >= 1 ? 1 : 2;
  const graceBonusDays = Math.min(2, stationCount);
  return { stationCount, costMult, repairDays, graceBonusDays };
}

export function dispatchDisasterRepair(
  state: GameState
): { nextState: GameState; cost: number } | null {
  const active = state.disaster?.active;
  if (!active || active.status !== 'ACTIVE') return null;

  const cost = Math.max(0, Math.round(active.dispatchCost));
  const nextActive: ActiveDisaster = {
    ...active,
    status: 'REPAIRING',
  };
  return {
    cost,
    nextState: {
      ...state,
      cash: Math.round(state.cash - cost),
      disaster: {
        ...state.disaster,
        active: nextActive,
      },
    },
  };
}

export function createInitialEpaState(): EpaComplianceState {
  return {
    carbonGauge: 0,
    daysUntilAudit: EPA_AUDIT_INTERVAL_DAYS,
    lastAuditFine: 0,
    lastAuditDay: null,
    totalFinesPaid: 0,
    auditCount: 0,
    criticalCount: 0,
    lastDailyDelta: 0,
  };
}

export function getDailyResearchPoints(units: PlacedUnit[]): number {
  let rp = 0;
  for (const u of units) {
    const lv = Math.max(1, u.level || 1);
    const lvFactor = 1 + (lv - 1) * 0.2;
    if (u.type === 'research_lab') {
      rp += RESEARCH_LAB_BASE_RP_PER_DAY * lvFactor;
    } else if (u.type === 'rd_center') {
      rp += RD_CENTER_BASE_RP_PER_DAY * lvFactor;
    }
  }
  return Math.round(rp);
}

export function getResearchSpeedMultiplier(units: PlacedUnit[]): number {
  const labs = units.filter((u) => u.type === 'research_lab');
  const rdCenters = units.filter((u) => u.type === 'rd_center');
  if (labs.length === 0 && rdCenters.length === 0) return 0;
  const highestLv = Math.max(...[...labs, ...rdCenters].map((u) => Math.max(1, u.level || 1)));
  const extraLabs = Math.max(0, labs.length - 1);
  const mult = 1 + (highestLv - 1) * 0.12 + extraLabs * 0.1 + rdCenters.length * 0.25;
  return Math.min(3.0, Math.round(mult * 100) / 100);
}

export interface ResearchBonuses {
  wearDisc: number;
  turnaroundCostDisc: number;
  turnaroundDaysReduction: number;
  overheadDisc: number;
  autoTurnaroundUnlocked: boolean;
  turnaroundDronesUnlocked: boolean;
  esdUnlocked: boolean;
  pipeSpeedMult: number;
  exportCapBonus: number;
  tankCapMult: number;
  flaringDisc: number;
  epaFlareBuildMult: number;
  yieldMult: number;
  exportPriceBonus: number;
  steamReqMult: number;
  powerReqMult: number;
  cwReqMult: number;
  epaDecayBonus: number;
}

export function getResearchBonuses(research?: ResearchState): ResearchBonuses {
  let wearDisc = 0;
  let turnaroundCostDisc = 0;
  let turnaroundDaysReduction = 0;
  let overheadDisc = 0;
  let autoTurnaroundUnlocked = false;
  let turnaroundDronesUnlocked = false;
  let esdUnlocked = false;
  let pipeSpeedBonus = 0;
  let exportCapBonus = 0;
  let tankCapBonus = 0;
  let flaringDisc = 0;
  let epaFlareBuildDisc = 0;
  let yieldBonus = 0;
  let exportPriceBonus = 0;
  let steamReqDisc = 0;
  let powerReqDisc = 0;
  let cwReqDisc = 0;
  let epaDecayBonus = 0;

  for (const id of research?.completedIds ?? []) {
    const tech = RESEARCH_TECHS[id];
    if (!tech) continue;
    const e = tech.effect;
    if (e.wearDisc) wearDisc += e.wearDisc;
    if (e.turnaroundCostDisc) turnaroundCostDisc += e.turnaroundCostDisc;
    if (e.turnaroundDaysFlat) turnaroundDaysReduction += e.turnaroundDaysFlat;
    if (e.overheadDisc) overheadDisc += e.overheadDisc;
    if (e.unlockAutoTurnaround) autoTurnaroundUnlocked = true;
    if (e.unlockTurnaroundDrones) turnaroundDronesUnlocked = true;
    if (e.unlockEsdSystem) esdUnlocked = true;
    if (e.pipeSpeedBonus) pipeSpeedBonus += e.pipeSpeedBonus;
    if (e.exportCapBonus) exportCapBonus += e.exportCapBonus;
    if (e.tankCapBonus) tankCapBonus += e.tankCapBonus;
    if (e.flaringDisc) flaringDisc += e.flaringDisc;
    if (e.epaFlareBuildDisc) epaFlareBuildDisc += e.epaFlareBuildDisc;
    if (e.yieldBonus) yieldBonus += e.yieldBonus;
    if (e.exportPriceBonus) exportPriceBonus += e.exportPriceBonus;
    if (e.steamReqDisc) steamReqDisc += e.steamReqDisc;
    if (e.powerReqDisc) powerReqDisc += e.powerReqDisc;
    if (e.cwReqDisc) cwReqDisc += e.cwReqDisc;
    if (e.epaDecayBonus) epaDecayBonus += e.epaDecayBonus;
  }

  return {
    wearDisc,
    turnaroundCostDisc,
    turnaroundDaysReduction,
    overheadDisc,
    autoTurnaroundUnlocked,
    turnaroundDronesUnlocked,
    esdUnlocked,
    pipeSpeedMult: 1 + pipeSpeedBonus,
    exportCapBonus,
    tankCapMult: 1 + tankCapBonus,
    flaringDisc,
    epaFlareBuildMult: Math.max(0.4, 1 - epaFlareBuildDisc),
    yieldMult: 1 + yieldBonus,
    exportPriceBonus,
    steamReqMult: Math.max(0.5, 1 - steamReqDisc),
    powerReqMult: Math.max(0.5, 1 - powerReqDisc),
    cwReqMult: Math.max(0.5, 1 - cwReqDisc),
    epaDecayBonus,
  };
}

export function getEpaCleanDecayRate(
  units: PlacedUnit[],
  research?: ResearchState
): {
  baseDecay: number;
  greenDecay: number;
  treeDecay: number;
  researchDecay: number;
  totalDecay: number;
} {
  const baseDecay = 4;
  const researchDecay = getResearchBonuses(research).epaDecayBonus;
  let greenDecay = 0;
  let treeCount = 0;
  for (const u of units) {
    if (u.type === 'buffer_trees') {
      treeCount += 1;
      continue;
    }
    if (u.status !== 'RUNNING') continue;
    if (u.type === 'ccus_emethanol') {
      greenDecay += 5;
    } else if (u.type === 'h2_fuel_cell') {
      greenDecay += 4;
    } else if (
      u.type === 'solar_grid' ||
      u.type === 'electrolyzer' ||
      u.type === 'saf_plant' ||
      u.type === 'clean_core'
    ) {
      greenDecay += 3;
    }
  }
  const treeDecay = Math.min(3, treeCount * 0.5);
  return {
    baseDecay,
    greenDecay,
    treeDecay,
    researchDecay,
    totalDecay: baseDecay + greenDecay + treeDecay + researchDecay,
  };
}

export interface PlantPerks {
  level: number;
  era: EraId;
  spotVolatilityUnlocked: boolean;
  marketEventsUnlocked: boolean;
  epaRegulationUnlocked: boolean;
  overheadMult: number;
  wearMult: number;
  turnaroundCostMult: number;
  turnaroundDays: number;
  exportCapMult: number;
  exportPriceMult: number;
  exportTonsFlat: number;
  flaringMult: number;
  epaFlareBuildMult: number;
  expMult: number;
  yieldMult: number;
  pipeSpeedMult: number;
  tankCapMult: number;
  steamReqMult: number;
  powerReqMult: number;
  cwReqMult: number;
  autoTurnaroundUnlocked: boolean;
  turnaroundDronesUnlocked: boolean;
  esdUnlocked: boolean;
  researchSpeedMult: number;
  dailyResearchPoints: number;
  maxGridUnlocked: number;
  buildingBonuses: BuildingBonuses;
  researchBonuses: ResearchBonuses;
}

export function getPlantPerks(
  state: Pick<GameState, 'exp' | 'lockDownstream'> & {
    units?: PlacedUnit[];
    gridSize?: number;
    research?: ResearchState;
  }
): PlantPerks {
  const { level, era } = getExpLevelInfo(state.exp);

  // Cumulative passive mastery perks across Levels 1..level
  let lvlOverheadDisc = 0;
  let lvlWearDisc = 0;
  let lvlExportBonus = 0;
  let lvlTurnaroundDisc = 0;

  for (let i = 0; i < level; i++) {
    const mk = LEVEL_TABLE[i].masteryKind;
    if (mk === 'overhead') lvlOverheadDisc += 0.01;
    else if (mk === 'wear') lvlWearDisc += 0.01;
    else if (mk === 'export') lvlExportBonus += 0.015;
    else if (mk === 'turnaround') lvlTurnaroundDisc += 0.01;
  }

  lvlOverheadDisc = Math.min(0.18, lvlOverheadDisc);
  lvlWearDisc = Math.min(0.18, lvlWearDisc);
  lvlExportBonus = Math.min(0.3, lvlExportBonus);
  lvlTurnaroundDisc = Math.min(0.18, lvlTurnaroundDisc);

  const buildingBonuses = getBuildingBonuses(state.units ?? []);
  const researchBonuses = getResearchBonuses(state.research);
  const researchSpeedMult = getResearchSpeedMultiplier(state.units ?? []);
  const dailyResearchPoints = getDailyResearchPoints(state.units ?? []);

  let maxGridUnlocked = INITIAL_GRID_SIZE;
  for (const permit of LAND_PERMITS) {
    if (level >= permit.unlockLevel) {
      maxGridUnlocked = Math.max(maxGridUnlocked, permit.targetGridSize);
    }
  }
  if (state.gridSize) {
    maxGridUnlocked = Math.max(maxGridUnlocked, state.gridSize);
  }

  return {
    level,
    era,
    spotVolatilityUnlocked: !state.lockDownstream || level >= MARKET_VOLATILITY_UNLOCK_LEVEL,
    marketEventsUnlocked: !state.lockDownstream || level >= MARKET_EVENTS_UNLOCK_LEVEL,
    epaRegulationUnlocked: level >= EPA_REGULATION_UNLOCK_LEVEL,
    overheadMult: Math.max(
      0.45,
      1 - lvlOverheadDisc - buildingBonuses.overheadDisc - researchBonuses.overheadDisc
    ),
    wearMult: Math.max(
      0.28,
      1 - lvlWearDisc - buildingBonuses.wearDisc - researchBonuses.wearDisc
    ),
    turnaroundCostMult: Math.max(
      0.35,
      1 - lvlTurnaroundDisc - buildingBonuses.turnaroundCostDisc - researchBonuses.turnaroundCostDisc
    ),
    turnaroundDays: Math.max(
      1,
      TURNAROUND_DAYS - buildingBonuses.turnaroundDaysReduction - researchBonuses.turnaroundDaysReduction
    ),
    exportCapMult: 1 + lvlExportBonus + researchBonuses.exportCapBonus,
    exportPriceMult: 1 + buildingBonuses.exportPriceBonus + researchBonuses.exportPriceBonus,
    exportTonsFlat: buildingBonuses.exportTonsFlat,
    flaringMult: Math.max(0.15, 1 - buildingBonuses.flaringDisc - researchBonuses.flaringDisc),
    epaFlareBuildMult: researchBonuses.epaFlareBuildMult,
    expMult: 1 + buildingBonuses.expBoost,
    yieldMult: researchBonuses.yieldMult,
    pipeSpeedMult: researchBonuses.pipeSpeedMult,
    tankCapMult: researchBonuses.tankCapMult,
    steamReqMult: researchBonuses.steamReqMult,
    powerReqMult: researchBonuses.powerReqMult,
    cwReqMult: researchBonuses.cwReqMult,
    autoTurnaroundUnlocked: researchBonuses.autoTurnaroundUnlocked,
    turnaroundDronesUnlocked: researchBonuses.turnaroundDronesUnlocked,
    esdUnlocked: researchBonuses.esdUnlocked,
    researchSpeedMult,
    dailyResearchPoints,
    maxGridUnlocked,
    buildingBonuses,
    researchBonuses,
  };
}

export interface LandExpansionInfo {
  atMaxSize: boolean;
  nextPermit: LandPermitDef | null;
  lockedByLevel: boolean;
  requiredLevel: number;
  targetGridSize: number;
  cost: number;
  affordable: boolean;
  canExpandNow: boolean;
}

export function getNextLandExpansionInfo(state: GameState): LandExpansionInfo {
  if (state.gridSize >= MAX_GRID_SIZE) {
    return {
      atMaxSize: true,
      nextPermit: null,
      lockedByLevel: false,
      requiredLevel: 1,
      targetGridSize: MAX_GRID_SIZE,
      cost: 0,
      affordable: false,
      canExpandNow: false,
    };
  }
  const nextTarget = Math.min(MAX_GRID_SIZE, state.gridSize + EXPANSION_STEP);
  const permit =
    LAND_PERMITS.find((p) => p.targetGridSize >= nextTarget) ??
    LAND_PERMITS[LAND_PERMITS.length - 1];
  const { level } = getExpLevelInfo(state.exp);
  const lockedByLevel = level < permit.unlockLevel;
  const affordable = state.cash >= permit.cost;

  return {
    atMaxSize: false,
    nextPermit: permit,
    lockedByLevel,
    requiredLevel: permit.unlockLevel,
    targetGridSize: nextTarget,
    cost: permit.cost,
    affordable,
    canExpandNow: !lockedByLevel && affordable,
  };
}

export function getUnitTurnaroundCost(state: GameState, unitType: UnitTypeId): number {
  const perks = getPlantPerks(state);
  return Math.round(UNITS[unitType].capEx * TURNAROUND_COST_RATIO * perks.turnaroundCostMult);
}

// === OPERATING LOAD & WEAR CURVES ===

export function calcUtilityMultiplier(load: number): number {
  const L = Math.max(0.5, Math.min(1.2, load));
  if (L <= 1.0) return L;
  const over = L - 1.0;
  return 1.0 + 2.8 * Math.pow(over, 1.6) + over;
}

export function calcDailyWear(load: number): number {
  const L = Math.max(0.5, Math.min(1.2, load));
  if (L <= 1.0) return 0.6 * L;
  const over = L - 1.0;
  return 0.6 + 18.0 * over * over;
}

// === MARKET ENGINE (22 COMMODITIES) ===

function clampPrice(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function createInitialMarket(fixedPrices = false): CommodityMarketState {
  const prices = {} as Record<CommodityId, number>;
  const prevPrices = {} as Record<CommodityId, number>;
  const history = {} as Record<CommodityId, number[]>;

  for (const id of COMMODITY_ORDER) {
    const def = COMMODITIES[id];
    const series: number[] = [];
    if (fixedPrices) {
      for (let i = 0; i < 30; i++) series.push(def.basePrice);
      prices[id] = def.basePrice;
      prevPrices[id] = def.basePrice;
      history[id] = series;
    } else {
      let p = def.basePrice;
      for (let i = 0; i < 29; i++) {
        const pull = (def.basePrice - p) * 0.14;
        const noise = (Math.random() - 0.5) * (def.maxPrice - def.minPrice) * 0.08;
        p = clampPrice(p + pull + noise, def.minPrice, def.maxPrice);
        series.push(Math.round(p * 10) / 10);
      }
      series.push(def.basePrice);
      prices[id] = def.basePrice;
      prevPrices[id] = series[28];
      history[id] = series;
    }
  }

  return {
    prices,
    prevPrices,
    history,
    activeEvent: null,
    daysUntilNextEvent: 12,
  };
}

function advanceMarketOneDay(
  market: CommodityMarketState,
  playerLevel: number,
  spotVolatilityUnlocked: boolean,
  marketEventsUnlocked: boolean
): CommodityMarketState {
  if (!spotVolatilityUnlocked) {
    const prices = {} as Record<CommodityId, number>;
    const prevPrices = {} as Record<CommodityId, number>;
    const history = {} as Record<CommodityId, number[]>;
    for (const id of COMMODITY_ORDER) {
      const base = COMMODITIES[id].basePrice;
      prices[id] = base;
      prevPrices[id] = base;
      const oldHist = market.history[id] ?? Array(30).fill(base);
      history[id] = [...oldHist.slice(-29), base];
    }
    return {
      prices,
      prevPrices,
      history,
      activeEvent: null,
      daysUntilNextEvent: 12,
    };
  }

  let activeEvent: ActiveMarketEvent | null = null;
  let daysUntilNextEvent = market.daysUntilNextEvent;

  if (marketEventsUnlocked) {
    activeEvent = market.activeEvent
      ? { ...market.activeEvent, daysLeft: market.activeEvent.daysLeft - 1 }
      : null;

    if (activeEvent && activeEvent.daysLeft <= 0) {
      activeEvent = null;
      daysUntilNextEvent = 10 + Math.floor(Math.random() * 9);
    } else if (!activeEvent) {
      daysUntilNextEvent -= 1;
      if (daysUntilNextEvent <= 0) {
        const eligible = MARKET_EVENTS.filter((ev) => playerLevel >= ev.minLevel);
        const pool = eligible.length > 0 ? eligible : MARKET_EVENTS;
        const picked = pool[Math.floor(Math.random() * pool.length)];
        activeEvent = {
          id: picked.id,
          daysLeft: picked.duration,
          multipliers: { ...picked.multipliers },
        };
        daysUntilNextEvent = 14;
      }
    }
  }

  const prices = { ...market.prices };
  const prevPrices = { ...market.prices };
  const history = {} as Record<CommodityId, number[]>;

  for (const id of COMMODITY_ORDER) {
    const def = COMMODITIES[id];
    const eventMult = activeEvent?.multipliers[id] ?? 1.0;
    const target = clampPrice(def.basePrice * eventMult, def.minPrice, def.maxPrice);
    const current = market.prices[id] ?? def.basePrice;
    const meanReversion = (target - current) * 0.22;
    const volatility = (Math.random() - 0.5) * (def.maxPrice - def.minPrice) * 0.095;
    const next =
      Math.round(clampPrice(current + meanReversion + volatility, def.minPrice, def.maxPrice) * 10) /
      10;
    prices[id] = next;
    prevPrices[id] = current;
    const oldHist = market.history[id] ?? Array(30).fill(def.basePrice);
    history[id] = [...oldHist.slice(-29), next];
  }

  return {
    prices,
    prevPrices,
    history,
    activeEvent,
    daysUntilNextEvent,
  };
}

// === STATE FACTORIES ===

export function createEmptyReport(day: number): DailyReport {
  return {
    day,
    sales: 0,
    feedstockCost: 0,
    fixedOverhead: 0,
    turnaroundCost: 0,
    flaringPenalty: 0,
    epaFine: 0,
    flaredTons: 0,
    flaredByCommodity: {},
    netCashflow: 0,
    exportedTons: 0,
    exportedByCommodity: {},
  };
}

let unitSeq = 1;
export function createUnitInstance(
  type: UnitTypeId,
  gx: number,
  gy: number,
  overrides?: Partial<PlacedUnit>
): PlacedUnit {
  const id = `u_${Date.now().toString(36)}_${unitSeq++}`;
  return {
    id,
    type,
    gx,
    gy,
    level: 1,
    operatingLoad: 1.0,
    condition: 100,
    status: 'RUNNING',
    turnaroundDaysLeft: 0,
    tankCommodity: 'diesel',
    tankStored: 0,
    tankMode: 'RELEASE',
    lastEffectiveRate: 1.0,
    lastLimitingReason: 'NONE',
    lastFlaredTons: 0,
    ...overrides,
  };
}

export function createEmptySandboxState(): GameState {
  return {
    day: 1,
    cash: INITIAL_CASH,
    gridSize: INITIAL_GRID_SIZE,
    units: [],
    pipes: [],
    market: createInitialMarket(true),
    lastReport: createEmptyReport(0),
    cumulative: {
      totalSales: 0,
      totalFeedstock: 0,
      totalOverhead: 0,
      totalTurnaround: 0,
      totalFlaring: 0,
      totalEpaFines: 0,
      totalCapEx: 0,
      totalExportedTons: 0,
      totalFlaredTons: 0,
      peakCash: INITIAL_CASH,
    },
    utilities: {
      steamSupplied: 0,
      steamRequired: 0,
      powerSupplied: 0,
      powerRequired: 0,
      cwSupplied: 0,
      cwRequired: 0,
      throttleFactor: 1,
    },
    allHalted: false,
    pendingTurnaroundSpend: 0,
    exp: 0,
    lockDownstream: true,
    research: createInitialResearchState(),
    achievements: createInitialAchievementState(),
    epa: createInitialEpaState(),
    disaster: createInitialDisasterState(12),
    intraday: createInitialIntradayLedger(),
    negativeCashDays: 0,
    seenMilestoneTutorials: [],
  };
}

export function createStarterPlantState(): GameState {
  const starterUnits: PlacedUnit[] = [
    createUnitInstance('intake', 2, 2),
    createUnitInstance('cdu', 6, 2),
    createUnitInstance('cogen', 2, 6),
    createUnitInstance('cogen', 2, 10),
    createUnitInstance('smr', 6, 7),
    createUnitInstance('urea', 11, 7),
    createUnitInstance('tank', 11, 2, {
      tankCommodity: 'urea',
      tankStored: 65,
      tankMode: 'RELEASE',
    }),
    createUnitInstance('export', 12, 12),
    createUnitInstance('control_room', 6, 12),
    createUnitInstance('assembly_point', 10, 13),
  ];

  const pipes = computeAutoPipes(starterUnits, INITIAL_GRID_SIZE);
  const starterCash = 120_000;

  return {
    day: 1,
    cash: starterCash,
    gridSize: INITIAL_GRID_SIZE,
    units: starterUnits,
    pipes,
    market: createInitialMarket(false),
    lastReport: createEmptyReport(0),
    cumulative: {
      totalSales: 0,
      totalFeedstock: 0,
      totalOverhead: 0,
      totalTurnaround: 0,
      totalFlaring: 0,
      totalEpaFines: 0,
      totalCapEx: 0,
      totalExportedTons: 0,
      totalFlaredTons: 0,
      peakCash: starterCash,
    },
    utilities: {
      steamSupplied: 200,
      steamRequired: 100,
      powerSupplied: 200,
      powerRequired: 130,
      cwSupplied: 200,
      cwRequired: 105,
      throttleFactor: 1,
    },
    allHalted: false,
    pendingTurnaroundSpend: 0,
    exp: STARTER_PLANT_START_EXP,
    lockDownstream: true,
    research: createInitialResearchState(),
    achievements: createInitialAchievementState(),
    epa: createInitialEpaState(),
    disaster: createInitialDisasterState(8),
    intraday: createInitialIntradayLedger(),
    negativeCashDays: 0,
    seenMilestoneTutorials: getMilestoneTutorialsUpToLevel(
      getExpLevelInfo(STARTER_PLANT_START_EXP).level
    ),
  };
}

// === PLACEMENT, UPGRADES, DEMOLISH & EXPANSION ===

export function canPlaceUnit(
  state: GameState,
  type: UnitTypeId,
  gx: number,
  gy: number,
  facing: Rotation = 0
): { ok: boolean; reason?: 'blocked' | 'funds' | 'locked' | 'prereq'; missingPrereqs?: UnitTypeId[] } {
  if (!isUnitUnlocked(state, type)) {
    return { ok: false, reason: 'locked' };
  }
  const missing = getMissingPrerequisites(state, type);
  if (missing.length > 0) {
    return { ok: false, reason: 'prereq', missingPrereqs: missing };
  }
  const def = UNITS[type];
  const fp = getUnitFootprint(type, facing);
  if (gx < 0 || gy < 0 || gx + fp.width > state.gridSize || gy + fp.height > state.gridSize) {
    return { ok: false, reason: 'blocked' };
  }
  for (const u of state.units) {
    const uFp = getUnitFootprint(u.type, u.facing);
    const overlapX = gx < u.gx + uFp.width && gx + fp.width > u.gx;
    const overlapY = gy < u.gy + uFp.height && gy + fp.height > u.gy;
    if (overlapX && overlapY) {
      return { ok: false, reason: 'blocked' };
    }
  }
  if (state.cash < def.capEx) {
    return { ok: false, reason: 'funds' };
  }
  return { ok: true };
}

export function placeUnit(
  state: GameState,
  type: UnitTypeId,
  gx: number,
  gy: number,
  facing: Rotation = 0
): { nextState: GameState; expGained: number; cashGrant: number } | null {
  const check = canPlaceUnit(state, type, gx, gy, facing);
  if (!check.ok) return null;

  const def = UNITS[type];
  const newUnit = createUnitInstance(type, gx, gy, { facing });
  const units = [...state.units, newUnit];
  const pipes = def.kind === 'process' ? computeAutoPipes(units, state.gridSize) : state.pipes;

  const expGained =
    def.kind === 'process'
      ? EXP_REWARDS.placeProcessUnit
      : def.kind === 'building'
        ? EXP_REWARDS.placeBuilding
        : EXP_REWARDS.placeProp;
  const nextExp = state.exp + expGained;
  const cashGrant = getCashGrantsBetweenExp(state.exp, nextExp);
  const nextCash = state.cash - def.capEx + cashGrant;

  return {
    expGained,
    cashGrant,
    nextState: {
      ...state,
      cash: nextCash,
      exp: nextExp,
      units,
      pipes,
      cumulative: {
        ...state.cumulative,
        totalCapEx: state.cumulative.totalCapEx + def.capEx,
        peakCash: Math.max(state.cumulative.peakCash, nextCash),
      },
    },
  };
}

export function upgradeUnit(
  state: GameState,
  unitId: string
): { nextState: GameState; cost: number; expGained: number; newLevel: number; cashGrant: number } | null {
  const unit = state.units.find((u) => u.id === unitId);
  if (!unit) return null;
  if (!isUnitUpgradeable(unit.type) || unit.level >= MAX_UNIT_LEVEL) return null;

  const cost = getUnitUpgradeCost(unit.type, unit.level);
  if (state.cash < cost) return null;

  const newLevel = unit.level + 1;
  const expGained = EXP_REWARDS.upgradePerLevel * newLevel;
  const nextExp = state.exp + expGained;
  const cashGrant = getCashGrantsBetweenExp(state.exp, nextExp);
  const nextCash = state.cash - cost + cashGrant;

  const units = state.units.map((u) =>
    u.id === unitId ? { ...u, level: newLevel } : u
  );

  return {
    cost,
    expGained,
    newLevel,
    cashGrant,
    nextState: {
      ...state,
      cash: nextCash,
      exp: nextExp,
      units,
      cumulative: {
        ...state.cumulative,
        totalCapEx: state.cumulative.totalCapEx + cost,
        peakCash: Math.max(state.cumulative.peakCash, nextCash),
      },
    },
  };
}

export function demolishUnit(
  state: GameState,
  unitId: string
): { nextState: GameState; refund: number } | null {
  const target = state.units.find((u) => u.id === unitId);
  if (!target) return null;
  // Refund 50% of base CapEx plus 35% of cumulative upgrade investment
  let upgradeInvest = 0;
  for (let lv = 1; lv < target.level; lv++) {
    upgradeInvest += getUnitUpgradeCost(target.type, lv);
  }
  const refund = Math.round(UNITS[target.type].capEx * DEMOLISH_REFUND_RATIO + upgradeInvest * 0.35);
  const units = state.units.filter((u) => u.id !== unitId);
  const pipes = computeAutoPipes(units, state.gridSize);
  const nextCash = state.cash + refund;
  const clearedDisaster =
    state.disaster?.active && state.disaster.active.unitId === unitId
      ? { ...state.disaster, active: null }
      : state.disaster;
  return {
    refund,
    nextState: {
      ...state,
      cash: nextCash,
      units,
      pipes,
      disaster: clearedDisaster,
      cumulative: {
        ...state.cumulative,
        peakCash: Math.max(state.cumulative.peakCash, nextCash),
      },
    },
  };
}

export function expandGrid(state: GameState): { nextState: GameState; cashGrant: number } | null {
  const info = getNextLandExpansionInfo(state);
  if (!info.canExpandNow) return null;

  const nextSize = info.targetGridSize;
  const pipes = computeAutoPipes(state.units, nextSize);
  const nextExp = state.exp + EXP_REWARDS.expandPad;
  const cashGrant = getCashGrantsBetweenExp(state.exp, nextExp);
  const nextCash = state.cash - info.cost + cashGrant;

  return {
    cashGrant,
    nextState: {
      ...state,
      gridSize: nextSize,
      cash: nextCash,
      exp: nextExp,
      pipes,
      cumulative: {
        ...state.cumulative,
        totalCapEx: state.cumulative.totalCapEx + info.cost,
        peakCash: Math.max(state.cumulative.peakCash, nextCash),
      },
    },
  };
}

export function initiateUnitTurnaround(state: GameState, unitId: string): GameState | null {
  const unit = state.units.find((u) => u.id === unitId);
  if (!unit || UNITS[unit.type].kind !== 'process') return null;
  if (unit.status === 'TURNAROUND_IN_PROGRESS' || unit.condition >= 99.5) return null;

  const perks = getPlantPerks(state);
  const cost = getUnitTurnaroundCost(state, unit.type);
  if (state.cash < cost) return null;

  const units = state.units.map((u) =>
    u.id === unitId
      ? {
          ...u,
          status: 'TURNAROUND_IN_PROGRESS' as const,
          turnaroundDaysLeft: perks.turnaroundDays,
          lastEffectiveRate: 0,
          lastLimitingReason: 'TURNAROUND' as const,
        }
      : u
  );

  return {
    ...state,
    cash: state.cash - cost,
    units,
    pendingTurnaroundSpend: state.pendingTurnaroundSpend + cost,
    cumulative: {
      ...state.cumulative,
      totalTurnaround: state.cumulative.totalTurnaround + cost,
    },
    achievements:
      unit.type === 'poly'
        ? {
            ...state.achievements,
            hdpeNoTurnaroundTons: 0,
          }
        : state.achievements,
  };
}

// === RESEARCH ACTIONS ===

export function canStartResearch(
  state: GameState,
  techId: ResearchId
): { ok: boolean; reason?: 'no_lab' | 'completed' | 'busy' | 'prereq' | 'funds' | 'rp' } {
  const hasLab = state.units.some((u) => u.type === 'research_lab' || u.type === 'rd_center');
  if (!hasLab) return { ok: false, reason: 'no_lab' };
  if (state.research.completedIds.includes(techId)) return { ok: false, reason: 'completed' };
  if (state.research.active) return { ok: false, reason: 'busy' };
  const tech = RESEARCH_TECHS[techId];
  if (tech.prereq && !state.research.completedIds.includes(tech.prereq)) {
    return { ok: false, reason: 'prereq' };
  }
  if (state.cash < tech.cost) return { ok: false, reason: 'funds' };
  if (state.research.points < tech.rpCost) return { ok: false, reason: 'rp' };
  return { ok: true };
}

export function startResearch(state: GameState, techId: ResearchId): GameState | null {
  const check = canStartResearch(state, techId);
  if (!check.ok) return null;
  const tech = RESEARCH_TECHS[techId];
  return {
    ...state,
    cash: state.cash - tech.cost,
    research: {
      ...state.research,
      points: Math.max(0, state.research.points - tech.rpCost),
      active: {
        id: techId,
        progressDays: 0,
        totalDays: tech.durationDays,
      },
    },
    cumulative: {
      ...state.cumulative,
      totalCapEx: state.cumulative.totalCapEx + tech.cost,
    },
  };
}

export function setAutoTurnaroundConfig(
  state: GameState,
  enabled: boolean,
  threshold: number
): GameState {
  const clamped = Math.max(10, Math.min(60, Math.round(threshold / 5) * 5));
  return {
    ...state,
    research: {
      ...state.research,
      autoTurnaroundEnabled: enabled,
      autoTurnaroundThreshold: clamped,
    },
  };
}

export function setEsdConfig(state: GameState, enabled: boolean): GameState {
  return {
    ...state,
    research: {
      ...state.research,
      esdEnabled: enabled,
    },
  };
}

// === ACHIEVEMENT PROGRESS & EVALUATION ===

export function countActivePetrochemChainStages(units: PlacedUnit[]): number {
  const isActive = (u: PlacedUnit) => u.status === 'RUNNING' && u.lastEffectiveRate > 0.05;
  let stages = 0;
  if (units.some((u) => u.type === 'intake' && isActive(u))) stages += 1;
  if (units.some((u) => u.type === 'cdu' && isActive(u))) stages += 1;
  if (units.some((u) => (u.type === 'cracker' || u.type === 'he_cracker') && isActive(u))) {
    stages += 1;
  }
  if (units.some((u) => u.type === 'poly' && isActive(u))) stages += 1;
  if (units.some((u) => (u.type === 'export' || u.type === 'mega_export') && isActive(u))) {
    stages += 1;
  }
  return stages;
}

export function getAchievementProgress(
  state: GameState,
  id: AchievementId
): { current: number; target: number; ratio: number } {
  const def = ACHIEVEMENTS[id];
  const unlocked = Boolean(state.achievements.unlocked[id]);
  if (unlocked) {
    return { current: def.targetValue, target: def.targetValue, ratio: 1 };
  }

  let current = 0;
  switch (id) {
    case 'first_profit':
      current = state.lastReport.netCashflow > 0 ? 1 : 0;
      break;
    case 'zero_flare_milestone':
    case 'clean_skies_30':
    case 'zero_flare_century':
      current = Math.max(state.achievements.flareFreeStreak, state.achievements.maxFlareFreeStreak);
      break;
    case 'automated_plant':
      current = state.achievements.autoTurnaroundsTriggered;
      break;
    case 'first_breakthrough':
      current = state.research.completedIds.length;
      break;
    case 'clean_audit':
      current = state.achievements.maxCleanAuditStreak;
      break;
    case 'half_million':
    case 'millionaire':
    case 'petrochem_tycoon':
    case 'petrochem_mogul':
      current = Math.max(state.cash, state.cumulative.peakCash);
      break;
    case 'revenue_1m':
    case 'revenue_25m':
      current = state.cumulative.totalSales;
      break;
    case 'survive_market_crash':
      current = state.achievements.marketCrashesSurvived;
      break;
    case 'crisis_responder':
      current = Math.max(
        state.achievements.disastersContained,
        state.disaster?.resolvedCount ?? 0
      );
      break;
    case 'efficiency_10d':
      current = Math.max(
        state.achievements.efficiencyStreak,
        state.achievements.maxEfficiencyStreak
      );
      break;
    case 'full_petrochem_chain':
      current = state.achievements.petrochemChainCompleted
        ? 5
        : countActivePetrochemChainStages(state.units);
      break;
    case 'first_billion':
      current = Math.max(state.cumulative.totalSales, state.cash, state.cumulative.peakCash);
      break;
    case 'hdpe_no_ta_2500':
      current = Math.floor(
        Math.max(state.achievements.hdpeNoTurnaroundTons, state.achievements.maxHdpeNoTurnaroundTons)
      );
      break;
    case 'survive_1yr':
    case 'survive_2yr':
    case 'survive_5yr':
      current = state.day;
      break;
    case 'redline_overdrive':
      current = state.achievements.redlineDays > 0 ? 1 : 0;
      break;
    case 'sustained_redline':
      current = state.achievements.redlineDays;
      break;
    case 'exporter_10k':
    case 'exporter_100k':
      current = Math.floor(state.cumulative.totalExportedTons);
      break;
    case 'peak_engineering':
      current = state.units.reduce((max, u) => Math.max(max, u.level || 1), 1);
      break;
    case 'green_frontier':
      current = state.units.some(
        (u) =>
          u.type === 'electrolyzer' ||
          u.type === 'ccus_emethanol' ||
          u.type === 'saf_plant' ||
          u.type === 'h2_fuel_cell'
      )
        ? 1
        : 0;
      break;
    case 'clean_energy_pioneer':
      current = state.units.some((u) => u.type === 'h2_fuel_cell') ? 1 : 0;
      break;
    case 'max_footprint':
      current = state.gridSize;
      break;
    case 'epa_gold_standard':
      current = Math.max(
        state.achievements.cleanAuditStreak,
        state.achievements.maxCleanAuditStreak
      );
      break;
    case 'master_of_rd':
      current = state.research.completedIds.length;
      break;
  }

  const clamped = Math.max(0, Math.min(def.targetValue, current));
  return {
    current: clamped,
    target: def.targetValue,
    ratio: def.targetValue > 0 ? clamped / def.targetValue : 0,
  };
}

export function evaluateAchievements(state: GameState): {
  nextState: GameState;
  newlyUnlockedAchievements: AchievementId[];
  rewardCashTotal: number;
  rewardExpTotal: number;
} {
  const unlocked = { ...state.achievements.unlocked };
  const newlyUnlocked: AchievementId[] = [];
  let rewardCashTotal = 0;
  let rewardExpTotal = 0;

  for (const id of ACHIEVEMENT_ORDER) {
    if (unlocked[id] !== undefined) continue;
    const prog = getAchievementProgress(state, id);
    if (prog.current >= prog.target) {
      unlocked[id] = state.day;
      newlyUnlocked.push(id);
      rewardCashTotal += ACHIEVEMENTS[id].rewardCash;
      rewardExpTotal += ACHIEVEMENTS[id].rewardExp;
    }
  }

  if (newlyUnlocked.length === 0) {
    return {
      nextState: state,
      newlyUnlockedAchievements: [],
      rewardCashTotal: 0,
      rewardExpTotal: 0,
    };
  }

  const nextExp = state.exp + rewardExpTotal;
  const milestoneGrant = getCashGrantsBetweenExp(state.exp, nextExp);
  const nextCash = Math.round(state.cash + rewardCashTotal + milestoneGrant);

  return {
    newlyUnlockedAchievements: newlyUnlocked,
    rewardCashTotal: rewardCashTotal + milestoneGrant,
    rewardExpTotal,
    nextState: {
      ...state,
      cash: nextCash,
      exp: nextExp,
      cumulative: {
        ...state.cumulative,
        peakCash: Math.max(state.cumulative.peakCash, nextCash),
      },
      achievements: {
        ...state.achievements,
        unlocked,
        totalRewardCash: state.achievements.totalRewardCash + rewardCashTotal,
        totalRewardExp: state.achievements.totalRewardExp + rewardExpTotal,
      },
    },
  };
}

// === LIVE HOURLY OPERATING FLOW & DAILY SIMULATION STEP (ALL 28 PROCESS UNITS) ===

// Topological execution order so upstream products populate pools before downstream consumers run
const PROCESS_EXECUTION_ORDER: UnitTypeId[] = [
  // Primary feedstock crackers & reformers
  'cdu',
  'fcc',
  'hcu',
  'smr',
  'methanol',
  'electrolyzer',
  // Secondary conversions
  'cracker',
  'he_cracker',
  'dcc_unit',
  'reformer',
  'hdt',
  'urea',
  'ccus_emethanol',
  // Tertiary & specialty syntheses
  'poly',
  'pp_unit',
  'pet_plant',
  'npk_plant',
  'resin_unit',
  'pvc_plant',
  'saf_plant',
];

export interface LiveOperatingFlow {
  dailySales: number;
  dailyFeedstockCost: number;
  dailyFixedOverhead: number;
  dailyFlaringPenalty: number;
  dailyOperatingNet: number;
  hourlySales: number;
  hourlyFeedstockCost: number;
  hourlyFixedOverhead: number;
  hourlyFlaringPenalty: number;
  hourlyNet: number;
  utilities: GameState['utilities'];
}

/**
 * Pure, read-only evaluation of the plant's current daily operating input/output
 * (and its 1/24 hourly settlement slice) without mutating tanks, wear, or timers.
 */
export function evaluateCurrentDailyOperatingFlow(state: GameState): LiveOperatingFlow {
  const perks = getPlantPerks(state);
  const prices = state.market.prices;
  const activeDisaster = state.disaster?.active ?? null;
  const units: PlacedUnit[] = state.units.map((u) => ({ ...u }));

  let fixedOverhead = 0;
  for (const u of units) {
    fixedOverhead += UNITS[u.type].fixedOverhead * perks.overheadMult;
  }

  const activeProcessUnits = units.filter(
    (u) => UNITS[u.type].kind === 'process' && u.status === 'RUNNING'
  );

  let steamSupplied = 0;
  let powerSupplied = 0;
  let cwSupplied = 0;
  let utilityFuelDemand = 0;
  let utilityH2Demand = 0;

  for (const u of activeProcessUnits) {
    const def = UNITS[u.type];
    if (!def.isUtilityGenerator) continue;
    const lvScale = getUnitOutputMultiplier(u.level);
    const L = def.supportsLoadSlider ? u.operatingLoad : 1.0;
    steamSupplied += def.steamSupply * L * lvScale;
    powerSupplied += def.powerSupply * L * lvScale;
    cwSupplied += def.cwSupply * L * lvScale;
    for (const inp of def.inputs) {
      if (inp.commodity === 'fuel_gas') {
        utilityFuelDemand += inp.amount * calcUtilityMultiplier(L) * lvScale;
      } else if (inp.commodity === 'green_h2') {
        utilityH2Demand += inp.amount * calcUtilityMultiplier(L) * lvScale;
      }
    }
  }

  let steamRequired = 0;
  let powerRequired = 0;
  let cwRequired = 0;

  for (const u of activeProcessUnits) {
    const def = UNITS[u.type];
    if (def.isUtilityGenerator) continue;
    const lvScale = getUnitOutputMultiplier(u.level);
    const mult = def.supportsLoadSlider ? calcUtilityMultiplier(u.operatingLoad) : 1.0;
    const lvUtilScale = 1 + (lvScale - 1) * 0.85;
    steamRequired += def.steamReq * mult * lvUtilScale * perks.steamReqMult;
    powerRequired += def.powerReq * mult * lvUtilScale * perks.powerReqMult;
    cwRequired += def.cwReq * mult * lvUtilScale * perks.cwReqMult;
  }

  // Cooling Water Pump Failure disaster cuts plant-wide CW supply by 45% while uncontained
  if (activeDisaster && activeDisaster.kind === 'cw_pump_failure') {
    cwSupplied *= activeDisaster.status === 'ACTIVE' ? 0.55 : 0.85;
  }

  const steamRatio = steamRequired > 0 ? Math.min(1, steamSupplied / steamRequired) : 1;
  const powerRatio = powerRequired > 0 ? Math.min(1, powerSupplied / powerRequired) : 1;
  const cwRatio = cwRequired > 0 ? Math.min(1, cwSupplied / cwRequired) : 1;
  const throttleFactor = Math.min(steamRatio, powerRatio, cwRatio);

  const activeIntakes = activeProcessUnits.filter((u) => u.type === 'intake');
  const hasIntake = activeIntakes.length > 0 && throttleFactor > 0;

  const produced = {} as Record<CommodityId, number>;
  for (const id of COMMODITY_ORDER) {
    produced[id] = 0;
  }

  let feedstockCost = 0;
  const activeTanks = activeProcessUnits.filter((u) => u.type === 'tank');

  const peekAvailable = (commodity: CommodityId): number => {
    let avail = produced[commodity];
    for (const t of activeTanks) {
      if (t.tankCommodity === commodity && t.tankMode === 'RELEASE' && t.tankStored > 0) {
        avail += t.tankStored;
      }
    }
    return avail;
  };

  const drawIntermediate = (commodity: CommodityId, needed: number): number => {
    if (needed <= 0) return 0;
    let drawn = 0;
    const fromPool = Math.min(produced[commodity], needed);
    produced[commodity] -= fromPool;
    drawn += fromPool;

    let rem = needed - drawn;
    if (rem > 0.0001) {
      for (const t of activeTanks) {
        if (t.tankCommodity === commodity && t.tankMode === 'RELEASE' && t.tankStored > 0) {
          const take = Math.min(t.tankStored, rem);
          t.tankStored -= take;
          drawn += take;
          rem -= take;
          if (rem <= 0.0001) break;
        }
      }
    }
    return drawn;
  };

  for (const unitType of PROCESS_EXECUTION_ORDER) {
    const def = UNITS[unitType];
    for (const u of activeProcessUnits) {
      if (u.type !== unitType) continue;
      if (def.requiresIntake && !hasIntake) continue;
      const lvScale = getUnitOutputMultiplier(u.level);
      let disasterRateMult = 1.0;
      if (activeDisaster && activeDisaster.unitId === u.id) {
        if (activeDisaster.status === 'ACTIVE') {
          disasterRateMult =
            activeDisaster.kind === 'mini_fire'
              ? 0.5
              : activeDisaster.kind === 'pipeline_rupture'
                ? 0.65
                : 0.8;
        } else {
          disasterRateMult = 0.85;
        }
      }
      const desiredRate = u.operatingLoad * lvScale * throttleFactor * disasterRateMult;
      if (desiredRate <= 0.0001) continue;

      let feedRatio = 1.0;
      for (const inp of def.inputs) {
        if (inp.commodity === 'crude_oil' || inp.commodity === 'natural_gas') continue;
        if (inp.commodity === 'fuel_gas' && def.requiresIntake) continue;
        const needed = inp.amount * desiredRate;
        const avail = peekAvailable(inp.commodity);
        if (needed > 0) {
          feedRatio = Math.min(feedRatio, Math.min(1, avail / needed));
        }
      }

      const actualRate = desiredRate * feedRatio;
      if (actualRate > 0.0001) {
        for (const inp of def.inputs) {
          const qty = inp.amount * actualRate;
          if (inp.commodity === 'crude_oil' || inp.commodity === 'natural_gas') {
            feedstockCost += qty * (prices[inp.commodity] ?? COMMODITIES[inp.commodity].basePrice);
          } else if (inp.commodity === 'fuel_gas' && def.requiresIntake) {
            const internal = drawIntermediate('fuel_gas', qty);
            const purchased = Math.max(0, qty - internal);
            feedstockCost += purchased * (prices.fuel_gas ?? COMMODITIES.fuel_gas.basePrice);
          } else {
            drawIntermediate(inp.commodity, qty);
          }
        }
        for (const out of def.outputs) {
          produced[out.commodity] += out.amount * actualRate * perks.yieldMult;
        }
      }
    }
  }

  if (utilityFuelDemand > 0) {
    const internalFuel = drawIntermediate('fuel_gas', utilityFuelDemand);
    const shortfall = Math.max(0, utilityFuelDemand - internalFuel);
    if (shortfall > 0) {
      feedstockCost += shortfall * (prices.natural_gas ?? COMMODITIES.natural_gas.basePrice);
    }
  }

  if (utilityH2Demand > 0) {
    const internalH2 = drawIntermediate('green_h2', utilityH2Demand);
    const shortfall = Math.max(0, utilityH2Demand - internalH2);
    if (shortfall > 0) {
      feedstockCost += shortfall * (prices.green_h2 ?? COMMODITIES.green_h2.basePrice);
    }
  }

  const activeExports = activeProcessUnits.filter((u) => (UNITS[u.type].exportCapacity ?? 0) > 0);
  let baseExportCap = 0;
  for (const e of activeExports) {
    baseExportCap += getExportCapacityForUnit(e);
  }
  let remainingExportCapacity =
    activeExports.length > 0
      ? (baseExportCap * perks.exportCapMult + perks.exportTonsFlat) * throttleFactor
      : 0;

  let sales = 0;
  let flaredTons = 0;

  const sellableOrder = COMMODITY_ORDER.filter((c) => !COMMODITIES[c].isFeedstockOnly);
  sellableOrder.sort(
    (a, b) => (prices[b] ?? COMMODITIES[b].basePrice) - (prices[a] ?? COMMODITIES[a].basePrice)
  );

  for (const commodity of sellableOrder) {
    let dailyOut = produced[commodity];
    const assignedTanks = activeTanks.filter((t) => t.tankCommodity === commodity);
    const holdTanks = assignedTanks.filter((t) => t.tankMode === 'HOLD');
    const releaseTanks = assignedTanks.filter((t) => t.tankMode === 'RELEASE');
    const unitPrice = (prices[commodity] ?? COMMODITIES[commodity].basePrice) * perks.exportPriceMult;

    if (holdTanks.length > 0 && releaseTanks.length === 0) {
      for (const t of holdTanks) {
        if (dailyOut <= 0) break;
        const cap = getTankCapacityForUnit(t, perks.tankCapMult);
        const space = Math.max(0, cap - t.tankStored);
        const stored = Math.min(space, dailyOut);
        t.tankStored += stored;
        dailyOut -= stored;
      }
      if (dailyOut > 0.01) flaredTons += dailyOut;
      continue;
    }

    for (const t of holdTanks) {
      if (dailyOut <= 0) break;
      const cap = getTankCapacityForUnit(t, perks.tankCapMult);
      const space = Math.max(0, cap - t.tankStored);
      const stored = Math.min(space, dailyOut);
      t.tankStored += stored;
      dailyOut -= stored;
    }

    if (dailyOut > 0 && remainingExportCapacity > 0) {
      const sold = Math.min(dailyOut, remainingExportCapacity);
      remainingExportCapacity -= sold;
      dailyOut -= sold;
      sales += sold * unitPrice;
    }

    for (const t of releaseTanks) {
      if (t.tankStored > 0 && remainingExportCapacity > 0) {
        const soldFromTank = Math.min(t.tankStored, remainingExportCapacity);
        t.tankStored -= soldFromTank;
        remainingExportCapacity -= soldFromTank;
        sales += soldFromTank * unitPrice;
      }
    }

    if (dailyOut > 0.01) {
      for (const t of releaseTanks) {
        const cap = getTankCapacityForUnit(t, perks.tankCapMult);
        const space = Math.max(0, cap - t.tankStored);
        const buffered = Math.min(space, dailyOut);
        t.tankStored += buffered;
        dailyOut -= buffered;
        if (dailyOut <= 0.01) break;
      }
    }

    if (dailyOut > 0.01) flaredTons += dailyOut;
  }

  const esdStopsFlaring = perks.esdUnlocked && state.research.esdEnabled;
  const flaringPenalty = esdStopsFlaring
    ? 0
    : flaredTons * FLARING_PENALTY_PER_TON * perks.flaringMult;
  const dailyOperatingNet = sales - feedstockCost - fixedOverhead - flaringPenalty;

  return {
    dailySales: sales,
    dailyFeedstockCost: feedstockCost,
    dailyFixedOverhead: fixedOverhead,
    dailyFlaringPenalty: flaringPenalty,
    dailyOperatingNet,
    hourlySales: sales / 24,
    hourlyFeedstockCost: feedstockCost / 24,
    hourlyFixedOverhead: fixedOverhead / 24,
    hourlyFlaringPenalty: flaringPenalty / 24,
    hourlyNet: dailyOperatingNet / 24,
    utilities: {
      steamSupplied: Math.round(steamSupplied),
      steamRequired: Math.round(steamRequired),
      powerSupplied: Math.round(powerSupplied),
      powerRequired: Math.round(powerRequired),
      cwSupplied: Math.round(cwSupplied),
      cwRequired: Math.round(cwRequired),
      throttleFactor,
    },
  };
}

/**
 * Settles 1/24 of the plant's current input/output cashflow on hours 01:00..23:00.
 * Daily systems (tanks, wear, R&D, EPA, EXP, market, bankruptcy) remain at 24:00.
 */
export function simulateOneHour(state: GameState): {
  nextState: GameState;
  cashDelta: number;
  hourlyNet: number;
} {
  const flow = evaluateCurrentDailyOperatingFlow(state);
  const rawNext = state.intraday.cashRemainder + flow.hourlyNet;
  const cashDelta = rawNext >= 0 ? Math.floor(rawNext) : Math.ceil(rawNext);
  const nextRemainder = rawNext - cashDelta;
  const nextCash = state.cash + cashDelta;

  const nextState: GameState = {
    ...state,
    cash: nextCash,
    utilities: flow.utilities,
    cumulative: {
      ...state.cumulative,
      peakCash: Math.max(state.cumulative.peakCash, nextCash),
    },
    intraday: {
      hour: Math.min(23, state.intraday.hour + 1),
      cashRemainder: nextRemainder,
      sales: state.intraday.sales + flow.hourlySales,
      feedstockCost: state.intraday.feedstockCost + flow.hourlyFeedstockCost,
      fixedOverhead: state.intraday.fixedOverhead + flow.hourlyFixedOverhead,
      flaringPenalty: state.intraday.flaringPenalty + flow.hourlyFlaringPenalty,
      netSettled: state.intraday.netSettled + flow.hourlyNet,
    },
  };

  return {
    nextState,
    cashDelta,
    hourlyNet: flow.hourlyNet,
  };
}

export interface EpaTickEvent {
  kind: 'audit_fine' | 'audit_pass' | 'critical';
  fine: number;
}

export interface DisasterTickEvent {
  kind: 'spawned' | 'resolved' | 'escalated';
  disasterKind: DisasterKind;
  unitId: string;
  fine?: number;
}

export interface TickEvents {
  exportedProfit: boolean;
  flared: boolean;
  newHardTurnaround: boolean;
  bankrupt: boolean;
  exportPopups: Array<{ unitId: string; amount: number }>;
  expGained: number;
  newlyUnlocked: UnitTypeId[];
  newlyUnlockedPermit: LandPermitDef | null;
  leveledUpTo: number | null;
  cashGrant: number;
  completedResearch: ResearchId | null;
  researchUnlockedUnit: UnitTypeId | null;
  researchPointsEarned: number;
  autoTurnaroundsTriggered: number;
  esdHaltsTriggered: number;
  epaEvent: EpaTickEvent | null;
  disasterEvent: DisasterTickEvent | null;
  newlyUnlockedAchievements: AchievementId[];
}

const DISASTER_BASE_CONFIG: Record<
  DisasterKind,
  { dispatchCost: number; dailyPenalty: number; escalateFine: number; baseGraceDays: number }
> = {
  pipeline_rupture: {
    dispatchCost: 2_200,
    dailyPenalty: 1_200,
    escalateFine: 8_000,
    baseGraceDays: 4,
  },
  cw_pump_failure: {
    dispatchCost: 1_800,
    dailyPenalty: 1_000,
    escalateFine: 7_500,
    baseGraceDays: 4,
  },
  mini_fire: {
    dispatchCost: 3_000,
    dailyPenalty: 1_600,
    escalateFine: 11_000,
    baseGraceDays: 4,
  },
};

export function simulateOneDay(state: GameState): { nextState: GameState; events: TickEvents } {
  const perks = getPlantPerks(state);
  const prices = state.market.prices;
  const units: PlacedUnit[] = state.units.map((u) => ({
    ...u,
    lastEffectiveRate: 0,
    lastLimitingReason: 'NONE',
    lastFlaredTons: 0,
  }));

  // Snapshot active disaster if its target unit still exists
  const existingDisaster = state.disaster?.active ?? null;
  let activeDisaster: ActiveDisaster | null =
    existingDisaster && units.some((u) => u.id === existingDisaster.unitId)
      ? { ...existingDisaster }
      : null;

  let newHardTurnaround = false;
  let completedTurnarounds = 0;
  let fixedOverhead = 0;

  // 1. Fixed overhead & turnaround countdown
  for (const u of units) {
    const def = UNITS[u.type];
    fixedOverhead += def.fixedOverhead * perks.overheadMult;
    if (def.kind !== 'process') {
      u.status = 'RUNNING';
      u.lastEffectiveRate = 1;
      continue;
    }
    if (u.status === 'TURNAROUND_IN_PROGRESS') {
      u.turnaroundDaysLeft -= 1;
      u.lastLimitingReason = 'TURNAROUND';
      if (u.turnaroundDaysLeft <= 0) {
        u.turnaroundDaysLeft = 0;
        u.condition = 100;
        u.status = 'RUNNING';
        u.lastLimitingReason = 'NONE';
        completedTurnarounds += 1;
      }
    } else if (u.status === 'HALTED') {
      u.lastLimitingReason = 'HALTED';
    } else if (u.status === 'HARD_TURNAROUND') {
      u.lastLimitingReason = 'TURNAROUND';
    }
  }

  const activeProcessUnits = units.filter(
    (u) => UNITS[u.type].kind === 'process' && u.status === 'RUNNING'
  );

  // 2. Utility supply vs demand (including Lv 1..10 unit scale & R&D efficiency buffs)
  let steamSupplied = 0;
  let powerSupplied = 0;
  let cwSupplied = 0;
  let utilityFuelDemand = 0;
  let utilityH2Demand = 0;

  for (const u of activeProcessUnits) {
    const def = UNITS[u.type];
    if (!def.isUtilityGenerator) continue;
    const lvScale = getUnitOutputMultiplier(u.level);
    const L = def.supportsLoadSlider ? u.operatingLoad : 1.0;
    steamSupplied += def.steamSupply * L * lvScale;
    powerSupplied += def.powerSupply * L * lvScale;
    cwSupplied += def.cwSupply * L * lvScale;
    for (const inp of def.inputs) {
      if (inp.commodity === 'fuel_gas') {
        utilityFuelDemand += inp.amount * calcUtilityMultiplier(L) * lvScale;
      } else if (inp.commodity === 'green_h2') {
        utilityH2Demand += inp.amount * calcUtilityMultiplier(L) * lvScale;
      }
    }
    u.lastEffectiveRate = L * lvScale;
  }

  let steamRequired = 0;
  let powerRequired = 0;
  let cwRequired = 0;

  for (const u of activeProcessUnits) {
    const def = UNITS[u.type];
    if (def.isUtilityGenerator) continue;
    const lvScale = getUnitOutputMultiplier(u.level);
    const mult = def.supportsLoadSlider ? calcUtilityMultiplier(u.operatingLoad) : 1.0;
    // Utility draw scales slightly more efficiently with unit upgrades (0.85 factor on extra lv output)
    const lvUtilScale = 1 + (lvScale - 1) * 0.85;
    steamRequired += def.steamReq * mult * lvUtilScale * perks.steamReqMult;
    powerRequired += def.powerReq * mult * lvUtilScale * perks.powerReqMult;
    cwRequired += def.cwReq * mult * lvUtilScale * perks.cwReqMult;
  }

  // Cooling Water Pump Failure disaster cuts plant-wide CW supply by 45% while uncontained
  if (activeDisaster && activeDisaster.kind === 'cw_pump_failure') {
    cwSupplied *= activeDisaster.status === 'ACTIVE' ? 0.55 : 0.85;
  }

  const steamRatio = steamRequired > 0 ? Math.min(1, steamSupplied / steamRequired) : 1;
  const powerRatio = powerRequired > 0 ? Math.min(1, powerSupplied / powerRequired) : 1;
  const cwRatio = cwRequired > 0 ? Math.min(1, cwSupplied / cwRequired) : 1;
  const throttleFactor = Math.min(steamRatio, powerRatio, cwRatio);

  // 3. Feedstock Intake availability
  const activeIntakes = activeProcessUnits.filter((u) => u.type === 'intake');
  const hasIntake = activeIntakes.length > 0 && throttleFactor > 0;
  for (const u of activeIntakes) {
    u.lastEffectiveRate = throttleFactor * getUnitOutputMultiplier(u.level);
    if (throttleFactor < 0.999) u.lastLimitingReason = 'UTILITY';
  }

  // Production / consumption pools across all 22 commodities
  const produced = {} as Record<CommodityId, number>;
  const consumed = {} as Record<CommodityId, number>;
  for (const id of COMMODITY_ORDER) {
    produced[id] = 0;
    consumed[id] = 0;
  }

  let feedstockCost = 0;
  const activeTanks = activeProcessUnits.filter((u) => u.type === 'tank');

  const peekAvailable = (commodity: CommodityId): number => {
    let avail = produced[commodity];
    for (const t of activeTanks) {
      if (t.tankCommodity === commodity && t.tankMode === 'RELEASE' && t.tankStored > 0) {
        avail += t.tankStored;
      }
    }
    return avail;
  };

  const drawIntermediate = (commodity: CommodityId, needed: number): number => {
    if (needed <= 0) return 0;
    let drawn = 0;
    const fromPool = Math.min(produced[commodity], needed);
    produced[commodity] -= fromPool;
    drawn += fromPool;

    let rem = needed - drawn;
    if (rem > 0.0001) {
      for (const t of activeTanks) {
        if (t.tankCommodity === commodity && t.tankMode === 'RELEASE' && t.tankStored > 0) {
          const take = Math.min(t.tankStored, rem);
          t.tankStored -= take;
          drawn += take;
          rem -= take;
          if (rem <= 0.0001) break;
        }
      }
    }
    consumed[commodity] += drawn;
    return drawn;
  };

  let hdpeProducedToday = 0;
  const commodityProducers: Partial<Record<CommodityId, PlacedUnit[]>> = {};
  const recordProducer = (c: CommodityId, u: PlacedUnit) => {
    if (!commodityProducers[c]) commodityProducers[c] = [];
    commodityProducers[c]!.push(u);
  };

  // 4. Execute all chemical conversion units in exact topological order
  for (const unitType of PROCESS_EXECUTION_ORDER) {
    const def = UNITS[unitType];
    for (const u of activeProcessUnits) {
      if (u.type !== unitType) continue;

      if (def.requiresIntake && !hasIntake) {
        u.lastEffectiveRate = 0;
        u.lastLimitingReason = 'NO_INTAKE';
        continue;
      }

      const lvScale = getUnitOutputMultiplier(u.level);
      let disasterRateMult = 1.0;
      if (activeDisaster && activeDisaster.unitId === u.id) {
        if (activeDisaster.status === 'ACTIVE') {
          disasterRateMult =
            activeDisaster.kind === 'mini_fire'
              ? 0.5
              : activeDisaster.kind === 'pipeline_rupture'
                ? 0.65
                : 0.8;
        } else {
          disasterRateMult = 0.85;
        }
      }
      const desiredRate = u.operatingLoad * lvScale * throttleFactor * disasterRateMult;
      if (desiredRate <= 0.0001) {
        u.lastEffectiveRate = 0;
        u.lastLimitingReason = 'UTILITY';
        continue;
      }

      // Compute limiting intermediate ratio across non-feedstock inputs
      let feedRatio = 1.0;
      for (const inp of def.inputs) {
        if (inp.commodity === 'crude_oil' || inp.commodity === 'natural_gas') continue;
        // Fuel gas on intake-backed units (SMR, HCU) can fall back to market purchase if internal pool is short
        if (inp.commodity === 'fuel_gas' && def.requiresIntake) continue;
        const needed = inp.amount * desiredRate;
        const avail = peekAvailable(inp.commodity);
        if (needed > 0) {
          feedRatio = Math.min(feedRatio, Math.min(1, avail / needed));
        }
      }

      const actualRate = desiredRate * feedRatio;
      u.lastEffectiveRate = actualRate;

      if (feedRatio < 0.999) {
        u.lastLimitingReason = 'FEEDSTOCK';
      } else if (throttleFactor < 0.999) {
        u.lastLimitingReason = 'UTILITY';
      }

      if (actualRate > 0.0001) {
        // Consume inputs & charge purchased feedstocks
        for (const inp of def.inputs) {
          const qty = inp.amount * actualRate;
          if (inp.commodity === 'crude_oil' || inp.commodity === 'natural_gas') {
            feedstockCost += qty * (prices[inp.commodity] ?? COMMODITIES[inp.commodity].basePrice);
            consumed[inp.commodity] += qty;
          } else if (inp.commodity === 'fuel_gas' && def.requiresIntake) {
            const internal = drawIntermediate('fuel_gas', qty);
            const purchased = Math.max(0, qty - internal);
            feedstockCost += purchased * (prices.fuel_gas ?? COMMODITIES.fuel_gas.basePrice);
            consumed.fuel_gas += purchased;
          } else {
            drawIntermediate(inp.commodity, qty);
          }
        }

        // Produce outputs (amplified by Premium Catalytic Research yieldMult)
        for (const out of def.outputs) {
          const producedQty = out.amount * actualRate * perks.yieldMult;
          produced[out.commodity] += producedQty;
          if (out.commodity === 'hdpe') {
            hdpeProducedToday += producedQty;
          }
          recordProducer(out.commodity, u);
        }
      }
    }
  }

  // 4B. Utility fuel settlement (Cogen/CCGT use internal Fuel Gas; H2 Fuel Cell uses internal Green H2)
  if (utilityFuelDemand > 0) {
    const internalFuel = drawIntermediate('fuel_gas', utilityFuelDemand);
    const shortfall = Math.max(0, utilityFuelDemand - internalFuel);
    if (shortfall > 0) {
      feedstockCost += shortfall * (prices.natural_gas ?? COMMODITIES.natural_gas.basePrice);
      consumed.natural_gas += shortfall;
    }
  }
  if (utilityH2Demand > 0) {
    const internalH2 = drawIntermediate('green_h2', utilityH2Demand);
    const shortfall = Math.max(0, utilityH2Demand - internalH2);
    if (shortfall > 0) {
      feedstockCost += shortfall * (prices.green_h2 ?? COMMODITIES.green_h2.basePrice);
      consumed.green_h2 += shortfall;
    }
  }

  // 5. Tank Farms + Export Terminals + Flaring
  for (const t of activeTanks) {
    t.lastEffectiveRate = throttleFactor * getUnitOutputMultiplier(t.level);
    if (throttleFactor < 0.999) t.lastLimitingReason = 'UTILITY';
  }

  const activeExports = activeProcessUnits.filter((u) => (UNITS[u.type].exportCapacity ?? 0) > 0);
  let baseExportCap = 0;
  for (const e of activeExports) {
    baseExportCap += getExportCapacityForUnit(e);
    e.lastEffectiveRate = throttleFactor * getUnitOutputMultiplier(e.level);
    if (throttleFactor < 0.999) e.lastLimitingReason = 'UTILITY';
  }
  let remainingExportCapacity =
    activeExports.length > 0
      ? (baseExportCap * perks.exportCapMult + perks.exportTonsFlat) * throttleFactor
      : 0;

  let sales = 0;
  let exportedTons = 0;
  const exportedByCommodity: Partial<Record<CommodityId, number>> = {};
  let flaredTons = 0;
  const flaredByCommodity: Partial<Record<CommodityId, number>> = {};

  // Sell highest-price commodities first to maximize player margin
  const sellableOrder = COMMODITY_ORDER.filter((c) => !COMMODITIES[c].isFeedstockOnly);
  sellableOrder.sort(
    (a, b) => (prices[b] ?? COMMODITIES[b].basePrice) - (prices[a] ?? COMMODITIES[a].basePrice)
  );

  for (const commodity of sellableOrder) {
    let dailyOut = produced[commodity];
    const assignedTanks = activeTanks.filter((t) => t.tankCommodity === commodity);
    const holdTanks = assignedTanks.filter((t) => t.tankMode === 'HOLD');
    const releaseTanks = assignedTanks.filter((t) => t.tankMode === 'RELEASE');
    const unitPrice = (prices[commodity] ?? COMMODITIES[commodity].basePrice) * perks.exportPriceMult;

    if (holdTanks.length > 0 && releaseTanks.length === 0) {
      for (const t of holdTanks) {
        if (dailyOut <= 0) break;
        const cap = getTankCapacityForUnit(t, perks.tankCapMult);
        const space = Math.max(0, cap - t.tankStored);
        const stored = Math.min(space, dailyOut);
        t.tankStored += stored;
        dailyOut -= stored;
      }
      if (dailyOut > 0.01) {
        flaredTons += dailyOut;
        flaredByCommodity[commodity] = (flaredByCommodity[commodity] ?? 0) + dailyOut;
        for (const p of commodityProducers[commodity] ?? []) {
          p.lastFlaredTons += dailyOut / (commodityProducers[commodity]!.length || 1);
        }
      }
      continue;
    }

    for (const t of holdTanks) {
      if (dailyOut <= 0) break;
      const cap = getTankCapacityForUnit(t, perks.tankCapMult);
      const space = Math.max(0, cap - t.tankStored);
      const stored = Math.min(space, dailyOut);
      t.tankStored += stored;
      dailyOut -= stored;
    }

    if (dailyOut > 0 && remainingExportCapacity > 0) {
      const sold = Math.min(dailyOut, remainingExportCapacity);
      remainingExportCapacity -= sold;
      dailyOut -= sold;
      exportedTons += sold;
      sales += sold * unitPrice;
      exportedByCommodity[commodity] = (exportedByCommodity[commodity] ?? 0) + sold;
    }

    for (const t of releaseTanks) {
      if (t.tankStored > 0 && remainingExportCapacity > 0) {
        const soldFromTank = Math.min(t.tankStored, remainingExportCapacity);
        t.tankStored -= soldFromTank;
        remainingExportCapacity -= soldFromTank;
        exportedTons += soldFromTank;
        sales += soldFromTank * unitPrice;
        exportedByCommodity[commodity] = (exportedByCommodity[commodity] ?? 0) + soldFromTank;
      }
    }

    if (dailyOut > 0.01) {
      for (const t of releaseTanks) {
        const cap = getTankCapacityForUnit(t, perks.tankCapMult);
        const space = Math.max(0, cap - t.tankStored);
        const buffered = Math.min(space, dailyOut);
        t.tankStored += buffered;
        dailyOut -= buffered;
        if (dailyOut <= 0.01) break;
      }
    }

    if (dailyOut > 0.01) {
      flaredTons += dailyOut;
      flaredByCommodity[commodity] = (flaredByCommodity[commodity] ?? 0) + dailyOut;
      for (const p of commodityProducers[commodity] ?? []) {
        p.lastFlaredTons += dailyOut / (commodityProducers[commodity]!.length || 1);
      }
    }
  }

  const esdPreventsFlaring = perks.esdUnlocked && state.research.esdEnabled;
  const flaringPenalty = esdPreventsFlaring
    ? 0
    : flaredTons * FLARING_PENALTY_PER_TON * perks.flaringMult;

  // Check simultaneous 120% Redline Overdrive BEFORE end-of-day wear/auto-turnaround changes statuses
  const loadCapableProcessUnits = units.filter(
    (u) => UNITS[u.type].kind === 'process' && UNITS[u.type].supportsLoadSlider
  );
  const allAt120Load =
    loadCapableProcessUnits.length > 0 &&
    loadCapableProcessUnits.every(
      (u) => u.status === 'RUNNING' && u.operatingLoad >= 1.199
    );

  // 6. Equipment wear + Automated Turnaround Triggers
  const hoursAlreadySettled = Math.max(0, Math.min(23, state.intraday?.hour ?? 0));
  const remainingFraction = (24 - hoursAlreadySettled) / 24;
  const finalHourOperatingNet =
    (sales - feedstockCost - fixedOverhead - flaringPenalty) * remainingFraction +
    (state.intraday?.cashRemainder ?? 0);

  let autoTurnaroundSpend = 0;
  let autoTurnaroundsTriggered = 0;
  let esdHaltsTriggered = 0;
  let hdpeEnteredTurnaround = units.some(
    (u) =>
      u.type === 'poly' &&
      (u.status === 'TURNAROUND_IN_PROGRESS' || u.status === 'HARD_TURNAROUND')
  );
  let projectedCash = state.cash + finalHourOperatingNet;

  for (const u of units) {
    if (UNITS[u.type].kind !== 'process') continue;
    if (u.status === 'RUNNING') {
      const disasterWearExtra =
        activeDisaster &&
        activeDisaster.status === 'ACTIVE' &&
        activeDisaster.unitId === u.id &&
        activeDisaster.kind === 'mini_fire'
          ? 8
          : 0;
      const wear =
        calcDailyWear(u.operatingLoad) * perks.wearMult * getUnitWearMultiplier(u.level) +
        disasterWearExtra;
      u.condition = Math.max(0, u.condition - wear);

      if (
        perks.autoTurnaroundUnlocked &&
        state.research.autoTurnaroundEnabled &&
        u.condition <= state.research.autoTurnaroundThreshold
      ) {
        const autoCost = Math.round(
          UNITS[u.type].capEx * TURNAROUND_COST_RATIO * perks.turnaroundCostMult
        );
        if (projectedCash >= autoCost) {
          projectedCash -= autoCost;
          autoTurnaroundSpend += autoCost;
          autoTurnaroundsTriggered += 1;
          u.status = 'TURNAROUND_IN_PROGRESS';
          u.turnaroundDaysLeft = perks.turnaroundDays;
          u.lastEffectiveRate = 0;
          u.lastLimitingReason = 'TURNAROUND';
          if (u.type === 'poly') hdpeEnteredTurnaround = true;
          continue;
        }
      }

      // Automated Emergency Shutdown (ESD): safely halts unit at <= 5% before 0% Hard Turnaround
      if (perks.esdUnlocked && state.research.esdEnabled && u.condition <= 5) {
        u.condition = Math.max(5, Math.round(u.condition * 10) / 10);
        u.status = 'HALTED';
        u.lastEffectiveRate = 0;
        u.lastLimitingReason = 'HALTED';
        esdHaltsTriggered += 1;
        continue;
      }

      if (u.condition <= 0.001) {
        u.condition = 0;
        u.status = 'HARD_TURNAROUND';
        u.lastEffectiveRate = 0;
        u.lastLimitingReason = 'TURNAROUND';
        newHardTurnaround = true;
        if (u.type === 'poly') hdpeEnteredTurnaround = true;
      }
    }
  }

  // ESD severe flaring protection: auto-halt highest-flaring process producer when flaring > 25 t/d
  if (perks.esdUnlocked && state.research.esdEnabled && flaredTons > 25) {
    let worstUnit: PlacedUnit | null = null;
    for (const u of units) {
      const def = UNITS[u.type];
      if (
        def.kind !== 'process' ||
        def.isUtilityGenerator ||
        u.type === 'intake' ||
        u.type === 'tank' ||
        (def.exportCapacity ?? 0) > 0 ||
        u.status !== 'RUNNING'
      ) {
        continue;
      }
      if (u.lastFlaredTons > 5 && (!worstUnit || u.lastFlaredTons > worstUnit.lastFlaredTons)) {
        worstUnit = u;
      }
    }
    if (worstUnit) {
      worstUnit.status = 'HALTED';
      worstUnit.lastEffectiveRate = 0;
      worstUnit.lastLimitingReason = 'HALTED';
      esdHaltsTriggered += 1;
    }
  }

  // 7. Update pipe segment active flow visual speeds
  const unitMap = new Map(units.map((u) => [u.id, u]));
  const pipes = state.pipes.map((p) => {
    const src = unitMap.get(p.fromUnitId);
    const dst = unitMap.get(p.toUnitId);
    let flow = 0;
    if (src && dst && src.status === 'RUNNING' && dst.status === 'RUNNING') {
      if (src.type === 'intake') {
        flow = dst.lastEffectiveRate * 40;
      } else if (src.type === 'tank') {
        flow = src.tankMode === 'RELEASE' && (exportedByCommodity[p.commodity] ?? 0) > 0 ? 35 : 0;
      } else {
        const outDef = UNITS[src.type].outputs.find((o) => o.commodity === p.commodity);
        flow = outDef ? outDef.amount * src.lastEffectiveRate * perks.yieldMult : 0;
      }
    }
    return { ...p, activeFlow: flow };
  });

  // 7B. Research Lab daily RP generation & active project advancement
  const researchPointsEarned = perks.dailyResearchPoints;
  let nextResearch: ResearchState = {
    ...state.research,
    points: state.research.points + researchPointsEarned,
    totalPointsEarned: state.research.totalPointsEarned + researchPointsEarned,
  };
  let completedResearch: ResearchId | null = null;
  let researchUnlockedUnit: UnitTypeId | null = null;
  if (state.research.active && perks.researchSpeedMult > 0) {
    const nextProgress = state.research.active.progressDays + perks.researchSpeedMult;
    if (nextProgress >= state.research.active.totalDays) {
      completedResearch = state.research.active.id;
      researchUnlockedUnit = RESEARCH_TECHS[completedResearch]?.effect.unlockUnit ?? null;
      nextResearch = {
        ...nextResearch,
        completedIds: state.research.completedIds.includes(completedResearch)
          ? state.research.completedIds
          : [...state.research.completedIds, completedResearch],
        active: null,
      };
    } else {
      nextResearch = {
        ...nextResearch,
        active: {
          ...state.research.active,
          progressDays: Math.round(nextProgress * 100) / 100,
        },
      };
    }
  }

  // 7C. EPA Carbon Penalty Gauge & Fine-Only Audits (Unlocks at Level 90 with CCS)
  let nextEpa: EpaComplianceState = { ...state.epa };
  let epaFine = 0;
  let epaEvent: EpaTickEvent | null = null;
  let cleanAuditPassed = false;
  let failedAudit = false;

  if (perks.epaRegulationUnlocked) {
    let delta = 0;
    const fireEpaExtra =
      activeDisaster &&
      activeDisaster.status === 'ACTIVE' &&
      activeDisaster.kind === 'mini_fire'
        ? 5.5
        : 0;
    if (flaredTons > 0.01 && !esdPreventsFlaring) {
      delta =
        Math.max(
          1.5,
          Math.round(flaredTons * 0.45 * perks.flaringMult * perks.epaFlareBuildMult * 10) / 10
        ) + fireEpaExtra;
    } else if (fireEpaExtra > 0) {
      delta = fireEpaExtra;
    } else {
      const decayInfo = getEpaCleanDecayRate(units, nextResearch);
      delta = -decayInfo.totalDecay;
    }

    let nextGauge = Math.max(0, Math.min(100, Math.round((nextEpa.carbonGauge + delta) * 10) / 10));
    nextEpa.lastDailyDelta = delta;

    if (nextGauge >= 100) {
      // Critical 100% threshold — Fine Only (no forced shutdowns)
      epaFine = EPA_CRITICAL_FINE;
      nextGauge = EPA_CRITICAL_RESET_GAUGE;
      nextEpa.daysUntilAudit = EPA_AUDIT_INTERVAL_DAYS;
      nextEpa.criticalCount += 1;
      nextEpa.lastAuditFine = epaFine;
      nextEpa.lastAuditDay = state.day;
      nextEpa.totalFinesPaid += epaFine;
      epaEvent = { kind: 'critical', fine: epaFine };
      failedAudit = true;
    } else {
      nextEpa.daysUntilAudit -= 1;
      if (nextEpa.daysUntilAudit <= 0) {
        nextEpa.daysUntilAudit = EPA_AUDIT_INTERVAL_DAYS;
        nextEpa.auditCount += 1;
        nextEpa.lastAuditDay = state.day;
        if (nextGauge >= EPA_AUDIT_THRESHOLD) {
          epaFine = 15_000 + Math.round(nextGauge * 350);
          nextEpa.lastAuditFine = epaFine;
          nextEpa.totalFinesPaid += epaFine;
          epaEvent = { kind: 'audit_fine', fine: epaFine };
          failedAudit = true;
        } else {
          nextEpa.lastAuditFine = 0;
          epaEvent = { kind: 'audit_pass', fine: 0 };
          cleanAuditPassed = true;
        }
      }
    }

    nextEpa.carbonGauge = nextGauge;
  }

  // 7D. Dynamic Plant Disasters (Unlocks at Level 10+, one active at a time)
  let disasterPenaltyToday = 0;
  let disasterResolvedExp = 0;
  let disasterEscalated = false;
  let disasterEvent: DisasterTickEvent | null = null;
  let nextDisaster: DisasterState = {
    active: activeDisaster,
    daysUntilNext: state.disaster?.daysUntilNext ?? 10,
    resolvedCount: state.disaster?.resolvedCount ?? 0,
    escalatedCount: state.disaster?.escalatedCount ?? 0,
  };

  if (nextDisaster.active) {
    const cur = nextDisaster.active;
    const cfg = DISASTER_BASE_CONFIG[cur.kind];
    if (cur.status === 'REPAIRING') {
      const nextRepairLeft = cur.repairDaysLeft - 1;
      if (nextRepairLeft <= 0) {
        disasterEvent = {
          kind: 'resolved',
          disasterKind: cur.kind,
          unitId: cur.unitId,
        };
        disasterResolvedExp = 120;
        nextDisaster = {
          active: null,
          daysUntilNext: 12 + Math.floor(Math.random() * 9),
          resolvedCount: nextDisaster.resolvedCount + 1,
          escalatedCount: nextDisaster.escalatedCount,
        };
      } else {
        nextDisaster = {
          ...nextDisaster,
          active: { ...cur, repairDaysLeft: nextRepairLeft },
        };
      }
    } else {
      // Uncontained active disaster accrues daily penalty & ticks toward escalation shutdown
      disasterPenaltyToday += cfg.dailyPenalty;
      const nextEscalate = cur.daysUntilEscalate - 1;
      if (nextEscalate <= 0) {
        disasterEscalated = true;
        disasterPenaltyToday += cfg.escalateFine;
        const target = units.find((u) => u.id === cur.unitId);
        if (target && UNITS[target.type].kind === 'process') {
          target.condition = 0;
          target.status = 'HARD_TURNAROUND';
          target.lastEffectiveRate = 0;
          target.lastLimitingReason = 'TURNAROUND';
          newHardTurnaround = true;
          if (target.type === 'poly') hdpeEnteredTurnaround = true;
        }
        disasterEvent = {
          kind: 'escalated',
          disasterKind: cur.kind,
          unitId: cur.unitId,
          fine: cfg.escalateFine,
        };
        nextDisaster = {
          active: null,
          daysUntilNext: 14 + Math.floor(Math.random() * 8),
          resolvedCount: nextDisaster.resolvedCount,
          escalatedCount: nextDisaster.escalatedCount + 1,
        };
      } else {
        nextDisaster = {
          ...nextDisaster,
          active: {
            ...cur,
            daysUntilEscalate: nextEscalate,
            totalPenaltyAccrued: cur.totalPenaltyAccrued + cfg.dailyPenalty,
          },
        };
      }
    }
  } else if (perks.level >= DISASTER_UNLOCK_LEVEL) {
    const runningForDisaster = units.filter(
      (u) => UNITS[u.type].kind === 'process' && u.status === 'RUNNING'
    );
    if (runningForDisaster.length > 0) {
      const nextCountdown = nextDisaster.daysUntilNext - 1;
      if (nextCountdown <= 0) {
        const kinds: DisasterKind[] = ['pipeline_rupture', 'cw_pump_failure', 'mini_fire'];
        const pickedKind = kinds[Math.floor(Math.random() * kinds.length)];
        let candidates = runningForDisaster;
        if (pickedKind === 'cw_pump_failure') {
          const utils = runningForDisaster.filter((u) => UNITS[u.type].isUtilityGenerator);
          if (utils.length > 0) candidates = utils;
        } else if (pickedKind === 'mini_fire') {
          const hot = runningForDisaster.filter(
            (u) =>
              u.type === 'smr' ||
              u.type === 'cdu' ||
              u.type === 'cracker' ||
              u.type === 'he_cracker' ||
              u.type === 'fcc' ||
              u.type === 'hcu' ||
              u.type === 'cogen'
          );
          if (hot.length > 0) candidates = hot;
        } else {
          const nonUtil = runningForDisaster.filter((u) => !UNITS[u.type].isUtilityGenerator);
          if (nonUtil.length > 0) candidates = nonUtil;
        }
        const targetUnit = candidates[Math.floor(Math.random() * candidates.length)];
        const fireMods = getFireStationDisasterMods(units);
        const cfg = DISASTER_BASE_CONFIG[pickedKind];
        const dispatchCost = Math.round((cfg.dispatchCost * fireMods.costMult) / 50) * 50;
        const spawned: ActiveDisaster = {
          id: `dis_${state.day}_${Math.random().toString(36).slice(2, 6)}`,
          kind: pickedKind,
          unitId: targetUnit.id,
          status: 'ACTIVE',
          daysUntilEscalate: cfg.baseGraceDays + fireMods.graceBonusDays,
          repairDaysLeft: fireMods.repairDays,
          dispatchCost,
          totalPenaltyAccrued: 0,
          startedDay: state.day + 1,
        };
        nextDisaster = {
          ...nextDisaster,
          active: spawned,
          daysUntilNext: 14,
        };
        disasterEvent = {
          kind: 'spawned',
          disasterKind: pickedKind,
          unitId: targetUnit.id,
        };
      } else {
        nextDisaster = {
          ...nextDisaster,
          daysUntilNext: nextCountdown,
        };
      }
    }
  }

  // 8. EXP, Level-Ups & Milestone Cash Grants
  const fullDaySales = (state.intraday?.sales ?? 0) + sales * remainingFraction;
  const fullDayFeedstock = (state.intraday?.feedstockCost ?? 0) + feedstockCost * remainingFraction;
  const fullDayOverhead = (state.intraday?.fixedOverhead ?? 0) + fixedOverhead * remainingFraction;
  const fullDayFlaring = (state.intraday?.flaringPenalty ?? 0) + flaringPenalty * remainingFraction;

  const rawExpFromExports = Math.floor(exportedTons / EXP_REWARDS.tonsPerExp);
  const rawExpFromProfit =
    fullDaySales - fullDayFeedstock - fullDayOverhead - fullDayFlaring - epaFine > 0
      ? EXP_REWARDS.profitableDay
      : 0;
  const rawExpFromTurnaround = completedTurnarounds * EXP_REWARDS.turnaroundComplete;
  const rawExpFromResearch = completedResearch ? 500 : 0;
  const expGained = Math.round(
    (rawExpFromExports +
      rawExpFromProfit +
      rawExpFromTurnaround +
      rawExpFromResearch +
      disasterResolvedExp) *
      perks.expMult
  );
  const baseNextExp = state.exp + expGained;
  const baseCashGrant = getCashGrantsBetweenExp(state.exp, baseNextExp);

  // 9. Financial settlement (reconcile 24th hour + discrete midnight events without double-counting)
  const turnaroundCost = state.pendingTurnaroundSpend + autoTurnaroundSpend;
  const baseNextCash =
    state.cash +
    finalHourOperatingNet -
    epaFine -
    disasterPenaltyToday -
    autoTurnaroundSpend +
    baseCashGrant;
  const netCashflow =
    fullDaySales -
    fullDayFeedstock -
    fullDayOverhead -
    fullDayFlaring -
    epaFine -
    disasterPenaltyToday -
    turnaroundCost;

  const report: DailyReport = {
    day: state.day,
    sales: Math.round(fullDaySales),
    feedstockCost: Math.round(fullDayFeedstock),
    fixedOverhead: Math.round(fullDayOverhead),
    turnaroundCost: Math.round(turnaroundCost),
    flaringPenalty: Math.round(fullDayFlaring),
    epaFine: Math.round(epaFine + disasterPenaltyToday),
    flaredTons: Math.round(flaredTons * 10) / 10,
    flaredByCommodity,
    netCashflow: Math.round(netCashflow),
    exportedTons: Math.round(exportedTons * 10) / 10,
    exportedByCommodity,
  };

  const exportPopups: Array<{ unitId: string; amount: number }> = [];
  if (report.sales > 0 && activeExports.length > 0) {
    const perTerm = Math.round(report.sales / activeExports.length);
    for (const e of activeExports) {
      exportPopups.push({ unitId: e.id, amount: perTerm });
    }
  }

  const processUnits = units.filter((u) => UNITS[u.type].kind === 'process');
  const hasRunningProcess = activeProcessUnits.length > 0;

  // Advance market early so finishing a Market Crash credits 'Survive a Market Crash' cleanly on the day it concludes
  const previewPerks = getPlantPerks({
    exp: baseNextExp,
    lockDownstream: state.lockDownstream,
    units,
    gridSize: state.gridSize,
    research: nextResearch,
  });
  const nextMarket = advanceMarketOneDay(
    state.market,
    previewPerks.level,
    previewPerks.spotVolatilityUnlocked,
    previewPerks.marketEventsUnlocked
  );
  const survivedMarketCrashToday =
    state.market.activeEvent?.id === 'market_crash' &&
    nextMarket.activeEvent === null &&
    !(baseNextCash < 0 && (state.negativeCashDays ?? 0) + 1 >= BANKRUPTCY_NEGATIVE_DAYS);

  // 9B. Update Achievement streak counters
  const prevAch = state.achievements;
  const nextFlareFreeStreak =
    flaredTons <= 0.01 && hasRunningProcess
      ? prevAch.flareFreeStreak + 1
      : flaredTons > 0.01
        ? 0
        : prevAch.flareFreeStreak;
  const nextCleanAuditStreak = failedAudit
    ? 0
    : cleanAuditPassed
      ? prevAch.cleanAuditStreak + 1
      : prevAch.cleanAuditStreak;

  const hasBrokenOrHaltedProcess = processUnits.some(
    (u) => u.status === 'HARD_TURNAROUND' || u.status === 'HALTED'
  );
  const perfectEfficiencyToday =
    hasRunningProcess &&
    exportedTons > 0 &&
    throttleFactor >= 0.999 &&
    flaredTons <= 0.05 &&
    !newHardTurnaround &&
    !disasterEscalated &&
    !hasBrokenOrHaltedProcess;
  const nextEfficiencyStreak = perfectEfficiencyToday
    ? prevAch.efficiencyStreak + 1
    : hasRunningProcess
      ? 0
      : prevAch.efficiencyStreak;

  const activePetrochemStages = countActivePetrochemChainStages(units);
  const nextPetrochemChainCompleted =
    prevAch.petrochemChainCompleted || activePetrochemStages >= 5;

  const nextHdpeNoTaTons = hdpeEnteredTurnaround
    ? 0
    : Math.round((prevAch.hdpeNoTurnaroundTons + hdpeProducedToday) * 10) / 10;

  const updatedAchievements: AchievementState = {
    ...prevAch,
    flareFreeStreak: nextFlareFreeStreak,
    maxFlareFreeStreak: Math.max(prevAch.maxFlareFreeStreak, nextFlareFreeStreak),
    efficiencyStreak: nextEfficiencyStreak,
    maxEfficiencyStreak: Math.max(prevAch.maxEfficiencyStreak, nextEfficiencyStreak),
    petrochemChainCompleted: nextPetrochemChainCompleted,
    marketCrashesSurvived:
      prevAch.marketCrashesSurvived + (survivedMarketCrashToday ? 1 : 0),
    disastersContained: Math.max(prevAch.disastersContained, nextDisaster.resolvedCount),
    redlineDays: allAt120Load ? prevAch.redlineDays + 1 : prevAch.redlineDays,
    autoTurnaroundsTriggered: prevAch.autoTurnaroundsTriggered + autoTurnaroundsTriggered,
    cleanAuditStreak: nextCleanAuditStreak,
    maxCleanAuditStreak: Math.max(prevAch.maxCleanAuditStreak, nextCleanAuditStreak),
    hdpeNoTurnaroundTons: nextHdpeNoTaTons,
    maxHdpeNoTurnaroundTons: Math.max(prevAch.maxHdpeNoTurnaroundTons, nextHdpeNoTaTons),
  };

  const preliminaryState: GameState = {
    day: state.day + 1,
    cash: Math.round(baseNextCash),
    gridSize: state.gridSize,
    units,
    pipes,
    market: nextMarket,
    lastReport: report,
    cumulative: {
      totalSales: state.cumulative.totalSales + report.sales,
      totalFeedstock: state.cumulative.totalFeedstock + report.feedstockCost,
      totalOverhead: state.cumulative.totalOverhead + report.fixedOverhead,
      totalTurnaround: state.cumulative.totalTurnaround + autoTurnaroundSpend,
      totalFlaring: state.cumulative.totalFlaring + report.flaringPenalty,
      totalEpaFines: state.cumulative.totalEpaFines + report.epaFine,
      totalCapEx: state.cumulative.totalCapEx,
      totalExportedTons: state.cumulative.totalExportedTons + report.exportedTons,
      totalFlaredTons: state.cumulative.totalFlaredTons + report.flaredTons,
      peakCash: Math.max(state.cumulative.peakCash, Math.round(baseNextCash)),
    },
    utilities: {
      steamSupplied: Math.round(steamSupplied),
      steamRequired: Math.round(steamRequired),
      powerSupplied: Math.round(powerSupplied),
      powerRequired: Math.round(powerRequired),
      cwSupplied: Math.round(cwSupplied),
      cwRequired: Math.round(cwRequired),
      throttleFactor,
    },
    allHalted: processUnits.length > 0 && processUnits.every((u) => u.status === 'HALTED'),
    pendingTurnaroundSpend: 0,
    exp: baseNextExp,
    lockDownstream: state.lockDownstream,
    research: nextResearch,
    achievements: updatedAchievements,
    epa: nextEpa,
    disaster: nextDisaster,
    intraday: createInitialIntradayLedger(),
    negativeCashDays: state.negativeCashDays ?? 0,
    seenMilestoneTutorials: state.seenMilestoneTutorials ?? [],
  };

  // Evaluate 32 Achievements & credit immediate Cash + EXP rewards
  const achEval = evaluateAchievements(preliminaryState);
  const finalExp = achEval.nextState.exp;
  const totalCashGrant = baseCashGrant + achEval.rewardCashTotal;

  // 7-day consecutive negative cash balance grace window (resets immediately when cash >= 0 at 24:00)
  const nextNegativeCashDays =
    achEval.nextState.cash < 0 ? (state.negativeCashDays ?? 0) + 1 : 0;

  const nextState: GameState = {
    ...achEval.nextState,
    negativeCashDays: nextNegativeCashDays,
  };

  const newlyUnlocked = getNewlyUnlockedUnits(state.exp, finalExp, state.lockDownstream);
  const newlyUnlockedPermit = getNewlyUnlockedLandPermit(state.exp, finalExp);
  const leveledUpTo = getLevelUpNumber(state.exp, finalExp);

  return {
    nextState,
    events: {
      exportedProfit: report.sales > 0 && report.netCashflow > 0,
      flared: report.flaredTons > 0.1,
      newHardTurnaround,
      bankrupt: nextState.cash < 0 && nextNegativeCashDays >= BANKRUPTCY_NEGATIVE_DAYS,
      exportPopups,
      expGained: expGained + achEval.rewardExpTotal,
      newlyUnlocked,
      newlyUnlockedPermit,
      leveledUpTo,
      cashGrant: totalCashGrant,
      completedResearch,
      researchUnlockedUnit,
      researchPointsEarned,
      autoTurnaroundsTriggered,
      esdHaltsTriggered,
      epaEvent,
      disasterEvent,
      newlyUnlockedAchievements: achEval.newlyUnlockedAchievements,
    },
  };
}

// === LOCAL STORAGE PERSISTENCE & LEGACY MIGRATION ===

export function saveGameToLocal(
  gameState: GameState,
  rotation: Rotation,
  language: Language,
  muted: boolean
): void {
  try {
    const payload: SavePayload = {
      version: 2,
      savedAt: Date.now(),
      gameState,
      rotation,
      language,
      muted,
    };
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadGameFromLocal(): SavePayload | null {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavePayload;
    if (!parsed || !parsed.gameState || !Array.isArray(parsed.gameState.units)) return null;

    // Migrate units: ensure every unit has a valid type, facing (0..3), and level (1..10)
    const migratedUnits: PlacedUnit[] = parsed.gameState.units
      .filter((u) => Boolean(UNITS[u.type]))
      .map((u) => ({
        ...u,
        facing:
          u.facing === 1 || u.facing === 2 || u.facing === 3 ? u.facing : 0,
        level:
          typeof u.level === 'number' && u.level >= 1
            ? Math.min(MAX_UNIT_LEVEL, Math.floor(u.level))
            : 1,
      }));

    // Backfill newly added commodities in market state
    const baseMarket = createInitialMarket(false);
    const prices = { ...baseMarket.prices, ...(parsed.gameState.market?.prices ?? {}) };
    const prevPrices = { ...baseMarket.prevPrices, ...(parsed.gameState.market?.prevPrices ?? {}) };
    const history = { ...baseMarket.history };
    for (const id of COMMODITY_ORDER) {
      const savedHist = parsed.gameState.market?.history?.[id];
      if (Array.isArray(savedHist) && savedHist.length > 0) {
        history[id] = savedHist;
      }
    }

    const rawExp = typeof parsed.gameState.exp === 'number' ? parsed.gameState.exp : 0;

    const baseResearch = createInitialResearchState();
    const savedResearch = parsed.gameState.research;
    const research: ResearchState = {
      completedIds: Array.isArray(savedResearch?.completedIds)
        ? savedResearch.completedIds.filter((id) => Boolean(RESEARCH_TECHS[id]))
        : [],
      active:
        savedResearch?.active && RESEARCH_TECHS[savedResearch.active.id]
          ? {
              id: savedResearch.active.id,
              progressDays: Number(savedResearch.active.progressDays) || 0,
              totalDays:
                Number(savedResearch.active.totalDays) ||
                RESEARCH_TECHS[savedResearch.active.id].durationDays,
            }
          : null,
      points:
        typeof savedResearch?.points === 'number' && Number.isFinite(savedResearch.points)
          ? Math.max(0, Math.round(savedResearch.points))
          : 0,
      totalPointsEarned:
        typeof savedResearch?.totalPointsEarned === 'number' &&
        Number.isFinite(savedResearch.totalPointsEarned)
          ? Math.max(0, Math.round(savedResearch.totalPointsEarned))
          : 0,
      autoTurnaroundEnabled:
        typeof savedResearch?.autoTurnaroundEnabled === 'boolean'
          ? savedResearch.autoTurnaroundEnabled
          : baseResearch.autoTurnaroundEnabled,
      autoTurnaroundThreshold:
        typeof savedResearch?.autoTurnaroundThreshold === 'number'
          ? Math.max(10, Math.min(60, savedResearch.autoTurnaroundThreshold))
          : baseResearch.autoTurnaroundThreshold,
      esdEnabled:
        typeof savedResearch?.esdEnabled === 'boolean'
          ? savedResearch.esdEnabled
          : baseResearch.esdEnabled,
    };

    const baseAch = createInitialAchievementState();
    const savedAch = parsed.gameState.achievements;
    const achievements: AchievementState = {
      ...baseAch,
      ...(savedAch ?? {}),
      efficiencyStreak: Number(savedAch?.efficiencyStreak) || 0,
      maxEfficiencyStreak: Number(savedAch?.maxEfficiencyStreak) || 0,
      petrochemChainCompleted: Boolean(savedAch?.petrochemChainCompleted),
      marketCrashesSurvived: Number(savedAch?.marketCrashesSurvived) || 0,
      disastersContained: Number(savedAch?.disastersContained) || 0,
      hdpeNoTurnaroundTons: Number(savedAch?.hdpeNoTurnaroundTons) || 0,
      maxHdpeNoTurnaroundTons: Number(savedAch?.maxHdpeNoTurnaroundTons) || 0,
      unlocked: savedAch?.unlocked ? { ...savedAch.unlocked } : {},
    };

    const baseDisaster = createInitialDisasterState(10);
    const savedDisaster = parsed.gameState.disaster;
    const validDisasterKinds = new Set<string>(['pipeline_rupture', 'cw_pump_failure', 'mini_fire']);
    const disaster: DisasterState = {
      active:
        savedDisaster?.active &&
        validDisasterKinds.has(savedDisaster.active.kind) &&
        migratedUnits.some((u) => u.id === savedDisaster.active!.unitId)
          ? {
              ...savedDisaster.active,
              status: savedDisaster.active.status === 'REPAIRING' ? 'REPAIRING' : 'ACTIVE',
              daysUntilEscalate: Math.max(1, Number(savedDisaster.active.daysUntilEscalate) || 3),
              repairDaysLeft: Math.max(1, Number(savedDisaster.active.repairDaysLeft) || 1),
              dispatchCost: Math.max(0, Number(savedDisaster.active.dispatchCost) || 2000),
              totalPenaltyAccrued: Number(savedDisaster.active.totalPenaltyAccrued) || 0,
              startedDay: Number(savedDisaster.active.startedDay) || parsed.gameState.day || 1,
            }
          : null,
      daysUntilNext:
        typeof savedDisaster?.daysUntilNext === 'number' && Number.isFinite(savedDisaster.daysUntilNext)
          ? Math.max(1, Math.floor(savedDisaster.daysUntilNext))
          : baseDisaster.daysUntilNext,
      resolvedCount: Math.max(0, Number(savedDisaster?.resolvedCount) || 0),
      escalatedCount: Math.max(0, Number(savedDisaster?.escalatedCount) || 0),
    };

    const baseEpa = createInitialEpaState();
    const savedEpa = parsed.gameState.epa;
    const epa: EpaComplianceState = {
      ...baseEpa,
      ...(savedEpa ?? {}),
      carbonGauge:
        typeof savedEpa?.carbonGauge === 'number'
          ? Math.max(0, Math.min(100, savedEpa.carbonGauge))
          : 0,
      daysUntilAudit:
        typeof savedEpa?.daysUntilAudit === 'number' && savedEpa.daysUntilAudit > 0
          ? savedEpa.daysUntilAudit
          : EPA_AUDIT_INTERVAL_DAYS,
    };

    const baseIntraday = createInitialIntradayLedger();
    const savedIntraday = parsed.gameState.intraday;
    const intraday: IntradayLedger = {
      hour:
        typeof savedIntraday?.hour === 'number' && Number.isFinite(savedIntraday.hour)
          ? Math.max(0, Math.min(23, Math.floor(savedIntraday.hour)))
          : baseIntraday.hour,
      cashRemainder:
        typeof savedIntraday?.cashRemainder === 'number' &&
        Number.isFinite(savedIntraday.cashRemainder)
          ? savedIntraday.cashRemainder
          : 0,
      sales: Number(savedIntraday?.sales) || 0,
      feedstockCost: Number(savedIntraday?.feedstockCost) || 0,
      fixedOverhead: Number(savedIntraday?.fixedOverhead) || 0,
      flaringPenalty: Number(savedIntraday?.flaringPenalty) || 0,
      netSettled: Number(savedIntraday?.netSettled) || 0,
    };

    const negativeCashDays =
      typeof parsed.gameState.negativeCashDays === 'number' &&
      Number.isFinite(parsed.gameState.negativeCashDays)
        ? Math.max(0, Math.floor(parsed.gameState.negativeCashDays))
        : parsed.gameState.cash < 0
          ? 1
          : 0;

    const validMilestoneSet = new Set<string>(MILESTONE_TUTORIAL_ORDER);
    const loadedLevel = getExpLevelInfo(rawExp).level;
    const seenMilestoneTutorials: MilestoneTutorialId[] = Array.isArray(
      parsed.gameState.seenMilestoneTutorials
    )
      ? parsed.gameState.seenMilestoneTutorials.filter((id: unknown): id is MilestoneTutorialId =>
          typeof id === 'string' && validMilestoneSet.has(id)
        )
      : getMilestoneTutorialsUpToLevel(loadedLevel);

    parsed.gameState = {
      ...parsed.gameState,
      units: migratedUnits,
      pipes: computeAutoPipes(migratedUnits, parsed.gameState.gridSize || INITIAL_GRID_SIZE),
      market: {
        prices,
        prevPrices,
        history,
        activeEvent: parsed.gameState.market?.activeEvent ?? null,
        daysUntilNextEvent: parsed.gameState.market?.daysUntilNextEvent ?? 12,
      },
      lastReport: {
        ...createEmptyReport(parsed.gameState.lastReport?.day ?? 0),
        ...(parsed.gameState.lastReport ?? {}),
        epaFine: parsed.gameState.lastReport?.epaFine ?? 0,
      },
      cumulative: {
        ...parsed.gameState.cumulative,
        totalEpaFines: parsed.gameState.cumulative?.totalEpaFines ?? 0,
      },
      // Preserve raw EXP directly (existing saves evaluate against the new 20x curve)
      exp: rawExp,
      lockDownstream: true,
      research,
      achievements,
      epa,
      disaster,
      intraday,
      negativeCashDays,
      seenMilestoneTutorials,
    };

    return parsed;
  } catch {
    return null;
  }
}

export function clearLocalSave(): void {
  try {
    localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
