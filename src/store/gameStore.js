import { create } from 'zustand';
import { SPAWN_CONFIG } from '../data/spawnConfig.js';
import {
  loadAllProgress,
  saveAllProgress,
  resetAllProgress,
  computeCompletedDays,
} from './saveSystem.js';

const SAVE_KEY = 'klu_campus_save_v1';

const DEFAULT_SPAWN_POS = [SPAWN_CONFIG.x, SPAWN_CONFIG.y, SPAWN_CONFIG.z];

const DEFAULT_CHARACTER = {
  name: 'Student',
  gender: 'male',
  outfitId: 'kl-casual',
  accessory: 'none',
};

function createDefaultPlayerState(position = DEFAULT_SPAWN_POS) {
  return {
    position: [...position],
    rotationY: SPAWN_CONFIG.rotationY,
    speed: 0,
    isRunning: false,
    isGrounded: true,
    currentLocation: 'KL University Main Gate',
  };
}

function loadLegacySavedState() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

function persistSaveState(state) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const payload = {
      playerName: state.character.name,
      gender: state.character.gender,
      outfit: state.character.outfitId,
      accessory: state.character.accessory,
      playerPosition: state.playerPosition,
      hasStartedGame: state.hasStartedGame,
      phase: state.phase,
    };
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / privacy errors
  }
}

let lastPersistTime = 0;
function persistSaveStateThrottled(state) {
  const now = Date.now();
  if (now - lastPersistTime >= 500) {
    lastPersistTime = now;
    persistSaveState(state);
    saveAllProgress();
  }
}

function triggerInitAdmissionForm(playerName) {
  import('./inventoryStore.js')
    .then((mod) => {
      const store = mod.useInventoryStore || mod.default;
      store?.getState?.()?.initAdmissionForm?.(playerName);
      saveAllProgress();
    })
    .catch(() => {});
}

function triggerInitWallet() {
  import('./walletStore.js')
    .then((mod) => {
      const store = mod.useWalletStore || mod.default;
      store?.getState?.()?.initWallet?.();
      saveAllProgress();
    })
    .catch(() => {});
}

const unifiedSave = loadAllProgress();
const legacySaved = loadLegacySavedState();

const initialHasStarted = Boolean(
  unifiedSave?.gameplay?.hasStartedGame ?? legacySaved?.hasStartedGame
);

const savedPos = unifiedSave?.player?.playerPosition || legacySaved?.playerPosition;
const initialPosition =
  Array.isArray(savedPos) &&
  savedPos.length === 3 &&
  savedPos.every((n) => typeof n === 'number' && Number.isFinite(n))
    ? savedPos
    : DEFAULT_SPAWN_POS;

const savedName = unifiedSave?.player?.playerName || legacySaved?.playerName;
const savedGender = unifiedSave?.player?.gender || legacySaved?.gender;
const savedOutfit = unifiedSave?.player?.outfit || legacySaved?.outfit;
const savedAccessory = unifiedSave?.player?.accessory || legacySaved?.accessory;

const initialCharacter = {
  name:
    typeof savedName === 'string' && savedName.trim()
      ? savedName.trim()
      : DEFAULT_CHARACTER.name,
  gender: savedGender === 'female' ? 'female' : 'male',
  outfitId:
    typeof savedOutfit === 'string' && savedOutfit
      ? savedOutfit
      : DEFAULT_CHARACTER.outfitId,
  accessory:
    typeof savedAccessory === 'string' && savedAccessory
      ? savedAccessory
      : DEFAULT_CHARACTER.accessory,
};

const initialPhase = initialHasStarted ? 'playing' : 'character-creation';

const initialCompletedDays = unifiedSave?.progression
  ? Array.isArray(unifiedSave.progression.completedDays)
    ? unifiedSave.progression.completedDays
    : computeCompletedDays(unifiedSave.progression)
  : [];

const initialWelcomeBackMessage =
  initialHasStarted && initialCompletedDays.length > 0
    ? `Welcome back! You have completed ${initialCompletedDays.length} of 10 days.`
    : null;

export const useGameStore = create((set, get) => ({
  // 'welcome' (KL NAV home) | 'navigation' (Campus Navigation) | 'game' (Campus Exploration Game) | 'builder' (Campus View)
  appMode: 'welcome',

  // 'character-creation' | 'playing' | 'paused'
  phase: initialPhase,
  hasStartedGame: initialHasStarted,

  // Main Gate animated barrier state (starts CLOSED)
  mainGateOpen: false,
  setMainGateOpen: (bool) => {
    set({ mainGateOpen: Boolean(bool) });
    saveAllProgress();
  },

  // Welcome back toast for returning players
  welcomeBackMessage: initialWelcomeBackMessage,
  clearWelcomeBackMessage: () => set({ welcomeBackMessage: null }),

  // UI modal/overlay states
  isBackpackOpen: false,
  backpackOpen: false,
  isDialogueOpen: false,
  daySelectionOpen: false,

  openDaySelection: () => set({ daySelectionOpen: true }),
  closeDaySelection: () => set({ daySelectionOpen: false }),

  openBackpack: () => set({ isBackpackOpen: true, backpackOpen: true }),
  closeBackpack: () => set({ isBackpackOpen: false, backpackOpen: false }),
  setBackpackOpen: (bool) => {
    const val = Boolean(bool);
    set({ isBackpackOpen: val, backpackOpen: val });
  },
  toggleBackpack: () =>
    set((state) => {
      const next = !state.isBackpackOpen;
      return { isBackpackOpen: next, backpackOpen: next };
    }),
  setDialogueOpen: (bool) => set({ isDialogueOpen: Boolean(bool) }),

  enterWelcomeMode: () =>
    set((state) => {
      if (state.appMode === 'game') {
        persistSaveState(state);
        saveAllProgress();
      }
      return {
        appMode: 'welcome',
        showWelcome: false,
        isBackpackOpen: false,
        backpackOpen: false,
        isDialogueOpen: false,
        daySelectionOpen: false,
      };
    }),

  enterNavigationMode: () =>
    set((state) => {
      if (state.appMode === 'game') {
        persistSaveState(state);
        saveAllProgress();
      }
      return {
        appMode: 'navigation',
        showWelcome: false,
        isBackpackOpen: false,
        backpackOpen: false,
        isDialogueOpen: false,
        daySelectionOpen: false,
      };
    }),

  enterGameMode: () =>
    set((state) => ({
      appMode: 'game',
      phase: state.hasStartedGame ? 'playing' : 'character-creation',
      showWelcome: false,
      isBackpackOpen: false,
      backpackOpen: false,
      isDialogueOpen: false,
    })),

  enterBuilderMode: () =>
    set((state) => {
      persistSaveState(state);
      saveAllProgress();
      return {
        appMode: 'builder',
        showWelcome: false,
        isBackpackOpen: false,
        backpackOpen: false,
        isDialogueOpen: false,
        daySelectionOpen: false,
      };
    }),

  character: initialCharacter,
  playerPosition: [...initialPosition],
  storySavedPosition: unifiedSave?.freeDay?.storySavedPosition || null,
  pendingTeleport: null,

  saveStoryPosition: () => {
    const state = get();
    if (state.storySavedPosition) return;
    const saved = {
      position: Array.isArray(state.playerPosition)
        ? [...state.playerPosition]
        : [...DEFAULT_SPAWN_POS],
      rotationY:
        typeof state.playerState?.rotationY === 'number'
          ? state.playerState.rotationY
          : SPAWN_CONFIG.rotationY,
    };
    set({ storySavedPosition: saved });
    saveAllProgress();
  },

  restoreStoryPosition: () => {
    const state = get();
    const saved = state.storySavedPosition;
    if (!saved) return;
    set({ storySavedPosition: null });
    get().teleportPlayer(saved.position, saved.rotationY);
  },

  showWelcome: false,
  restartToken: 0,

  playerState: createDefaultPlayerState(initialPosition),

  // Mobile-ready input state (consumed alongside keyboard in CharacterController)
  mobileInput: {
    moveX: 0,
    moveY: 0,
    run: false,
    jump: false,
  },

  setCharacterField: (field, value) =>
    set((state) => {
      const nextState = {
        ...state,
        character: {
          ...state.character,
          [field]: value,
        },
      };
      persistSaveState(nextState);
      return { character: nextState.character };
    }),

  startGame: (overrideName, options = {}) => {
    const state = get();
    const isContinuingOrFreeDay = Boolean(state.hasStartedGame || options?.fromFreeDay);
    const playerName =
      (typeof overrideName === 'string' && overrideName.trim()) ||
      state.character.name ||
      'Student';
    const nextCharacter = {
      ...state.character,
      name: playerName,
    };
    const nextPosition =
      options?.preservePosition && Array.isArray(state.playerPosition)
        ? [...state.playerPosition]
        : [...DEFAULT_SPAWN_POS];
    const nextPlayerState = createDefaultPlayerState(nextPosition);
    const nextPartial = {
      appMode: 'game',
      phase: 'playing',
      hasStartedGame: options?.fromFreeDay ? state.hasStartedGame : true,
      mainGateOpen: false,
      welcomeBackMessage: null,
      showWelcome: !options?.fromFreeDay,
      isBackpackOpen: false,
      backpackOpen: false,
      isDialogueOpen: false,
      daySelectionOpen: false,
      restartToken: state.restartToken + 1,
      character: nextCharacter,
      playerPosition: nextPosition,
      playerState: nextPlayerState,
    };
    set(nextPartial);
    persistSaveState({ ...state, ...nextPartial });
    if (!isContinuingOrFreeDay) {
      triggerInitAdmissionForm(playerName);
      triggerInitWallet();
    }
    saveAllProgress();
  },

  pauseGame: () =>
    set((state) => {
      if (state.phase !== 'playing') return state;
      persistSaveState(state);
      saveAllProgress();
      return {
        phase: 'paused',
        isBackpackOpen: false,
        backpackOpen: false,
        isDialogueOpen: false,
      };
    }),

  resumeGame: () =>
    set((state) => (state.phase === 'paused' ? { phase: 'playing' } : state)),

  restartGame: () =>
    set((state) => {
      const nextPlayerState = createDefaultPlayerState(DEFAULT_SPAWN_POS);
      const nextPartial = {
        phase: 'playing',
        hasStartedGame: true,
        mainGateOpen: false,
        showWelcome: true,
        isBackpackOpen: false,
        backpackOpen: false,
        isDialogueOpen: false,
        restartToken: state.restartToken + 1,
        playerPosition: [...DEFAULT_SPAWN_POS],
        playerState: nextPlayerState,
      };
      persistSaveState({ ...state, ...nextPartial });
      saveAllProgress();
      return nextPartial;
    }),

  newGame: () => {
    resetAllProgress();
    set((state) => ({
      appMode: 'game',
      phase: 'character-creation',
      hasStartedGame: false,
      mainGateOpen: false,
      welcomeBackMessage: null,
      showWelcome: false,
      isBackpackOpen: false,
      backpackOpen: false,
      isDialogueOpen: false,
      daySelectionOpen: false,
      storySavedPosition: null,
      restartToken: state.restartToken + 1,
      character: { ...DEFAULT_CHARACTER },
      playerPosition: [...DEFAULT_SPAWN_POS],
      playerState: createDefaultPlayerState(DEFAULT_SPAWN_POS),
    }));
  },

  exitToCharacterCreation: () =>
    set((state) => {
      const nextPartial = {
        phase: 'character-creation',
        showWelcome: false,
        isBackpackOpen: false,
        backpackOpen: false,
        isDialogueOpen: false,
      };
      persistSaveState({ ...state, ...nextPartial });
      saveAllProgress();
      return nextPartial;
    }),

  setShowWelcome: (val) => set({ showWelcome: val }),

  teleportPlayer: (position, rotationY = SPAWN_CONFIG.rotationY) => {
    const targetPos =
      Array.isArray(position) && position.length === 3
        ? [...position]
        : position && typeof position === 'object' && typeof position.x === 'number'
          ? [position.x, typeof position.y === 'number' ? position.y : SPAWN_CONFIG.y, position.z]
          : [...DEFAULT_SPAWN_POS];
    const targetRot =
      typeof rotationY === 'number' && Number.isFinite(rotationY)
        ? rotationY
        : SPAWN_CONFIG.rotationY;

    set((state) => {
      const nextPartial = {
        playerPosition: targetPos,
        pendingTeleport: {
          position: targetPos,
          rotationY: targetRot,
          id: Date.now(),
        },
        playerState: {
          ...state.playerState,
          position: targetPos,
          rotationY: targetRot,
          speed: 0,
          isRunning: false,
        },
      };
      persistSaveState({ ...state, ...nextPartial });
      return nextPartial;
    });
    saveAllProgress();
  },

  clearPendingTeleport: () => set({ pendingTeleport: null }),

  updatePlayerState: (partial) =>
    set((state) => {
      const nextPlayerState = {
        ...state.playerState,
        ...partial,
      };
      const nextPlayerPosition = Array.isArray(partial.position)
        ? [...partial.position]
        : state.playerPosition;
      const nextState = {
        ...state,
        playerPosition: nextPlayerPosition,
        playerState: nextPlayerState,
      };
      if (Array.isArray(partial.position)) {
        persistSaveStateThrottled(nextState);
      }
      return {
        playerPosition: nextPlayerPosition,
        playerState: nextPlayerState,
      };
    }),

  setMobileInput: (partial) =>
    set((state) => ({
      mobileInput: {
        ...state.mobileInput,
        ...partial,
      },
    })),
}));
