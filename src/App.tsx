import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Compass,
  RotateCcw,
  RotateCw,
  Check,
  X,
} from './components/PixelIcons';
import { AchievementsModal } from './components/AchievementsModal';
import { BankruptcyModal } from './components/BankruptcyModal';
import { BuildPalette } from './components/BuildPalette';
import { CanvasUnitTooltip } from './components/CanvasUnitTooltip';
import {
  ConfirmActionModal,
  PendingConfirmAction,
} from './components/ConfirmActionModal';
import { EncyclopediaModal } from './components/EncyclopediaModal';
import { ExitToMenuModal } from './components/ExitToMenuModal';
import { LevelRoadmapModal } from './components/LevelRoadmapModal';
import { LevelStatusOverlay } from './components/LevelStatusOverlay';
import { LoadingScreen } from './components/LoadingScreen';
import { ResearchModal } from './components/ResearchModal';
import { RightPanel } from './components/RightPanel';
import { TickerAndAlerts } from './components/TickerAndAlerts';
import { TitleScreen } from './components/TitleScreen';
import { TopBar } from './components/TopBar';
import {
  computeLiveTutorialProgress,
  GuideTab,
  TutorialModal,
} from './components/TutorialModal';
import { audio } from './game/audio';
import { getLevelRankTitle, LoadingStageKey, TRANSLATIONS } from './game/i18n';
import { computeAutoPipes } from './game/piping';
import {
  CameraState,
  FloatingPopup,
  footprintToRotated,
  gridFootprintToScreen,
  IsoSceneRenderer,
  PendingPlacementPreview,
  rotToWorld,
  screenToGrid,
} from './game/renderer';
import {
  activateDisasterShutdown,
  canPlaceUnit,
  createEmptySandboxState,
  createStarterPlantState,
  deleteSaveSlot,
  demolishUnit,
  dispatchDisasterRepair,
  evaluateAchievements,
  evaluateCurrentDailyOperatingFlow,
  expandGrid,
  getLevelUpNumber,
  getNewlyCrossedMilestoneTutorials,
  getNewlyUnlockedLandPermit,
  getNewlyUnlockedUnits,
  getNextLandExpansionInfo,
  getPreferredSlotForNewGame,
  getUnitsAffectedByAccessory,
  HourlyUnitPopup,
  initiateUnitTurnaround,
  isSkinUnlocked,
  loadAllSaveSlotSummaries,
  loadSaveSlot,
  markMilestoneTutorialsSeen,
  placeUnit,
  saveGameToSlot,
  setAutoTurnaroundConfig,
  setEsdConfig,
  simulateOneDay,
  simulateOneHour,
  startResearch,
  upgradeUnit,
} from './game/simulation';
import {
  buildSpriteAtlasAsync,
  prewarmPlantSpritesAsync,
  SpriteAtlas,
} from './game/sprites';
import {
  ACHIEVEMENTS,
  AchievementId,
  BANKRUPTCY_NEGATIVE_DAYS,
  BUILDING_SKINS,
  BuildingSkinId,
  CommodityId,
  EraId,
  GameMode,
  GameState,
  getEraForLevel,
  getUnitFootprint,
  HOUR_DURATION_MS_1X,
  LandPermitDef,
  Language,
  MAX_GRID_SIZE,
  MilestoneTutorialId,
  PlacedUnit,
  ResearchId,
  Rotation,
  SaveSlotId,
  SaveSlotSummary,
  SimSpeed,
  TankMode,
  UNITS,
  UnitTypeId,
} from './game/types';

const TUTORIAL_SEEN_KEY = 'chemworks_25d_tutorial_seen_v2';

function hasSeenTutorial(): boolean {
  try {
    return localStorage.getItem(TUTORIAL_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markTutorialSeen(): void {
  try {
    localStorage.setItem(TUTORIAL_SEEN_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

function centerCameraOnPad(gridSize: number, zoom = 1.0): CameraState {
  const center = rotToWorld(gridSize / 2, gridSize / 2);
  return { x: center.wx, y: center.wy - 10, zoom };
}

function waitFrame(): Promise<void> {
  return new Promise((resolve) => {
    window.requestAnimationFrame(() => resolve());
  });
}

function sleepMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function waitFontsReady(timeoutMs = 1500): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document) || !document.fonts?.ready) {
    return Promise.resolve();
  }
  return Promise.race([
    document.fonts.ready.then(() => undefined),
    sleepMs(timeoutMs),
  ]);
}

interface GameWorkspaceProps {
  initialAtlas: SpriteAtlas;
  initialSaveSlots: Record<SaveSlotId, SaveSlotSummary | null>;
  initialDemoState: GameState;
  initialLanguage: Language;
  initialMuted: boolean;
  onFirstCanvasFrame: () => void;
}

function GameWorkspace({
  initialAtlas,
  initialSaveSlots,
  initialDemoState,
  initialLanguage,
  initialMuted,
  onFirstCanvasFrame,
}: GameWorkspaceProps) {
  const atlas = initialAtlas;
  const rendererRef = useRef<IsoSceneRenderer | null>(null);
  if (!rendererRef.current) {
    rendererRef.current = new IsoSceneRenderer();
  }

  // Track real canvas frame completion for boot & plant transition readiness gates
  const firstFrameNotifiedRef = useRef<boolean>(false);
  const canvasFrameSeqRef = useRef<number>(0);
  const canvasFrameWaiterRef = useRef<{ target: number; resolve: () => void } | null>(null);
  const isMountedRef = useRef<boolean>(true);
  const plantTransitionBusyRef = useRef<boolean>(false);

  const [plantLoading, setPlantLoading] = useState<{
    active: boolean;
    fadingOut: boolean;
    progress: number;
    stage: LoadingStageKey;
    subtitle: string | null;
  }>({
    active: false,
    fadingOut: false,
    progress: 0,
    stage: 'plant_init_new',
    subtitle: null,
  });

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Load all 3 localStorage save slot summaries (auto-migrating any legacy single-slot save into Slot 1)
  const [saveSlots, setSaveSlots] = useState<Record<SaveSlotId, SaveSlotSummary | null>>(
    () => initialSaveSlots
  );
  const [activeSaveSlot, setActiveSaveSlot] = useState<SaveSlotId>(() => {
    return initialSaveSlots[1] ? 1 : initialSaveSlots[2] ? 2 : initialSaveSlots[3] ? 3 : 1;
  });
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [justSaved, setJustSaved] = useState<boolean>(false);
  const [showExitConfirm, setShowExitConfirm] = useState<boolean>(false);
  const [mode, setMode] = useState<GameMode>('TITLE');
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const [muted, setMuted] = useState<boolean>(initialMuted);
  const [rotation, setRotation] = useState<Rotation>(0);
  const [speed, setSpeed] = useState<SimSpeed>(0);
  const [lastStartVariant, setLastStartVariant] = useState<'empty' | 'starter'>('starter');

  // Show a lively starter plant behind the Title Screen
  const [gameState, setGameState] = useState<GameState>(() => initialDemoState);

  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<UnitTypeId | 'demolish' | null>(null);
  const [pendingPlacement, setPendingPlacement] = useState<PendingPlacementPreview | null>(null);
  const [rightTab, setRightTab] = useState<'inspector' | 'market'>('inspector');
  const [rightPanelOpen, setRightPanelOpen] = useState<boolean>(false);
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  const [guideTab, setGuideTab] = useState<GuideTab>('startup');
  const [milestoneQueue, setMilestoneQueue] = useState<MilestoneTutorialId[]>([]);
  const [replayingMilestoneId, setReplayingMilestoneId] = useState<MilestoneTutorialId | null>(
    null
  );
  const [pausedForTutorialSpeed, setPausedForTutorialSpeed] = useState<SimSpeed | null>(null);
  const [showLevelModal, setShowLevelModal] = useState<boolean>(false);
  const [roadmapInitialEra, setRoadmapInitialEra] = useState<EraId | undefined>(undefined);
  const [showEncyclopedia, setShowEncyclopedia] = useState<boolean>(false);
  const [encyclopediaCommodity, setEncyclopediaCommodity] = useState<CommodityId | undefined>(undefined);
  const [showResearch, setShowResearch] = useState<boolean>(false);
  const [showAchievements, setShowAchievements] = useState<boolean>(false);
  const [dayProgress, setDayProgress] = useState<number>(0);
  const [achievementQueue, setAchievementQueue] = useState<AchievementId[]>([]);
  const [eventToast, setEventToast] = useState<{
    kind:
      | 'research'
      | 'epa_fine'
      | 'epa_critical'
      | 'epa_clean'
      | 'auto_turnaround'
      | 'esd'
      | 'disaster_resolved'
      | 'disaster_escalated'
      | 'disaster_dispatched'
      | 'disaster_error'
      | 'save_success';
    title: string;
    detail: string;
  } | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirmAction | null>(null);
  const [profitAchieved, setProfitAchieved] = useState<boolean>(false);
  const [levelToast, setLevelToast] = useState<{
    level: number | null;
    units: UnitTypeId[];
    permit: LandPermitDef | null;
    cashGrant: number;
  } | null>(null);
  const [zoomDisplay, setZoomDisplay] = useState<number>(100);
  const [hoverFeedback, setHoverFeedback] = useState<string | null>(null);
  const [hoveredCanvasUnit, setHoveredCanvasUnit] = useState<{
    unitId: string;
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);

  // Imperative refs for 60fps canvas loop & zero-lag screen-anchored overlays
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const placementBarRef = useRef<HTMLDivElement | null>(null);
  const disasterChipRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<CameraState>(centerCameraOnPad(gameState.gridSize, 1.0));
  const hoverTileRef = useRef<{ gx: number; gy: number } | null>(null);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const popupSeqRef = useRef<number>(1);
  const simAccumMsRef = useRef<number>(0);
  const lastProgressSyncRef = useRef<number>(0);
  const unlockToastTimerRef = useRef<number | null>(null);
  const eventToastTimerRef = useRef<number | null>(null);
  const justSavedTimerRef = useRef<number | null>(null);
  const pausedForExitSpeedRef = useRef<SimSpeed | null>(null);

  // Sync latest React state into refs for RAF & listeners
  const stateRef = useRef(gameState);
  stateRef.current = gameState;
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const profitAchievedRef = useRef(profitAchieved);
  profitAchievedRef.current = profitAchieved;
  const rotationRef = useRef(rotation);
  rotationRef.current = rotation;
  const selectedUnitIdRef = useRef(selectedUnitId);
  selectedUnitIdRef.current = selectedUnitId;
  const activeToolRef = useRef(activeTool);
  activeToolRef.current = activeTool;
  const pendingPlacementRef = useRef(pendingPlacement);
  pendingPlacementRef.current = pendingPlacement;
  const languageRef = useRef(language);
  languageRef.current = language;
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const activeSaveSlotRef = useRef(activeSaveSlot);
  activeSaveSlotRef.current = activeSaveSlot;
  const showExitConfirmRef = useRef(showExitConfirm);
  showExitConfirmRef.current = showExitConfirm;
  const pendingConfirmRef = useRef(pendingConfirm);
  pendingConfirmRef.current = pendingConfirm;
  const showLevelModalRef = useRef(showLevelModal);
  showLevelModalRef.current = showLevelModal;
  const showEncyclopediaRef = useRef(showEncyclopedia);
  showEncyclopediaRef.current = showEncyclopedia;
  const showResearchRef = useRef(showResearch);
  showResearchRef.current = showResearch;
  const showAchievementsRef = useRef(showAchievements);
  showAchievementsRef.current = showAchievements;
  const milestoneQueueRef = useRef(milestoneQueue);
  milestoneQueueRef.current = milestoneQueue;
  const replayingMilestoneIdRef = useRef(replayingMilestoneId);
  replayingMilestoneIdRef.current = replayingMilestoneId;
  const pausedForTutorialSpeedRef = useRef(pausedForTutorialSpeed);
  pausedForTutorialSpeedRef.current = pausedForTutorialSpeed;

  const t = TRANSLATIONS[language];

  const notifyProgression = useCallback(
    (
      leveledUpTo: number | null,
      unitsUnlocked: UnitTypeId[],
      permit: LandPermitDef | null = null,
      cashGrant = 0
    ) => {
      if (leveledUpTo === null && unitsUnlocked.length === 0 && !permit && cashGrant <= 0) return;
      audio.playExpand();
      setLevelToast({ level: leveledUpTo, units: unitsUnlocked, permit, cashGrant });
      if (unlockToastTimerRef.current !== null) {
        window.clearTimeout(unlockToastTimerRef.current);
      }
      unlockToastTimerRef.current = window.setTimeout(() => {
        setLevelToast(null);
        unlockToastTimerRef.current = null;
      }, 6500);
    },
    []
  );

  const showOperationalToast = useCallback(
    (
      kind:
        | 'research'
        | 'epa_fine'
        | 'epa_critical'
        | 'epa_clean'
        | 'auto_turnaround'
        | 'esd'
        | 'disaster_resolved'
        | 'disaster_escalated'
        | 'disaster_dispatched'
        | 'disaster_error'
        | 'save_success',
      title: string,
      detail: string
    ) => {
      setEventToast({ kind, title, detail });
      if (eventToastTimerRef.current !== null) {
        window.clearTimeout(eventToastTimerRef.current);
      }
      eventToastTimerRef.current = window.setTimeout(() => {
        setEventToast(null);
        eventToastTimerRef.current = null;
      }, 6000);
    },
    []
  );

  const enqueueAchievements = useCallback((ids: AchievementId[]) => {
    if (ids.length === 0) return;
    audio.playExpand();
    setAchievementQueue((prev) => [...prev, ...ids]);
  }, []);

  // Auto-advance queued achievement toast banner every 5.5s
  useEffect(() => {
    if (achievementQueue.length === 0) return;
    const timer = window.setTimeout(() => {
      setAchievementQueue((prev) => prev.slice(1));
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [achievementQueue]);

  useEffect(() => {
    return () => {
      if (unlockToastTimerRef.current !== null) {
        window.clearTimeout(unlockToastTimerRef.current);
      }
      if (eventToastTimerRef.current !== null) {
        window.clearTimeout(eventToastTimerRef.current);
      }
      if (justSavedTimerRef.current !== null) {
        window.clearTimeout(justSavedTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    audio.setMuted(muted);
  }, [muted]);

  // Explicit checkpoint discipline: in-game mutations mark unsaved changes instead of
  // silently overwriting saved slots, so choosing "Don't Save" preserves the last checkpoint.
  const persistNow = useCallback(
    (
      _nextState?: GameState,
      _nextRot?: Rotation,
      _nextLang?: Language,
      _nextMuted?: boolean
    ) => {
      setHasUnsavedChanges(true);
      setJustSaved(false);
    },
    []
  );

  const saveToSlotNow = useCallback(
    (slotId: SaveSlotId, showToast = true): boolean => {
      const res = saveGameToSlot(
        slotId,
        stateRef.current,
        rotationRef.current,
        languageRef.current,
        mutedRef.current
      );
      const tr = TRANSLATIONS[languageRef.current];
      if (!res.ok) {
        if (showToast) {
          showOperationalToast('disaster_error', tr.saveErrorToastTitle, tr.saveErrorToastDetail);
        }
        return false;
      }
      setActiveSaveSlot(slotId);
      activeSaveSlotRef.current = slotId;
      setSaveSlots(loadAllSaveSlotSummaries());
      setHasUnsavedChanges(false);
      setJustSaved(true);
      if (justSavedTimerRef.current !== null) {
        window.clearTimeout(justSavedTimerRef.current);
      }
      justSavedTimerRef.current = window.setTimeout(() => {
        setJustSaved(false);
        justSavedTimerRef.current = null;
      }, 1800);
      if (showToast) {
        showOperationalToast(
          'save_success',
          tr.saveToastTitle,
          `${tr.saveSlotLabel} ${slotId} · ${tr.savedDayLabel} ${stateRef.current.day}`
        );
      }
      return true;
    },
    [showOperationalToast]
  );

  const handleManualSave = useCallback(() => {
    audio.playClick();
    saveToSlotNow(activeSaveSlotRef.current, true);
  }, [saveToSlotNow]);

  const triggerMilestoneTutorialsIfCrossed = useCallback(
    (prevExp: number, nextState: GameState): { state: GameState; triggered: boolean } => {
      const crossed = getNewlyCrossedMilestoneTutorials(
        prevExp,
        nextState.exp,
        nextState.seenMilestoneTutorials
      );
      if (crossed.length === 0) {
        return { state: nextState, triggered: false };
      }
      const updated = markMilestoneTutorialsSeen(nextState, crossed);
      setMilestoneQueue((prev) => {
        const merged = [...prev, ...crossed.filter((id) => !prev.includes(id))];
        milestoneQueueRef.current = merged;
        return merged;
      });
      setReplayingMilestoneId(null);
      replayingMilestoneIdRef.current = null;
      if (speedRef.current > 0) {
        if (pausedForTutorialSpeedRef.current === null) {
          pausedForTutorialSpeedRef.current = speedRef.current;
          setPausedForTutorialSpeed(speedRef.current);
        }
        speedRef.current = 0;
        setSpeed(0);
      }
      audio.playExpand();
      return { state: updated, triggered: true };
    },
    []
  );

  const handleAcknowledgeMilestone = useCallback(() => {
    audio.playClick();
    const currentQueue = milestoneQueueRef.current;
    if (currentQueue.length === 0) return;
    const remaining = currentQueue.slice(1);
    milestoneQueueRef.current = remaining;
    setMilestoneQueue(remaining);
    if (remaining.length === 0) {
      const restoreSpeed = pausedForTutorialSpeedRef.current;
      if (restoreSpeed !== null) {
        pausedForTutorialSpeedRef.current = null;
        setPausedForTutorialSpeed(null);
        if (restoreSpeed > 0 && modeRef.current === 'PLAYING') {
          speedRef.current = restoreSpeed;
          setSpeed(restoreSpeed);
        }
      }
    }
  }, []);

  const dismissSpotlightIfMatching = useCallback(
    (matchingIds: MilestoneTutorialId[]) => {
      if (milestoneQueueRef.current.length > 0 && matchingIds.includes(milestoneQueueRef.current[0])) {
        handleAcknowledgeMilestone();
      } else if (
        replayingMilestoneIdRef.current &&
        matchingIds.includes(replayingMilestoneIdRef.current)
      ) {
        setReplayingMilestoneId(null);
        replayingMilestoneIdRef.current = null;
        setShowTutorial(false);
      }
    },
    [handleAcknowledgeMilestone]
  );

  const maybeAutoOpenTutorial = useCallback(() => {
    if (!hasSeenTutorial()) {
      setGuideTab('startup');
      setShowTutorial(true);
    }
  }, []);

  const handleOpenTutorial = useCallback(() => {
    audio.unlock();
    audio.playClick();
    setReplayingMilestoneId(null);
    replayingMilestoneIdRef.current = null;
    setGuideTab(profitAchievedRef.current ? 'milestones' : 'startup');
    setShowTutorial(true);
  }, []);

  const handleCloseTutorial = useCallback(() => {
    audio.playClick();
    markTutorialSeen();
    setReplayingMilestoneId(null);
    replayingMilestoneIdRef.current = null;
    setShowTutorial(false);
  }, []);

  const handleOpenRoadmap = useCallback((era?: EraId) => {
    audio.unlock();
    audio.playClick();
    setRoadmapInitialEra(era);
    setShowLevelModal(true);
  }, []);

  const handleOpenEncyclopedia = useCallback((commodity?: CommodityId) => {
    audio.unlock();
    audio.playClick();
    setEncyclopediaCommodity(commodity);
    setShowEncyclopedia(true);
  }, []);

  const handleOpenResearch = useCallback(() => {
    audio.unlock();
    audio.playClick();
    dismissSpotlightIfMatching(['research_lab', 'epa_regulation']);
    setShowResearch(true);
  }, [dismissSpotlightIfMatching]);

  const handleOpenAchievements = useCallback(() => {
    audio.unlock();
    audio.playClick();
    setShowAchievements(true);
  }, []);

  // Clear pending placement preview whenever tool changes away from its unit
  useEffect(() => {
    if (!activeTool || activeTool === 'demolish') {
      if (pendingPlacementRef.current) {
        pendingPlacementRef.current = null;
        setPendingPlacement(null);
      }
      return;
    }
    if (pendingPlacementRef.current && pendingPlacementRef.current.type !== activeTool) {
      pendingPlacementRef.current = null;
      setPendingPlacement(null);
    }
  }, [activeTool]);

  const waitForNextCanvasFrame = useCallback((timeoutMs = 1400): Promise<void> => {
    const target = canvasFrameSeqRef.current + 1;
    return Promise.race([
      new Promise<void>((resolve) => {
        canvasFrameWaiterRef.current = { target, resolve };
      }),
      sleepMs(timeoutMs),
    ]).then(() => {
      canvasFrameWaiterRef.current = null;
      return waitFrame();
    });
  }, []);

  const runPlantTransition = useCallback(
    async (config: {
      initialStage: 'plant_load_save' | 'plant_init_new';
      subtitle: string | null;
      prepare: () => {
        nextState: GameState;
        nextRotation: Rotation;
        nextMode: GameMode;
        targetSlot: SaveSlotId;
        nextUnsaved: boolean;
        nextLanguage?: Language;
        nextMuted?: boolean;
        alreadyProfitable: boolean;
        dayProgressVal: number;
        lastVariant?: 'empty' | 'starter';
        onReady?: () => void;
      } | null;
    }) => {
      if (plantTransitionBusyRef.current) return;
      plantTransitionBusyRef.current = true;

      setPlantLoading({
        active: true,
        fadingOut: false,
        progress: 12,
        stage: config.initialStage,
        subtitle: config.subtitle,
      });

      // Let the loading screen paint solidly before hydrating the plant
      await waitFrame();
      if (!isMountedRef.current) return;

      const prepared = config.prepare();
      if (!prepared) {
        plantTransitionBusyRef.current = false;
        setPlantLoading((prev) => ({ ...prev, active: false, fadingOut: false }));
        return;
      }

      if (prepared.nextLanguage) {
        setLanguage(prepared.nextLanguage);
      }

      setPlantLoading((prev) => ({
        ...prev,
        progress: 36,
        stage: 'plant_sprites',
      }));
      await waitFrame();
      if (!isMountedRef.current) return;

      // Pre-warm upgraded & skinned sprites for placed units so frame 1 is stutter-free
      await prewarmPlantSpritesAsync(
        atlas,
        prepared.nextState.units,
        prepared.nextState.activeBuildingSkin,
        (ratio) => {
          if (!isMountedRef.current) return;
          setPlantLoading((prev) => ({
            ...prev,
            progress: Math.max(prev.progress, 36 + Math.round(ratio * 34)),
          }));
        }
      );
      if (!isMountedRef.current) return;

      setPlantLoading((prev) => ({
        ...prev,
        progress: 74,
        stage: 'plant_piping',
      }));
      await waitFrame();
      if (!isMountedRef.current) return;

      // Pre-compute pipe routing & hydrate full plant state
      computeAutoPipes(prepared.nextState.units, prepared.nextState.gridSize);

      if (prepared.lastVariant) {
        setLastStartVariant(prepared.lastVariant);
      }
      setActiveSaveSlot(prepared.targetSlot);
      activeSaveSlotRef.current = prepared.targetSlot;
      setHasUnsavedChanges(prepared.nextUnsaved);
      setJustSaved(false);
      setShowExitConfirm(false);
      pausedForExitSpeedRef.current = null;
      setGameState(prepared.nextState);
      stateRef.current = prepared.nextState;
      setRotation(prepared.nextRotation);
      rotationRef.current = prepared.nextRotation;
      if (prepared.nextMuted !== undefined) {
        setMuted(prepared.nextMuted);
      }
      cameraRef.current = centerCameraOnPad(prepared.nextState.gridSize, 1.0);
      setZoomDisplay(100);
      setSelectedUnitId(null);
      setRightPanelOpen(false);
      setActiveTool(null);
      setPendingPlacement(null);
      pendingPlacementRef.current = null;
      setHoveredCanvasUnit(null);
      setLevelToast(null);
      setPendingConfirm(null);
      setShowLevelModal(false);
      setShowEncyclopedia(false);
      setShowResearch(false);
      setShowAchievements(false);
      setAchievementQueue([]);
      setEventToast(null);
      setMilestoneQueue([]);
      milestoneQueueRef.current = [];
      setReplayingMilestoneId(null);
      replayingMilestoneIdRef.current = null;
      setPausedForTutorialSpeed(null);
      pausedForTutorialSpeedRef.current = null;
      setGuideTab('startup');
      setProfitAchieved(prepared.alreadyProfitable);
      profitAchievedRef.current = prepared.alreadyProfitable;
      setSpeed(0);
      simAccumMsRef.current = 0;
      setDayProgress(prepared.dayProgressVal);
      setMode(prepared.nextMode);
      modeRef.current = prepared.nextMode;

      setPlantLoading((prev) => ({
        ...prev,
        progress: 90,
        stage: 'plant_canvas',
      }));

      // Wait for the isometric canvas to actually render a frame of the newly loaded plant
      await waitForNextCanvasFrame();
      if (!isMountedRef.current) return;

      setPlantLoading((prev) => ({
        ...prev,
        progress: 100,
        stage: 'ready',
      }));
      await sleepMs(140);
      if (!isMountedRef.current) return;

      setPlantLoading((prev) => ({
        ...prev,
        fadingOut: true,
      }));
      await sleepMs(280);
      if (!isMountedRef.current) return;

      setPlantLoading((prev) => ({
        ...prev,
        active: false,
        fadingOut: false,
      }));
      plantTransitionBusyRef.current = false;
      prepared.onReady?.();
    },
    [atlas, waitForNextCanvasFrame]
  );

  // Launch handlers
  const handleLoadSlot = useCallback(
    (slotId: SaveSlotId) => {
      audio.unlock();
      audio.playClick();
      const tCur = TRANSLATIONS[languageRef.current];
      const summary = saveSlots[slotId];
      const subtitle = summary
        ? `${tCur.saveSlotLabel} ${slotId} · ${tCur.savedDayLabel} ${summary.day}`
        : `${tCur.saveSlotLabel} ${slotId}`;

      void runPlantTransition({
        initialStage: 'plant_load_save',
        subtitle,
        prepare: () => {
          const loaded = loadSaveSlot(slotId);
          if (!loaded) return null;
          const alreadyProfitable =
            loaded.gameState.lastReport.netCashflow > 0 ||
            loaded.gameState.cumulative.totalSales > 0;
          const savedHour = loaded.gameState.intraday?.hour ?? 0;
          const nextMode: GameMode =
            loaded.gameState.cash < 0 &&
            (loaded.gameState.negativeCashDays ?? 0) >= BANKRUPTCY_NEGATIVE_DAYS
              ? 'BANKRUPT'
              : 'PLAYING';
          return {
            nextState: loaded.gameState,
            nextRotation: loaded.rotation,
            nextMode,
            targetSlot: slotId,
            nextUnsaved: false,
            nextLanguage: loaded.language,
            nextMuted: loaded.muted,
            alreadyProfitable,
            dayProgressVal: Math.min(0.999, Math.max(0, savedHour / 24)),
            onReady: () => {
              if (nextMode === 'PLAYING') maybeAutoOpenTutorial();
            },
          };
        },
      });
    },
    [maybeAutoOpenTutorial, runPlantTransition, saveSlots]
  );

  const handleDeleteSlot = useCallback((slotId: SaveSlotId) => {
    audio.playClick();
    deleteSaveSlot(slotId);
    setSaveSlots(loadAllSaveSlotSummaries());
  }, []);

  const handleStartStarter = useCallback(() => {
    audio.unlock();
    audio.playClick();
    const tCur = TRANSLATIONS[languageRef.current];

    void runPlantTransition({
      initialStage: 'plant_init_new',
      subtitle: tCur.startStarterPlant,
      prepare: () => {
        const summaries = loadAllSaveSlotSummaries();
        const targetSlot = getPreferredSlotForNewGame(summaries);
        const fresh = createStarterPlantState();
        return {
          nextState: fresh,
          nextRotation: 0,
          nextMode: 'PLAYING',
          targetSlot,
          nextUnsaved: true,
          alreadyProfitable: false,
          dayProgressVal: 0,
          lastVariant: 'starter',
          onReady: () => maybeAutoOpenTutorial(),
        };
      },
    });
  }, [maybeAutoOpenTutorial, runPlantTransition]);

  const handleStartEmpty = useCallback(() => {
    audio.unlock();
    audio.playClick();
    const tCur = TRANSLATIONS[languageRef.current];

    void runPlantTransition({
      initialStage: 'plant_init_new',
      subtitle: tCur.startEmptyPad,
      prepare: () => {
        const summaries = loadAllSaveSlotSummaries();
        const targetSlot = getPreferredSlotForNewGame(summaries);
        const fresh = createEmptySandboxState();
        return {
          nextState: fresh,
          nextRotation: 0,
          nextMode: 'PLAYING',
          targetSlot,
          nextUnsaved: true,
          alreadyProfitable: false,
          dayProgressVal: 0,
          lastVariant: 'empty',
          onReady: () => setShowTutorial(true),
        };
      },
    });
  }, [runPlantTransition]);

  const handleRestartFromBankrupt = useCallback(() => {
    if (lastStartVariant === 'empty') {
      handleStartEmpty();
    } else {
      handleStartStarter();
    }
  }, [handleStartEmpty, handleStartStarter, lastStartVariant]);

  const handleRequestReturnToTitle = useCallback(() => {
    audio.playClick();
    if (modeRef.current === 'PLAYING') {
      if (pausedForExitSpeedRef.current === null && speedRef.current > 0) {
        pausedForExitSpeedRef.current = speedRef.current;
        setSpeed(0);
      }
      setSaveSlots(loadAllSaveSlotSummaries());
      setShowExitConfirm(true);
      return;
    }
    setSaveSlots(loadAllSaveSlotSummaries());
    setActiveTool(null);
    setSelectedUnitId(null);
    setRightPanelOpen(false);
    setShowExitConfirm(false);
    pausedForExitSpeedRef.current = null;
    setMode('TITLE');
  }, []);

  const handleCancelExitToTitle = useCallback(() => {
    audio.playClick();
    setShowExitConfirm(false);
    if (pausedForExitSpeedRef.current !== null) {
      setSpeed(pausedForExitSpeedRef.current);
      pausedForExitSpeedRef.current = null;
    }
  }, []);

  const handleSaveAndReturnToTitle = useCallback(
    (slotId: SaveSlotId) => {
      audio.playClick();
      const ok = saveToSlotNow(slotId, false);
      if (!ok) return;
      setShowExitConfirm(false);
      pausedForExitSpeedRef.current = null;
      setActiveTool(null);
      setSelectedUnitId(null);
      setRightPanelOpen(false);
      setSpeed(0);
      setMode('TITLE');
    },
    [saveToSlotNow]
  );

  const handleReturnWithoutSaving = useCallback(() => {
    audio.playClick();
    // Keep all saved checkpoints in localStorage completely untouched; discard unsaved session state.
    setShowExitConfirm(false);
    pausedForExitSpeedRef.current = null;
    setHasUnsavedChanges(false);
    setJustSaved(false);
    setSaveSlots(loadAllSaveSlotSummaries());
    setActiveTool(null);
    setSelectedUnitId(null);
    setRightPanelOpen(false);
    setSpeed(0);
    setMode('TITLE');
  }, []);

  // Camera & speed actions
  const handleRotateCCW = useCallback(() => {
    audio.playClick();
    setRotation((prev) => {
      const next = ((prev + 3) % 4) as Rotation;
      if (modeRef.current === 'PLAYING') persistNow(stateRef.current, next);
      return next;
    });
  }, [persistNow]);

  const handleRotateCW = useCallback(() => {
    audio.playClick();
    setRotation((prev) => {
      const next = ((prev + 1) % 4) as Rotation;
      if (modeRef.current === 'PLAYING') persistNow(stateRef.current, next);
      return next;
    });
  }, [persistNow]);

  const handleZoomDelta = useCallback((factor: number) => {
    const cam = cameraRef.current;
    const nextZoom = Math.max(0.5, Math.min(2.5, cam.zoom * factor));
    cam.zoom = nextZoom;
    setZoomDisplay(Math.round(nextZoom * 100));
  }, []);

  const handleCenterCamera = useCallback(() => {
    audio.playClick();
    cameraRef.current = centerCameraOnPad(stateRef.current.gridSize, cameraRef.current.zoom);
  }, []);

  const focusCameraOnUnit = useCallback((unitId: string) => {
    const cur = stateRef.current;
    const unit = cur.units.find((u) => u.id === unitId);
    if (!unit) return;
    const fp = getUnitFootprint(unit.type, unit.facing);
    const rot = footprintToRotated(unit.gx, unit.gy, fp.width, fp.height, cur.gridSize, rotationRef.current);
    const center = rotToWorld(rot.minRx + rot.rotW / 2, rot.minRy + rot.rotH / 2);
    cameraRef.current.x = center.wx;
    cameraRef.current.y = center.wy - 10;
  }, []);

  const handleSetSpeed = useCallback((s: SimSpeed) => {
    audio.unlock();
    audio.playClick();
    if (pausedForTutorialSpeedRef.current !== null) {
      pausedForTutorialSpeedRef.current = null;
      setPausedForTutorialSpeed(null);
    }
    setSpeed(s);
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      audio.setMuted(next);
      if (!next) {
        audio.unlock();
        audio.playClick();
      }
      if (modeRef.current === 'PLAYING') {
        persistNow(stateRef.current, rotationRef.current, languageRef.current, next);
      }
      return next;
    });
  }, [persistNow]);

  const handleChangeLanguage = useCallback(
    (lang: Language) => {
      audio.unlock();
      audio.playClick();
      setLanguage(lang);
      if (modeRef.current === 'PLAYING') {
        persistNow(stateRef.current, rotationRef.current, lang, mutedRef.current);
      }
    },
    [persistNow]
  );

  // Gameplay mutations
  const executeExpandPad = useCallback(() => {
    audio.unlock();
    const prevState = stateRef.current;
    const result = expandGrid(prevState);
    if (!result) return;
    const ach = evaluateAchievements(result.nextState);
    const milestoneRes = triggerMilestoneTutorialsIfCrossed(prevState.exp, ach.nextState);
    const finalState = milestoneRes.state;
    const cashGrant = result.cashGrant;
    audio.playExpand();
    setGameState(finalState);
    cameraRef.current = centerCameraOnPad(
      finalState.gridSize,
      Math.max(0.55, cameraRef.current.zoom * 0.88)
    );
    setZoomDisplay(Math.round(cameraRef.current.zoom * 100));
    persistNow(finalState);
    if (ach.newlyUnlockedAchievements.length > 0) {
      enqueueAchievements(ach.newlyUnlockedAchievements);
    }
    const unlocked = getNewlyUnlockedUnits(prevState.exp, finalState.exp, finalState.lockDownstream);
    const leveledUpTo = getLevelUpNumber(prevState.exp, finalState.exp);
    const permit = getNewlyUnlockedLandPermit(prevState.exp, finalState.exp);
    notifyProgression(leveledUpTo, unlocked, permit, cashGrant);
  }, [enqueueAchievements, notifyProgression, persistNow, triggerMilestoneTutorialsIfCrossed]);

  const requestExpandPad = useCallback(() => {
    audio.unlock();
    dismissSpotlightIfMatching(['land_permits']);
    const cur = stateRef.current;
    const info = getNextLandExpansionInfo(cur);
    if (info.atMaxSize || !info.nextPermit) return;
    if (info.lockedByLevel) {
      handleOpenRoadmap(getEraForLevel(info.requiredLevel));
      return;
    }
    if (!info.affordable) return;
    audio.playClick();
    setPendingConfirm({ kind: 'expand' });
  }, [dismissSpotlightIfMatching, handleOpenRoadmap]);

  const handleDispatchDisaster = useCallback(() => {
    audio.unlock();
    const cur = stateRef.current;
    const tr = TRANSLATIONS[languageRef.current];
    const active = cur.disaster?.active;
    if (!active || active.status === 'REPAIRING') return;
    const res = dispatchDisasterRepair(cur);
    if (!res) {
      audio.playClick();
      showOperationalToast(
        'disaster_error',
        tr.disasterInsufficientCashToast,
        `$${active.dispatchCost.toLocaleString()}`
      );
      return;
    }
    audio.playPlace();
    const ach = evaluateAchievements(res.nextState);
    stateRef.current = ach.nextState;
    setGameState(ach.nextState);
    const unit = ach.nextState.units.find((u) => u.id === active.unitId);
    if (unit) {
      const fp = getUnitFootprint(unit.type, unit.facing);
      popupsRef.current.push({
        id: popupSeqRef.current++,
        gx: unit.gx + fp.width / 2,
        gy: unit.gy + fp.height / 2,
        text: `-$${res.cost.toLocaleString()} · ${tr.disasterCanvasChipRepairing}`,
        color: '#38bdf8',
        age: 0,
        maxAge: 1.8,
      });
    }
    persistNow(ach.nextState);
    if (ach.newlyUnlockedAchievements.length > 0) {
      enqueueAchievements(ach.newlyUnlockedAchievements);
    }
    showOperationalToast(
      'disaster_dispatched',
      tr.disasterDispatchedToast,
      `${tr.disasterKinds[active.kind].short} · ${active.repairDaysLeft} ${tr.daysLeftLabel}`
    );
    dismissSpotlightIfMatching(['disaster_response']);
  }, [dismissSpotlightIfMatching, enqueueAchievements, persistNow, showOperationalToast]);

  const handleShutdownDisaster = useCallback(() => {
    audio.unlock();
    const cur = stateRef.current;
    const tr = TRANSLATIONS[languageRef.current];
    const active = cur.disaster?.active;
    if (!active || active.status !== 'ACTIVE') return;
    const nextState = activateDisasterShutdown(cur);
    if (!nextState) return;
    audio.playClick();
    stateRef.current = nextState;
    setGameState(nextState);
    const unit = nextState.units.find((u) => u.id === active.unitId);
    if (unit) {
      const fp = getUnitFootprint(unit.type, unit.facing);
      popupsRef.current.push({
        id: popupSeqRef.current++,
        gx: unit.gx + fp.width / 2,
        gy: unit.gy + fp.height / 2,
        text: tr.disasterCanvasChipShutdown,
        color: '#fbbf24',
        age: 0,
        maxAge: 1.8,
      });
    }
    persistNow(nextState);
    showOperationalToast(
      'esd',
      tr.disasterShutdownToast,
      `${tr.disasterKinds[active.kind].short} · ${tr.disasterShutdownTag}`
    );
    dismissSpotlightIfMatching(['disaster_response']);
  }, [dismissSpotlightIfMatching, persistNow, showOperationalToast]);

  const handleConfirmPendingPlacement = useCallback(() => {
    const pp = pendingPlacementRef.current;
    if (!pp) return;
    const curState = stateRef.current;
    const placed = placeUnit(curState, pp.type, pp.gx, pp.gy, pp.facing);
    if (!placed) {
      audio.playClick();
      return;
    }
    audio.playPlace();
    const ach = evaluateAchievements(placed.nextState);
    const milestoneRes = triggerMilestoneTutorialsIfCrossed(curState.exp, ach.nextState);
    const finalState = milestoneRes.state;
    const { expGained, cashGrant } = placed;
    stateRef.current = finalState;
    setGameState(finalState);
    const created = finalState.units[finalState.units.length - 1];
    const fp = getUnitFootprint(created.type, created.facing);
    setSelectedUnitId(null);
    setRightPanelOpen(false);
    setPendingPlacement(null);
    pendingPlacementRef.current = null;
    // Keep props selected for rapid sequential road/prop placement
    if (UNITS[pp.type].kind !== 'prop') {
      setActiveTool(null);
    }
    popupsRef.current.push({
      id: popupSeqRef.current++,
      gx: created.gx + fp.width / 2,
      gy: created.gy + fp.height / 2,
      text: `+${expGained} EXP`,
      color: '#fbbf24',
      age: 0,
      maxAge: 1.4,
    });
    persistNow(finalState);
    if (ach.newlyUnlockedAchievements.length > 0) {
      enqueueAchievements(ach.newlyUnlockedAchievements);
    }
    const unlocked = getNewlyUnlockedUnits(
      curState.exp,
      finalState.exp,
      finalState.lockDownstream
    );
    const leveledUpTo = getLevelUpNumber(curState.exp, finalState.exp);
    const permit = getNewlyUnlockedLandPermit(curState.exp, finalState.exp);
    notifyProgression(leveledUpTo, unlocked, permit, cashGrant);
  }, [enqueueAchievements, notifyProgression, persistNow, triggerMilestoneTutorialsIfCrossed]);

  const handleRotatePendingPlacement = useCallback(() => {
    audio.playClick();
    setPendingPlacement((prev) => {
      if (!prev) return null;
      const next: PendingPlacementPreview = {
        ...prev,
        facing: ((prev.facing + 1) % 4) as Rotation,
      };
      pendingPlacementRef.current = next;
      return next;
    });
  }, []);

  const handleCancelPendingPlacement = useCallback(() => {
    audio.playClick();
    pendingPlacementRef.current = null;
    setPendingPlacement(null);
    setActiveTool(null);
  }, []);

  const handleToggleHaltAll = useCallback(() => {
    audio.unlock();
    audio.playClick();
    setGameState((prev) => {
      const nextHalted = !prev.allHalted;
      const units = prev.units.map((u) => {
        if (UNITS[u.type].kind !== 'process') return u;
        if (u.status === 'HARD_TURNAROUND' || u.status === 'TURNAROUND_IN_PROGRESS') return u;
        return {
          ...u,
          status: nextHalted ? ('HALTED' as const) : ('RUNNING' as const),
          lastLimitingReason: nextHalted ? ('HALTED' as const) : ('NONE' as const),
        };
      });
      const next = { ...prev, units, allHalted: nextHalted };
      persistNow(next);
      return next;
    });
  }, [persistNow]);

  const handleToggleUnitHalt = useCallback(
    (unitId: string) => {
      audio.unlock();
      audio.playClick();
      setGameState((prev) => {
        const units = prev.units.map((u) => {
          if (u.id !== unitId) return u;
          if (UNITS[u.type].kind !== 'process') return u;
          if (u.status === 'HARD_TURNAROUND' || u.status === 'TURNAROUND_IN_PROGRESS') return u;
          const isRunning = u.status === 'RUNNING';
          return {
            ...u,
            status: isRunning ? ('HALTED' as const) : ('RUNNING' as const),
            lastLimitingReason: isRunning ? ('HALTED' as const) : ('NONE' as const),
          };
        });
        const procUnits = units.filter((u) => UNITS[u.type].kind === 'process');
        const allHalted = procUnits.length > 0 && procUnits.every((u) => u.status === 'HALTED');
        const next = { ...prev, units, allHalted };
        persistNow(next);
        return next;
      });
    },
    [persistNow]
  );

  const handleSetUnitLoad = useCallback(
    (unitId: string, load: number) => {
      const clamped = Math.max(0.5, Math.min(1.2, Math.round(load * 20) / 20));
      setGameState((prev) => {
        const units = prev.units.map((u) =>
          u.id === unitId ? { ...u, operatingLoad: clamped } : u
        );
        const next = { ...prev, units };
        persistNow(next);
        return next;
      });
    },
    [persistNow]
  );

  const executeInitiateTurnaround = useCallback(
    (unitId: string) => {
      audio.unlock();
      const updated = initiateUnitTurnaround(stateRef.current, unitId);
      if (!updated) return;
      audio.playPlace();
      setGameState(updated);
      persistNow(updated);
    },
    [persistNow]
  );

  const requestInitiateTurnaround = useCallback((unitId: string) => {
    audio.unlock();
    audio.playClick();
    setPendingConfirm({ kind: 'turnaround', unitId });
  }, []);

  const executeUpgradeUnit = useCallback(
    (unitId: string) => {
      audio.unlock();
      const prevState = stateRef.current;
      const res = upgradeUnit(prevState, unitId);
      if (!res) return;
      const ach = evaluateAchievements(res.nextState);
      const milestoneRes = triggerMilestoneTutorialsIfCrossed(prevState.exp, ach.nextState);
      const finalState = milestoneRes.state;
      audio.playExpand();
      const target = finalState.units.find((u) => u.id === unitId);
      if (target) {
        const fp = getUnitFootprint(target.type, target.facing);
        popupsRef.current.push({
          id: popupSeqRef.current++,
          gx: target.gx + fp.width / 2,
          gy: target.gy + fp.height / 2,
          text: `LV ${res.newLevel} · +${res.expGained} EXP`,
          color: '#34d399',
          age: 0,
          maxAge: 1.6,
        });
      }
      setGameState(finalState);
      persistNow(finalState);
      if (ach.newlyUnlockedAchievements.length > 0) {
        enqueueAchievements(ach.newlyUnlockedAchievements);
      }
      const unlocked = getNewlyUnlockedUnits(
        prevState.exp,
        finalState.exp,
        finalState.lockDownstream
      );
      const leveledUpTo = getLevelUpNumber(prevState.exp, finalState.exp);
      const permit = getNewlyUnlockedLandPermit(prevState.exp, finalState.exp);
      notifyProgression(leveledUpTo, unlocked, permit, res.cashGrant);
    },
    [enqueueAchievements, notifyProgression, persistNow, triggerMilestoneTutorialsIfCrossed]
  );

  const handleStartResearch = useCallback(
    (techId: ResearchId) => {
      audio.unlock();
      const next = startResearch(stateRef.current, techId);
      if (!next) return;
      audio.playPlace();
      setGameState(next);
      persistNow(next);
    },
    [persistNow]
  );

  const handleUpdateAutoTurnaround = useCallback(
    (enabled: boolean, threshold: number) => {
      audio.unlock();
      const next = setAutoTurnaroundConfig(stateRef.current, enabled, threshold);
      setGameState(next);
      persistNow(next);
    },
    [persistNow]
  );

  const handleToggleEsd = useCallback(
    (enabled: boolean) => {
      audio.unlock();
      audio.playClick();
      const next = setEsdConfig(stateRef.current, enabled);
      setGameState(next);
      persistNow(next);
    },
    [persistNow]
  );

  const handleSelectBuildLab = useCallback(() => {
    audio.unlock();
    audio.playClick();
    setActiveTool('research_lab');
    setSelectedUnitId(null);
    setRightPanelOpen(false);
    setHoveredCanvasUnit(null);
  }, []);

  const handleSelectBuildingSkin = useCallback(
    (skinId: BuildingSkinId) => {
      audio.unlock();
      if (!isSkinUnlocked(stateRef.current, skinId)) return;
      audio.playClick();
      setGameState((prev) => {
        if (!isSkinUnlocked(prev, skinId) || prev.activeBuildingSkin === skinId) return prev;
        const next: GameState = { ...prev, activeBuildingSkin: skinId };
        persistNow(next);
        return next;
      });
    },
    [persistNow]
  );

  const requestUpgradeUnit = useCallback((unitId: string) => {
    audio.unlock();
    audio.playClick();
    setPendingConfirm({ kind: 'upgrade', unitId });
  }, []);

  const handleSetTankCommodity = useCallback(
    (unitId: string, commodity: CommodityId) => {
      audio.playClick();
      setGameState((prev) => {
        const units = prev.units.map((u) =>
          u.id === unitId
            ? {
                ...u,
                tankCommodity: commodity,
                tankStored: u.tankCommodity === commodity ? u.tankStored : 0,
              }
            : u
        );
        const pipes = computeAutoPipes(units, prev.gridSize);
        const next = { ...prev, units, pipes };
        persistNow(next);
        return next;
      });
    },
    [persistNow]
  );

  const handleSetTankMode = useCallback(
    (unitId: string, modeVal: TankMode) => {
      audio.playClick();
      setGameState((prev) => {
        const units = prev.units.map((u) =>
          u.id === unitId ? { ...u, tankMode: modeVal } : u
        );
        const next = { ...prev, units };
        persistNow(next);
        return next;
      });
    },
    [persistNow]
  );

  const executeDemolishUnit = useCallback(
    (unitId: string) => {
      audio.unlock();
      const res = demolishUnit(stateRef.current, unitId);
      if (!res) return;
      audio.playDemolish();
      const removed = stateRef.current.units.find((u) => u.id === unitId);
      if (removed) {
        const fp = getUnitFootprint(removed.type, removed.facing);
        popupsRef.current.push({
          id: popupSeqRef.current++,
          gx: removed.gx + fp.width / 2,
          gy: removed.gy + fp.height / 2,
          text: `+$${res.refund.toLocaleString()}`,
          color: '#fca5a5',
          age: 0,
          maxAge: 1.5,
        });
      }
      setGameState(res.nextState);
      if (selectedUnitIdRef.current === unitId) {
        setSelectedUnitId(null);
        setRightPanelOpen(false);
      }
      persistNow(res.nextState);
    },
    [persistNow]
  );

  const requestDemolishUnit = useCallback((unitId: string) => {
    audio.unlock();
    audio.playClick();
    setPendingConfirm({ kind: 'demolish', unitId });
  }, []);

  const handleConfirmPendingAction = useCallback(() => {
    const action = pendingConfirmRef.current;
    if (!action) return;
    setPendingConfirm(null);
    if (action.kind === 'expand') {
      executeExpandPad();
    } else if (action.kind === 'turnaround') {
      executeInitiateTurnaround(action.unitId);
    } else if (action.kind === 'upgrade') {
      executeUpgradeUnit(action.unitId);
    } else if (action.kind === 'demolish') {
      executeDemolishUnit(action.unitId);
    }
  }, [executeDemolishUnit, executeExpandPad, executeInitiateTurnaround, executeUpgradeUnit]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (modeRef.current !== 'PLAYING') return;

      if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        handleManualSave();
        return;
      }

      if (e.key === 'Escape') {
        if (showExitConfirmRef.current) {
          handleCancelExitToTitle();
          return;
        }
        if (pendingConfirmRef.current) {
          setPendingConfirm(null);
          return;
        }
        if (showAchievementsRef.current) {
          setShowAchievements(false);
          return;
        }
        if (showResearchRef.current) {
          setShowResearch(false);
          return;
        }
        if (showEncyclopediaRef.current) {
          setShowEncyclopedia(false);
          return;
        }
        if (showLevelModalRef.current) {
          setShowLevelModal(false);
          return;
        }
        if (milestoneQueueRef.current.length > 0) {
          handleAcknowledgeMilestone();
          return;
        }
        if (replayingMilestoneIdRef.current) {
          setReplayingMilestoneId(null);
          replayingMilestoneIdRef.current = null;
          return;
        }
        if (pendingPlacementRef.current) {
          handleCancelPendingPlacement();
          return;
        }
        setActiveTool(null);
        setSelectedUnitId(null);
        setRightPanelOpen(false);
        return;
      }

      if (
        showExitConfirmRef.current ||
        pendingConfirmRef.current ||
        showLevelModalRef.current ||
        showEncyclopediaRef.current ||
        showResearchRef.current ||
        showAchievementsRef.current
      ) {
        return;
      }

      if (pendingPlacementRef.current) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleConfirmPendingPlacement();
          return;
        }
        if (e.key === 'r' || e.key === 'R') {
          e.preventDefault();
          handleRotatePendingPlacement();
          return;
        }
      }

      if (e.key === 'q' || e.key === 'Q') {
        e.preventDefault();
        handleRotateCCW();
      } else if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        handleRotateCW();
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (pausedForTutorialSpeedRef.current !== null) {
          pausedForTutorialSpeedRef.current = null;
          setPausedForTutorialSpeed(null);
        }
        setSpeed((s) => (s === 0 ? 1 : 0));
      } else if (e.key === '1') {
        if (pausedForTutorialSpeedRef.current !== null) {
          pausedForTutorialSpeedRef.current = null;
          setPausedForTutorialSpeed(null);
        }
        setSpeed(1);
      } else if (e.key === '2') {
        if (pausedForTutorialSpeedRef.current !== null) {
          pausedForTutorialSpeedRef.current = null;
          setPausedForTutorialSpeed(null);
        }
        setSpeed(2);
      } else if (e.key === '3') {
        if (pausedForTutorialSpeedRef.current !== null) {
          pausedForTutorialSpeedRef.current = null;
          setPausedForTutorialSpeed(null);
        }
        setSpeed(4);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleAcknowledgeMilestone,
    handleCancelExitToTitle,
    handleCancelPendingPlacement,
    handleConfirmPendingPlacement,
    handleManualSave,
    handleRotateCCW,
    handleRotateCW,
    handleRotatePendingPlacement,
  ]);

  // 60fps Canvas Render & Fixed-Timestep Simulation Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      const canvas = canvasRef.current;
      const container = containerRef.current;
      const renderer = rendererRef.current;

      if (canvas && container && renderer) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cssW = container.clientWidth;
        const cssH = container.clientHeight;
        const targetW = Math.max(1, Math.floor(cssW * dpr));
        const targetH = Math.max(1, Math.floor(cssH * dpr));
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          if (modeRef.current === 'TITLE') {
            const center = rotToWorld(stateRef.current.gridSize / 2, stateRef.current.gridSize / 2);
            cameraRef.current.x = center.wx - 110 + Math.sin(now * 0.00025) * 48;
            cameraRef.current.y = center.wy - 10 + Math.cos(now * 0.00018) * 26;
            cameraRef.current.zoom = 1.05;
          }

          const enqueueHourlyUnitPopups = (units: PlacedUnit[], unitPopups: HourlyUnitPopup[]) => {
            if (unitPopups.length === 0) return;
            for (const p of unitPopups) {
              const u = units.find((x) => x.id === p.unitId);
              if (!u) continue;
              const fp = getUnitFootprint(u.type, u.facing);
              const gx = u.gx + fp.width / 2;
              const gy = u.gy + fp.height / 2;
              if (p.cashDelta > 0) {
                popupsRef.current.push({
                  id: popupSeqRef.current++,
                  gx,
                  gy,
                  text: `+$${p.cashDelta.toLocaleString()}`,
                  color: '#34d399',
                  age: 0,
                  maxAge: 1.25,
                  offsetY: 0,
                });
              }
              if (p.expDelta > 0) {
                popupsRef.current.push({
                  id: popupSeqRef.current++,
                  gx,
                  gy,
                  text: `+${p.expDelta.toLocaleString()} EXP`,
                  color: '#38bdf8',
                  age: 0,
                  maxAge: 1.35,
                  offsetY: p.cashDelta > 0 ? 15 : 0,
                });
              }
              if (p.rpDelta > 0) {
                popupsRef.current.push({
                  id: popupSeqRef.current++,
                  gx,
                  gy,
                  text: `+${p.rpDelta.toLocaleString()} RP`,
                  color: '#22d3ee',
                  age: 0,
                  maxAge: 1.35,
                  offsetY: 0,
                });
              }
            }
            if (popupsRef.current.length > 28) {
              popupsRef.current.splice(0, popupsRef.current.length - 28);
            }
          };

          if (modeRef.current === 'PLAYING' && speedRef.current > 0) {
            simAccumMsRef.current += dt * 1000 * speedRef.current;
            let stateStepped = false;
            while (simAccumMsRef.current >= HOUR_DURATION_MS_1X) {
              simAccumMsRef.current -= HOUR_DURATION_MS_1X;
              stateStepped = true;

              if (stateRef.current.intraday.hour < 23) {
                // Hourly Cash + EXP + RP settlement (Current input/output ÷ 24); no mid-day bankruptcy
                const prevHourExp = stateRef.current.exp;
                const hourRes = simulateOneHour(stateRef.current);
                const milestoneRes =
                  hourRes.expDelta > 0
                    ? triggerMilestoneTutorialsIfCrossed(prevHourExp, hourRes.nextState)
                    : { state: hourRes.nextState, triggered: false };
                stateRef.current = milestoneRes.state;
                setGameState(milestoneRes.state);

                if (
                  hourRes.leveledUpTo !== null ||
                  hourRes.newlyUnlocked.length > 0 ||
                  hourRes.newlyUnlockedPermit !== null ||
                  hourRes.cashGrant > 0
                ) {
                  notifyProgression(
                    hourRes.leveledUpTo,
                    hourRes.newlyUnlocked,
                    hourRes.newlyUnlockedPermit,
                    hourRes.cashGrant
                  );
                }

                enqueueHourlyUnitPopups(milestoneRes.state.units, hourRes.unitPopups);

                if (milestoneRes.triggered) {
                  simAccumMsRef.current = 0;
                  break;
                }
                continue;
              }

              // 24:00 midnight close: final 24th-hour cash/EXP/RP slice + full daily plant simulation
              const prevDayExp = stateRef.current.exp;
              const { nextState: rawNextState, events } = simulateOneDay(stateRef.current);
              const milestoneRes = events.bankrupt
                ? { state: rawNextState, triggered: false }
                : triggerMilestoneTutorialsIfCrossed(prevDayExp, rawNextState);
              let nextState = milestoneRes.state;
              let disasterTutorialTriggered = false;

              const tr = TRANSLATIONS[languageRef.current];

              // Dynamic Disaster Event handling (first-time spotlight tutorial, resolved, escalated)
              if (!events.bankrupt && events.disasterEvent) {
                if (events.disasterEvent.kind === 'spawned') {
                  audio.playTurnaroundAlarm();
                  const affected = nextState.units.find(
                    (u) => u.id === events.disasterEvent!.unitId
                  );
                  if (affected) {
                    const fp = getUnitFootprint(affected.type, affected.facing);
                    const rot = footprintToRotated(
                      affected.gx,
                      affected.gy,
                      fp.width,
                      fp.height,
                      nextState.gridSize,
                      rotationRef.current
                    );
                    const c = rotToWorld(rot.minRx + rot.rotW / 2, rot.minRy + rot.rotH / 2);
                    cameraRef.current.x = c.wx;
                    cameraRef.current.y = c.wy - 10;
                  }
                  if (!nextState.seenMilestoneTutorials.includes('disaster_response')) {
                    nextState = markMilestoneTutorialsSeen(nextState, ['disaster_response']);
                    setMilestoneQueue((prev) => {
                      const merged = prev.includes('disaster_response')
                        ? prev
                        : ['disaster_response' as MilestoneTutorialId, ...prev];
                      milestoneQueueRef.current = merged;
                      return merged;
                    });
                    setReplayingMilestoneId(null);
                    replayingMilestoneIdRef.current = null;
                    if (speedRef.current > 0) {
                      if (pausedForTutorialSpeedRef.current === null) {
                        pausedForTutorialSpeedRef.current = speedRef.current;
                        setPausedForTutorialSpeed(speedRef.current);
                      }
                      speedRef.current = 0;
                      setSpeed(0);
                    }
                    disasterTutorialTriggered = true;
                  }
                } else if (events.disasterEvent.kind === 'resolved') {
                  audio.playExportChime();
                  showOperationalToast(
                    'disaster_resolved',
                    tr.disasterResolvedToast,
                    tr.disasterKinds[events.disasterEvent.disasterKind].name
                  );
                } else if (events.disasterEvent.kind === 'escalated') {
                  audio.playTurnaroundAlarm();
                  showOperationalToast(
                    'disaster_escalated',
                    tr.disasterEscalatedToast,
                    `${tr.disasterKinds[events.disasterEvent.disasterKind].name} · -$${(events.disasterEvent.fine ?? 0).toLocaleString()}`
                  );
                }
              }

              stateRef.current = nextState;
              setGameState(nextState);

              if (nextState.lastReport.netCashflow > 0 && !profitAchievedRef.current) {
                profitAchievedRef.current = true;
                setProfitAchieved(true);
                audio.playExportChime();
              }

              if (
                events.leveledUpTo !== null ||
                events.newlyUnlocked.length > 0 ||
                events.newlyUnlockedPermit !== null ||
                events.cashGrant > 0
              ) {
                notifyProgression(
                  events.leveledUpTo,
                  events.newlyUnlocked,
                  events.newlyUnlockedPermit,
                  events.cashGrant
                );
              }

              if (events.newlyUnlockedAchievements.length > 0) {
                enqueueAchievements(events.newlyUnlockedAchievements);
              }

              if (events.completedResearch) {
                const techCopy = tr.researchTechs[events.completedResearch];
                const unlockedUnitSuffix = events.researchUnlockedUnit
                  ? ` · ${tr.units[events.researchUnlockedUnit].name}`
                  : '';
                audio.playExpand();
                showOperationalToast(
                  'research',
                  tr.researchCompletedToastTitle,
                  `${techCopy.name} — ${techCopy.effectSummary}${unlockedUnitSuffix}`
                );
              } else if (events.epaEvent) {
                if (events.epaEvent.kind === 'critical') {
                  audio.playTurnaroundAlarm();
                  showOperationalToast(
                    'epa_critical',
                    tr.epaCriticalFineToast,
                    `-$${events.epaEvent.fine.toLocaleString()} (100% → ${Math.round(nextState.epa.carbonGauge)}%)`
                  );
                } else if (events.epaEvent.kind === 'audit_fine') {
                  audio.playFlareAlert();
                  showOperationalToast(
                    'epa_fine',
                    tr.epaAuditFineToast,
                    `-$${events.epaEvent.fine.toLocaleString()} (${tr.epaGaugeLabel} ${Math.round(nextState.epa.carbonGauge)}%)`
                  );
                } else if (events.epaEvent.kind === 'audit_pass') {
                  audio.playExportChime();
                  showOperationalToast(
                    'epa_clean',
                    tr.epaAuditPassedToast,
                    `${tr.epaGaugeLabel} ${Math.round(nextState.epa.carbonGauge)}%`
                  );
                }
              } else if (events.esdHaltsTriggered > 0) {
                audio.playFlareAlert();
                showOperationalToast(
                  'esd',
                  tr.esdTriggeredToast,
                  `${events.esdHaltsTriggered}×`
                );
              } else if (events.autoTurnaroundsTriggered > 0) {
                audio.playPlace();
                showOperationalToast(
                  'auto_turnaround',
                  tr.autoTurnaroundTriggeredToast,
                  `${events.autoTurnaroundsTriggered}×`
                );
              }

              enqueueHourlyUnitPopups(nextState.units, events.unitPopups);

              if (events.bankrupt) {
                audio.playBankrupt();
                setMode('BANKRUPT');
                setSpeed(0);
                setHasUnsavedChanges(true);
                setJustSaved(false);
                break;
              } else {
                if (events.newHardTurnaround) {
                  audio.playTurnaroundAlarm();
                } else if (events.flared) {
                  audio.playFlareAlert();
                } else if (events.exportedProfit && nextState.day % 2 === 0) {
                  audio.playExportChime();
                }
                setHasUnsavedChanges(true);
                setJustSaved(false);
                if (milestoneRes.triggered || disasterTutorialTriggered) {
                  simAccumMsRef.current = 0;
                  break;
                }
              }
            }

            if (stateStepped || now - lastProgressSyncRef.current >= 100) {
              lastProgressSyncRef.current = now;
              const curHour = stateRef.current.intraday.hour;
              const fracHour = Math.min(0.999, Math.max(0, simAccumMsRef.current / HOUR_DURATION_MS_1X));
              setDayProgress(Math.min(0.999, Math.max(0, (curHour + fracHour) / 24)));
            }
          }

          renderer.updateParticles(
            dt,
            stateRef.current,
            modeRef.current === 'PLAYING' && speedRef.current === 0
          );
          for (let i = popupsRef.current.length - 1; i >= 0; i--) {
            popupsRef.current[i].age += dt;
            if (popupsRef.current[i].age >= popupsRef.current[i].maxAge) {
              popupsRef.current.splice(i, 1);
            }
          }

          renderer.render(ctx, cssW, cssH, {
            state: stateRef.current,
            camera: cameraRef.current,
            rotation: rotationRef.current,
            selectedUnitId: selectedUnitIdRef.current,
            activeTool: modeRef.current === 'PLAYING' ? activeToolRef.current : null,
            hoverTile: modeRef.current === 'PLAYING' ? hoverTileRef.current : null,
            pendingPlacement: modeRef.current === 'PLAYING' ? pendingPlacementRef.current : null,
            timeSec: now / 1000,
            isTitleDemo: modeRef.current === 'TITLE',
            popups: popupsRef.current,
            flareLabel: TRANSLATIONS[languageRef.current].flareStackLabel,
          });

          // Notify readiness gates that a real isometric canvas frame has painted
          canvasFrameSeqRef.current += 1;
          if (!firstFrameNotifiedRef.current) {
            firstFrameNotifiedRef.current = true;
            onFirstCanvasFrame();
          }
          if (
            canvasFrameWaiterRef.current &&
            canvasFrameSeqRef.current >= canvasFrameWaiterRef.current.target
          ) {
            const resolveWaiter = canvasFrameWaiterRef.current.resolve;
            canvasFrameWaiterRef.current = null;
            resolveWaiter();
          }

          // Sync 60fps screen-anchored floating placement confirmation bar
          if (placementBarRef.current && pendingPlacementRef.current && modeRef.current === 'PLAYING') {
            const pp = pendingPlacementRef.current;
            const fp = getUnitFootprint(pp.type, pp.facing);
            const pt = gridFootprintToScreen(
              pp.gx,
              pp.gy,
              fp.width,
              fp.height,
              stateRef.current.gridSize,
              rotationRef.current,
              cameraRef.current,
              cssW,
              cssH
            );
            const px = Math.max(104, Math.min(cssW - 104, pt.x));
            const py = Math.max(46, Math.min(cssH - 64, pt.bottomY + 10));
            placementBarRef.current.style.transform = `translate3d(${Math.round(px)}px, ${Math.round(py)}px, 0) translate(-50%, 0)`;
          }

          // Sync 60fps screen-anchored floating disaster dispatch chip
          const activeDisaster = stateRef.current.disaster?.active;
          if (disasterChipRef.current && activeDisaster && modeRef.current === 'PLAYING') {
            const du = stateRef.current.units.find((u) => u.id === activeDisaster.unitId);
            if (du) {
              const fp = getUnitFootprint(du.type, du.facing);
              const pt = gridFootprintToScreen(
                du.gx,
                du.gy,
                fp.width,
                fp.height,
                stateRef.current.gridSize,
                rotationRef.current,
                cameraRef.current,
                cssW,
                cssH
              );
              const px = Math.max(92, Math.min(cssW - 92, pt.x));
              const py = Math.max(42, Math.min(cssH - 48, pt.topY - 46 * cameraRef.current.zoom));
              disasterChipRef.current.style.transform = `translate3d(${Math.round(px)}px, ${Math.round(py)}px, 0) translate(-50%, -100%)`;
            }
          }
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [
    enqueueAchievements,
    notifyProgression,
    onFirstCanvasFrame,
    showOperationalToast,
    triggerMilestoneTutorialsIfCrossed,
  ]);

  // Pointer interaction state
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    button: number;
    startX: number;
    startY: number;
    camStartX: number;
    camStartY: number;
  }>({
    active: false,
    moved: false,
    button: 0,
    startX: 0,
    startY: 0,
    camStartX: 0,
    camStartY: 0,
  });

  const updateHoverTileFromEvent = useCallback((clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) return null;
    const rect = container.getBoundingClientRect();
    const cx = clientX - rect.left;
    const cy = clientY - rect.top;
    const tile = screenToGrid(
      cx,
      cy,
      rect.width,
      rect.height,
      cameraRef.current,
      stateRef.current.gridSize,
      rotationRef.current
    );
    const inBounds =
      tile.gx >= 0 &&
      tile.gy >= 0 &&
      tile.gx < stateRef.current.gridSize &&
      tile.gy < stateRef.current.gridSize;
    hoverTileRef.current = inBounds ? tile : null;

    if (inBounds && activeToolRef.current && activeToolRef.current !== 'demolish') {
      const pp = pendingPlacementRef.current;
      const facing: Rotation = pp && pp.type === activeToolRef.current ? pp.facing : 0;
      const check = canPlaceUnit(stateRef.current, activeToolRef.current, tile.gx, tile.gy, facing);
      const tr = TRANSLATIONS[languageRef.current];
      if (!check.ok) {
        if (check.reason === 'locked') {
          setHoverFeedback(tr.unitLockedReason);
        } else if (check.reason === 'prereq' && check.missingPrereqs?.length) {
          setHoverFeedback(
            `${tr.prereqBlockedHint}: ${check.missingPrereqs.map((id) => tr.units[id].short).join(', ')}`
          );
        } else if (check.reason === 'funds') {
          setHoverFeedback(tr.insufficientFunds);
        } else {
          setHoverFeedback(tr.blockedTile);
        }
      } else {
        setHoverFeedback(
          pp
            ? `${tr.placementHintReady} (${tile.gx}, ${tile.gy})`
            : `${tr.placementHintClickToDrop} (${tile.gx}, ${tile.gy})`
        );
      }
      setHoveredCanvasUnit(null);
    } else if (inBounds && activeToolRef.current === 'demolish') {
      setHoverFeedback(TRANSLATIONS[languageRef.current].clickToDemolish);
      setHoveredCanvasUnit(null);
    } else {
      setHoverFeedback(null);
      if (inBounds && !dragRef.current.moved) {
        const hit = stateRef.current.units.find((u) => {
          const fp = getUnitFootprint(u.type, u.facing);
          return (
            tile.gx >= u.gx &&
            tile.gx < u.gx + fp.width &&
            tile.gy >= u.gy &&
            tile.gy < u.gy + fp.height
          );
        });
        if (hit) {
          setHoveredCanvasUnit({
            unitId: hit.id,
            x: cx,
            y: cy,
            w: rect.width,
            h: rect.height,
          });
        } else {
          setHoveredCanvasUnit(null);
        }
      } else {
        setHoveredCanvasUnit(null);
      }
    }
    return hoverTileRef.current;
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (modeRef.current !== 'PLAYING') return;
    audio.unlock();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      moved: false,
      button: e.button,
      startX: e.clientX,
      startY: e.clientY,
      camStartX: cameraRef.current.x,
      camStartY: cameraRef.current.y,
    };
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (modeRef.current !== 'PLAYING') return;
      const d = dragRef.current;
      if (d.active) {
        const dx = e.clientX - d.startX;
        const dy = e.clientY - d.startY;
        if (Math.hypot(dx, dy) > 5) {
          d.moved = true;
          setHoveredCanvasUnit(null);
        }
        if (d.moved) {
          cameraRef.current.x = d.camStartX - dx / cameraRef.current.zoom;
          cameraRef.current.y = d.camStartY - dy / cameraRef.current.zoom;
        }
      }
      updateHoverTileFromEvent(e.clientX, e.clientY);
    },
    [updateHoverTileFromEvent]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (modeRef.current !== 'PLAYING') return;
      const d = dragRef.current;
      d.active = false;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }

      if (d.button === 2 && !d.moved) {
        pendingPlacementRef.current = null;
        setPendingPlacement(null);
        setActiveTool(null);
        return;
      }

      if (d.moved || d.button !== 0) return;

      const tile = updateHoverTileFromEvent(e.clientX, e.clientY);
      if (!tile) {
        if (!activeToolRef.current) {
          setSelectedUnitId(null);
          setRightPanelOpen(false);
        }
        return;
      }

      const tool = activeToolRef.current;
      const curState = stateRef.current;

      const hitUnit = curState.units.find((u) => {
        const fp = getUnitFootprint(u.type, u.facing);
        return (
          tile.gx >= u.gx &&
          tile.gx < u.gx + fp.width &&
          tile.gy >= u.gy &&
          tile.gy < u.gy + fp.height
        );
      });

      if (tool === 'demolish') {
        if (hitUnit) {
          requestDemolishUnit(hitUnit.id);
        }
        return;
      }

      // Drop or relocate on-canvas placement confirmation preview for ALL buildable items
      if (tool) {
        audio.playClick();
        setPendingPlacement((prev) => {
          const next: PendingPlacementPreview = {
            type: tool,
            gx: tile.gx,
            gy: tile.gy,
            facing: prev && prev.type === tool ? prev.facing : 0,
          };
          pendingPlacementRef.current = next;
          return next;
        });
        return;
      }

      if (hitUnit) {
        audio.playClick();
        setSelectedUnitId(hitUnit.id);
        setRightTab('inspector');
        setRightPanelOpen(true);
      } else {
        setSelectedUnitId(null);
        setRightPanelOpen(false);
      }
    },
    [requestDemolishUnit, updateHoverTileFromEvent]
  );

  const handleWheel = useCallback((e: React.WheelEvent<HTMLCanvasElement>) => {
    if (modeRef.current !== 'PLAYING') return;
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;

    const cam = cameraRef.current;
    const beforeWx = (cx - rect.width / 2) / cam.zoom + cam.x;
    const beforeWy = (cy - rect.height / 2) / cam.zoom + cam.y;

    const zoomFactor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
    const nextZoom = Math.max(0.5, Math.min(2.5, cam.zoom * zoomFactor));
    cam.zoom = nextZoom;

    cam.x = beforeWx - (cx - rect.width / 2) / nextZoom;
    cam.y = beforeWy - (cy - rect.height / 2) / nextZoom;
    setZoomDisplay(Math.round(nextZoom * 100));
  }, []);

  const selectedUnit = useMemo(
    () => gameState.units.find((u) => u.id === selectedUnitId) ?? null,
    [gameState.units, selectedUnitId]
  );

  const hoveredUnitObj = useMemo(
    () =>
      hoveredCanvasUnit
        ? gameState.units.find((u) => u.id === hoveredCanvasUnit.unitId) ?? null
        : null,
    [gameState.units, hoveredCanvasUnit]
  );

  const tutorialProgress = useMemo(
    () => computeLiveTutorialProgress(gameState, speed, profitAchieved),
    [gameState, speed, profitAchieved]
  );

  const nextExpansion = useMemo(() => getNextLandExpansionInfo(gameState), [gameState]);

  const liveOperatingFlow = useMemo(
    () => evaluateCurrentDailyOperatingFlow(gameState),
    [gameState]
  );

  const pendingPlacementCheck = useMemo(
    () =>
      pendingPlacement
        ? canPlaceUnit(
            gameState,
            pendingPlacement.type,
            pendingPlacement.gx,
            pendingPlacement.gy,
            pendingPlacement.facing
          )
        : null,
    [gameState, pendingPlacement]
  );

  const activeMilestoneId = milestoneQueue[0] ?? replayingMilestoneId;

  const dockHighlightedUnitId: UnitTypeId | null = useMemo(() => {
    if (mode !== 'PLAYING') return null;
    if (activeMilestoneId === 'first_accessories') return 'assembly_point';
    if (activeMilestoneId === 'green_tech') return 'solar_grid';
    if (showTutorial && !activeMilestoneId && guideTab === 'startup') {
      return tutorialProgress.targetUnitId;
    }
    return null;
  }, [activeMilestoneId, guideTab, mode, showTutorial, tutorialProgress.targetUnitId]);

  return (
    <div className="w-screen h-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden select-none">
      {/* Top Control Bar & Level-Gated Commodity Ticker */}
      {mode !== 'TITLE' && (
        <>
          <TopBar
            t={t}
            state={gameState}
            speed={speed}
            muted={muted}
            language={language}
            activeSaveSlot={activeSaveSlot}
            hasUnsavedChanges={hasUnsavedChanges}
            justSaved={justSaved}
            onSaveGame={handleManualSave}
            onSetSpeed={handleSetSpeed}
            onToggleMute={handleToggleMute}
            onChangeLanguage={handleChangeLanguage}
            onOpenMenu={handleRequestReturnToTitle}
            onOpenTutorial={handleOpenTutorial}
            dayProgress={dayProgress}
            onOpenEncyclopedia={() => handleOpenEncyclopedia()}
            onOpenResearch={handleOpenResearch}
            highlightPlayButton={
              mode === 'PLAYING' &&
              showTutorial &&
              milestoneQueue.length === 0 &&
              replayingMilestoneId === null &&
              guideTab === 'startup' &&
              tutorialProgress.highlightPlay
            }
          />
          <TickerAndAlerts
            t={t}
            state={gameState}
            onSelectHardTurnaroundUnit={(uid) => {
              setSelectedUnitId(uid);
              setRightTab('inspector');
              setRightPanelOpen(true);
              focusCameraOnUnit(uid);
              audio.playClick();
            }}
            onDispatchDisaster={handleDispatchDisaster}
            onShutdownDisaster={handleShutdownDisaster}
            onFocusDisasterUnit={(uid) => {
              audio.playClick();
              setSelectedUnitId(uid);
              setRightTab('inspector');
              setRightPanelOpen(true);
              focusCameraOnUnit(uid);
            }}
            onOpenMarket={() => {
              audio.unlock();
              audio.playClick();
              dismissSpotlightIfMatching(['live_market', 'market_events']);
              setRightTab('market');
              setRightPanelOpen(true);
            }}
            onEpaGaugeClick={() => {
              audio.unlock();
              audio.playClick();
              dismissSpotlightIfMatching(['epa_regulation']);
            }}
          />
        </>
      )}

      {/* Main Playfield Row */}
      <div className="flex-1 flex min-h-0 relative">
        <main ref={containerRef} className="flex-1 relative min-w-0 min-h-0 overflow-hidden">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={() => {
              hoverTileRef.current = null;
              setHoverFeedback(null);
              setHoveredCanvasUnit(null);
            }}
            onWheel={handleWheel}
            onContextMenu={(e) => e.preventDefault()}
            className={`w-full h-full block pixelated ${
              activeTool === 'demolish'
                ? 'cursor-crosshair'
                : activeTool
                  ? 'cursor-cell'
                  : 'cursor-grab active:cursor-grabbing'
            }`}
          />

          {/* Compact Floating Market Edge Button when Right Sidebar is Auto-Hidden */}
          {mode === 'PLAYING' && !rightPanelOpen && (
            <button
              type="button"
              data-tutorial-target="market-button"
              onClick={() => {
                audio.unlock();
                audio.playClick();
                dismissSpotlightIfMatching(['live_market', 'market_events']);
                setRightTab('market');
                setRightPanelOpen(true);
              }}
              title={t.tabMarket}
              className="absolute top-3 right-3 z-30 px-2.5 py-1.5 bg-slate-950/90 hover:bg-slate-900 border border-slate-700 hover:border-amber-400 text-xs font-mono font-semibold text-slate-200 hover:text-amber-300 shadow-lg transition-colors cursor-pointer"
            >
              {t.tabMarket}
            </button>
          )}

          {/* Top-Left Canvas Overlay: Collapsible Level / Utilities / Trophies Strip */}
          {mode === 'PLAYING' && (
            <div className="absolute top-3 left-3 z-30 flex flex-col items-start gap-2 pointer-events-none">
              <LevelStatusOverlay
                t={t}
                state={gameState}
                language={language}
                onOpenLevelModal={() => handleOpenRoadmap()}
                onOpenAchievements={handleOpenAchievements}
              />
            </div>
          )}

          {/* On-Canvas Floating Placement Confirmation Bar: Confirm (Green ✓), Rotate (Yellow ↻), Cancel (Red ✕) */}
          {mode === 'PLAYING' && pendingPlacement && pendingPlacementCheck && (
            <div
              ref={placementBarRef}
              style={{ top: 0, left: 0 }}
              className="absolute z-[35] pointer-events-auto flex flex-col items-center gap-1"
            >
              <div className="flex items-center gap-1.5 bg-slate-950/95 border border-slate-600 shadow-2xl px-2 py-1">
                <span className="font-display font-bold text-[11px] text-slate-100 whitespace-nowrap">
                  {t.units[pendingPlacement.type].short}
                </span>
                <span className="font-mono text-[10px] font-bold tabular-nums whitespace-nowrap text-amber-300">
                  {UNITS[pendingPlacement.type].capEx === 0 &&
                  UNITS[pendingPlacement.type].requiredAchievement
                    ? t.monumentFreeBadge
                    : `$${UNITS[pendingPlacement.type].capEx.toLocaleString()}`}
                </span>
                <span className="font-mono text-[10px] text-slate-400 tabular-nums whitespace-nowrap">
                  {(() => {
                    const fp = getUnitFootprint(pendingPlacement.type, pendingPlacement.facing);
                    return `${fp.width}×${fp.height}`;
                  })()}
                </span>
                {UNITS[pendingPlacement.type].kind === 'building' && (() => {
                  const count = getUnitsAffectedByAccessory(
                    {
                      type: pendingPlacement.type,
                      gx: pendingPlacement.gx,
                      gy: pendingPlacement.gy,
                      facing: pendingPlacement.facing,
                      level: 1,
                    },
                    gameState.units
                  ).length;
                  return (
                    <span
                      className={`font-mono text-[10px] font-bold tabular-nums whitespace-nowrap pl-1 border-l border-slate-700 ${
                        count > 0 ? 'text-sky-300' : 'text-amber-400'
                      }`}
                    >
                      {count > 0 ? `${count} ${t.unitsInRangeLabel}` : t.noUnitsInRangeLabel}
                    </span>
                  );
                })()}
              </div>

              <div className="flex items-center gap-1 bg-slate-950/95 border border-slate-600 shadow-2xl p-1">
                <button
                  type="button"
                  onClick={handleConfirmPendingPlacement}
                  disabled={!pendingPlacementCheck.ok}
                  title={t.placementConfirm}
                  aria-label={t.placementConfirm}
                  className={`flex items-center justify-center w-9 h-8 border transition-colors ${
                    pendingPlacementCheck.ok
                      ? 'bg-emerald-500 hover:bg-emerald-400 border-emerald-300 text-slate-950 cursor-pointer'
                      : 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Check className="w-5 h-5 stroke-[2.8]" />
                </button>
                <button
                  type="button"
                  onClick={handleRotatePendingPlacement}
                  title={t.placementRotate}
                  aria-label={t.placementRotate}
                  className="flex items-center justify-center w-9 h-8 bg-amber-400 hover:bg-amber-300 border border-amber-200 text-slate-950 transition-colors cursor-pointer"
                >
                  <RotateCw className="w-4 h-4 stroke-[2.6]" />
                </button>
                <button
                  type="button"
                  onClick={handleCancelPendingPlacement}
                  title={t.placementCancel}
                  aria-label={t.placementCancel}
                  className="flex items-center justify-center w-9 h-8 bg-rose-500 hover:bg-rose-400 border border-rose-300 text-slate-950 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5 stroke-[2.8]" />
                </button>
              </div>
            </div>
          )}

          {/* On-Canvas Floating Disaster Response Chip anchored above stricken unit */}
          {mode === 'PLAYING' && gameState.disaster?.active && (() => {
            const ad = gameState.disaster.active;
            return (
              <div
                ref={disasterChipRef}
                style={{ top: 0, left: 0 }}
                className="absolute z-30 pointer-events-auto"
              >
                {ad.status === 'ACTIVE' ? (
                  <div className="flex items-center gap-1 shadow-2xl">
                    <button
                      type="button"
                      onClick={handleShutdownDisaster}
                      title={t.disasterShutdownBtn}
                      className="px-2 py-1 bg-amber-500 hover:bg-amber-400 border-2 border-amber-200 text-slate-950 font-mono text-[11px] font-bold whitespace-nowrap cursor-pointer"
                    >
                      ESD
                    </button>
                    <button
                      type="button"
                      onClick={handleDispatchDisaster}
                      className="flex items-center gap-1.5 px-2.5 py-1 bg-rose-600 hover:bg-rose-500 border-2 border-amber-300 text-white font-mono text-[11px] font-bold whitespace-nowrap cursor-pointer tabular-nums"
                    >
                      <span>
                        {t.disasterCanvasChipDispatch} ${ad.dispatchCost.toLocaleString()}
                      </span>
                      <span className="text-amber-200">· {ad.daysUntilEscalate}d</span>
                    </button>
                  </div>
                ) : ad.status === 'SHUTDOWN' ? (
                  <button
                    type="button"
                    onClick={handleDispatchDisaster}
                    className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-950/95 hover:bg-amber-900 border-2 border-amber-400 text-amber-200 shadow-2xl font-mono text-[11px] font-bold whitespace-nowrap cursor-pointer tabular-nums"
                  >
                    <span>{t.disasterCanvasChipShutdown}</span>
                    <span className="text-white">
                      · {t.disasterCanvasChipDispatch} ${ad.dispatchCost.toLocaleString()}
                    </span>
                  </button>
                ) : (
                  <div className="px-2.5 py-1 bg-sky-950/95 border border-sky-400 text-sky-200 shadow-xl font-mono text-[11px] font-bold whitespace-nowrap tabular-nums">
                    {t.disasterCanvasChipRepairing} · {ad.repairDaysLeft}d
                  </div>
                )}
              </div>
            );
          })()}

          {/* Level-Up & Unlock Toast Banner */}
          {mode === 'PLAYING' && levelToast && (
            <button
              type="button"
              onClick={() => {
                audio.playClick();
                const targetEra = levelToast.level ? getEraForLevel(levelToast.level) : undefined;
                setLevelToast(null);
                handleOpenRoadmap(targetEra);
              }}
              className="absolute top-3 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 bg-slate-950/95 border border-emerald-400 shadow-2xl text-left pointer-events-auto cursor-pointer hover:bg-slate-900 transition-colors"
            >
              <div className="font-display font-bold text-xs tracking-wide text-emerald-300">
                {levelToast.level
                  ? `${t.levelUpToastTitle} · ${t.levelShort} ${levelToast.level} — ${getLevelRankTitle(levelToast.level, language)}`
                  : t.industryUnlockedTitle}
              </div>
              {levelToast.units.length > 0 && (
                <div className="text-xs font-semibold text-slate-100 mt-0.5">
                  {levelToast.units.map((id) => t.units[id].short).join(' + ')}
                </div>
              )}
              {levelToast.permit && (
                <div className="font-mono text-[11px] text-amber-300 mt-0.5">
                  {t.landPermitUnlockedToast}: {levelToast.permit.targetGridSize}×
                  {levelToast.permit.targetGridSize}
                </div>
              )}
              {levelToast.cashGrant > 0 && (
                <div className="font-mono text-[11px] text-emerald-400 mt-0.5 tabular-nums">
                  {t.cashGrantToast}: +${levelToast.cashGrant.toLocaleString()}
                </div>
              )}
            </button>
          )}

          {/* Queued Achievement Pop-Up Reward Notification */}
          {mode === 'PLAYING' && achievementQueue.length > 0 && (() => {
            const achId = achievementQueue[0];
            const achDef = ACHIEVEMENTS[achId];
            const achCopy = t.achievements[achId];
            const extraQueued = achievementQueue.length - 1;
            return (
              <div className="absolute top-14 right-3 z-40 w-[300px] max-w-[calc(100vw-24px)] bg-slate-950/96 border-2 border-yellow-400/85 shadow-2xl pointer-events-auto">
                <div className="flex items-start gap-2.5 p-3">
                  <button
                    type="button"
                    onClick={() => {
                      audio.playClick();
                      setAchievementQueue((prev) => prev.slice(1));
                      setShowAchievements(true);
                    }}
                    className="text-left min-w-0 flex-1 cursor-pointer group"
                  >
                    <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-wider text-yellow-300 uppercase">
                      <span className="truncate">
                        {t.achievementsToastTitle} · {t.achievementTiers[achDef.tier]}
                      </span>
                      {extraQueued > 0 && (
                        <span className="text-slate-400 shrink-0">+{extraQueued}</span>
                      )}
                    </div>
                    <div className="text-xs font-bold text-white group-hover:text-yellow-200 transition-colors truncate mt-0.5">
                      {achCopy.title}
                    </div>
                    {achDef.unlockSkin && (() => {
                      const unlockedSkin = BUILDING_SKINS[achDef.unlockSkin];
                      return (
                        <div className="mt-1.5 inline-flex items-center gap-1.5 border border-amber-500/50 bg-amber-950/45 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-200 max-w-full">
                          <span className="flex h-2 w-4 overflow-hidden border border-slate-700 shrink-0">
                            {[unlockedSkin.swatchPrimary, unlockedSkin.swatchAccent, unlockedSkin.trimColor].map((hex, i) => (
                              <span
                                key={i}
                                className="flex-1 h-full"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </span>
                          <span className="truncate">
                            {t.skinUnlockedToastPrefix}: {t.buildingSkins[achDef.unlockSkin].name}
                          </span>
                        </div>
                      );
                    })()}
                    {achDef.unlockProp && (
                      <div className="mt-1.5 inline-flex items-center gap-1.5 border border-yellow-500/55 bg-yellow-950/45 px-2 py-0.5 font-mono text-[10px] font-bold text-yellow-200 max-w-full">
                        <img
                          src={atlas.icons[achDef.unlockProp]}
                          alt={t.units[achDef.unlockProp].name}
                          className="w-4 h-4 pixelated shrink-0"
                        />
                        <span className="truncate">
                          {t.monumentUnlockedPrefix}: {t.units[achDef.unlockProp].name}
                        </span>
                      </div>
                    )}
                    <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] font-bold tabular-nums">
                      <div>
                        <span className="text-emerald-400">
                          +${achDef.rewardCash.toLocaleString()}
                        </span>
                        <span className="mx-1.5 text-slate-600">·</span>
                        <span className="text-sky-300">
                          +{achDef.rewardExp.toLocaleString()} {t.expLabel}
                        </span>
                      </div>
                      <span className="text-[10px] text-yellow-300/90 underline underline-offset-2">
                        {t.trophyRoomTitle}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      audio.playClick();
                      setAchievementQueue((prev) => prev.slice(1));
                    }}
                    aria-label="Dismiss"
                    className="p-0.5 text-slate-500 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Research / EPA / Auto-Turnaround / Disaster Operational Toast */}
          {mode === 'PLAYING' && eventToast && (
            <button
              type="button"
              onClick={() => {
                audio.playClick();
                const k = eventToast.kind;
                setEventToast(null);
                if (k === 'research') setShowResearch(true);
              }}
              className={`absolute ${
                levelToast ? 'top-20' : 'top-3'
              } left-1/2 -translate-x-1/2 z-40 px-4 py-2 bg-slate-950/95 border shadow-2xl text-left pointer-events-auto cursor-pointer hover:bg-slate-900 transition-colors ${
                eventToast.kind === 'epa_critical' ||
                eventToast.kind === 'epa_fine' ||
                eventToast.kind === 'disaster_escalated' ||
                eventToast.kind === 'disaster_error'
                  ? 'border-red-500 text-red-200'
                  : eventToast.kind === 'esd'
                    ? 'border-rose-400 text-rose-200'
                    : eventToast.kind === 'research'
                      ? 'border-cyan-400 text-cyan-200'
                      : eventToast.kind === 'auto_turnaround' ||
                          eventToast.kind === 'disaster_dispatched'
                        ? 'border-sky-400 text-sky-200'
                        : 'border-emerald-400 text-emerald-200'
              }`}
            >
              <div className="font-mono text-[10px] font-bold tracking-wider uppercase">
                {eventToast.title}
              </div>
              <div className="text-xs font-semibold text-slate-100">{eventToast.detail}</div>
            </button>
          )}

          {/* Hover Tooltip for Placed Units on Canvas */}
          {mode === 'PLAYING' && hoveredCanvasUnit && hoveredUnitObj && (
            <CanvasUnitTooltip
              t={t}
              atlas={atlas}
              unit={hoveredUnitObj}
              hourlyEarnings={liveOperatingFlow.unitHourlyEarnings[hoveredUnitObj.id]}
              affectedUnitsCount={
                UNITS[hoveredUnitObj.type].kind === 'building'
                  ? getUnitsAffectedByAccessory(hoveredUnitObj, gameState.units).length
                  : undefined
              }
              x={hoveredCanvasUnit.x}
              y={hoveredCanvasUnit.y}
              viewportW={hoveredCanvasUnit.w}
              viewportH={hoveredCanvasUnit.h}
            />
          )}

          {/* Bottom-Left Spatial Viewport Toolbar: Zoom, Center, Rotate 90° & Land Permit Expansion */}
          {mode === 'PLAYING' && (
            <div className="absolute bottom-3 left-3 flex items-center gap-1.5 pointer-events-none">
              <div className="pointer-events-auto flex items-center bg-slate-950/90 border border-slate-700 p-0.5 font-mono text-xs tabular-nums">
                <button
                  type="button"
                  onClick={() => handleZoomDelta(1 / 1.2)}
                  title="Zoom Out"
                  className="p-1.5 text-slate-300 hover:text-amber-400 cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="px-1.5 text-[11px] text-slate-200">{zoomDisplay}%</span>
                <button
                  type="button"
                  onClick={() => handleZoomDelta(1.2)}
                  title="Zoom In"
                  className="p-1.5 text-slate-300 hover:text-amber-400 cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <div className="w-px h-4 bg-slate-700 mx-0.5" />
                <button
                  type="button"
                  onClick={handleCenterCamera}
                  title="Center View"
                  className="p-1.5 text-slate-300 hover:text-amber-400 cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                </button>
                <div className="w-px h-4 bg-slate-700 mx-0.5" />
                <button
                  type="button"
                  onClick={handleRotateCCW}
                  title={t.rotateCCW}
                  className="p-1.5 text-slate-300 hover:text-amber-400 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleRotateCW}
                  title={t.rotateCW}
                  className="p-1.5 text-slate-300 hover:text-amber-400 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Level-Gated +8x8 Land Expansion Button */}
              {gameState.gridSize < MAX_GRID_SIZE && nextExpansion.nextPermit && (
                <button
                  type="button"
                  data-tutorial-target="expand-pad-btn"
                  onClick={requestExpandPad}
                  disabled={!nextExpansion.lockedByLevel && !nextExpansion.affordable}
                  title={
                    !nextExpansion.lockedByLevel
                      ? `${t.expandPad} → ${nextExpansion.targetGridSize}×${nextExpansion.targetGridSize} ($${nextExpansion.cost.toLocaleString()})`
                      : `${t.landPermitLabel} (${t.unlockAtLv} ${nextExpansion.requiredLevel})`
                  }
                  className={`pointer-events-auto flex items-center gap-1.5 px-2.5 py-1.5 border font-mono text-[11px] font-semibold transition-colors whitespace-nowrap tabular-nums ${
                    nextExpansion.lockedByLevel
                      ? 'bg-slate-950/90 border-slate-700 text-amber-300/80 hover:border-amber-400 cursor-pointer'
                      : nextExpansion.affordable
                        ? 'bg-slate-950/90 border-amber-500/70 text-amber-300 hover:border-amber-400 cursor-pointer'
                        : 'bg-slate-950/60 border-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {!nextExpansion.lockedByLevel ? (
                    <span>
                      {t.expandPad} ${(nextExpansion.cost / 1000).toFixed(0)}k
                    </span>
                  ) : (
                    <span>
                      {t.landPermitLockedBtn} {nextExpansion.requiredLevel}
                    </span>
                  )}
                </button>
              )}

              {hoverFeedback && (
                <div className="px-2.5 py-1.5 bg-slate-950/90 border border-slate-700 font-mono text-[11px] text-slate-200">
                  {hoverFeedback}
                </div>
              )}
            </div>
          )}
        </main>

        {/* Auto-Hide Right Sidebar */}
        {mode !== 'TITLE' && (
          <RightPanel
            t={t}
            atlas={atlas}
            state={gameState}
            selectedUnit={selectedUnit}
            unitHourlyEarnings={liveOperatingFlow.unitHourlyEarnings}
            activeTab={rightTab}
            isOpen={rightPanelOpen}
            onToggleOpen={() => {
              audio.playClick();
              setRightPanelOpen((v) => {
                if (v) setSelectedUnitId(null);
                return !v;
              });
            }}
            onSetTab={(tab) => {
              audio.playClick();
              if (tab === 'market') {
                dismissSpotlightIfMatching(['live_market', 'market_events']);
              }
              setRightTab(tab);
            }}
            onToggleUnitHalt={handleToggleUnitHalt}
            onSetUnitLoad={handleSetUnitLoad}
            onInitiateTurnaround={requestInitiateTurnaround}
            onUpgradeUnit={requestUpgradeUnit}
            onSetTankCommodity={handleSetTankCommodity}
            onSetTankMode={handleSetTankMode}
            onDemolishUnit={requestDemolishUnit}
            onOpenEncyclopedia={(cid) => handleOpenEncyclopedia(cid)}
            onOpenResearch={handleOpenResearch}
            onUpdateAutoTurnaround={handleUpdateAutoTurnaround}
            onDispatchDisaster={handleDispatchDisaster}
            onShutdownDisaster={handleShutdownDisaster}
          />
        )}
      </div>

      {/* Two-Mode Bottom Shop Dock */}
      {mode !== 'TITLE' && (
        <BuildPalette
          t={t}
          atlas={atlas}
          state={gameState}
          activeTool={activeTool}
          highlightedUnitId={dockHighlightedUnitId}
          onSelectTool={(tool) => {
            audio.unlock();
            audio.playClick();
            if (tool === 'assembly_point') {
              dismissSpotlightIfMatching(['first_accessories']);
            } else if (tool === 'industrial_filter') {
              dismissSpotlightIfMatching(['epa_regulation']);
            } else if (tool === 'solar_grid') {
              dismissSpotlightIfMatching(['green_tech']);
            }
            setActiveTool(tool);
            setHoveredCanvasUnit(null);
            if (tool !== null) {
              setSelectedUnitId(null);
              setRightPanelOpen(false);
            }
          }}
          onOpenRoadmapEra={(era) => handleOpenRoadmap(era)}
          onOpenResearch={handleOpenResearch}
          onOpenAchievements={handleOpenAchievements}
          onToggleHaltAll={handleToggleHaltAll}
        />
      )}

      {/* Interactive Full-Viewport Dark Spotlight Overlay for Startup Guide, Milestones & Disaster Tutorial */}
      {mode === 'PLAYING' && (showTutorial || milestoneQueue.length > 0) && (
        <TutorialModal
          t={t}
          atlas={atlas}
          state={gameState}
          speed={speed}
          activeTool={activeTool}
          progress={tutorialProgress}
          activeTab={guideTab}
          activeMilestoneId={activeMilestoneId}
          isAutoTriggeredBriefing={milestoneQueue.length > 0}
          queuedRemainingCount={milestoneQueue.length}
          willResumeClockOnDismiss={
            pausedForTutorialSpeed !== null && pausedForTutorialSpeed > 0
          }
          onChangeTab={(tab) => {
            audio.playClick();
            setGuideTab(tab);
          }}
          onOpenMilestoneReplay={(id) => {
            audio.playClick();
            setReplayingMilestoneId(id);
            replayingMilestoneIdRef.current = id;
          }}
          onBackToMilestoneList={() => {
            audio.playClick();
            setReplayingMilestoneId(null);
            replayingMilestoneIdRef.current = null;
            setGuideTab('milestones');
          }}
          onAcknowledgeMilestone={handleAcknowledgeMilestone}
          onClose={handleCloseTutorial}
        />
      )}

      {/* Title Screen Overlay */}
      {mode === 'TITLE' && (
        <TitleScreen
          t={t}
          language={language}
          onChangeLanguage={handleChangeLanguage}
          saveSlots={saveSlots}
          onLoadSlot={handleLoadSlot}
          onDeleteSlot={handleDeleteSlot}
          onStartStarter={handleStartStarter}
          onStartEmpty={handleStartEmpty}
        />
      )}

      {/* 100-Level Roadmap Modal */}
      {mode === 'PLAYING' && showLevelModal && (
        <LevelRoadmapModal
          t={t}
          lang={language}
          state={gameState}
          initialEra={roadmapInitialEra}
          onClose={() => {
            audio.playClick();
            setShowLevelModal(false);
          }}
        />
      )}

      {/* Chemical Process Encyclopedia Modal */}
      {mode === 'PLAYING' && showEncyclopedia && (
        <EncyclopediaModal
          t={t}
          state={gameState}
          initialCommodity={encyclopediaCommodity}
          onSelectUnitToBuild={(unitType) => {
            audio.playClick();
            setActiveTool(unitType);
            setSelectedUnitId(null);
            setRightPanelOpen(false);
          }}
          onOpenRoadmapEra={(era) => handleOpenRoadmap(era)}
          onClose={() => {
            audio.playClick();
            setShowEncyclopedia(false);
          }}
        />
      )}

      {/* Process Research Lab & Tech Tree Modal */}
      {mode === 'PLAYING' && showResearch && (
        <ResearchModal
          t={t}
          state={gameState}
          onStartResearch={handleStartResearch}
          onSelectBuildLab={handleSelectBuildLab}
          onUpdateAutoTurnaround={handleUpdateAutoTurnaround}
          onToggleEsd={handleToggleEsd}
          onClose={() => {
            audio.playClick();
            setShowResearch(false);
          }}
        />
      )}

      {/* Tiered Achievements & Badges Review Modal */}
      {mode === 'PLAYING' && showAchievements && (
        <AchievementsModal
          t={t}
          atlas={atlas}
          state={gameState}
          onSelectSkin={handleSelectBuildingSkin}
          onSelectPlaceProp={(propId) => {
            audio.playClick();
            setShowAchievements(false);
            setActiveTool(propId);
            setSelectedUnitId(null);
            setRightPanelOpen(false);
          }}
          onClose={() => {
            audio.playClick();
            setShowAchievements(false);
          }}
        />
      )}

      {/* Confirmation Modal */}
      {mode === 'PLAYING' && pendingConfirm && (
        <ConfirmActionModal
          t={t}
          atlas={atlas}
          state={gameState}
          action={pendingConfirm}
          onCancel={() => {
            audio.playClick();
            setPendingConfirm(null);
          }}
          onConfirm={handleConfirmPendingAction}
        />
      )}

      {/* Return to Main Menu Confirmation Modal */}
      {mode === 'PLAYING' && showExitConfirm && (
        <ExitToMenuModal
          t={t}
          state={gameState}
          activeSaveSlot={activeSaveSlot}
          hasUnsavedChanges={hasUnsavedChanges}
          saveSlots={saveSlots}
          onSaveAndReturn={handleSaveAndReturnToTitle}
          onReturnWithoutSaving={handleReturnWithoutSaving}
          onCancel={handleCancelExitToTitle}
        />
      )}

      {/* Bankruptcy Modal */}
      {mode === 'BANKRUPT' && (
        <BankruptcyModal
          t={t}
          state={gameState}
          onRestart={handleRestartFromBankrupt}
          onReturnTitle={handleRequestReturnToTitle}
        />
      )}

      {/* Plant Launch / Save Load Transition Loading Screen */}
      {plantLoading.active && (
        <LoadingScreen
          t={t}
          progress={plantLoading.progress}
          stage={plantLoading.stage}
          fadingOut={plantLoading.fadingOut}
          subtitle={plantLoading.subtitle}
        />
      )}
    </div>
  );
}

export default function App() {
  const initialPreferences = useMemo(() => {
    const initialSlot = loadSaveSlot(1) ?? loadSaveSlot(2) ?? loadSaveSlot(3);
    return {
      language: (initialSlot?.language ?? 'en') as Language,
      muted: initialSlot?.muted ?? false,
    };
  }, []);

  const [bootBundle, setBootBundle] = useState<{
    atlas: SpriteAtlas;
    saveSlots: Record<SaveSlotId, SaveSlotSummary | null>;
    demoState: GameState;
  } | null>(null);

  const [bootLoading, setBootLoading] = useState<{
    active: boolean;
    fadingOut: boolean;
    progress: number;
    stage: LoadingStageKey;
  }>({
    active: true,
    fadingOut: false,
    progress: 6,
    stage: 'boot_fonts',
  });

  const firstCanvasFrameDoneRef = useRef<boolean>(false);
  const firstCanvasFrameResolveRef = useRef<(() => void) | null>(null);

  const handleFirstCanvasFrame = useCallback(() => {
    firstCanvasFrameDoneRef.current = true;
    if (firstCanvasFrameResolveRef.current) {
      const resolve = firstCanvasFrameResolveRef.current;
      firstCanvasFrameResolveRef.current = null;
      resolve();
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const runBootSequence = async () => {
      // Stage 1: Wait for self-hosted control-room fonts
      await waitFrame();
      if (cancelled) return;
      setBootLoading({
        active: true,
        fadingOut: false,
        progress: 14,
        stage: 'boot_fonts',
      });
      await waitFontsReady(1500);
      if (cancelled) return;

      // Stage 2: Build 2.5D procedural sprite atlas asynchronously in non-blocking batches
      setBootLoading({
        active: true,
        fadingOut: false,
        progress: 25,
        stage: 'boot_sprites',
      });
      const builtAtlas = await buildSpriteAtlasAsync((ratio) => {
        if (cancelled) return;
        setBootLoading((prev) => ({
          ...prev,
          progress: Math.max(prev.progress, 25 + Math.round(ratio * 47)),
        }));
      });
      if (cancelled) return;

      // Stage 3: Restore saved slots & initialize Title Screen preview plant
      setBootLoading({
        active: true,
        fadingOut: false,
        progress: 76,
        stage: 'boot_state',
      });
      await waitFrame();
      if (cancelled) return;

      const summaries = loadAllSaveSlotSummaries();
      const demo = createStarterPlantState();
      const ticked = simulateOneDay(demo);
      const demoState: GameState = { ...ticked.nextState, day: 1, cash: demo.cash };
      computeAutoPipes(demoState.units, demoState.gridSize);

      setBootBundle({
        atlas: builtAtlas,
        saveSlots: summaries,
        demoState,
      });

      // Stage 4: Mount game workspace underneath and wait for first real painted canvas frame
      setBootLoading({
        active: true,
        fadingOut: false,
        progress: 90,
        stage: 'boot_canvas',
      });

      if (!firstCanvasFrameDoneRef.current) {
        await Promise.race([
          new Promise<void>((resolve) => {
            firstCanvasFrameResolveRef.current = resolve;
          }),
          sleepMs(1800),
        ]);
      }
      await waitFrame();
      if (cancelled) return;

      // Stage 5: Confirmed ready — show 100% briefly, then smoothly fade out
      setBootLoading({
        active: true,
        fadingOut: false,
        progress: 100,
        stage: 'ready',
      });
      await sleepMs(160);
      if (cancelled) return;

      setBootLoading((prev) => ({
        ...prev,
        fadingOut: true,
      }));
      await sleepMs(300);
      if (cancelled) return;

      setBootLoading((prev) => ({
        ...prev,
        active: false,
        fadingOut: false,
      }));
    };

    void runBootSequence();

    return () => {
      cancelled = true;
    };
  }, []);

  const bootTranslations = TRANSLATIONS[initialPreferences.language];

  return (
    <>
      {bootBundle && (
        <GameWorkspace
          initialAtlas={bootBundle.atlas}
          initialSaveSlots={bootBundle.saveSlots}
          initialDemoState={bootBundle.demoState}
          initialLanguage={initialPreferences.language}
          initialMuted={initialPreferences.muted}
          onFirstCanvasFrame={handleFirstCanvasFrame}
        />
      )}

      {bootLoading.active && (
        <LoadingScreen
          t={bootTranslations}
          progress={bootLoading.progress}
          stage={bootLoading.stage}
          fadingOut={bootLoading.fadingOut}
        />
      )}
    </>
  );
}
