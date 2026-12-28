import {
  AccessoryTargetScope,
  AchievementCategory,
  AchievementId,
  AchievementTier,
  BuildingSkinId,
  CommodityCategory,
  CommodityId,
  DisasterKind,
  EraId,
  Language,
  LevelMasteryKind,
  MilestoneTutorialId,
  ResearchBranchId,
  ResearchId,
  UnitCategory,
  UnitTypeId,
} from './types';

export type LoadingStageKey =
  | 'boot_fonts'
  | 'boot_sprites'
  | 'boot_state'
  | 'boot_canvas'
  | 'plant_load_save'
  | 'plant_init_new'
  | 'plant_sprites'
  | 'plant_piping'
  | 'plant_canvas'
  | 'ready';

export interface Translations {
  appTitle: string;
  appSubtitle: string;
  loadingStages: Record<LoadingStageKey, string>;
  // Title screen
  continueSaved: string;
  startEmptyPad: string;
  startStarterPlant: string;
  emptyPadHint: string;
  starterPlantHint: string;
  savedDayLabel: string;
  controlsHint: string;
  // Save / Load & Exit Confirmation
  saveSlotsTitle: string;
  saveSlotLabel: string;
  saveSlotEmpty: string;
  saveLoadBtn: string;
  saveDeleteBtn: string;
  saveConfirmDeleteBtn: string;
  saveBtn: string;
  savedBtn: string;
  saveTooltip: string;
  saveUnsavedBadge: string;
  saveToastTitle: string;
  saveErrorToastTitle: string;
  saveErrorToastDetail: string;
  exitConfirmTitle: string;
  exitConfirmSlotLabel: string;
  exitConfirmUnsavedNotice: string;
  exitConfirmCleanNotice: string;
  exitSaveAndReturnBtn: string;
  exitDontSaveBtn: string;
  // Top bar
  dayLabel: string;
  cashLabel: string;
  netFlowLabel: string;
  perDay: string;
  perHour: string;
  overdraftWarningShort: string;
  overdraftCountdownPrefix: string;
  overdraftWarningTooltip: string;
  steam: string;
  power: string;
  cw: string;
  // Collapsible Canvas Level Overlay
  overlayUtilitiesTitle: string;
  overlayUtilOk: string;
  overlayUtilLow: string;
  overlayUtilDeficit: string;
  overlayUtilAlertShort: string;
  overlayOpenRoadmap: string;
  overlayOpenAchievements: string;
  pause: string;
  speedPlayTooltip: string;
  speedPauseTooltip: string;
  speedFastTooltip: string;
  rotateCCW: string;
  rotateCW: string;
  expandPad: string;
  maxPadReached: string;
  haltAll: string;
  resumeAll: string;
  mute: string;
  unmute: string;
  menu: string;
  // P&L breakdown tooltip
  pnlBreakdownTitle: string;
  pnlLiveRateTitle: string;
  pnlHourlyRateLabel: string;
  pnlProjectedDailyLabel: string;
  pnlSettledTodayLabel: string;
  pnlSales: string;
  pnlFeedstock: string;
  pnlOverhead: string;
  pnlTurnaround: string;
  pnlFlaring: string;
  pnlEpaFines: string;
  pnlNet: string;
  shiftClockTooltip: string;
  // Alerts
  insolvencyBanner: string;
  flaringBanner: string;
  turnaroundBanner: string;
  throttleBanner: string;
  emissionsBanner: string;
  noExportWarning: string;
  // Warning Diagnostic Help Popovers
  warningHelpBtnTitle: string;
  warningHelpCauseLabel: string;
  warningHelpFixLabel: string;
  warningHelpOkLabel: string;
  warningHelpShortLabel: string;
  warningHelpCashLabel: string;
  warningHelpDailyNetLabel: string;
  warningHelpOfflineUnitsLabel: string;
  warningHelpFlaredItemsLabel: string;
  warningHelp: {
    utility: { title: string; summary: string; steps: [string, string, string] };
    flaring: { title: string; summary: string; steps: [string, string, string] };
    turnaround: { title: string; summary: string; steps: [string, string, string] };
    insolvency: { title: string; summary: string; steps: [string, string, string] };
    emissions: { title: string; summary: string; steps: [string, string, string] };
  };
  // Placement Preview Controls
  placementConfirm: string;
  placementRotate: string;
  placementCancel: string;
  placementHintClickToDrop: string;
  placementHintReady: string;
  // Spotlight & Disasters
  spotlightDirectClickHint: string;
  placementOverlayBanner: string;
  disasterBannerPrefix: string;
  disasterDispatchBtn: string;
  disasterShutdownBtn: string;
  disasterShutdownTag: string;
  disasterShutdownToast: string;
  disasterStockLossLabel: string;
  disasterEmergencyPanelTitle: string;
  disasterNeedRepairNote: string;
  disasterRepairingTag: string;
  disasterEscalateCountdown: string;
  disasterResolvedToast: string;
  disasterEscalatedToast: string;
  disasterDispatchedToast: string;
  disasterInsufficientCashToast: string;
  disasterCanvasChipDispatch: string;
  disasterCanvasChipShutdown: string;
  disasterCanvasChipRepairing: string;
  disasterKinds: Record<DisasterKind, { name: string; short: string; effect: string }>;
  // Build palette
  shopProcessTab: string;
  shopAccessoriesTab: string;
  demolishTool: string;
  demolishDesc: string;
  cancelTool: string;
  capExLabel: string;
  overheadLabel: string;
  footprintLabel: string;
  prereqLabel: string;
  prereqMissingPrefix: string;
  prereqJumpBtn: string;
  buildingPerkLabel: string;
  cosmeticPropLabel: string;
  cosmeticPropNote: string;
  maxStacksLabel: string;
  categories: Record<UnitCategory, string>;
  commodityCategories: Record<CommodityCategory, string>;
  units: Record<UnitTypeId, { name: string; short: string; desc: string }>;
  // Right panel
  tabInspector: string;
  tabMarket: string;
  selectUnitPrompt: string;
  selectUnitSub: string;
  plantOverviewTitle: string;
  activeUnitsLabel: string;
  exportThroughputLabel: string;
  gridSizeLabel: string;
  // Inspector fields
  statusLabel: string;
  statusRunning: string;
  statusHalted: string;
  statusHardTurnaround: string;
  statusTurnaroundProgress: string;
  btnHalt: string;
  btnRun: string;
  haltNote: string;
  operatingLoadLabel: string;
  overdriveWarning: string;
  utilityDrawLabel: string;
  dailyWearLabel: string;
  conditionLabel: string;
  initiateTurnaround: string;
  turnaroundDaysRemaining: string;
  turnaroundCostHint: string;
  massBalanceLabel: string;
  inputsLabel: string;
  outputsLabel: string;
  effectiveRateLabel: string;
  limitingLabel: string;
  limitingReasons: {
    NONE: string;
    UTILITY: string;
    FEEDSTOCK: string;
    HALTED: string;
    TURNAROUND: string;
    NO_INTAKE: string;
  };
  tankSectionTitle: string;
  assignedCommodity: string;
  tankLevelLabel: string;
  tankModeHold: string;
  tankModeRelease: string;
  tankHoldDesc: string;
  tankReleaseDesc: string;
  demolishUnitBtn: string;
  // Unit Upgrades (Lv 1..10)
  unitLevelLabel: string;
  upgradeUnitBtn: string;
  upgradeMaxLabel: string;
  upgradeCurrentLabel: string;
  upgradeNextLabel: string;
  upgradeThroughputBonus: string;
  upgradeWearReduction: string;
  upgradePerkStrength: string;
  upgradeVisualTierNote: string;
  buildingActiveBonusTitle: string;
  buildingInstalledCount: string;
  inspectorCo2ScrubLabel: string;
  inspectorFineShieldLabel: string;
  liveHourlyEarningsTitle: string;
  hourlyRevenueLabel: string;
  hourlyExpLabel: string;
  hourlyRpLabel: string;
  hourlyThroughputLabel: string;
  // Spatial Accessory Radius & Monument Rewards
  effectRadiusLabel: string;
  tilesUnit: string;
  unitsInRangeLabel: string;
  noUnitsInRangeLabel: string;
  radiusUpgradeLabel: string;
  targetScopeLabel: string;
  targetScopes: Record<AccessoryTargetScope, string>;
  activeLocalPerksTitle: string;
  monumentUnlockedPrefix: string;
  monumentLockedPrefix: string;
  monumentShowcaseTitle: string;
  monumentShowcaseDesc: string;
  monumentFreeBadge: string;
  viewRecipeBtn: string;
  // Market tab
  spotPricesTitle: string;
  thirtyDayHistory: string;
  activeEventLabel: string;
  daysLeftLabel: string;
  noActiveEvent: string;
  baseRangeLabel: string;
  marketShowAll: string;
  marketUnlockedOnly: string;
  commodities: Record<CommodityId, string>;
  events: Record<string, { name: string; desc: string }>;
  // Encyclopedia modal
  encyclopediaTitle: string;
  encyclopediaBackToList: string;
  encyclopediaBtn: string;
  encyclopediaSearchPlaceholder: string;
  encyclopediaAllCategories: string;
  encyclopediaProducedBy: string;
  encyclopediaConsumedBy: string;
  encyclopediaFeedstockSource: string;
  encyclopediaEndProduct: string;
  encyclopediaSelectToBuild: string;
  encyclopediaUnlockLv: string;
  encyclopediaRequires: string;
  encyclopediaLv1VsLv10: string;
  encyclopediaSpotPrice: string;
  encyclopediaNoMatches: string;
  // Bankruptcy modal
  bankruptTitle: string;
  bankruptSubtitle: string;
  daysSurvived: string;
  cumSales: string;
  cumFeedstock: string;
  cumOverhead: string;
  cumFlaring: string;
  cumEpaFines: string;
  cumTurnaround: string;
  peakCash: string;
  restartSandbox: string;
  returnTitle: string;
  // Canvas hints
  insufficientFunds: string;
  blockedTile: string;
  prereqBlockedHint: string;
  clickToPlace: string;
  clickToDemolish: string;
  refundLabel: string;
  flareStackLabel: string;
  // Controls & Tooltip
  helpButton: string;
  categoryAll: string;
  hidePanel: string;
  showPanel: string;
  hoverRoleLabel: string;
  hoverClickInspect: string;
  utilitiesShortLabel: string;
  // EXP Progression & 100-Level Roadmap
  expLabel: string;
  levelShort: string;
  maxTierLabel: string;
  lockedLabel: string;
  unlockAtLv: string;
  unitLockedReason: string;
  industryUnlockedTitle: string;
  industryUnlockedSub: string;
  landPermitUnlockedToast: string;
  cashGrantToast: string;
  eras: Record<EraId, { name: string; range: string }>;
  masteryLabels: Record<LevelMasteryKind, string>;
  levelModalTitle: string;
  levelClickHint: string;
  levelNextLevelLabel: string;
  levelNextProcessLabel: string;
  levelFilterAll: string;
  levelFilterProcess: string;
  levelFilterAccessories: string;
  levelFilterPermits: string;
  levelStatusCurrent: string;
  levelStatusUnlocked: string;
  levelStatusNext: string;
  levelStatusLocked: string;
  levelExpRemaining: string;
  levelMaxReached: string;
  levelCloseBtn: string;
  levelUpToastTitle: string;
  levelActivePerksTitle: string;
  landPermitLabel: string;
  landPermitLockedBtn: string;
  // Market Variability Gates
  marketFixedContractTitle: string;
  marketFixedContractDesc: string;
  marketEventsLockedTitle: string;
  marketEventsLockedDesc: string;
  // Live Coach Guide (Anti-Slop Streamlined)
  guideTitle: string;
  guideMinimize: string;
  guideExpand: string;
  guideDismiss: string;
  guideSelectAction: string;
  guideStartClockBtn: string;
  guidePlaceOnPadHint: string;
  guideWaitingProfitNote: string;
  guideHaltedWarning: string;
  guideProfitAchievedTitle: string;
  guideProfitAchievedDesc: string;
  guideContinueBtn: string;
  guideHandoverItems: string[];
  guideSteps: Array<{
    title: string;
    action: string;
    note: string;
  }>;
  // Confirmation Dialog
  confirmCancel: string;
  confirmProceed: string;
  confirmCashBefore: string;
  confirmCashAfter: string;
  confirmExpBonus: string;
  confirmExpandTitle: string;
  confirmExpandDesc: string;
  confirmExpandBtn: string;
  confirmTurnaroundTitle: string;
  confirmTurnaroundDesc: string;
  confirmTurnaroundBtn: string;
  confirmDemolishTitle: string;
  confirmDemolishDesc: string;
  confirmDemolishTankWarn: string;
  confirmDemolishBtn: string;
  confirmUpgradeTitle: string;
  confirmUpgradeDesc: string;
  confirmUpgradeBtn: string;
  // Research Lab & Tech Tree
  researchBtn: string;
  researchModalTitle: string;
  researchAllBranches: string;
  researchModalSubtitle: string;
  researchSpeedLabel: string;
  researchLabsPlacedLabel: string;
  researchLabSpeedHint: string;
  researchUnlockAtLv20: string;
  researchNeedLabTitle: string;
  researchNeedLabDesc: string;
  researchSelectLabBtn: string;
  researchStartBtn: string;
  researchInProgress: string;
  researchCompleted: string;
  researchLockedPrereq: string;
  researchDaysLabel: string;
  researchBaseDaysLabel: string;
  researchActiveProject: string;
  researchNoActiveProject: string;
  researchCompletedToastTitle: string;
  researchOpenTreeBtn: string;
  researchRpShort: string;
  researchPointsLabel: string;
  researchInsufficientRp: string;
  researchExclusiveBadge: string;
  unlockViaResearch: string;
  researchProductQuotaLabel: string;
  researchProductInTanks: string;
  researchProductAutoDeliverHint: string;
  researchProductDeliveredLabel: string;
  researchDaysProgressLabel: string;
  researchBranches: Record<ResearchBranchId, { name: string; subtitle: string }>;
  researchTechs: Record<ResearchId, { name: string; desc: string; effectSummary: string }>;
  autoTurnaroundTitle: string;
  autoTurnaroundEnabled: string;
  autoTurnaroundDisabled: string;
  autoTurnaroundThresholdLabel: string;
  autoTurnaroundDesc: string;
  autoTurnaroundTriggeredToast: string;
  esdTitle: string;
  esdEnabledLabel: string;
  esdDisabledLabel: string;
  esdDesc: string;
  esdTriggeredToast: string;
  // Achievements & Trophy Room System
  achievementsBtn: string;
  achievementsModalTitle: string;
  achievementsModalSubtitle: string;
  trophyRoomTitle: string;
  trophyShelfTitle: string;
  trophyEmptyShelf: string;
  trophyViewBtn: string;
  achievementsUnlockedCount: string;
  achievementsRewardsClaimed: string;
  achievementsToastTitle: string;
  achievementsUnlockedDay: string;
  achievementsAllCategories: string;
  achOverallProgressLabel: string;
  achStatusAll: string;
  achStatusInProgress: string;
  achStatusUnlocked: string;
  achStatusCompleted: string;
  achStatusLocked: string;
  achEmptyFilter: string;
  achMetricRevenue: string;
  achMetricProduction: string;
  achMetricProfitStreak: string;
  achMetricCrashes: string;
  achMetricHdpeStreak: string;
  achMetricSurvival: string;
  buildingSkinsTitle: string;
  buildingSkinsSubtitle: string;
  skinEquippedBadge: string;
  skinEquipBtn: string;
  skinLockedPrefix: string;
  skinUnlockedToastPrefix: string;
  buildingSkins: Record<BuildingSkinId, { name: string; desc: string }>;
  achievementTiers: Record<AchievementTier, string>;
  achievementCategories: Record<AchievementCategory, string>;
  achievements: Record<AchievementId, { title: string; desc: string }>;
  // EPA Environmental Regulation & Daily Carbon Quotas (Lv 15+)
  epaGaugeLabel: string;
  epaStatusClean: string;
  epaStatusRisk: string;
  epaStatusCritical: string;
  epaStatusOverQuota: string;
  epaPopoverTitle: string;
  epaQuotaLabel: string;
  epaFossilCo2Label: string;
  epaFlaringCo2Label: string;
  epaAbatementLabel: string;
  epaNetCo2Label: string;
  epaOverageLabel: string;
  epaEscalationLabel: string;
  epaDailyFineLabel: string;
  epaNextAuditLabel: string;
  epaDailyDecayLabel: string;
  epaDecayCleanBase: string;
  epaDecayGreenUnits: string;
  epaDecayTrees: string;
  epaDecayResearch: string;
  epaThresholdNote: string;
  epaCriticalNote: string;
  epaTotalFinesLabel: string;
  epaCleanAuditsLabel: string;
  epaRoadmapBadge: string;
  epaAuditPassedToast: string;
  epaAuditFineToast: string;
  epaCriticalFineToast: string;
  // Milestone Gameplay Tutorials & Replayable Handbook
  guideTabStartup: string;
  guideTabMilestones: string;
  milestoneBriefingKicker: string;
  milestonePausedTag: string;
  milestoneBackToList: string;
  milestoneReadBtn: string;
  milestoneAckResumeBtn: string;
  milestoneNextQueuedBtn: string;
  milestoneDoneBtn: string;
  milestoneHandbookHint: string;
  milestoneTutorials: Record<
    MilestoneTutorialId,
    {
      title: string;
      summary: string;
      bullets: [string, string, string];
      actionLabel: string;
    }
  >;
}

export function getLevelRankTitle(level: number, lang: Language): string {
  const tiersEn = [
    'Site Operator',
    'Process Technician',
    'Unit Supervisor',
    'Refinery Engineer',
    'Operations Manager',
    'Petrochemical Director',
    'Specialty VP',
    'Industrial Architect',
    'Clean Tech Pioneer',
    'Chief Process Tycoon',
  ];
  const tiersId = [
    'Operator Lapangan',
    'Teknisi Proses',
    'Supervisor Unit',
    'Insinyur Kilang',
    'Manajer Operasi',
    'Direktur Petrokimia',
    'VP Kimia Khusus',
    'Arsitek Industri',
    'Pelopor Teknologi Hijau',
    'Taipan Proses Utama',
  ];
  const idx = Math.min(9, Math.max(0, Math.floor((level - 1) / 10)));
  return lang === 'id' ? tiersId[idx] : tiersEn[idx];
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appTitle: 'Process Engineering Tycoon',
    appSubtitle: 'Isometric Chemical Plant & Process Simulator',
    continueSaved: 'Continue Saved Plant',
    startEmptyPad: 'Empty Concrete Pad',
    startStarterPlant: 'Starter Refinery Complex',
    emptyPadHint: '$250k budget · Guided setup · Levels 1–100',
    starterPlantHint: 'Live CDU + Fertilizer train · Starts at Level 16',
    savedDayLabel: 'Day',
    controlsHint: 'Drag Pan · Scroll Zoom · Q/E Rotate · Space Pause · Esc Cancel',
    saveSlotsTitle: 'Saved Plants',
    saveSlotLabel: 'Slot',
    saveSlotEmpty: 'Empty Slot',
    saveLoadBtn: 'Load',
    saveDeleteBtn: 'Delete',
    saveConfirmDeleteBtn: 'Confirm',
    saveBtn: 'Save',
    savedBtn: 'Saved',
    saveTooltip: 'Save current plant to active slot',
    saveUnsavedBadge: 'Unsaved changes',
    saveToastTitle: 'Plant Saved',
    saveErrorToastTitle: 'Save Failed',
    saveErrorToastDetail: 'Browser storage is unavailable or full.',
    exitConfirmTitle: 'Return to Main Menu',
    exitConfirmSlotLabel: 'Save Target Slot',
    exitConfirmUnsavedNotice: 'Unsaved changes since your last checkpoint. Choosing Don\'t Save keeps your last saved checkpoint intact.',
    exitConfirmCleanNotice: 'All recent progress is saved in your active slot.',
    exitSaveAndReturnBtn: 'Save & Return',
    exitDontSaveBtn: 'Don\'t Save',
    dayLabel: 'DAY',
    cashLabel: 'CASH',
    netFlowLabel: 'NET / HR',
    perDay: '/d',
    perHour: '/hr',
    overdraftWarningShort: 'OVERDRAFT',
    overdraftCountdownPrefix: 'OVERDRAFT',
    overdraftWarningTooltip: 'Cash is below $0. Bankruptcy triggers after 7 consecutive days closing below $0 at 24:00.',
    steam: 'STM',
    power: 'PWR',
    cw: 'CW',
    overlayUtilitiesTitle: 'Plant Utilities',
    overlayUtilOk: 'OK',
    overlayUtilLow: 'LOW',
    overlayUtilDeficit: 'DEFICIT',
    overlayUtilAlertShort: 'UTIL',
    overlayOpenRoadmap: '100-Level Roadmap',
    overlayOpenAchievements: 'Achievements',
    pause: 'Pause',
    speedPlayTooltip: 'Play / Pause (1x · Space)',
    speedPauseTooltip: 'Pause simulation (Space)',
    speedFastTooltip: 'Fast Forward: toggle 2x / 4x speed',
    rotateCCW: 'Rotate 90° CCW (Q)',
    rotateCW: 'Rotate 90° CW (E)',
    expandPad: '+8×8 Pad',
    maxPadReached: '48×48 Max',
    haltAll: 'Halt All',
    resumeAll: 'Run All',
    mute: 'Mute Audio',
    unmute: 'Unmute Audio',
    menu: 'Menu',
    pnlBreakdownTitle: 'Last Day Cashflow Breakdown',
    pnlLiveRateTitle: 'Live Hourly Settlement (Rate ÷ 24)',
    pnlHourlyRateLabel: 'Current Net / Hr',
    pnlProjectedDailyLabel: 'Projected Daily',
    pnlSettledTodayLabel: 'Settled Today',
    pnlSales: 'Product Sales',
    pnlFeedstock: 'Feedstock Purchases',
    pnlOverhead: 'Fixed Overhead',
    pnlTurnaround: 'Turnaround Spend',
    pnlFlaring: 'Flaring Penalties',
    pnlEpaFines: 'EPA Compliance Fines',
    pnlNet: 'Net Daily Cashflow',
    shiftClockTooltip: 'Cash settles every hour (1/24 of daily flow) · 1 day = 30s at 1x · 15s at 2x · 7.5s at 4x',
    insolvencyBanner: 'INSOLVENCY WARNING: Restore positive cash before Day 7',
    flaringBanner: 'FLARING: Excess product routed to Flare Stack',
    turnaroundBanner: 'HARD TURNAROUND: Unit offline at 0% condition',
    throttleBanner: 'UTILITY DEFICIT: Process units throttled',
    emissionsBanner: 'EMISSIONS OVER QUOTA: Escalating daily carbon fine active',
    noExportWarning: 'Place an Export Terminal to sell products',
    warningHelpBtnTitle: 'Explain this warning & how to fix it',
    warningHelpCauseLabel: 'Live Plant Status',
    warningHelpFixLabel: 'How to Handle It',
    warningHelpOkLabel: 'OK',
    warningHelpShortLabel: 'SHORT',
    warningHelpCashLabel: 'Current Cash',
    warningHelpDailyNetLabel: 'Daily Net Flow',
    warningHelpOfflineUnitsLabel: 'Affected Units',
    warningHelpFlaredItemsLabel: 'Currently Flaring',
    warningHelp: {
      utility: {
        title: 'Utility Deficit Throttle',
        summary: 'Running process units are capped because plant Steam, Power, or Cooling Water demand exceeds supply.',
        steps: [
          'Build or upgrade a Cogen Utility Block (or CCGT / Solar Grid / Clean Core) to raise Steam, Power, and Cooling Water supply.',
          'Click any high-draw unit on the pad and reduce its Operating Load (%) in the Inspector to ease utility demand.',
          'Temporarily halt lower-margin units until your utility capacity exceeds 100% of required load.',
        ],
      },
      flaring: {
        title: 'Excess Product Flaring',
        summary: 'Produced intermediates or final goods have nowhere to go, forcing the Flare Stack to burn surplus at a cash and EPA penalty.',
        steps: [
          'Build or upgrade downstream consumer units or add an Export Terminal / Mega Export Pier to handle daily output.',
          'Place a Product Tank Farm in HOLD mode to buffer surplus, or reduce upstream unit Operating Load (%) in the Inspector.',
          'Research and arm Automated Shutoffs (ESD) in the R&D Lab to eliminate daily flaring penalties.',
        ],
      },
      turnaround: {
        title: 'Forced Breakdown Turnaround',
        summary: 'One or more units reached 0% condition and tripped into an involuntary 5-day forced turnaround at higher repair cost.',
        steps: [
          'Click the warning text (or unit on pad) to monitor recovery; the unit restarts automatically once turnaround finishes.',
          'Schedule cheaper Planned Turnarounds around 25–35% condition, or enable Auto-Turnaround in the Inspector.',
          'Build Maintenance Workshops and research Advanced Metallurgy in R&D to slow daily equipment wear.',
        ],
      },
      insolvency: {
        title: 'Overdraft & Insolvency Risk',
        summary: 'Cash is below $0. Remaining negative for 7 consecutive days triggers plant bankruptcy.',
        steps: [
          'Pause or halt unprofitable process units immediately and fix any active Flaring or Utility Deficit penalties.',
          'Switch Product Tank Farms to RELEASE mode to liquidate stored inventory into immediate export cash.',
          'Demolish idle buildings or low-priority units for a 50% CapEx cash refund to restore positive balance.',
        ],
      },
      emissions: {
        title: 'Carbon Emissions Over Quota',
        summary: 'Daily net CO₂ from fossil feedstocks and flaring exceeds your environmental quota, triggering escalating daily government fines.',
        steps: [
          'Build Industrial Filters (Site Accessories, Lv 15) and active Carbon Scrubbers (Green Tech, Lv 25) to scrub daily CO₂ emissions.',
          'Research Carbon Capture Modules (Safety & Env R&D Tier 2) for high-volume 280 tCO₂/d scrubbing and −28% fine mitigation.',
          'Eliminate flaring, plant Greenbelt Buffer Trees, or throttle fossil-heavy units until Net CO₂ drops within your daily quota.',
        ],
      },
    },
    placementConfirm: 'Confirm (Enter)',
    placementRotate: 'Rotate 90° (R)',
    placementCancel: 'Cancel (Esc)',
    placementHintClickToDrop: 'Click any tile to drop placement preview',
    placementHintReady: 'Click another tile to move · Confirm, Rotate, or Cancel',
    spotlightDirectClickHint: 'Click the highlighted button directly to continue',
    placementOverlayBanner: 'Click a concrete tile to preview, then Confirm (✓), Rotate (↻), or Cancel (✕)',
    disasterBannerPrefix: 'PLANT EMERGENCY',
    disasterDispatchBtn: 'Dispatch Crew',
    disasterShutdownBtn: 'Emergency Shutdown (Free)',
    disasterShutdownTag: 'ESD CONTAINED — HALTED',
    disasterShutdownToast: 'EMERGENCY SHUTDOWN ACTIVATED — FINES & STOCK LOSS STOPPED',
    disasterStockLossLabel: 'Tank Stock Lost',
    disasterEmergencyPanelTitle: 'Emergency Incident Response',
    disasterNeedRepairNote: 'Unit safely halted. Dispatch repair crew when ready to resume operation.',
    disasterRepairingTag: 'REPAIR CREW ON SITE',
    disasterEscalateCountdown: 'd to shutdown',
    disasterResolvedToast: 'EMERGENCY CONTAINED — UNIT RESTORED (+45 EXP)',
    disasterEscalatedToast: 'EMERGENCY ESCALATED — UNIT FORCED TO HARD TURNAROUND',
    disasterDispatchedToast: 'EMERGENCY REPAIR TEAM DISPATCHED',
    disasterInsufficientCashToast: 'Insufficient cash to dispatch emergency crew',
    disasterCanvasChipDispatch: 'DISPATCH',
    disasterCanvasChipShutdown: 'ESD SAFE',
    disasterCanvasChipRepairing: 'REPAIRING',
    disasterKinds: {
      pipeline_rupture: {
        name: 'High-Pressure Pipeline Rupture',
        short: 'Pipeline Rupture',
        effect: '−40% plant output & daily leak penalty until repaired',
      },
      cw_pump_failure: {
        name: 'Cooling Water Pump Failure',
        short: 'CW Pump Failure',
        effect: '−35% plant Cooling Water & daily overheating penalty',
      },
      mini_fire: {
        name: 'Process Unit Mini-Fire',
        short: 'Unit Mini-Fire',
        effect: 'Rapid unit wear, EPA spike & daily hazard penalty',
      },
    },
    shopProcessTab: 'Process Plants',
    shopAccessoriesTab: 'Site Accessories',
    demolishTool: 'Demolish',
    demolishDesc: '50% CapEx refund',
    cancelTool: 'Cancel',
    capExLabel: 'CapEx',
    overheadLabel: 'Fixed',
    footprintLabel: 'Pad',
    prereqLabel: 'Requires on pad',
    prereqMissingPrefix: 'Needs',
    prereqJumpBtn: 'Select',
    buildingPerkLabel: 'Plant Bonus',
    cosmeticPropLabel: 'Site Prop',
    cosmeticPropNote: 'Decorative · $0 upkeep · No utility draw',
    maxStacksLabel: 'Soft stack cap',
    categories: {
      feed_utility: 'Feed & Utilities',
      refining_petrochem: 'Refining & Petrochem',
      fertilizer_specialty: 'Fertilizer & Specialty',
      green_tech: 'Green Tech',
      storage_export: 'Storage & Export',
      support_building: 'Support Buildings',
      site_prop: 'Site Props',
    },
    commodityCategories: {
      feedstock: 'Feedstocks',
      refining: 'Refined Fuels',
      petrochem: 'Petrochemicals',
      fertilizer_specialty: 'Fertilizer & Specialty',
      green_tech: 'Green Tech',
    },
    units: {
      intake: { name: 'Feedstock Intake Manifold', short: 'Feedstock Intake', desc: 'Imports Crude Oil & Natural Gas at live prices.' },
      cogen: { name: 'Cogen & Cooling Block', short: 'Cogen Utility', desc: '15 t Fuel/NatGas → +100 STM, +100 PWR, +100 CW.' },
      smr: { name: 'SMR & Haber-Bosch Loop', short: 'SMR / Ammonia', desc: '30 t NatGas + 10 t Fuel Gas → 35 t Ammonia.' },
      urea: { name: 'Urea Granulator', short: 'Urea Granulator', desc: '35 t Ammonia → 48 t Urea.' },
      export: { name: 'Export Terminal', short: 'Export Terminal', desc: 'Ships up to 150 t/d of unheld products.' },
      tank: { name: 'Tank Farm Module', short: 'Tank Farm', desc: 'Stores 300 t (scales with level) with Hold / Release.' },
      cdu: { name: 'Atmospheric Distillation (CDU)', short: 'CDU Column', desc: '100 bbl Crude → 40 t Naphtha + 35 t Diesel + 20 t Fuel Gas.' },
      cracker: { name: 'Steam Cracker', short: 'Steam Cracker', desc: '40 t Naphtha → 28 t Ethylene + 12 t Fuel Gas.' },
      poly: { name: 'HDPE Polymerization Unit', short: 'HDPE Reactor', desc: '28 t Ethylene → 26 t HDPE Pellets.' },
      hdt: { name: 'Diesel Hydrotreater (HDT)', short: 'Hydrotreater', desc: '35 t Diesel + 5 t NatGas → 34 t ULSD.' },
      reformer: { name: 'Catalytic Reformer (CCR)', short: 'Cat Reformer', desc: '40 t Naphtha → 30 t BTX Aromatics + 8 t Fuel Gas.' },
      methanol: { name: 'Methanol Synthesis Loop', short: 'Methanol Loop', desc: '35 t NatGas → 42 t Methanol.' },
      fcc: { name: 'Fluid Catalytic Cracker (FCC)', short: 'FCC Unit', desc: '35 t Diesel → 22 t Propylene + 10 t Fuel Gas.' },
      pp_unit: { name: 'Polypropylene Reactor', short: 'PP Reactor', desc: '22 t Propylene → 21 t PP Resin.' },
      hcu: { name: 'Hydrocracker (HCU)', short: 'Hydrocracker', desc: '35 t Diesel + 10 t NatGas → 32 t Jet Fuel + 10 t Naphtha.' },
      pet_plant: { name: 'PET Resin Complex', short: 'PET Complex', desc: '15 t Ethylene + 18 t BTX → 30 t PET Resin.' },
      npk_plant: { name: 'NPK Blending Plant', short: 'NPK Plant', desc: '20 t Ammonia + 24 t Urea → 44 t NPK Blend.' },
      resin_unit: { name: 'Formaldehyde & Resin Unit', short: 'Resin Unit', desc: '30 t Methanol + 15 t Urea → 40 t Industrial Resin.' },
      pvc_plant: { name: 'Chlor-Alkali & PVC Plant', short: 'PVC Plant', desc: '22 t Ethylene → 34 t PVC.' },
      ccgt_utility: { name: 'CCGT Utility Megablock', short: 'CCGT Utility', desc: '32 t Fuel/NatGas → +320 STM, +340 PWR, +320 CW.' },
      mega_export: { name: 'Deepwater Export Jetty', short: 'Deepwater Jetty', desc: 'Ships up to 500 t/d of unheld products.' },
      solar_grid: { name: 'Solar & BESS Microgrid', short: 'Solar Microgrid', desc: 'Zero-fuel +220 PWR, +80 CW.' },
      electrolyzer: { name: 'Green H2 Electrolyzer', short: 'H2 Electrolyzer', desc: 'Power + CW → 18 t Green Hydrogen.' },
      ccus_emethanol: { name: 'CCUS & E-Methanol Plant', short: 'CCUS E-Methanol', desc: '14 t Green H2 → 24 t E-Methanol (−20% flaring penalty).' },
      saf_plant: { name: 'SAF Bio-Refinery', short: 'SAF Refinery', desc: '20 t Jet Fuel + 8 t Green H2 → 26 t Sustainable Aviation Fuel.' },
      clean_core: { name: 'Zero-Carbon Utility Core', short: 'Clean Core', desc: 'Zero-fuel +600 STM, +650 PWR, +600 CW.' },
      carbon_scrubber: { name: 'Carbon Scrubber Tower', short: 'Carbon Scrubber', desc: 'Scrubs −140 tCO₂/d, −18% overage fine & −3.5%/d Pollution decay.' },
      carbon_capture_module: { name: 'Carbon Capture Module', short: 'Carbon Capture', desc: 'R&D Exclusive: Scrubs −280 tCO₂/d, −28% overage fine & −6%/d Pollution decay.' },
      adv_distillation: { name: 'Advanced Fractional Distillation Tower', short: 'Adv Distillation', desc: 'R&D Exclusive: 160 bbl Crude → 70 t Naphtha + 58 t Diesel + 24 t Fuel Gas + 14 t BTX.' },
      heavy_cracker: { name: 'Heavy Cracker Unit', short: 'Heavy Cracker', desc: 'R&D Exclusive: 60 t Diesel + 35 t Naphtha → 44 t Ethylene + 32 t Propylene + 18 t BTX + 12 t Fuel Gas.' },
      dcc_unit: { name: 'Deep Catalytic Cracker (DCC)', short: 'Deep Cat Cracker', desc: 'R&D Exclusive: 45 t Naphtha → 26 t Propylene + 16 t Ethylene + 10 t BTX.' },
      he_cracker: { name: 'High-Efficiency Steam Cracker', short: 'HE Steam Cracker', desc: 'R&D Exclusive: 40 t Naphtha → 36 t Ethylene + 10 t Fuel Gas (lower steam & CW draw).' },
      h2_fuel_cell: { name: 'Hydrogen Fuel Cell Array', short: 'H2 Fuel Cell', desc: 'R&D Exclusive: 10 t Green H2 → +260 STM, +340 PWR, +180 CW (+4 EPA decay).' },
      // Support Buildings
      assembly_point: { name: 'Safety Assembly Point', short: 'Assembly Point', desc: '−2% turnaround cost per unit (scales with level).' },
      control_room: { name: 'Central Control Room', short: 'Control Room', desc: '−4% plant-wide daily wear per unit.' },
      admin_office: { name: 'Plant Admin Office', short: 'Admin Office', desc: '−3% plant-wide fixed overhead per unit.' },
      security_gate: { name: 'Security Gatehouse', short: 'Gatehouse', desc: '+5% EXP earned across operations.' },
      industrial_filter: { name: 'Industrial Air Filter', short: 'Industrial Filter', desc: 'Passively scrubs −35 tCO₂/d & −12% EPA buildup (up to 3 stacks).' },
      research_lab: { name: 'Process Research Lab', short: 'Research Lab', desc: 'Generates +10 RP/d (scales with Lv) & unlocks 18-node R&D tree (+12% speed/lv, +4% EXP).' },
      fire_station: { name: 'Industrial Fire Station', short: 'Fire Station', desc: '−10% flaring, −3% wear, and faster/cheaper emergency disaster response.' },
      qc_lab: { name: 'Quality Control Lab', short: 'QC Lab', desc: '+2% export sales price per unit.' },
      workshop: { name: 'Maintenance Workshop', short: 'Workshop', desc: '−1 day turnaround duration (min 2d).' },
      weighbridge: { name: 'Truck Weighbridge', short: 'Weighbridge', desc: '+25 t/d complex export capacity.' },
      canteen: { name: 'Staff Canteen & Dorm', short: 'Staff Canteen', desc: '−3% wear & +4% EXP earned.' },
      rd_center: { name: 'Process R&D Center', short: 'R&D Center', desc: 'Generates +30 RP/d (scales with Lv), accelerates R&D, +3% export price & +8% EXP.' },
      // Site Props
      rubber_cones: { name: 'Safety Rubber Cones', short: 'Rubber Cones', desc: 'High-visibility work zone cones.' },
      asphalt_road: { name: 'Plant Asphalt Road', short: 'Asphalt Road', desc: 'Walkable road tile; pipe racks bridge overhead.' },
      hazard_bollards: { name: 'Hazard Steel Bollards', short: 'Steel Bollards', desc: 'Perimeter crash posts.' },
      security_fence: { name: 'Perimeter Fence', short: 'Security Fence', desc: 'Chain-link security barrier.' },
      floodlight: { name: 'Shift Floodlight Tower', short: 'Floodlight', desc: 'High-mast industrial lighting.' },
      buffer_trees: { name: 'Greenbelt Buffer Trees', short: 'Buffer Trees', desc: 'Landscaped perimeter trees.' },
      windsock: { name: 'Safety Windsock Mast', short: 'Windsock', desc: 'Wind direction indicator.' },
      parking_lot: { name: 'Operator Parking Lot', short: 'Parking Lot', desc: 'Staff vehicle bays.' },
      pipe_arch: { name: 'Overhead Pipe Arch', short: 'Pipe Arch', desc: 'Steel gantry; pipes route cleanly across.' },
      safety_shower: { name: 'Eyewash & Safety Shower', short: 'Safety Shower', desc: 'Emergency chemical wash station.' },
      drum_yard: { name: 'Chemical Drum Yard', short: 'Drum Yard', desc: 'Color-coded palletized steel drums.' },
      flagpole: { name: 'Flagpole Plaza', short: 'Flagpole', desc: 'Company entrance flagpole.' },
      helipad: { name: 'Industrial Helipad', short: 'Helipad', desc: 'Offshore inspection landing pad.' },
      turbine_plaza: { name: 'Executive Turbine Plaza', short: 'Turbine Plaza', desc: 'Monumental complex centerpiece.' },
      safety_bell_monument: { name: 'Safety Heritage Bell', short: 'Heritage Bell', desc: 'Bronze milestone brass safety bell monument ($0 upkeep).' },
      crisis_memorial: { name: 'Crisis Response Memorial', short: 'Crisis Memorial', desc: 'Silver milestone emergency crew memorial plaque ($0 upkeep).' },
      eco_fountain: { name: 'Eco-Sanctuary Fountain', short: 'Eco Fountain', desc: 'Gold milestone botanical water plaza ($0 upkeep).' },
      golden_molecular_spire: { name: 'Golden Molecular Spire', short: 'Molecular Spire', desc: 'Platinum milestone golden benzene & distillation spire ($0 upkeep).' },
    },
    tabInspector: 'Inspector',
    tabMarket: 'Market',
    selectUnitPrompt: 'No unit selected',
    selectUnitSub: 'Click any unit on the pad to inspect, tune, or upgrade.',
    plantOverviewTitle: 'Site Summary',
    activeUnitsLabel: 'Installed Units',
    exportThroughputLabel: 'Daily Exported',
    gridSizeLabel: 'Concrete Pad',
    statusLabel: 'Status',
    statusRunning: 'RUNNING',
    statusHalted: 'HALTED',
    statusHardTurnaround: 'HARD TURNAROUND',
    statusTurnaroundProgress: 'TURNAROUND',
    btnHalt: 'HALT',
    btnRun: 'RUN',
    haltNote: 'Stops output, utility draw, wear & flaring. Fixed overhead still applies.',
    operatingLoadLabel: 'Operating Load',
    overdriveWarning: 'Overdrive (>100%): Exponential utilities & quadratic wear.',
    utilityDrawLabel: 'Utilities',
    dailyWearLabel: 'Daily Wear',
    conditionLabel: 'Condition',
    initiateTurnaround: 'Start Turnaround',
    turnaroundDaysRemaining: 'd left to 100%',
    turnaroundCostHint: '25% CapEx · Restores 100%',
    massBalanceLabel: 'Flowsheet',
    inputsLabel: 'Inputs',
    outputsLabel: 'Outputs',
    effectiveRateLabel: 'Effective Rate',
    limitingLabel: 'Constraint',
    limitingReasons: {
      NONE: 'Nominal',
      UTILITY: 'Utility Throttled',
      FEEDSTOCK: 'Feedstock Limited',
      HALTED: 'Halted',
      TURNAROUND: 'Turnaround',
      NO_INTAKE: 'No Intake',
    },
    tankSectionTitle: 'Tank Storage',
    assignedCommodity: 'Commodity',
    tankLevelLabel: 'Stored',
    tankModeHold: 'HOLD',
    tankModeRelease: 'RELEASE',
    tankHoldDesc: 'Stockpiles product. Overflow routes to Flare Stack ($35/t).',
    tankReleaseDesc: 'Exports stored inventory plus daily output.',
    demolishUnitBtn: 'Demolish (50% Refund)',
    unitLevelLabel: 'Unit Level',
    upgradeUnitBtn: 'Upgrade to Lv',
    upgradeMaxLabel: 'Max Level (Lv 10)',
    upgradeCurrentLabel: 'Current',
    upgradeNextLabel: 'Next',
    upgradeThroughputBonus: 'Throughput',
    upgradeWearReduction: 'Wear',
    upgradePerkStrength: 'Bonus Power',
    upgradeVisualTierNote: 'Adds upgraded hardware & badge on pad',
    buildingActiveBonusTitle: 'Active Site Bonus',
    buildingInstalledCount: 'Installed',
    inspectorCo2ScrubLabel: 'CO₂ Abatement',
    inspectorFineShieldLabel: 'Overage Fine Shield',
    liveHourlyEarningsTitle: 'Live Hourly Earnings',
    hourlyRevenueLabel: 'Revenue',
    hourlyExpLabel: 'EXP Earned',
    hourlyRpLabel: 'Research Points',
    hourlyThroughputLabel: 'Export Flow',
    effectRadiusLabel: 'Effect Radius',
    tilesUnit: 'tiles',
    unitsInRangeLabel: 'units in range',
    noUnitsInRangeLabel: 'No eligible units in range',
    radiusUpgradeLabel: 'Radius',
    targetScopeLabel: 'Affects',
    targetScopes: {
      process: 'Process Units',
      export: 'Export Terminals',
      process_and_export: 'Process & Export Units',
    },
    activeLocalPerksTitle: 'Nearby Support Coverage',
    monumentUnlockedPrefix: 'Monument',
    monumentLockedPrefix: 'Achievement',
    monumentShowcaseTitle: 'Milestone Monuments',
    monumentShowcaseDesc: 'Unlock exclusive $0-upkeep decorative monuments in Site Accessories via milestones.',
    monumentFreeBadge: 'FREE MONUMENT',
    viewRecipeBtn: 'Recipe',
    spotPricesTitle: 'Spot Prices',
    thirtyDayHistory: '30-Day History',
    activeEventLabel: 'Active Event',
    daysLeftLabel: 'd left',
    noActiveEvent: 'No active market event',
    baseRangeLabel: 'Base / Range',
    marketShowAll: 'Show All (22)',
    marketUnlockedOnly: 'Unlocked Only',
    commodities: {
      crude_oil: 'Crude Oil',
      natural_gas: 'Natural Gas',
      fuel_gas: 'Fuel Gas',
      naphtha: 'Naphtha',
      diesel: 'Diesel',
      ulsd: 'ULSD',
      jet_fuel: 'Jet Fuel',
      ethylene: 'Ethylene',
      hdpe: 'HDPE Pellets',
      btx: 'BTX Aromatics',
      propylene: 'Propylene',
      pp_resin: 'PP Resin',
      pet_resin: 'PET Resin',
      pvc: 'PVC',
      ammonia: 'Ammonia',
      urea: 'Urea',
      npk: 'NPK Blend',
      methanol: 'Methanol',
      resin: 'Industrial Resin',
      green_h2: 'Green H2',
      e_methanol: 'E-Methanol',
      saf: 'SAF Aviation Fuel',
    },
    events: {
      crude_spike: { name: 'Crude Spike', desc: 'Tanker disruption lifts Crude Oil and refined fuels.' },
      polymer_boom: { name: 'Polymer Boom', desc: 'Packaging surge boosts Ethylene, HDPE, PP, PET & PVC.' },
      fertilizer_shortage: { name: 'Fertilizer Shortage', desc: 'Planting season raises Ammonia, Urea & NPK prices.' },
      natgas_glut: { name: 'NatGas Glut', desc: 'LNG oversupply cuts Natural Gas and Fuel Gas costs.' },
      diesel_crunch: { name: 'Diesel Crunch', desc: 'Freight demand pushes Diesel, ULSD & Jet Fuel higher.' },
      aviation_surge: { name: 'Aviation Surge', desc: 'Global flight growth boosts Jet Fuel & SAF margins.' },
      specialty_supercycle: { name: 'Specialty Supercycle', desc: 'Strong industrial demand lifts BTX, PET, PVC & Resin.' },
      green_carbon_boom: { name: 'Carbon Credit Boom', desc: 'Clean fuel mandates surge Green H2, E-Methanol & SAF.' },
      market_crash: { name: 'Global Market Crash', desc: 'Severe 10-day industrial downturn slashes global chemical & fuel prices.' },
    },
    encyclopediaTitle: 'Chemical Process Encyclopedia',
    encyclopediaBackToList: 'Recipes',
    encyclopediaBtn: 'Recipes',
    encyclopediaSearchPlaceholder: 'Search chemical or unit...',
    encyclopediaAllCategories: 'All',
    encyclopediaProducedBy: 'Produced By',
    encyclopediaConsumedBy: 'Consumed By',
    encyclopediaFeedstockSource: 'Imported directly via Feedstock Intake Manifold.',
    encyclopediaEndProduct: 'Final exportable product (no downstream consumers).',
    encyclopediaSelectToBuild: 'Build Unit',
    encyclopediaUnlockLv: 'Unlocks Lv',
    encyclopediaRequires: 'Requires',
    encyclopediaLv1VsLv10: 'Lv 1 → Lv 10',
    encyclopediaSpotPrice: 'Current Spot',
    encyclopediaNoMatches: 'No chemicals match your search.',
    bankruptTitle: 'INSOLVENCY',
    bankruptSubtitle: 'Cash remained below $0 for 7 consecutive days at end-of-day settlement.',
    daysSurvived: 'Days Operated',
    cumSales: 'Product Sales',
    cumFeedstock: 'Feedstock Cost',
    cumOverhead: 'Fixed Overhead',
    cumFlaring: 'Flaring Penalties',
    cumEpaFines: 'EPA Compliance Fines',
    cumTurnaround: 'Turnaround Spend',
    peakCash: 'Peak Cash',
    restartSandbox: 'Restart Sandbox',
    returnTitle: 'Title Screen',
    insufficientFunds: 'Insufficient Cash',
    blockedTile: 'Space Blocked',
    prereqBlockedHint: 'Missing Prerequisite',
    clickToPlace: 'Click to Place',
    clickToDemolish: 'Click to Demolish',
    refundLabel: 'Refund',
    flareStackLabel: 'FLARE STACK',
    helpButton: 'Guide',
    categoryAll: 'All',
    hidePanel: 'Hide Panel',
    showPanel: 'Market / Info',
    hoverRoleLabel: 'Role',
    hoverClickInspect: 'Click to inspect & upgrade',
    utilitiesShortLabel: 'Utilities (100%)',
    expLabel: 'EXP',
    levelShort: 'LV',
    maxTierLabel: 'MAX LV',
    lockedLabel: 'LOCKED',
    unlockAtLv: 'Unlocks Lv',
    unitLockedReason: 'Level Locked',
    industryUnlockedTitle: 'UNLOCKED',
    industryUnlockedSub: 'Available in shop',
    landPermitUnlockedToast: 'LAND PERMIT UNLOCKED',
    cashGrantToast: 'MILESTONE GRANT',
    eras: {
      1: { name: 'Era I · Foundations', range: 'Lv 1–20' },
      2: { name: 'Era II · Refining & Specialties', range: 'Lv 21–45' },
      3: { name: 'Era III · Heavy Petrochem', range: 'Lv 46–75' },
      4: { name: 'Era IV · Green Tech Apex', range: 'Lv 76–100' },
    },
    masteryLabels: {
      overhead: '−0.5% Fixed Overhead',
      wear: '−0.5% Equipment Wear',
      export: '+0.5% Export Capacity',
      turnaround: '−0.5% Turnaround Cost',
      grant: 'Milestone Cash Grant',
      none: 'Core Unlock',
    },
    levelModalTitle: '100-Level Progression Roadmap',
    levelClickHint: 'View 100-level roadmap & perks',
    levelNextLevelLabel: 'Next Level',
    levelNextProcessLabel: 'Next Process Unit',
    levelFilterAll: 'All',
    levelFilterProcess: 'Process',
    levelFilterAccessories: 'Accessories',
    levelFilterPermits: 'Land Permits',
    levelStatusCurrent: 'CURRENT',
    levelStatusUnlocked: 'UNLOCKED',
    levelStatusNext: 'NEXT',
    levelStatusLocked: 'LOCKED',
    levelExpRemaining: 'EXP to next level',
    levelMaxReached: 'Level 100 reached — all plants & permits unlocked.',
    levelCloseBtn: 'Close',
    levelUpToastTitle: 'LEVEL UP',
    levelActivePerksTitle: 'Cumulative Active Bonuses',
    landPermitLabel: 'Land Permit',
    landPermitLockedBtn: 'Pad Lv',
    marketFixedContractTitle: 'Fixed-Price Contract (Lv 1–3)',
    marketFixedContractDesc: 'Prices stay at base values while you build. Live spot volatility unlocks at Level 4.',
    marketEventsLockedTitle: 'Market Events Unlock at Lv 12',
    marketEventsLockedDesc: 'Spot prices are live. 10-day market booms & crunches unlock at Level 12.',
    guideTitle: 'Startup Guide',
    guideMinimize: 'Minimize',
    guideExpand: 'Expand',
    guideDismiss: 'Close',
    guideSelectAction: 'Select',
    guideStartClockBtn: 'Run 1x',
    guidePlaceOnPadHint: 'Click green tiles on the pad to place.',
    guideWaitingProfitNote: 'Wait for end-of-day settlement to record profit.',
    guideHaltedWarning: 'Units halted — click Run All to resume.',
    guideProfitAchievedTitle: 'Plant Profitable',
    guideProfitAchievedDesc: 'Core fertilizer train is online and earning EXP.',
    guideContinueBtn: 'Close Guide',
    guideHandoverItems: [
      'Upgrade units Lv 1–10 in Inspector (+12% output, −3% wear, new visuals).',
      'Open Recipes in the top bar for all 22 chemical chains & prerequisites.',
      'Build Site Accessories as levels unlock; Land Permit I unlocks at Lv 13.',
    ],
    guideSteps: [
      { title: 'Place Feedstock Intake', action: 'Select Intake ($15k) and place on pad.', note: 'Imports Crude Oil & Natural Gas.' },
      { title: 'Place Cogen Utility', action: 'Select Cogen ($35k) and place on pad.', note: 'Supplies +100 STM, PWR & CW.' },
      { title: 'Place SMR / Ammonia', action: 'Select SMR ($70k) and place on pad.', note: 'Prerequisite for Urea Granulator.' },
      { title: 'Place Urea Granulator', action: 'Select Urea ($50k) and place on pad.', note: 'Upgrades Ammonia to high-margin Urea.' },
      { title: 'Place Export Terminal', action: 'Select Export ($25k) and place on pad.', note: 'Ships products and avoids flaring.' },
      { title: 'Start Simulation', action: 'Click Play (1x) in the top bar (or press Space).', note: '1 day = 30s at 1x (FF toggles 2x / 4x).' },
      { title: 'Book First Profit', action: 'Wait for Day 1 settlement.', note: 'Positive Net/Day awards +18 EXP/day.' },
    ],
    confirmCancel: 'Cancel',
    confirmProceed: 'Confirm',
    confirmCashBefore: 'Current Cash',
    confirmCashAfter: 'Cash After',
    confirmExpBonus: 'EXP Reward',
    confirmExpandTitle: 'Confirm Land Expansion',
    confirmExpandDesc: 'Expand the concrete pad by +8×8 tiles using your unlocked Land Permit.',
    confirmExpandBtn: 'Buy Expansion',
    confirmTurnaroundTitle: 'Confirm Turnaround',
    confirmTurnaroundDesc: 'Take unit offline to restore equipment condition to 100%.',
    confirmTurnaroundBtn: 'Start Turnaround',
    confirmDemolishTitle: 'Confirm Demolition',
    confirmDemolishDesc: 'Dismantle this unit and recover 50% of its base CapEx.',
    confirmDemolishTankWarn: 'Stored tank inventory will be lost.',
    confirmDemolishBtn: 'Demolish',
    confirmUpgradeTitle: 'Confirm Unit Upgrade',
    confirmUpgradeDesc: 'Retrofit unit hardware for higher output, lower wear, and upgraded visuals.',
    confirmUpgradeBtn: 'Upgrade Unit',
    // Research Lab & Tech Tree
    researchBtn: 'Research',
    researchModalTitle: 'Process Research & Tech Tree',
    researchAllBranches: 'All',
    researchModalSubtitle: 'Spend capital and Research Points (RP) from Labs & R&D Centers to unlock advanced units, drones, and efficiency upgrades.',
    researchSpeedLabel: 'Lab Speed',
    researchLabsPlacedLabel: 'Labs Online',
    researchLabSpeedHint: 'Research Labs (+10 RP/d) & R&D Centers (+30 RP/d) generate RP daily and accelerate projects up to 3.00x.',
    researchUnlockAtLv20: 'Unlocks at Level 20 (Era II)',
    researchNeedLabTitle: 'Build a Process Research Lab to Begin',
    researchNeedLabDesc: 'Place a Process Research Lab (2×2 · $32k) from Site Accessories to generate Research Points (RP) and start researching.',
    researchSelectLabBtn: 'Build Research Lab',
    researchStartBtn: 'Start Research',
    researchInProgress: 'Researching',
    researchCompleted: 'Researched',
    researchLockedPrereq: 'Requires prior tier',
    researchDaysLabel: 'd est.',
    researchBaseDaysLabel: 'base',
    researchActiveProject: 'Active Project',
    researchNoActiveProject: 'No active project — select an available node below.',
    researchCompletedToastTitle: 'RESEARCH COMPLETE',
    researchOpenTreeBtn: 'Open Research Tree',
    researchRpShort: 'RP',
    researchPointsLabel: 'Research Points',
    researchInsufficientRp: 'Need More RP',
    researchExclusiveBadge: 'R&D',
    unlockViaResearch: 'Unlock via R&D',
    researchProductQuotaLabel: 'Chemical Quota',
    researchProductInTanks: 'in tanks',
    researchProductAutoDeliverHint: 'Pulls stock from Tank Farms on start & auto-contributes up to 35% of daily plant output.',
    researchProductDeliveredLabel: 'Chemical Delivery',
    researchDaysProgressLabel: 'Lab Research Days',
    researchBranches: {
      metallurgy: { name: 'Metallurgy & Wear', subtitle: 'Alloys & predictive wear reduction' },
      automation: { name: 'Process Automation', subtitle: 'Auto-turnarounds & repair drones' },
      piping: { name: 'Pipe Rack & Logistics', subtitle: 'Transfer velocity & Adv. Distillation' },
      catalysis: { name: 'Catalytic Processes', subtitle: 'HE Cracker, DCC & Heavy Cracker' },
      utilities: { name: 'Utility Efficiency', subtitle: 'Pinch exchangers, VFDs & H2 Fuel Cells' },
      safety_env: { name: 'Safety & Environment', subtitle: 'ESD shutoffs & Carbon Capture Modules' },
    },
    researchTechs: {
      corrosion_alloys: {
        name: 'Advanced Metallurgy',
        desc: 'Duplex stainless metallurgy reduces daily equipment wear across all process units.',
        effectSummary: '−15% equipment wear',
      },
      vibration_sensors: {
        name: 'Predictive Vibration Sensors',
        desc: 'Continuous rotating-machinery diagnostics prevent premature mechanical fatigue.',
        effectSummary: '−14% equipment wear',
      },
      ceramic_reactors: {
        name: 'Ceramic-Lined Reactors',
        desc: 'Refractory thermal barriers extend campaign life and cut overhaul parts cost.',
        effectSummary: '−16% wear · −15% turnaround cost',
      },
      auto_turnaround: {
        name: 'Automated Turnaround Triggers',
        desc: 'Unlocks automatic preventive turnarounds when unit condition hits your threshold.',
        effectSummary: 'Unlocks configurable Auto-Turnaround (10%–60%)',
      },
      hot_swap_crews: {
        name: 'Automated Turnaround Drones',
        desc: 'Deploys autonomous hovering laser-weld drones over units during turnarounds to slash downtime and labor costs.',
        effectSummary: 'Deploys Repair Drones · −1d TA · −15% TA cost',
      },
      digital_twin_ai: {
        name: 'Digital Twin Optimization',
        desc: 'Real-time plant modeling trims turnaround spend and lowers site fixed overhead.',
        effectSummary: '−20% turnaround cost · −10% overhead',
      },
      booster_pumps: {
        name: 'High-Flow Booster Pumps',
        desc: 'Variable-frequency transfer pumps accelerate pipe racks and jetty loading.',
        effectSummary: '+35% pipe flow speed · +15% export cap',
      },
      loop_manifolds: {
        name: 'Redundant Loop Manifolds',
        desc: 'Dual-header routing boosts pipe transfer speed, tank buffering, and dispatch.',
        effectSummary: '+45% pipe speed · +20% tank cap · +15% export',
      },
      cryo_super_headers: {
        name: 'Advanced Fractional Distillation',
        desc: 'Cryogenic multi-stage trays unlock the Advanced Fractional Distillation Tower alongside super-header transfer gains.',
        effectSummary: 'Unlocks Adv. Distillation Tower · +70% pipe speed · +25% export',
      },
      zeolite_catalysts: {
        name: 'High-Efficiency Catalysts',
        desc: 'High-selectivity zeolite beds boost yields by 15% and unlock the R&D High-Efficiency Steam Cracker.',
        effectSummary: '+15% process yields · Unlocks HE Steam Cracker',
      },
      noble_bimetallics: {
        name: 'Deep Catalytic Cracking',
        desc: 'Platinum-rhenium catalyst beds lift yields and unlock the R&D-exclusive Deep Catalytic Cracker (DCC) unit.',
        effectSummary: 'Unlocks DCC Unit · +10% yield · +6% export price',
      },
      nano_supercatalysts: {
        name: 'Heavy Pyrolysis Cracking',
        desc: 'Apex nano-catalytic selectivity unlocks the flagship Heavy Cracker Unit for dual Diesel+Naphtha olefin synthesis.',
        effectSummary: 'Unlocks Heavy Cracker Unit · +12% yield · +10% export price',
      },
      pinch_heat_exchangers: {
        name: 'Pinch Heat Exchangers',
        desc: 'Thermal integration networks recover waste reactor heat across the entire complex.',
        effectSummary: '−15% Steam & Cooling Water demand',
      },
      smart_grid_vfd: {
        name: 'Smart Grid & VFD Drives',
        desc: 'Variable-frequency motor drives and automated load shedding cut power and utility draw.',
        effectSummary: '−15% Power · −10% Steam & CW demand',
      },
      h2_fuel_cell_tech: {
        name: 'Hydrogen Fuel Cell Arrays',
        desc: 'Solid-oxide fuel cell stacks convert Green H2 into zero-carbon steam, power, and cooling.',
        effectSummary: 'Unlocks H2 Fuel Cell Array · +2/d EPA clean decay',
      },
      esd_system: {
        name: 'Automated Emergency Shutdown (ESD)',
        desc: 'Safety interlocks prevent flaring penalties when armed and auto-halt units at ≤5% condition.',
        effectSummary: 'Prevents flaring penalties · Auto-halts before 0% wear',
      },
      wet_scrubbers: {
        name: 'Carbon Capture Modules',
        desc: 'Amine-absorber scrubbing unlocks the high-capacity Carbon Capture Module (280 tCO₂/d) and cuts flare penalties.',
        effectSummary: 'Unlocks Carbon Capture Module · −30% flaring · −25% EPA buildup',
      },
      thermal_scrubbers: {
        name: 'Catalytic Thermal Oxidizers',
        desc: 'High-efficiency thermal scrubbers neutralize flare exhaust and accelerate EPA recovery.',
        effectSummary: '−35% flaring penalties · +3/d EPA clean decay',
      },
    },
    autoTurnaroundTitle: 'Automated Turnaround',
    autoTurnaroundEnabled: 'AUTO ON',
    autoTurnaroundDisabled: 'AUTO OFF',
    autoTurnaroundThresholdLabel: 'Trigger Threshold',
    autoTurnaroundDesc: 'Automatically initiates preventive turnaround when any running unit drops to or below this condition (if cash permits).',
    autoTurnaroundTriggeredToast: 'AUTO-TURNAROUND INITIATED',
    esdTitle: 'Automated Shutoffs (ESD)',
    esdEnabledLabel: 'SHUTOFFS ARMED',
    esdDisabledLabel: 'SHUTOFFS BYPASSED',
    esdDesc: 'Eliminates flaring penalties while armed, safely halts units at ≤5% condition, and trips severe flare sources (>25 t/d).',
    esdTriggeredToast: 'AUTOMATED SHUTOFF TRIGGERED',
    // Achievements & Trophy Room System
    achievementsBtn: 'Trophies',
    achievementsModalTitle: 'Trophy Room & Milestones',
    achievementsModalSubtitle: 'Unlockable metallic badges, instant cash grants, EXP milestones, and plant-wide industrial building skins.',
    trophyRoomTitle: 'Trophy Room',
    trophyShelfTitle: 'Unlocked Trophy Showcase',
    trophyEmptyShelf: 'Complete operational and financial milestones to display earned badges on your shelf.',
    trophyViewBtn: 'Open Trophy Room',
    achievementsUnlockedCount: 'Unlocked',
    achievementsRewardsClaimed: 'Rewards Claimed',
    achievementsToastTitle: 'MILESTONE REACHED',
    achievementsUnlockedDay: 'Unlocked Day',
    achievementsAllCategories: 'All',
    achOverallProgressLabel: 'Complex Mastery',
    achStatusAll: 'All',
    achStatusInProgress: 'In Progress',
    achStatusUnlocked: 'Unlocked',
    achStatusCompleted: 'Completed',
    achStatusLocked: 'Locked',
    achEmptyFilter: 'No milestones match this filter yet.',
    achMetricRevenue: 'Total Revenue',
    achMetricProduction: 'Total Produced',
    achMetricProfitStreak: 'Profit Streak',
    achMetricCrashes: 'Crashes Survived',
    achMetricHdpeStreak: 'Best HDPE No-TA',
    achMetricSurvival: 'Survival Streak',
    buildingSkinsTitle: 'Plant Building Skins',
    buildingSkinsSubtitle: 'Equip milestone-unlocked cosmetic finishes across every unit on your pad.',
    skinEquippedBadge: 'EQUIPPED',
    skinEquipBtn: 'Equip',
    skinLockedPrefix: 'Unlock via',
    skinUnlockedToastPrefix: 'SKIN UNLOCKED',
    buildingSkins: {
      industrial_steel: { name: 'Industrial Steel', desc: 'Classic refinery galvanized alloy & safety-amber trim.' },
      eco_emerald: { name: 'Eco-Emerald Chrome', desc: 'Clean-tech brushed emerald cladding with crisp mint trim.' },
      cobalt_master: { name: 'Cobalt Process Master', desc: 'Precision deep-cobalt engineering finish with cyan accents.' },
      obsidian_stealth: { name: 'Obsidian Stealth', desc: 'Matte anodized carbon-graphite plating with titanium bevels.' },
      billionaire_gold: { name: 'Billionaire Gold Trim', desc: 'Executive brushed champagne-gold cladding & sunlit trim.' },
    },
    achievementTiers: {
      bronze: 'Bronze',
      silver: 'Silver',
      gold: 'Gold',
      platinum: 'Platinum',
    },
    achievementCategories: {
      finance: 'Finance',
      operations: 'Operations',
      engineering: 'Engineering',
      expansion: 'Expansion',
    },
    achievements: {
      first_profit: { title: 'First Black Ink', desc: 'Complete your first profitable day with positive net cashflow.' },
      production_1k: { title: 'Kiloton Output', desc: 'Produce 1,000 cumulative metric tons across process units.' },
      automated_plant: { title: 'Hands-Free Maintenance', desc: 'Trigger your first Automated Turnaround in live operations.' },
      first_breakthrough: { title: 'First Breakthrough', desc: 'Complete your first Research Lab technology upgrade.' },
      clean_audit: { title: 'Clean Bill of Health', desc: 'Pass an EPA 15-day compliance audit with zero fines (Lv 15+).' },
      half_million: { title: 'Half-Million Reserve', desc: 'Accumulate $500,000 in cash reserves.' },
      revenue_1m: { title: 'First Million Revenue', desc: 'Generate $1,000,000 in cumulative product sales revenue.' },
      zero_flare_milestone: { title: 'Zero-Flare Streak', desc: 'Operate 10 consecutive days with zero product flared. Unlocks Eco-Emerald Chrome skin.' },
      clean_skies_30: { title: 'Clean Skies 30', desc: 'Operate 30 consecutive days without a single flare event.' },
      redline_overdrive: { title: 'Redline Overdrive', desc: 'Operate all load-capable process units simultaneously at 120% load.' },
      production_25k: { title: 'Industrial Throughput', desc: 'Produce 25,000 cumulative metric tons across all process units.' },
      exporter_10k: { title: 'Bulk Exporter', desc: 'Ship 10,000 cumulative tons of chemical products.' },
      hdpe_no_ta_2500: { title: 'Continuous HDPE Run', desc: 'Produce 2,500 tons of HDPE Pellets without any HDPE reactor entering turnaround.' },
      survive_1yr: { title: 'First Fiscal Year', desc: 'Survive 1 full year (365 days) of continuous operations without bankruptcy.' },
      peak_engineering: { title: 'Peak Engineering', desc: 'Upgrade any installed unit to maximum Level 10.' },
      millionaire: { title: 'First Million', desc: 'Reach $1,000,000 in cash reserves. Unlocks Obsidian Stealth skin.' },
      profit_streak_30d: { title: '30-Day Profit Streak', desc: 'Maintain positive daily net profit for 30 consecutive days.' },
      crash_veteran_3: { title: 'Crash Veteran', desc: 'Successfully manage 3 major Global Market Crashes without bankruptcy.' },
      revenue_25m: { title: 'Global Sales Leader', desc: 'Generate $25,000,000 in cumulative product sales revenue.' },
      sustained_redline: { title: 'Sustained Redline', desc: 'Operate at 120% load for 10 consecutive days with zero turnarounds.' },
      survive_2yr: { title: 'Biennial Operations', desc: 'Survive 2 full years (730 days) of continuous operations without bankruptcy.' },
      green_frontier: { title: 'Green Frontier', desc: 'Build any Green Tech or Carbon Scrubbing facility on the pad.' },
      clean_energy_pioneer: { title: 'Clean Energy Pioneer', desc: 'Construct an R&D-exclusive Hydrogen Fuel Cell Array on your pad.' },
      max_footprint: { title: 'Fully Expanded Grid', desc: 'Expand the industrial concrete pad to maximum 48×48 size.' },
      epa_gold_standard: { title: 'EPA Gold Standard', desc: 'Pass 5 consecutive EPA compliance audits without a fine.' },
      zero_flare_century: { title: 'Zero Flare Master', desc: 'Survive 100 consecutive days without a single flare event.' },
      exporter_100k: { title: 'Global Chemical Hub', desc: 'Ship 100,000 cumulative tons of chemical products.' },
      survive_5yr: { title: 'Five-Year Veteran', desc: 'Survive 5 full years (1,825 days) of uninterrupted plant operations.' },
      petrochem_tycoon: { title: 'Petrochemical Tycoon', desc: 'Reach $5,000,000 in cash reserves.' },
      petrochem_mogul: { title: 'Petrochemical Mogul', desc: 'Reach $50,000,000 in cash reserves across your industrial empire.' },
      first_billion: { title: 'Billionaire Tycoon', desc: 'Amass $1,000,000,000 in corporate cash reserves. Unlocks Billionaire Gold Trim skin.' },
      master_of_rd: { title: 'Master of R&D', desc: 'Complete all 18 upgrades across the 6-branch Process Research Tech Tree.' },
      survive_market_crash: { title: 'Survive a Market Crash', desc: 'Weather a full 10-day Global Market Crash (Lv 12+) without going bankrupt.' },
      market_event_master: { title: 'Market Event Navigator', desc: 'Complete any major 10-day market event (boom, crunch, or crash) with net positive profit.' },
      crisis_responder: { title: 'Emergency Commander', desc: 'Dispatch emergency repair teams to contain 3 plant disasters.' },
      efficiency_10d: { title: '100% Efficiency (10d)', desc: 'Run 10 consecutive days with 100% utilities, zero flaring, and zero breakdowns.' },
      full_petrochem_chain: { title: 'Process Master', desc: 'Operate Intake, CDU/Adv. Distillation, Cracker, HDPE Reactor, and Export Terminal together. Unlocks Cobalt Process Master skin.' },
      megaplex_50d_no_ta: { title: '32×32 Megaplex Perfection', desc: 'Run a 32×32+ complex with 100% utilities, zero flaring, and zero turnarounds for 50 consecutive days.' },
    },
    // EPA Environmental Regulation & Daily Carbon Quotas (Lv 15+)
    epaGaugeLabel: 'CO₂',
    epaStatusClean: 'WITHIN QUOTA',
    epaStatusRisk: 'AUDIT RISK',
    epaStatusCritical: 'CRITICAL',
    epaStatusOverQuota: 'OVER QUOTA',
    epaPopoverTitle: 'Environmental Compliance & Carbon Quota (Lv 15+)',
    epaQuotaLabel: 'Daily Carbon Quota',
    epaFossilCo2Label: 'Fossil & Feedstock CO₂',
    epaFlaringCo2Label: 'Flaring & Fire CO₂',
    epaAbatementLabel: 'Scrubbers & Abatement',
    epaNetCo2Label: 'Net Daily Emissions',
    epaOverageLabel: 'Quota Overage',
    epaEscalationLabel: 'Fine Escalation Tier',
    epaDailyFineLabel: 'Daily Overage Fine',
    epaNextAuditLabel: 'Next 15-Day Audit',
    epaDailyDecayLabel: 'Clean-Day Decay',
    epaDecayCleanBase: 'Base clean day',
    epaDecayGreenUnits: 'Scrubbers & Green Tech',
    epaDecayTrees: 'Greenbelt trees',
    epaDecayResearch: 'R&D Clean Tech',
    epaThresholdNote: 'Exceeding daily CO₂ quota levies escalating daily fines (up to 4.0×). 15-day audits fine if Pollution ≥ 50%.',
    epaCriticalNote: 'At 100% Pollution, an immediate $85,000 critical fine applies and resets Pollution to 65% (no forced shutdowns).',
    epaTotalFinesLabel: 'Total EPA Fines Paid',
    epaCleanAuditsLabel: 'Clean Audits Streak',
    epaRoadmapBadge: 'Carbon Quotas & Industrial Filter',
    epaAuditPassedToast: 'EPA AUDIT PASSED — ZERO FINES',
    epaAuditFineToast: 'EPA AUDIT FINE',
    epaCriticalFineToast: 'EPA CRITICAL VIOLATION FINE',
    // Milestone Gameplay Tutorials & Replayable Handbook
    guideTabStartup: 'Startup',
    guideTabMilestones: 'Milestones',
    milestoneBriefingKicker: 'SYSTEM UNLOCKED',
    milestonePausedTag: 'PAUSED',
    milestoneBackToList: 'All Milestones',
    milestoneReadBtn: 'Read',
    milestoneAckResumeBtn: 'Got It & Resume',
    milestoneNextQueuedBtn: 'Next Briefing',
    milestoneDoneBtn: 'Close',
    milestoneHandbookHint: 'Replay unlocked system briefings anytime as new mechanics activate.',
    milestoneTutorials: {
      first_accessories: {
        title: 'Site Accessories & Support Buildings',
        summary: 'Support buildings now provide permanent plant-wide efficiency buffs across your entire complex.',
        bullets: [
          'Switch the bottom dock to Site Accessories to build passive support buildings and $0-upkeep site props.',
          'Each Support Building (Assembly Point, Control Room, Admin Office, QC Lab) stacks buffs like lower wear, overhead, or turnaround cost.',
          'Upgrading Support Buildings up to Lv 10 scales their bonus strength without consuming Steam, Power, or Cooling Water.',
        ],
        actionLabel: 'Select Assembly Point',
      },
      live_market: {
        title: 'Live Spot Market & Tank Arbitrage',
        summary: 'Fixed-price contracts have ended — commodity prices now fluctuate daily on the live ticker.',
        bullets: [
          'Watch the scrolling ticker and Market panel to track live prices and 30-day trends for feedstocks and products.',
          'Place Tank Farm Modules (Lv 4) to buffer output: set HOLD during price dips and switch to RELEASE when prices rally.',
          'Watch tank fill levels — overflowing tanks route excess product straight to the Flare Stack ($35/t penalty).',
        ],
        actionLabel: 'Open Market Panel',
      },
      disaster_response: {
        title: 'Plant Emergency & Repair Dispatch',
        summary: 'Established plants (Lv 10+) can suffer pipeline ruptures, cooling pump failures, or mini-fires.',
        bullets: [
          'Click the crimson Emergency Alert banner or the stricken unit on the pad to dispatch an emergency repair crew.',
          'Dispatching pays a small repair fee, immediately halts daily incident penalties, and starts a short repair timer.',
          'Ignoring an emergency until countdown expiry forces a Hard Turnaround and fine; Industrial Fire Stations cut repair cost and time.',
        ],
        actionLabel: 'Dispatch Repair Team',
      },
      market_events: {
        title: 'Dynamic Market Events',
        summary: '10-day global market booms and crunches now surge or squeeze entire commodity baskets.',
        bullets: [
          'Active events appear on the ticker strip with remaining days — e.g. Polymer Boom, Crude Spike, or Fertilizer Shortage.',
          'During a product boom, push unit loads up to 110%–120% (Overdrive) or release held tank reserves to capture peak margins.',
          'During a feedstock crunch, dial down unprofitable units to 50% load or temporarily halt them to protect cash reserves.',
        ],
        actionLabel: 'Inspect Market Events',
      },
      land_permits: {
        title: 'Land Expansion Permits',
        summary: 'Your first Land Permit is unlocked, letting you expand the concrete pad by +8×8 tiles.',
        bullets: [
          'Use the bottom-left +8×8 Pad button to grow your complex from 16×16 up to 24×24 (and up to 48×48 across 4 permits).',
          'Extra space lets you separate refining, petrochem, and fertilizer trains cleanly with tidy overhead pipe racks.',
          'Each expansion also grants a hefty EXP bonus and leaves room for Era II–IV mega-units and Research facilities.',
        ],
        actionLabel: 'Expand Concrete Pad',
      },
      research_lab: {
        title: 'Process Research Lab & R&D Tree',
        summary: 'Combine Capital, Research Points (RP), and generated chemical products to unlock 18 permanent upgrades.',
        bullets: [
          'Place a Process Research Lab ($32k, +10 RP/d) or later an R&D Center (+30 RP/d) from Site Accessories to earn RP and speed up research.',
          'Chemical quotas pull from stored Tank Farms on start and auto-contribute up to 35% of daily plant output while researching.',
          'Unlock Automated Turnaround Drones, Carbon Capture Modules, Adv. Fractional Distillation Towers, and Heavy Cracker Units.',
        ],
        actionLabel: 'Open Research Tree',
      },
      green_tech: {
        title: 'Era IV Green Tech & Hydrogen',
        summary: 'Zero-fuel renewable power and Green Hydrogen value chains are now unlocked.',
        bullets: [
          'Solar & BESS Microgrids supply clean Power and Cooling Water with zero fuel gas burn and zero carbon footprint.',
          'Green H2 Electrolyzers feed downstream CCUS E-Methanol and SAF Bio-Refineries for top-tier export margins.',
          'Pairing Green Tech with Carbon Scrubbers and Carbon Capture Modules keeps Net CO₂ far below quota.',
        ],
        actionLabel: 'Select Solar Microgrid',
      },
      epa_regulation: {
        title: 'Environmental Regulation & Carbon Quotas',
        summary: 'Daily CO₂ carbon quotas and escalating environmental fines are now active on the ticker strip.',
        bullets: [
          'Fossil feedstocks (Crude, NatGas, Fuel Gas) and flaring generate daily CO₂. Exceeding your quota triggers escalating daily fines (up to 4.0×).',
          'Build Industrial Filters (Site Accessories, Lv 15) right away to scrub −35 tCO₂/d passively, then add Carbon Scrubbers at Lv 25 (−140 tCO₂/d).',
          'Research Carbon Capture Modules (Safety & Env R&D) and keep Pollution below 50% to pass every 15-day EPA audit with zero fines.',
        ],
        actionLabel: 'Select Industrial Filter',
      },
    },
    loadingStages: {
      boot_fonts: 'Loading control-room typography...',
      boot_sprites: 'Generating 2.5D plant sprites...',
      boot_state: 'Restoring saved facilities...',
      boot_canvas: 'Rendering isometric viewport...',
      plant_load_save: 'Loading saved facility...',
      plant_init_new: 'Preparing plant blueprint...',
      plant_sprites: 'Warming facility hardware sprites...',
      plant_piping: 'Routing process piping & utilities...',
      plant_canvas: 'Painting facility viewport...',
      ready: 'Plant systems ready',
    },
  },
  id: {
    appTitle: 'Process Engineering Tycoon',
    appSubtitle: 'Simulator Pabrik & Rekayasa Proses Isometrik',
    continueSaved: 'Lanjutkan Pabrik Tersimpan',
    startEmptyPad: 'Lahan Beton Kosong',
    startStarterPlant: 'Kompleks Kilang Awal',
    emptyPadHint: 'Modal $250k · Panduan bangun · Level 1–100',
    starterPlantHint: 'Kilang CDU + Pupuk aktif · Mulai di Level 16',
    savedDayLabel: 'Hari',
    controlsHint: 'Seret Geser · Gulir Zoom · Q/E Putar · Spasi Jeda · Esc Batal',
    saveSlotsTitle: 'Pabrik Tersimpan',
    saveSlotLabel: 'Slot',
    saveSlotEmpty: 'Slot Kosong',
    saveLoadBtn: 'Muat',
    saveDeleteBtn: 'Hapus',
    saveConfirmDeleteBtn: 'Yakin',
    saveBtn: 'Simpan',
    savedBtn: 'Tersimpan',
    saveTooltip: 'Simpan pabrik saat ini ke slot aktif',
    saveUnsavedBadge: 'Belum disimpan',
    saveToastTitle: 'Pabrik Tersimpan',
    saveErrorToastTitle: 'Gagal Menyimpan',
    saveErrorToastDetail: 'Penyimpanan browser penuh atau tidak tersedia.',
    exitConfirmTitle: 'Kembali ke Menu Utama',
    exitConfirmSlotLabel: 'Target Slot Simpan',
    exitConfirmUnsavedNotice: 'Ada perubahan yang belum disimpan. Memilih Jangan Simpan akan mempertahankan checkpoint terakhir Anda.',
    exitConfirmCleanNotice: 'Semua progres terbaru sudah tersimpan di slot aktif.',
    exitSaveAndReturnBtn: 'Simpan & Keluar',
    exitDontSaveBtn: 'Jangan Simpan',
    dayLabel: 'HARI',
    cashLabel: 'KAS',
    netFlowLabel: 'BERSIH / JAM',
    perDay: '/hr',
    perHour: '/jam',
    overdraftWarningShort: 'MINUS',
    overdraftCountdownPrefix: 'MINUS',
    overdraftWarningTooltip: 'Kas di bawah $0. Kebangkrutan terjadi setelah 7 hari berturut-turut tutup di bawah $0 pada 24:00.',
    steam: 'UAP',
    power: 'DAYA',
    cw: 'AIR',
    overlayUtilitiesTitle: 'Utilitas Pabrik',
    overlayUtilOk: 'AMAN',
    overlayUtilLow: 'RENDAH',
    overlayUtilDeficit: 'DEFISIT',
    overlayUtilAlertShort: 'UTIL',
    overlayOpenRoadmap: 'Peta Jalan 100 Level',
    overlayOpenAchievements: 'Pencapaian',
    pause: 'Jeda',
    speedPlayTooltip: 'Mulai / Jeda (1x · Spasi)',
    speedPauseTooltip: 'Jeda simulasi (Spasi)',
    speedFastTooltip: 'Percepat: beralih 2x / 4x',
    rotateCCW: 'Putar 90° Kiri (Q)',
    rotateCW: 'Putar 90° Kanan (E)',
    expandPad: '+8×8 Lahan',
    maxPadReached: 'Maks 48×48',
    haltAll: 'Hentikan Semua',
    resumeAll: 'Jalankan Semua',
    mute: 'Bisukan Audio',
    unmute: 'Aktifkan Audio',
    menu: 'Menu',
    pnlBreakdownTitle: 'Rincian Arus Kas Hari Terakhir',
    pnlLiveRateTitle: 'Penyelesaian Per Jam (Laju ÷ 24)',
    pnlHourlyRateLabel: 'Laju Bersih / Jam',
    pnlProjectedDailyLabel: 'Proyeksi Harian',
    pnlSettledTodayLabel: 'Diselesaikan Hari Ini',
    pnlSales: 'Penjualan Produk',
    pnlFeedstock: 'Pembelian Bahan Baku',
    pnlOverhead: 'Biaya Tetap Harian',
    pnlTurnaround: 'Biaya Turnaround',
    pnlFlaring: 'Denda Flare',
    pnlEpaFines: 'Denda Kepatuhan EPA',
    pnlNet: 'Arus Kas Bersih Harian',
    shiftClockTooltip: 'Kas dihitung tiap jam (1/24 laju harian) · 1 hari = 30 dtk (1x) · 15 dtk (2x) · 7,5 dtk (4x)',
    insolvencyBanner: 'PERINGATAN INSOLVENSI: Pulihkan kas positif sebelum Hari ke-7',
    flaringBanner: 'FLARE: Produk berlebih dibakar di Cerobong Flare',
    turnaroundBanner: 'TURNAROUND WAJIB: Unit mati pada kondisi 0%',
    throttleBanner: 'DEFISIT UTILITAS: Unit proses dibatasi',
    emissionsBanner: 'EMISI MELEBIHI KUOTA: Denda karbon harian meningkat aktif',
    noExportWarning: 'Pasang Terminal Ekspor untuk menjual produk',
    warningHelpBtnTitle: 'Lihat penyebab & cara mengatasi peringatan ini',
    warningHelpCauseLabel: 'Kondisi Pabrik Saat Ini',
    warningHelpFixLabel: 'Cara Mengatasinya',
    warningHelpOkLabel: 'AMAN',
    warningHelpShortLabel: 'KURANG',
    warningHelpCashLabel: 'Kas Saat Ini',
    warningHelpDailyNetLabel: 'Arus Kas Harian',
    warningHelpOfflineUnitsLabel: 'Unit Terdampak',
    warningHelpFlaredItemsLabel: 'Sedang Di-Flare',
    warningHelp: {
      utility: {
        title: 'Pembatasan Defisit Utilitas',
        summary: 'Output unit proses dibatasi karena kebutuhan Uap, Daya, atau Air Pendingin melebihi pasokan pabrik.',
        steps: [
          'Bangun atau tingkatkan Blok Utilitas Kogen (atau CCGT / Mikrogrid Surya / Inti Bersih) untuk menambah pasokan utilitas.',
          'Klik unit berdaya besar di lahan lalu turunkan Beban Operasi (%) di Inspektor untuk mengurangi beban utilitas.',
          'Hentikan sementara unit bermargin rendah hingga pasokan utilitas kembali mencukupi 100% kebutuhan.',
        ],
      },
      flaring: {
        title: 'Pembakaran Produk Berlebih (Flare)',
        summary: 'Produk antara atau produk akhir tidak tertampung sehingga dibakar di Cerobong Flare dengan denda kas dan EPA.',
        steps: [
          'Bangun atau tingkatkan unit hilir atau tambah Terminal Ekspor / Dermaga Besar agar kapasitas jual mencukupi.',
          'Pasang Tangki Produk dalam mode TAHAN untuk menampung surplus, atau turunkan Beban Operasi (%) unit hulu.',
          'Teliti dan aktifkan Pemutus Otomatis (ESD) di Lab R&D untuk menghilangkan denda flaring harian.',
        ],
      },
      turnaround: {
        title: 'Turnaround Wajib Akibat Kerusakan',
        summary: 'Satu atau lebih unit mencapai kondisi 0% dan masuk perbaikan wajib 5 hari dengan biaya lebih mahal.',
        steps: [
          'Klik teks peringatan (atau unit di lahan) untuk memantau perbaikan; unit akan berjalan lagi setelah selesai.',
          'Jadwalkan Turnaround Terencana saat kondisi 25–35%, atau aktifkan Turnaround Otomatis di Inspektor.',
          'Bangun Bengkel Perawatan dan teliti Metalurgi Lanjut di R&D untuk memperlambat keausan mesin.',
        ],
      },
      insolvency: {
        title: 'Risiko Defisit Kas & Kebangkrutan',
        summary: 'Kas berada di bawah $0. Jika negatif selama 7 hari berturut-turut, pabrik akan dinyatakan bangkrut.',
        steps: [
          'Hentikan sementara unit proses yang merugi dan segera atasi denda Flare atau Defisit Utilitas.',
          'Ubah Tangki Produk ke mode LEPAS untuk menjual stok tersimpan menjadi kas ekspor cepat.',
          'Bongkar bangunan yang tidak terpakai untuk mendapatkan kembali 50% CapEx agar kas kembali positif.',
        ],
      },
      emissions: {
        title: 'Emisi Karbon Melebihi Kuota',
        summary: 'CO₂ bersih harian dari bahan bakar fosil dan flare melewati kuota lingkungan, memicu denda harian pemerintah yang meningkat.',
        steps: [
          'Bangun Filter Udara Industri (Aksesori Area, Lv 15) dan Scrubber Karbon aktif (Teknologi Hijau, Lv 25) untuk menyerap CO₂.',
          'Teliti Modul Penangkap Karbon (R&D Keselamatan Tingkat 2) untuk serapan 280 tCO₂/hr & diskon denda −28%.',
          'Hentikan flare, tanam Pohon Sabuk Hijau, atau turunkan beban unit fosil hingga CO₂ Bersih kembali di bawah kuota.',
        ],
      },
    },
    placementConfirm: 'Konfirmasi (Enter)',
    placementRotate: 'Putar 90° (R)',
    placementCancel: 'Batal (Esc)',
    placementHintClickToDrop: 'Klik petak lahan untuk melihat pratinjau',
    placementHintReady: 'Klik petak lain untuk geser · Konfirmasi, Putar, atau Batal',
    spotlightDirectClickHint: 'Klik langsung tombol yang disorot untuk melanjutkan',
    placementOverlayBanner: 'Klik petak beton untuk pratinjau, lalu Konfirmasi (✓), Putar (↻), atau Batal (✕)',
    disasterBannerPrefix: 'DARURAT PABRIK',
    disasterDispatchBtn: 'Kirim Tim',
    disasterShutdownBtn: 'Shutdown Darurat (Gratis)',
    disasterShutdownTag: 'ESD AMAN — DIHENTIKAN',
    disasterShutdownToast: 'SHUTDOWN DARURAT AKTIF — DENDA & KEBOCORAN STOK BERHENTI',
    disasterStockLossLabel: 'Stok Tangki Hilang',
    disasterEmergencyPanelTitle: 'Tanggap Darurat Unit',
    disasterNeedRepairNote: 'Unit aman dihentikan. Kirim tim perbaikan kapan saja untuk beroperasi kembali.',
    disasterRepairingTag: 'TIM PERBAIKAN DI LOKASI',
    disasterEscalateCountdown: 'hr menuju henti paksa',
    disasterResolvedToast: 'DARURAT TERATASI — UNIT PULIH (+45 EXP)',
    disasterEscalatedToast: 'DARURAT MENINGKAT — UNIT MASUK TURNAROUND WAJIB',
    disasterDispatchedToast: 'TIM PERBAIKAN DARURAT DIKIRIM',
    disasterInsufficientCashToast: 'Kas tidak cukup untuk mengirim tim darurat',
    disasterCanvasChipDispatch: 'KIRIM TIM',
    disasterCanvasChipShutdown: 'ESD AMAN',
    disasterCanvasChipRepairing: 'DIPERBAIKI',
    disasterKinds: {
      pipeline_rupture: {
        name: 'Kebocoran Pipa Tekanan Tinggi',
        short: 'Pipa Pecah',
        effect: '−40% output pabrik & denda kebocoran harian hingga diperbaiki',
      },
      cw_pump_failure: {
        name: 'Kegagalan Pompa Air Pendingin',
        short: 'Pompa CW Rusak',
        effect: '−35% Air Pendingin pabrik & denda panas berlebih harian',
      },
      mini_fire: {
        name: 'Kebakaran Kecil Unit Proses',
        short: 'Api Unit',
        effect: 'Keausan unit cepat, lonjakan EPA & denda bahaya harian',
      },
    },
    shopProcessTab: 'Unit Proses',
    shopAccessoriesTab: 'Aksesori Area',
    demolishTool: 'Bongkar',
    demolishDesc: 'Kembali 50% CapEx',
    cancelTool: 'Batal',
    capExLabel: 'CapEx',
    overheadLabel: 'Tetap',
    footprintLabel: 'Luas',
    prereqLabel: 'Prasyarat di lahan',
    prereqMissingPrefix: 'Butuh',
    prereqJumpBtn: 'Pilih',
    buildingPerkLabel: 'Bonus Pabrik',
    cosmeticPropLabel: 'Properti Area',
    cosmeticPropNote: 'Dekoratif · $0 biaya · Tanpa utilitas',
    maxStacksLabel: 'Batas tumpukan',
    categories: {
      feed_utility: 'Bahan & Utilitas',
      refining_petrochem: 'Kilang & Petrokimia',
      fertilizer_specialty: 'Pupuk & Khusus',
      green_tech: 'Teknologi Hijau',
      storage_export: 'Tangki & Ekspor',
      support_building: 'Bangunan Penunjang',
      site_prop: 'Properti Area',
    },
    commodityCategories: {
      feedstock: 'Bahan Baku',
      refining: 'Bahan Bakar Kilang',
      petrochem: 'Petrokimia',
      fertilizer_specialty: 'Pupuk & Khusus',
      green_tech: 'Teknologi Hijau',
    },
    units: {
      intake: { name: 'Manifold Bahan Baku', short: 'Intake Bahan', desc: 'Membeli Minyak Mentah & Gas Alam.' },
      cogen: { name: 'Blok Utilitas Kogen', short: 'Utilitas Kogen', desc: '15 t Gas → +100 UAP, +100 DAYA, +100 AIR.' },
      smr: { name: 'Loop SMR & Haber-Bosch', short: 'SMR / Amonia', desc: '30 t Gas Alam + 10 t Gas Bakar → 35 t Amonia.' },
      urea: { name: 'Granulator Urea', short: 'Granulator Urea', desc: '35 t Amonia → 48 t Urea.' },
      export: { name: 'Terminal Ekspor', short: 'Terminal Ekspor', desc: 'Menjual hingga 150 t/hr produk tidak ditahan.' },
      tank: { name: 'Modul Tangki Produk', short: 'Tangki Produk', desc: 'Simpan 300 t (naik per level) dengan Tahan / Lepas.' },
      cdu: { name: 'Kolom Distilasi (CDU)', short: 'Kolom CDU', desc: '100 bbl Minyak → 40 t Nafta + 35 t Solar + 20 t Gas Bakar.' },
      cracker: { name: 'Steam Cracker', short: 'Steam Cracker', desc: '40 t Nafta → 28 t Etilena + 12 t Gas Bakar.' },
      poly: { name: 'Reaktor Polimer HDPE', short: 'Reaktor HDPE', desc: '28 t Etilena → 26 t Pelet HDPE.' },
      hdt: { name: 'Hydrotreater Solar (HDT)', short: 'Hydrotreater', desc: '35 t Solar + 5 t Gas Alam → 34 t ULSD.' },
      reformer: { name: 'Reformer Katalitik (CCR)', short: 'Cat Reformer', desc: '40 t Nafta → 30 t Aromatik BTX + 8 t Gas Bakar.' },
      methanol: { name: 'Loop Sintesis Metanol', short: 'Unit Metanol', desc: '35 t Gas Alam → 42 t Metanol.' },
      fcc: { name: 'Fluid Catalytic Cracker (FCC)', short: 'Unit FCC', desc: '35 t Solar → 22 t Propilena + 10 t Gas Bakar.' },
      pp_unit: { name: 'Reaktor Polipropilena', short: 'Reaktor PP', desc: '22 t Propilena → 21 t Resin PP.' },
      hcu: { name: 'Hydrocracker (HCU)', short: 'Hydrocracker', desc: '35 t Solar + 10 t Gas Alam → 32 t Avtur + 10 t Nafta.' },
      pet_plant: { name: 'Kompleks Resin PET', short: 'Kompleks PET', desc: '15 t Etilena + 18 t BTX → 30 t Resin PET.' },
      npk_plant: { name: 'Pabrik Campur NPK', short: 'Pabrik NPK', desc: '20 t Amonia + 24 t Urea → 44 t Pupuk NPK.' },
      resin_unit: { name: 'Unit Formaldehida & Resin', short: 'Unit Resin', desc: '30 t Metanol + 15 t Urea → 40 t Resin Industri.' },
      pvc_plant: { name: 'Pabrik Klor-Alkali & PVC', short: 'Pabrik PVC', desc: '22 t Etilena → 34 t PVC.' },
      ccgt_utility: { name: 'Megablok Utilitas CCGT', short: 'Utilitas CCGT', desc: '32 t Gas → +320 UAP, +340 DAYA, +320 AIR.' },
      mega_export: { name: 'Dermaga Ekspor Laut Dalam', short: 'Dermaga Besar', desc: 'Menjual hingga 500 t/hr produk tidak ditahan.' },
      solar_grid: { name: 'Mikrogrid Surya & BESS', short: 'Mikrogrid Surya', desc: 'Tanpa bahan bakar: +220 DAYA, +80 AIR.' },
      electrolyzer: { name: 'Elektroliser H2 Hijau', short: 'Elektroliser H2', desc: 'Daya + Air → 18 t Hidrogen Hijau.' },
      ccus_emethanol: { name: 'Pabrik CCUS & E-Metanol', short: 'CCUS E-Metanol', desc: '14 t H2 Hijau → 24 t E-Metanol (−20% denda flare).' },
      saf_plant: { name: 'Kilang Bio-Avtur SAF', short: 'Kilang SAF', desc: '20 t Avtur + 8 t H2 Hijau → 26 t Bahan Bakar SAF.' },
      clean_core: { name: 'Inti Utilitas Nol-Karbon', short: 'Inti Bersih', desc: 'Tanpa bahan bakar: +600 UAP, +650 DAYA, +600 AIR.' },
      carbon_scrubber: { name: 'Menara Scrubber Karbon', short: 'Scrubber Karbon', desc: 'Menyerap −140 tCO₂/hr, −18% denda kuota & −3,5%/hr Polusi.' },
      carbon_capture_module: { name: 'Modul Penangkap Karbon', short: 'Penangkap Karbon', desc: 'Khusus R&D: Menyerap −280 tCO₂/hr, −28% denda kuota & −6%/hr Polusi.' },
      adv_distillation: { name: 'Menara Distilasi Fraksional Lanjut', short: 'Distilasi Lanjut', desc: 'Khusus R&D: 160 bbl Minyak → 70 t Nafta + 58 t Solar + 24 t Gas Bakar + 14 t BTX.' },
      heavy_cracker: { name: 'Unit Perengkah Berat (Heavy Cracker)', short: 'Heavy Cracker', desc: 'Khusus R&D: 60 t Solar + 35 t Nafta → 44 t Etilena + 32 t Propilena + 18 t BTX + 12 t Gas Bakar.' },
      dcc_unit: { name: 'Deep Catalytic Cracker (DCC)', short: 'Unit DCC', desc: 'Khusus R&D: 45 t Nafta → 26 t Propilena + 16 t Etilena + 10 t BTX.' },
      he_cracker: { name: 'Steam Cracker Efisiensi Tinggi', short: 'HE Steam Cracker', desc: 'Khusus R&D: 40 t Nafta → 36 t Etilena + 10 t Gas Bakar (hemat uap & air).' },
      h2_fuel_cell: { name: 'Array Sel Bahan Bakar H2', short: 'Sel Bahan Bakar H2', desc: 'Khusus R&D: 10 t H2 Hijau → +260 UAP, +340 DAYA, +180 AIR (+4 penurunan EPA).' },
      // Support Buildings
      assembly_point: { name: 'Titik Kumpul Keselamatan', short: 'Titik Kumpul', desc: '−2% biaya turnaround per unit.' },
      control_room: { name: 'Ruang Kontrol Pusat', short: 'Ruang Kontrol', desc: '−4% laju keausan harian seluruh pabrik.' },
      admin_office: { name: 'Kantor Administrasi', short: 'Kantor Admin', desc: '−3% biaya tetap harian pabrik.' },
      security_gate: { name: 'Pos Gerbang Keamanan', short: 'Pos Keamanan', desc: '+5% perolehan EXP operasi.' },
      industrial_filter: { name: 'Filter Udara Industri', short: 'Filter Industri', desc: 'Menyerap pasif −35 tCO₂/hr & −12% kenaikan EPA (maks 3 tumpukan).' },
      research_lab: { name: 'Laboratorium Riset Proses', short: 'Lab Riset', desc: 'Menghasilkan +10 RP/hr (naik per lv) & membuka pohon R&D 18 node (+12% laju/lv, +4% EXP).' },
      fire_station: { name: 'Pos Pemadam Industri', short: 'Pos Pemadam', desc: '−10% denda flare, −3% keausan, dan respons darurat lebih cepat & hemat.' },
      qc_lab: { name: 'Laboratorium QC', short: 'Lab QC', desc: '+2% harga jual ekspor per unit.' },
      workshop: { name: 'Bengkel Pemeliharaan', short: 'Bengkel', desc: '−1 hari durasi turnaround (min 2 hr).' },
      weighbridge: { name: 'Jembatan Timbang Truk', short: 'Timbangan Truk', desc: '+25 t/hr kapasitas ekspor kompleks.' },
      canteen: { name: 'Kantin & Asrama Staf', short: 'Kantin Staf', desc: '−3% keausan & +4% EXP.' },
      rd_center: { name: 'Pusat Riset Proses (R&D)', short: 'Pusat R&D', desc: 'Menghasilkan +30 RP/hr (naik per lv), mempercepat R&D, +3% harga ekspor & +8% EXP.' },
      // Site Props
      rubber_cones: { name: 'Kerucut Karet Keselamatan', short: 'Kerucut Karet', desc: 'Penanda zona kerja aman.' },
      asphalt_road: { name: 'Jalan Aspal Pabrik', short: 'Jalan Aspal', desc: 'Dapat dilalui pekerja & dilewati pipa atas.' },
      hazard_bollards: { name: 'Tiang Pengaman Baja', short: 'Tiang Baja', desc: 'Pembatas pelindung perimeter.' },
      security_fence: { name: 'Pagar Keamanan', short: 'Pagar Area', desc: 'Pagar kawat perimeter pabrik.' },
      floodlight: { name: 'Menara Lampu Sorot', short: 'Lampu Sorot', desc: 'Penerangan menara area kerja.' },
      buffer_trees: { name: 'Pohon Sabuk Hijau', short: 'Pohon Penyangga', desc: 'Penghijauan area pabrik.' },
      windsock: { name: 'Tiang Penunjuk Angin', short: 'Windsock', desc: 'Indikator arah angin darurat.' },
      parking_lot: { name: 'Area Parkir Operator', short: 'Parkir Staf', desc: 'Lahan parkir kendaraan pekerja.' },
      pipe_arch: { name: 'Gerbang Pipa Atas', short: 'Gerbang Pipa', desc: 'Rangka jembatan pipa atas.' },
      safety_shower: { name: 'Pancuran Darurat Kimia', short: 'Safety Shower', desc: 'Stasiun bilas keselamatan.' },
      drum_yard: { name: 'Area Drum Bahan Kimia', short: 'Area Drum', desc: 'Palet drum baja berwarna.' },
      flagpole: { name: 'Plaza Tiang Bendera', short: 'Tiang Bendera', desc: 'Tiang bendera pintu masuk.' },
      helipad: { name: 'Helipad Industri', short: 'Helipad', desc: 'Landasan helikopter inspeksi.' },
      turbine_plaza: { name: 'Plaza Monumen Turbin', short: 'Plaza Turbin', desc: 'Monumen ikon kompleks pabrik.' },
      safety_bell_monument: { name: 'Monumen Lonceng Keselamatan', short: 'Lonceng K3', desc: 'Monumen lonceng perunggu hadiah pencapaian ($0 biaya harian).' },
      crisis_memorial: { name: 'Monumen Tanggap Darurat', short: 'Monumen K3', desc: 'Tugu penghargaan tim tanggap darurat perak ($0 biaya harian).' },
      eco_fountain: { name: 'Air Mancur Eko-Santuari', short: 'Air Mancur Eko', desc: 'Plaza taman air hadiah pencapaian emas ($0 biaya harian).' },
      golden_molecular_spire: { name: 'Menara Molekul Emas', short: 'Menara Emas', desc: 'Monumen molekul emas hadiah pencapaian platinum ($0 biaya harian).' },
    },
    tabInspector: 'Inspektor',
    tabMarket: 'Pasar',
    selectUnitPrompt: 'Tidak ada unit dipilih',
    selectUnitSub: 'Klik unit di lahan untuk inspeksi, atur, atau tingkatkan level.',
    plantOverviewTitle: 'Ringkasan Area',
    activeUnitsLabel: 'Unit Terpasang',
    exportThroughputLabel: 'Ekspor Harian',
    gridSizeLabel: 'Lahan Beton',
    statusLabel: 'Status',
    statusRunning: 'BEROPERASI',
    statusHalted: 'BERHENTI',
    statusHardTurnaround: 'TURNAROUND WAJIB',
    statusTurnaroundProgress: 'TURNAROUND',
    btnHalt: 'HENTIKAN',
    btnRun: 'JALANKAN',
    haltNote: 'Menghentikan produksi, utilitas, keausan & flare. Biaya tetap tetap berjalan.',
    operatingLoadLabel: 'Beban Operasi',
    overdriveWarning: 'Overdrive (>100%): Utilitas eksponensial & keausan kuadratik.',
    utilityDrawLabel: 'Utilitas',
    dailyWearLabel: 'Keausan',
    conditionLabel: 'Kondisi',
    initiateTurnaround: 'Mulai Turnaround',
    turnaroundDaysRemaining: 'hr tersisa ke 100%',
    turnaroundCostHint: '25% CapEx · Pulihkan 100%',
    massBalanceLabel: 'Alur Proses',
    inputsLabel: 'Masukan',
    outputsLabel: 'Keluaran',
    effectiveRateLabel: 'Laju Efektif',
    limitingLabel: 'Pembatas',
    limitingReasons: {
      NONE: 'Normal',
      UTILITY: 'Utilitas Kurang',
      FEEDSTOCK: 'Bahan Kurang',
      HALTED: 'Berhenti',
      TURNAROUND: 'Turnaround',
      NO_INTAKE: 'Tanpa Intake',
    },
    tankSectionTitle: 'Penyimpanan Tangki',
    assignedCommodity: 'Komoditas',
    tankLevelLabel: 'Tersimpan',
    tankModeHold: 'TAHAN',
    tankModeRelease: 'LEPAS',
    tankHoldDesc: 'Simpan stok. Luapan dibakar di Flare ($35/t).',
    tankReleaseDesc: 'Ekspor stok tangki beserta produksi harian.',
    demolishUnitBtn: 'Bongkar (Kembali 50%)',
    unitLevelLabel: 'Level Unit',
    upgradeUnitBtn: 'Tingkatkan ke Lv',
    upgradeMaxLabel: 'Level Maks (Lv 10)',
    upgradeCurrentLabel: 'Saat Ini',
    upgradeNextLabel: 'Berikut',
    upgradeThroughputBonus: 'Output',
    upgradeWearReduction: 'Keausan',
    upgradePerkStrength: 'Daya Bonus',
    upgradeVisualTierNote: 'Menambah perangkat & lencana baru di lahan',
    buildingActiveBonusTitle: 'Bonus Pabrik Aktif',
    buildingInstalledCount: 'Terpasang',
    inspectorCo2ScrubLabel: 'Serapan CO₂',
    inspectorFineShieldLabel: 'Diskon Denda Kuota',
    liveHourlyEarningsTitle: 'Pendapatan Per Jam (Live)',
    hourlyRevenueLabel: 'Pendapatan',
    hourlyExpLabel: 'Perolehan EXP',
    hourlyRpLabel: 'Poin Riset',
    hourlyThroughputLabel: 'Aliran Ekspor',
    effectRadiusLabel: 'Radius Efek',
    tilesUnit: 'petak',
    unitsInRangeLabel: 'unit dalam jangkauan',
    noUnitsInRangeLabel: 'Belum ada unit target di jangkauan',
    radiusUpgradeLabel: 'Radius',
    targetScopeLabel: 'Memengaruhi',
    targetScopes: {
      process: 'Unit Proses',
      export: 'Terminal Ekspor',
      process_and_export: 'Unit Proses & Ekspor',
    },
    activeLocalPerksTitle: 'Cakupan Penunjang Sekitar',
    monumentUnlockedPrefix: 'Monumen',
    monumentLockedPrefix: 'Pencapaian',
    monumentShowcaseTitle: 'Monumen Pencapaian',
    monumentShowcaseDesc: 'Buka 4 monumen dekoratif gratis biaya harian di Aksesori Area lewat pencapaian.',
    monumentFreeBadge: 'MONUMEN GRATIS',
    viewRecipeBtn: 'Resep',
    spotPricesTitle: 'Harga Spot',
    thirtyDayHistory: 'Riwayat 30 Hari',
    activeEventLabel: 'Peristiwa Aktif',
    daysLeftLabel: 'hr tersisa',
    noActiveEvent: 'Tidak ada peristiwa pasar aktif',
    baseRangeLabel: 'Dasar / Rentang',
    marketShowAll: 'Tampil Semua (22)',
    marketUnlockedOnly: 'Terbuka Saja',
    commodities: {
      crude_oil: 'Minyak Mentah',
      natural_gas: 'Gas Alam',
      fuel_gas: 'Gas Bakar',
      naphtha: 'Nafta',
      diesel: 'Solar',
      ulsd: 'ULSD',
      jet_fuel: 'Avtur',
      ethylene: 'Etilena',
      hdpe: 'Pelet HDPE',
      btx: 'Aromatik BTX',
      propylene: 'Propilena',
      pp_resin: 'Resin PP',
      pet_resin: 'Resin PET',
      pvc: 'PVC',
      ammonia: 'Amonia',
      urea: 'Urea',
      npk: 'Pupuk NPK',
      methanol: 'Metanol',
      resin: 'Resin Industri',
      green_h2: 'Hidrogen Hijau',
      e_methanol: 'E-Metanol',
      saf: 'Avtur SAF',
    },
    events: {
      crude_spike: { name: 'Lonjakan Minyak Mentah', desc: 'Gangguan tanker menaikkan Minyak Mentah & bahan bakar.' },
      polymer_boom: { name: 'Ledakan Polimer', desc: 'Lonjakan kemasan mendongkrak Etilena, HDPE, PP, PET & PVC.' },
      fertilizer_shortage: { name: 'Kelangkaan Pupuk', desc: 'Musim tanam mengerek harga Amonia, Urea & NPK.' },
      natgas_glut: { name: 'Surplus Gas Alam', desc: 'Kelebihan LNG menekan harga Gas Alam & Gas Bakar.' },
      diesel_crunch: { name: 'Krisis Solar', desc: 'Permintaan logistik menaikkan Solar, ULSD & Avtur.' },
      aviation_surge: { name: 'Lonjakan Penerbangan', desc: 'Pertumbuhan penerbangan mendongkrak Avtur & SAF.' },
      specialty_supercycle: { name: 'Siklus Kimia Khusus', desc: 'Permintaan industri mengangkat BTX, PET, PVC & Resin.' },
      green_carbon_boom: { name: 'Ledakan Kredit Karbon', desc: 'Mandat energi bersih melambungkan H2 Hijau, E-Metanol & SAF.' },
      market_crash: { name: 'Kejatuhan Pasar Global', desc: 'Resesi industri 10 hari memangkas tajam harga kimia & bahan bakar global.' },
    },
    encyclopediaTitle: 'Ensiklopedia Proses Kimia',
    encyclopediaBackToList: 'Daftar Resep',
    encyclopediaBtn: 'Resep',
    encyclopediaSearchPlaceholder: 'Cari bahan kimia atau unit...',
    encyclopediaAllCategories: 'Semua',
    encyclopediaProducedBy: 'Diproduksi Oleh',
    encyclopediaConsumedBy: 'Digunakan Oleh',
    encyclopediaFeedstockSource: 'Diimpor langsung oleh Manifold Bahan Baku.',
    encyclopediaEndProduct: 'Produk ekspor akhir (tanpa unit hilir).',
    encyclopediaSelectToBuild: 'Bangun Unit',
    encyclopediaUnlockLv: 'Terbuka Lv',
    encyclopediaRequires: 'Prasyarat',
    encyclopediaLv1VsLv10: 'Lv 1 → Lv 10',
    encyclopediaSpotPrice: 'Harga Spot',
    encyclopediaNoMatches: 'Tidak ada bahan kimia yang cocok.',
    bankruptTitle: 'INSOLVENSI',
    bankruptSubtitle: 'Kas bertahan di bawah $0 selama 7 hari berturut-turut pada penutupan hari.',
    daysSurvived: 'Hari Beroperasi',
    cumSales: 'Penjualan Produk',
    cumFeedstock: 'Biaya Bahan Baku',
    cumOverhead: 'Biaya Tetap',
    cumFlaring: 'Denda Flare',
    cumEpaFines: 'Denda Kepatuhan EPA',
    cumTurnaround: 'Biaya Turnaround',
    peakCash: 'Kas Tertinggi',
    restartSandbox: 'Mulai Ulang',
    returnTitle: 'Layar Judul',
    insufficientFunds: 'Kas Tidak Cukup',
    blockedTile: 'Area Terhalang',
    prereqBlockedHint: 'Prasyarat Belum Ada',
    clickToPlace: 'Klik untuk Pasang',
    clickToDemolish: 'Klik untuk Bongkar',
    refundLabel: 'Kembali',
    flareStackLabel: 'CEROBONG FLARE',
    helpButton: 'Panduan',
    categoryAll: 'Semua',
    hidePanel: 'Tutup Panel',
    showPanel: 'Pasar / Info',
    hoverRoleLabel: 'Peran',
    hoverClickInspect: 'Klik untuk inspeksi & tingkatkan',
    utilitiesShortLabel: 'Utilitas (100%)',
    expLabel: 'EXP',
    levelShort: 'LV',
    maxTierLabel: 'LV MAKS',
    lockedLabel: 'TERKUNCI',
    unlockAtLv: 'Terbuka Lv',
    unitLockedReason: 'Terkunci Level',
    industryUnlockedTitle: 'TERBUKA',
    industryUnlockedSub: 'Tersedia di toko',
    landPermitUnlockedToast: 'IZIN LAHAN TERBUKA',
    cashGrantToast: 'HIBAH MILESTONE',
    eras: {
      1: { name: 'Era I · Fondasi', range: 'Lv 1–20' },
      2: { name: 'Era II · Kilang & Khusus', range: 'Lv 21–45' },
      3: { name: 'Era III · Petrokimia Berat', range: 'Lv 46–75' },
      4: { name: 'Era IV · Puncak Teknologi Hijau', range: 'Lv 76–100' },
    },
    masteryLabels: {
      overhead: '−0,5% Biaya Tetap',
      wear: '−0,5% Keausan Alat',
      export: '+0,5% Kapasitas Ekspor',
      turnaround: '−0,5% Biaya Turnaround',
      grant: 'Hibah Kas Milestone',
      none: 'Pembukaan Utama',
    },
    levelModalTitle: 'Peta Jalan Level 1–100',
    levelClickHint: 'Lihat peta 100 level & bonus',
    levelNextLevelLabel: 'Level Berikutnya',
    levelNextProcessLabel: 'Unit Proses Berikutnya',
    levelFilterAll: 'Semua',
    levelFilterProcess: 'Proses',
    levelFilterAccessories: 'Aksesori',
    levelFilterPermits: 'Izin Lahan',
    levelStatusCurrent: 'SAAT INI',
    levelStatusUnlocked: 'TERBUKA',
    levelStatusNext: 'BERIKUTNYA',
    levelStatusLocked: 'TERKUNCI',
    levelExpRemaining: 'EXP ke level berikut',
    levelMaxReached: 'Level 100 tercapai — semua unit & izin terbuka.',
    levelCloseBtn: 'Tutup',
    levelUpToastTitle: 'NAIK LEVEL',
    levelActivePerksTitle: 'Total Bonus Aktif',
    landPermitLabel: 'Izin Lahan',
    landPermitLockedBtn: 'Lahan Lv',
    marketFixedContractTitle: 'Kontrak Harga Tetap (Lv 1–3)',
    marketFixedContractDesc: 'Harga dikunci di nilai dasar saat merintis. Volatilitas spot terbuka di Level 4.',
    marketEventsLockedTitle: 'Peristiwa Pasar Terbuka di Lv 12',
    marketEventsLockedDesc: 'Harga spot sudah dinamis. Peristiwa pasar 10 hari terbuka di Level 12.',
    guideTitle: 'Panduan Awal',
    guideMinimize: 'Kecilkan',
    guideExpand: 'Buka',
    guideDismiss: 'Tutup',
    guideSelectAction: 'Pilih',
    guideStartClockBtn: 'Jalan 1x',
    guidePlaceOnPadHint: 'Klik petak hijau di lahan beton untuk pasang.',
    guideWaitingProfitNote: 'Tunggu penutupan hari untuk mencatat profit.',
    guideHaltedWarning: 'Ada unit berhenti — klik Jalankan Semua.',
    guideProfitAchievedTitle: 'Pabrik Untung',
    guideProfitAchievedDesc: 'Jalur pupuk utama aktif dan menghasilkan EXP.',
    guideContinueBtn: 'Tutup Panduan',
    guideHandoverItems: [
      'Tingkatkan unit Lv 1–10 di Inspektor (+12% output, −3% aus, visual baru).',
      'Buka Resep di bilah atas untuk melihat 22 rantai kimia & prasyarat.',
      'Bangun Aksesori Area saat level naik; Izin Lahan I terbuka di Lv 13.',
    ],
    guideSteps: [
      { title: 'Pasang Intake Bahan', action: 'Pilih Intake ($15k) lalu pasang di lahan.', note: 'Mengimpor Minyak Mentah & Gas Alam.' },
      { title: 'Pasang Utilitas Kogen', action: 'Pilih Kogen ($35k) lalu pasang di lahan.', note: 'Menyuplai +100 UAP, DAYA & AIR.' },
      { title: 'Pasang SMR / Amonia', action: 'Pilih SMR ($70k) lalu pasang di lahan.', note: 'Prasyarat untuk Granulator Urea.' },
      { title: 'Pasang Granulator Urea', action: 'Pilih Urea ($50k) lalu pasang di lahan.', note: 'Mengolah Amonia menjadi Urea.' },
      { title: 'Pasang Terminal Ekspor', action: 'Pilih Ekspor ($25k) lalu pasang di lahan.', note: 'Menjual produk dan mencegah flare.' },
      { title: 'Mulai Simulasi', action: 'Klik Mulai (1x) di bilah atas (atau Spasi).', note: '1 hari = 30 dtk di 1x (FF beralih 2x / 4x).' },
      { title: 'Catat Profit Pertama', action: 'Tunggu penutupan Hari 1.', note: 'Arus kas positif memberi +18 EXP/hari.' },
    ],
    confirmCancel: 'Batal',
    confirmProceed: 'Konfirmasi',
    confirmCashBefore: 'Kas Saat Ini',
    confirmCashAfter: 'Sisa Kas',
    confirmExpBonus: 'Bonus EXP',
    confirmExpandTitle: 'Konfirmasi Perluasan Lahan',
    confirmExpandDesc: 'Perluas lahan beton +8×8 petak menggunakan Izin Lahan yang terbuka.',
    confirmExpandBtn: 'Beli Perluasan',
    confirmTurnaroundTitle: 'Konfirmasi Turnaround',
    confirmTurnaroundDesc: 'Nonaktifkan unit sementara untuk memulihkan kondisi ke 100%.',
    confirmTurnaroundBtn: 'Mulai Turnaround',
    confirmDemolishTitle: 'Konfirmasi Pembongkaran',
    confirmDemolishDesc: 'Bongkar unit ini dan dapatkan pengembalian 50% CapEx dasar.',
    confirmDemolishTankWarn: 'Stok tersimpan di tangki akan hilang.',
    confirmDemolishBtn: 'Bongkar',
    confirmUpgradeTitle: 'Konfirmasi Upgrade Unit',
    confirmUpgradeDesc: 'Perbarui perangkat unit untuk output lebih tinggi, keausan rendah, dan visual baru.',
    confirmUpgradeBtn: 'Upgrade Unit',
    // Research Lab & Tech Tree
    researchBtn: 'Riset',
    researchModalTitle: 'Riset Proses & Pohon Teknologi',
    researchAllBranches: 'Semua',
    researchModalSubtitle: 'Gunakan modal dan Poin Riset (RP) dari Lab & Pusat R&D untuk membuka unit canggih, drone, dan efisiensi utilitas.',
    researchSpeedLabel: 'Kecepatan Lab',
    researchLabsPlacedLabel: 'Lab Aktif',
    researchLabSpeedHint: 'Lab Riset (+10 RP/hr) & Pusat R&D (+30 RP/hr) menghasilkan RP harian dan mempercepat riset hingga 3,00x.',
    researchUnlockAtLv20: 'Terbuka di Level 20 (Era II)',
    researchNeedLabTitle: 'Bangun Laboratorium Riset untuk Memulai',
    researchNeedLabDesc: 'Pasang Laboratorium Riset Proses (2×2 · $32k) dari Aksesori Area untuk menghasilkan Poin Riset (RP) dan memulai riset.',
    researchSelectLabBtn: 'Bangun Lab Riset',
    researchStartBtn: 'Mulai Riset',
    researchInProgress: 'Sedang Diteliti',
    researchCompleted: 'Selesai',
    researchLockedPrereq: 'Butuh tingkat sebelumnya',
    researchDaysLabel: 'hr est.',
    researchBaseDaysLabel: 'dasar',
    researchActiveProject: 'Proyek Aktif',
    researchNoActiveProject: 'Tidak ada proyek aktif — pilih teknologi yang tersedia di bawah.',
    researchCompletedToastTitle: 'RISET SELESAI',
    researchOpenTreeBtn: 'Buka Pohon Riset',
    researchRpShort: 'RP',
    researchPointsLabel: 'Poin Riset',
    researchInsufficientRp: 'RP Kurang',
    researchExclusiveBadge: 'R&D',
    unlockViaResearch: 'Buka via R&D',
    researchProductQuotaLabel: 'Kuota Kimia',
    researchProductInTanks: 'di tangki',
    researchProductAutoDeliverHint: 'Mengambil stok Tangki saat mulai & otomatis menyetor hingga 35% produksi harian.',
    researchProductDeliveredLabel: 'Pengiriman Kimia',
    researchDaysProgressLabel: 'Hari Riset Lab',
    researchBranches: {
      metallurgy: { name: 'Metalurgi & Keausan', subtitle: 'Paduan tahan korosi & sensor aus' },
      automation: { name: 'Otomasi Proses', subtitle: 'Turnaround otomatis & drone las' },
      piping: { name: 'Rak Pipa & Logistik', subtitle: 'Aliran pipa & Distilasi Lanjut' },
      catalysis: { name: 'Proses Katalitik', subtitle: 'HE Cracker, DCC & Heavy Cracker' },
      utilities: { name: 'Efisiensi Utilitas', subtitle: 'Penukar panas, VFD & Sel H2' },
      safety_env: { name: 'Keselamatan & Lingkungan', subtitle: 'ESD darurat & Penangkap Karbon' },
    },
    researchTechs: {
      corrosion_alloys: {
        name: 'Metalurgi Canggih',
        desc: 'Metalurgi baja dupleks mengurangi keausan harian pada semua unit proses.',
        effectSummary: '−15% keausan peralatan',
      },
      vibration_sensors: {
        name: 'Sensor Getaran Prediktif',
        desc: 'Diagnostik mesin berputar mencegah kelelahan mekanis dini.',
        effectSummary: '−14% keausan peralatan',
      },
      ceramic_reactors: {
        name: 'Reaktor Berlapis Keramik',
        desc: 'Lapisan termal refraktori memperpanjang usia pakai dan menekan biaya overhaul.',
        effectSummary: '−16% keausan · −15% biaya turnaround',
      },
      auto_turnaround: {
        name: 'Pemicu Turnaround Otomatis',
        desc: 'Membuka turnaround preventif otomatis saat kondisi unit menyentuh ambang batas.',
        effectSummary: 'Buka Auto-Turnaround (10%–60%)',
      },
      hot_swap_crews: {
        name: 'Drone Turnaround Otomatis',
        desc: 'Menerbangkan drone las otonom di atas unit selama turnaround untuk memangkas waktu henti dan biaya kru.',
        effectSummary: 'Aktifkan Drone Perawatan · −1 hr TA · −15% biaya TA',
      },
      digital_twin_ai: {
        name: 'Optimasi Digital Twin',
        desc: 'Pemodelan pabrik waktu nyata menekan biaya turnaround dan biaya tetap.',
        effectSummary: '−20% biaya turnaround · −10% overhead',
      },
      booster_pumps: {
        name: 'Pompa Booster Aliran Tinggi',
        desc: 'Pompa transfer berkecepatan tinggi mempercepat rak pipa dan dermaga.',
        effectSummary: '+35% kecepatan pipa · +15% kap. ekspor',
      },
      loop_manifolds: {
        name: 'Manifold Loop Redundan',
        desc: 'Jalur ganda mempercepat aliran pipa, kapasitas tangki, dan pengiriman.',
        effectSummary: '+45% laju pipa · +20% tangki · +15% ekspor',
      },
      cryo_super_headers: {
        name: 'Distilasi Fraksional Lanjut',
        desc: 'Baki kriogenik bertingkat membuka Menara Distilasi Fraksional Lanjut bersama peningkatan pipa super.',
        effectSummary: 'Buka Menara Distilasi Lanjut · +70% laju pipa · +25% ekspor',
      },
      zeolite_catalysts: {
        name: 'Katalis Efisiensi Tinggi',
        desc: 'Bed zeolit selektif menaikkan yield 15% dan membuka Steam Cracker Efisiensi Tinggi khusus R&D.',
        effectSummary: '+15% hasil unit · Buka HE Steam Cracker',
      },
      noble_bimetallics: {
        name: 'Perengkahan Katalitik Dalam',
        desc: 'Bed katalis platina-renium menaikkan yield dan membuka unit eksklusif R&D Deep Catalytic Cracker (DCC).',
        effectSummary: 'Buka Unit DCC · +10% yield · +6% harga ekspor',
      },
      nano_supercatalysts: {
        name: 'Perengkahan Pirolisis Berat',
        desc: 'Selektivitas nano-katalis puncak membuka unit unggulan Heavy Cracker untuk sintesis olefin ganda.',
        effectSummary: 'Buka Heavy Cracker · +12% yield · +10% harga ekspor',
      },
      pinch_heat_exchangers: {
        name: 'Penukar Panas Pinch',
        desc: 'Jaringan integrasi termal mendaur ulang panas buangan reaktor di seluruh kompleks.',
        effectSummary: '−15% kebutuhan Uap & Air Pendingin',
      },
      smart_grid_vfd: {
        name: 'Smart Grid & Penggerak VFD',
        desc: 'Motor frekuensi variabel dan manajemen beban memangkas konsumsi listrik serta utilitas.',
        effectSummary: '−15% Daya · −10% kebutuhan Uap & Air',
      },
      h2_fuel_cell_tech: {
        name: 'Array Sel Bahan Bakar Hidrogen',
        desc: 'Tumpukan sel oksida padat mengubah H2 Hijau menjadi uap, daya, dan pendingin nol karbon.',
        effectSummary: 'Buka Sel Bahan Bakar H2 · +2/hr penurunan EPA',
      },
      esd_system: {
        name: 'Penghenti Darurat Otomatis (ESD)',
        desc: 'Interlock keselamatan mencegah denda flare saat aktif dan menghentikan unit pada kondisi ≤5%.',
        effectSummary: 'Cegah denda flare · Hentikan unit sebelum 0%',
      },
      wet_scrubbers: {
        name: 'Modul Penangkap Karbon',
        desc: 'Absorber amina membuka Modul Penangkap Karbon berkapasitas 280 tCO₂/hr dan menekan denda flare.',
        effectSummary: 'Buka Modul Penangkap Karbon · −30% flare · −25% kenaikan EPA',
      },
      thermal_scrubbers: {
        name: 'Oksidator Termal Katalitik',
        desc: 'Scrubber termal efisiensi tinggi menetralkan gas flare dan mempercepat pemulihan EPA.',
        effectSummary: '−35% denda flare · +3/hr penurunan EPA',
      },
    },
    autoTurnaroundTitle: 'Turnaround Otomatis',
    autoTurnaroundEnabled: 'AUTO AKTIF',
    autoTurnaroundDisabled: 'AUTO NONAKTIF',
    autoTurnaroundThresholdLabel: 'Ambang Pemicu',
    autoTurnaroundDesc: 'Otomatis memulai turnaround preventif saat unit menyentuh atau di bawah kondisi ini (jika kas cukup).',
    autoTurnaroundTriggeredToast: 'AUTO-TURNAROUND DIMULAI',
    esdTitle: 'Penghenti Otomatis (ESD)',
    esdEnabledLabel: 'SHUTOFF AKTIF',
    esdDisabledLabel: 'SHUTOFF NONAKTIF',
    esdDesc: 'Mencegah denda flare saat aktif, menghentikan unit di kondisi ≤5%, dan memutus produsen flare berat (>25 t/hr).',
    esdTriggeredToast: 'PENGHENTIAN OTOMATIS ESD AKTIF',
    // Achievements & Trophy Room System
    achievementsBtn: 'Trofi',
    achievementsModalTitle: 'Ruang Trofi & Milestone',
    achievementsModalSubtitle: 'Lencana logam yang dapat dibuka, hibah kas instan, milestone EXP, dan skin bangunan pabrik.',
    trophyRoomTitle: 'Ruang Trofi',
    trophyShelfTitle: 'Etalase Trofi Terbuka',
    trophyEmptyShelf: 'Selesaikan milestone operasi dan keuangan untuk memajang lencana di etalase Anda.',
    trophyViewBtn: 'Buka Ruang Trofi',
    achievementsUnlockedCount: 'Terbuka',
    achievementsRewardsClaimed: 'Hadiah Diklaim',
    achievementsToastTitle: 'MILESTONE TERCAPAI',
    achievementsUnlockedDay: 'Terbuka Hari',
    achievementsAllCategories: 'Semua',
    achOverallProgressLabel: 'Penguasaan Kompleks',
    achStatusAll: 'Semua',
    achStatusInProgress: 'Berlangsung',
    achStatusUnlocked: 'Terbuka',
    achStatusCompleted: 'Selesai',
    achStatusLocked: 'Terkunci',
    achEmptyFilter: 'Belum ada milestone yang cocok dengan filter ini.',
    achMetricRevenue: 'Total Pendapatan',
    achMetricProduction: 'Total Produksi',
    achMetricProfitStreak: 'Profit Beruntun',
    achMetricCrashes: 'Krisis Dilewati',
    achMetricHdpeStreak: 'Rekor HDPE Tanpa TA',
    achMetricSurvival: 'Lama Bertahan',
    buildingSkinsTitle: 'Skin Bangunan Pabrik',
    buildingSkinsSubtitle: 'Pasang tampilan kosmetik hasil milestone ke seluruh bangunan di lahan Anda.',
    skinEquippedBadge: 'TERPASANG',
    skinEquipBtn: 'Pasang',
    skinLockedPrefix: 'Buka via',
    skinUnlockedToastPrefix: 'SKIN TERBUKA',
    buildingSkins: {
      industrial_steel: { name: 'Baja Industri', desc: 'Lapisan baja galvanis kilang klasik dengan aksen kuning aman.' },
      eco_emerald: { name: 'Krom Zamrud Hijau', desc: 'Lapisan zamrud teknologi bersih dengan aksen mint berkilau.' },
      cobalt_master: { name: 'Kobalt Master Proses', desc: 'Lapisan teknik biru kobalt presisi dengan aksen sian.' },
      obsidian_stealth: { name: 'Obsidian Stealth', desc: 'Pelat grafit-karbon gelap matte dengan lis titanium.' },
      billionaire_gold: { name: 'Emas Miliarder', desc: 'Lapisan emas sampanye eksekutif dengan lis berkilau.' },
    },
    achievementTiers: {
      bronze: 'Perunggu',
      silver: 'Perak',
      gold: 'Emas',
      platinum: 'Platinum',
    },
    achievementCategories: {
      finance: 'Keuangan',
      operations: 'Operasi',
      engineering: 'Rekayasa',
      expansion: 'Ekspansi',
    },
    achievements: {
      first_profit: { title: 'Profit Pertama', desc: 'Selesaikan hari pertama dengan arus kas bersih positif.' },
      production_1k: { title: 'Output Kiloton', desc: 'Produksi 1.000 ton kumulatif di seluruh unit proses.' },
      automated_plant: { title: 'Perawatan Otomatis', desc: 'Picu Turnaround Otomatis pertama Anda dalam operasi langsung.' },
      first_breakthrough: { title: 'Terobosan Pertama', desc: 'Selesaikan peningkatan teknologi pertama di Lab Riset.' },
      clean_audit: { title: 'Audit Bersih', desc: 'Lulus audit kepatuhan EPA 15 hari tanpa denda (Lv 15+).' },
      half_million: { title: 'Cadangan Setengah Juta', desc: 'Kumpulkan cadangan kas sebesar $500.000.' },
      revenue_1m: { title: 'Pendapatan Juta Pertama', desc: 'Hasilkan $1.000.000 total pendapatan penjualan produk kumulatif.' },
      zero_flare_milestone: { title: 'Beruntun Nol-Flare', desc: 'Beroperasi 10 hari berturut-turut tanpa flare. Membuka skin Krom Zamrud Hijau.' },
      clean_skies_30: { title: 'Langit Bersih 30 Hari', desc: 'Beroperasi 30 hari berturut-turut tanpa satu pun kejadian flare.' },
      redline_overdrive: { title: 'Overdrive Garis Merah', desc: 'Operasikan semua unit proses pada beban 120% secara bersamaan.' },
      production_25k: { title: 'Kapasitas Industri', desc: 'Produksi 25.000 ton kumulatif di seluruh unit proses.' },
      exporter_10k: { title: 'Eksportir Curah', desc: 'Kirim 10.000 ton kumulatif produk kimia.' },
      hdpe_no_ta_2500: { title: 'Produksi HDPE Kontinu', desc: 'Produksi 2.500 ton Pelet HDPE tanpa ada reaktor HDPE masuk turnaround.' },
      survive_1yr: { title: 'Tahun Fiskal Pertama', desc: 'Bertahan 1 tahun penuh (365 hari) operasi tanpa kebangkrutan.' },
      peak_engineering: { title: 'Rekayasa Puncak', desc: 'Tingkatkan salah satu unit terpasang hingga Level 10.' },
      millionaire: { title: 'Juta Pertama', desc: 'Capai cadangan kas $1.000.000. Membuka skin Obsidian Stealth.' },
      profit_streak_30d: { title: 'Profit 30 Hari Beruntun', desc: 'Pertahankan arus kas bersih harian positif selama 30 hari berturut-turut.' },
      crash_veteran_3: { title: 'Veteran Krisis Pasar', desc: 'Kelola 3 Kejatuhan Pasar Global besar tanpa kebangkrutan.' },
      revenue_25m: { title: 'Pemimpin Penjualan Global', desc: 'Hasilkan $25.000.000 total pendapatan penjualan produk kumulatif.' },
      sustained_redline: { title: 'Redline Berkelanjutan', desc: 'Beroperasi pada beban 120% selama 10 hari berturut-turut tanpa turnaround.' },
      survive_2yr: { title: 'Operasi Dua Tahun', desc: 'Bertahan 2 tahun penuh (730 hari) operasi tanpa kebangkrutan.' },
      green_frontier: { title: 'Pelopor Hijau', desc: 'Bangun fasilitas Teknologi Hijau atau Scrubber Karbon di lahan.' },
      clean_energy_pioneer: { title: 'Pelopor Energi Bersih', desc: 'Bangun unit khusus R&D Array Sel Bahan Bakar H2 di lahan.' },
      max_footprint: { title: 'Ekspansi Lahan Penuh', desc: 'Perluas lahan beton industri hingga ukuran maksimal 48×48.' },
      epa_gold_standard: { title: 'Standar Emas EPA', desc: 'Lulus 5 audit kepatuhan EPA berturut-turut tanpa denda.' },
      zero_flare_century: { title: 'Master Bebas Flare', desc: 'Bertahan 100 hari berturut-turut tanpa satu pun kejadian flare.' },
      exporter_100k: { title: 'Pusat Kimia Global', desc: 'Kirim 100.000 ton kumulatif produk kimia.' },
      survive_5yr: { title: 'Veteran Lima Tahun', desc: 'Bertahan 5 tahun penuh (1.825 hari) operasi pabrik tanpa kebangkrutan.' },
      petrochem_tycoon: { title: 'Taipan Petrokimia', desc: 'Capai cadangan kas $5.000.000.' },
      petrochem_mogul: { title: 'Mogul Petrokimia', desc: 'Capai cadangan kas $50.000.000 di seluruh kerajaan industri.' },
      first_billion: { title: 'Taipan Miliarder', desc: 'Kumpulkan cadangan kas $1.000.000.000. Membuka skin Emas Miliarder.' },
      master_of_rd: { title: 'Master R&D', desc: 'Selesaikan seluruh 18 peningkatan di 6 cabang Pohon Riset Proses.' },
      survive_market_crash: { title: 'Bertahan dari Krisis Pasar', desc: 'Lewati 10 hari Kejatuhan Pasar Global (Lv 12+) tanpa kebangkrutan.' },
      market_event_master: { title: 'Navigator Peristiwa Pasar', desc: 'Selesaikan peristiwa pasar besar 10 hari (ledakan, krisis, atau kejatuhan) dengan profit bersih positif.' },
      crisis_responder: { title: 'Komandan Tanggap Darurat', desc: 'Kirim tim perbaikan darurat untuk mengatasi 3 insiden pabrik.' },
      efficiency_10d: { title: 'Efisiensi 100% (10 Hari)', desc: 'Operasi 10 hari berturut-turut dengan utilitas 100%, nol flare, dan tanpa kerusakan.' },
      full_petrochem_chain: { title: 'Master Proses', desc: 'Jalankan Intake, CDU/Distilasi Lanjut, Cracker, Reaktor HDPE, dan Terminal Ekspor bersamaan. Membuka skin Kobalt Master Proses.' },
      megaplex_50d_no_ta: { title: 'Kesempurnaan Megapleks 32×32', desc: 'Jalankan kompleks 32×32+ dengan utilitas 100%, nol flare, dan nol turnaround selama 50 hari berturut-turut.' },
    },
    // EPA Environmental Regulation & Daily Carbon Quotas (Lv 15+)
    epaGaugeLabel: 'CO₂',
    epaStatusClean: 'DALAM KUOTA',
    epaStatusRisk: 'RISIKO AUDIT',
    epaStatusCritical: 'KRITIS',
    epaStatusOverQuota: 'LEWAT KUOTA',
    epaPopoverTitle: 'Kepatuhan Lingkungan & Kuota Karbon (Lv 15+)',
    epaQuotaLabel: 'Kuota Karbon Harian',
    epaFossilCo2Label: 'CO₂ Fosil & Bahan Baku',
    epaFlaringCo2Label: 'CO₂ Flare & Kebakaran',
    epaAbatementLabel: 'Scrubber & Penyerapan',
    epaNetCo2Label: 'Emisi Bersih Harian',
    epaOverageLabel: 'Kelebihan Kuota',
    epaEscalationLabel: 'Pengali Denda Eskalasi',
    epaDailyFineLabel: 'Denda Kuota Harian',
    epaNextAuditLabel: 'Audit 15 Hari Berikutnya',
    epaDailyDecayLabel: 'Penurunan Hari Bersih',
    epaDecayCleanBase: 'Dasar hari bersih',
    epaDecayGreenUnits: 'Scrubber & Unit Hijau',
    epaDecayTrees: 'Pohon sabuk hijau',
    epaDecayResearch: 'Teknologi Bersih R&D',
    epaThresholdNote: 'Melewati kuota CO₂ harian memicu denda harian meningkat (hingga 4,0×). Audit 15 hari mendenda jika Polusi ≥ 50%.',
    epaCriticalNote: 'Di 100% Polusi, denda kritis $85.000 langsung dikenakan & polusi kembali ke 65% (tanpa penghentian paksa).',
    epaTotalFinesLabel: 'Total Denda EPA Dibayar',
    epaCleanAuditsLabel: 'Rangkaian Audit Bersih',
    epaRoadmapBadge: 'Kuota Karbon & Filter Industri',
    epaAuditPassedToast: 'AUDIT EPA LULUS — TANPA DENDA',
    epaAuditFineToast: 'DENDA AUDIT EPA',
    epaCriticalFineToast: 'DENDA PELANGGARAN KRITIS EPA',
    // Milestone Gameplay Tutorials & Replayable Handbook
    guideTabStartup: 'Panduan Awal',
    guideTabMilestones: 'Milestone',
    milestoneBriefingKicker: 'SISTEM TERBUKA',
    milestonePausedTag: 'DIJEDA',
    milestoneBackToList: 'Semua Milestone',
    milestoneReadBtn: 'Baca',
    milestoneAckResumeBtn: 'Paham & Lanjut',
    milestoneNextQueuedBtn: 'Briefing Berikut',
    milestoneDoneBtn: 'Tutup',
    milestoneHandbookHint: 'Buka kembali panduan sistem kapan saja saat mekanik baru aktif.',
    milestoneTutorials: {
      first_accessories: {
        title: 'Aksesori Area & Bangunan Penunjang',
        summary: 'Bangunan penunjang kini memberikan bonus efisiensi pasif permanen ke seluruh pabrik.',
        bullets: [
          'Pindah tab toko bawah ke Aksesori Area untuk membangun bangunan penunjang dan properti dekoratif $0 biaya tetap.',
          'Tiap Bangunan Penunjang (Titik Kumpul, Ruang Kontrol, Kantor Admin, Lab QC) menumpuk bonus diskon keausan, overhead, atau turnaround.',
          'Tingkatkan Bangunan Penunjang hingga Lv 10 untuk memperbesar bonus tanpa memakai Uap, Daya, atau Air Pendingin.',
        ],
        actionLabel: 'Pilih Titik Kumpul',
      },
      live_market: {
        title: 'Pasar Spot Langsung & Arbitrase Tangki',
        summary: 'Kontrak harga tetap berakhir — harga komoditas kini berfluktuasi setiap hari di ticker.',
        bullets: [
          'Pantau ticker berjalan dan panel Pasar untuk melihat harga spot langsung serta grafik tren 30 hari.',
          'Pasang Modul Tangki (Lv 4): aktifkan mode TAHAN saat harga turun, lalu LEPAS saat harga melonjak.',
          'Awasi kapasitas tangki — tangki penuh akan meluapkan produk ke Cerobong Flare (denda $35/t).',
        ],
        actionLabel: 'Buka Panel Pasar',
      },
      disaster_response: {
        title: 'Darurat Pabrik & Tim Perbaikan',
        summary: 'Pabrik mapan (Lv 10+) dapat mengalami kebocoran pipa, pompa pendingin rusak, atau kebakaran kecil.',
        bullets: [
          'Klik spanduk Darurat merah atau unit terdampak di lahan untuk mengirim tim perbaikan darurat.',
          'Pengiriman tim membutuhkan biaya kecil, langsung menghentikan denda harian, dan memulai penghitung perbaikan singkat.',
          'Mengabaikan darurat hingga waktu habis memicu Turnaround Wajib & denda; Pos Pemadam Industri memangkas biaya dan durasi.',
        ],
        actionLabel: 'Kirim Tim Perbaikan',
      },
      market_events: {
        title: 'Peristiwa Pasar Dinamis',
        summary: 'Ledakan dan krisis pasar global 10 hari kini mengguncang kelompok komoditas.',
        bullets: [
          'Peristiwa aktif tampil di bilah ticker beserta sisa harinya — seperti Ledakan Polimer, Lonjakan Minyak, atau Kelangkaan Pupuk.',
          'Saat harga produk melonjak, naikkan beban unit ke 110%–120% (Overdrive) atau lepas stok tangki untuk profit puncak.',
          'Saat bahan baku mahal, turunkan beban unit ke 50% atau hentikan sementara demi menjaga cadangan kas.',
        ],
        actionLabel: 'Lihat Peristiwa Pasar',
      },
      land_permits: {
        title: 'Izin Perluasan Lahan',
        summary: 'Izin Lahan pertama terbuka — perluas lahan beton kompleks sebesar +8×8 petak.',
        bullets: [
          'Klik tombol +8×8 Lahan di kiri bawah untuk memperluas area dari 16×16 ke 24×24 (hingga 48×48 lewat 4 izin).',
          'Ruang ekstra memudahkan pemisahan jalur kilang, petrokimia, dan pupuk dengan rak pipa yang rapi.',
          'Tiap perluasan juga memberi bonus EXP besar dan ruang untuk unit besar Era II–IV serta fasilitas Riset.',
        ],
        actionLabel: 'Perluas Lahan Beton',
      },
      research_lab: {
        title: 'Lab Riset Proses & Pohon R&D',
        summary: 'Gabungkan Modal, Poin Riset (RP), dan produk kimia hasil pabrik untuk membuka 18 teknologi permanen.',
        bullets: [
          'Bangun Lab Riset ($32k, +10 RP/hr) atau Pusat R&D (+30 RP/hr) dari Aksesori Area untuk meraih RP dan mempercepat riset.',
          'Kuota produk kimia menarik stok dari Tangki saat mulai & otomatis menyetor hingga 35% produksi harian selama riset.',
          'Buka Drone Turnaround Otomatis, Modul Penangkap Karbon, Menara Distilasi Lanjut, dan Heavy Cracker.',
        ],
        actionLabel: 'Buka Pohon Riset',
      },
      green_tech: {
        title: 'Teknologi Hijau Era IV & Hidrogen',
        summary: 'Utilitas energi bersih tanpa bahan bakar dan rantai Hidrogen Hijau kini tersedia.',
        bullets: [
          'Mikrogrid Surya & BESS menyuplai Daya dan Air Pendingin tanpa membakar gas dan tanpa jejak karbon.',
          'Elektroliser H2 Hijau memasok pabrik CCUS E-Metanol dan Kilang Bio-Avtur SAF bermargin tinggi.',
          'Padukan Teknologi Hijau dengan Scrubber Karbon & Modul Penangkap Karbon agar CO₂ Bersih jauh di bawah kuota.',
        ],
        actionLabel: 'Pilih Mikrogrid Surya',
      },
      epa_regulation: {
        title: 'Regulasi Lingkungan & Kuota Karbon',
        summary: 'Kuota CO₂ harian dan denda lingkungan meningkat kini aktif di bilah ticker.',
        bullets: [
          'Bahan baku fosil (Minyak, Gas Alam, Gas Bakar) dan flare menghasilkan CO₂ harian. Melewati kuota memicu denda harian hingga 4,0×.',
          'Bangun Filter Udara Industri (Aksesori Area, Lv 15) untuk menyerap pasif −35 tCO₂/hr, lalu Scrubber Karbon di Lv 25 (−140 tCO₂/hr).',
          'Teliti Modul Penangkap Karbon (R&D Keselamatan) dan jaga Polusi di bawah 50% untuk lulus setiap audit EPA 15 hari.',
        ],
        actionLabel: 'Pilih Filter Industri',
      },
    },
    loadingStages: {
      boot_fonts: 'Memuat tipografi ruang kontrol...',
      boot_sprites: 'Membuat sprite pabrik 2.5D...',
      boot_state: 'Memulihkan data pabrik tersimpan...',
      boot_canvas: 'Merender tampilan isometrik...',
      plant_load_save: 'Memuat pabrik tersimpan...',
      plant_init_new: 'Menyiapkan cetak biru pabrik...',
      plant_sprites: 'Menyiapkan sprite peralatan...',
      plant_piping: 'Menghubungkan jalur pipa & utilitas...',
      plant_canvas: 'Menggambar tampilan fasilitas...',
      ready: 'Sistem pabrik siap',
    },
  },
};
