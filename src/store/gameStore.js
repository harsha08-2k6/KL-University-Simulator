import { create } from 'zustand';
import { SPAWN_CONFIG } from '../data/spawnConfig.js';

export const useGameStore = create((set) => ({
  // 'builder' (default campus overview) | 'game' (third-person simulator)
  appMode: 'builder',

  // 'character-creation' | 'playing' | 'paused'
  phase: 'character-creation',

  enterGameMode: () =>
    set({
      appMode: 'game',
      phase: 'character-creation',
      showWelcome: false,
    }),

  enterBuilderMode: () =>
    set({
      appMode: 'builder',
      phase: 'character-creation',
      showWelcome: false,
    }),

  character: {
    name: 'Student',
    gender: 'male',
    outfitId: 'kl-casual',
  },

  showWelcome: false,
  restartToken: 0,

  playerState: {
    position: [SPAWN_CONFIG.x, SPAWN_CONFIG.y, SPAWN_CONFIG.z],
    rotationY: SPAWN_CONFIG.rotationY,
    speed: 0,
    isRunning: false,
    isGrounded: true,
    currentLocation: 'KL University Main Gate',
  },

  // Mobile-ready input state (consumed alongside keyboard in CharacterController)
  mobileInput: {
    moveX: 0,
    moveY: 0,
    run: false,
    jump: false,
  },

  setCharacterField: (field, value) =>
    set((state) => ({
      character: {
        ...state.character,
        [field]: value,
      },
    })),

  startGame: () =>
    set((state) => ({
      phase: 'playing',
      showWelcome: true,
      restartToken: state.restartToken + 1,
      playerState: {
        position: [SPAWN_CONFIG.x, SPAWN_CONFIG.y, SPAWN_CONFIG.z],
        rotationY: SPAWN_CONFIG.rotationY,
        speed: 0,
        isRunning: false,
        isGrounded: true,
        currentLocation: 'KL University Main Gate',
      },
    })),

  pauseGame: () =>
    set((state) => (state.phase === 'playing' ? { phase: 'paused' } : state)),

  resumeGame: () =>
    set((state) => (state.phase === 'paused' ? { phase: 'playing' } : state)),

  restartGame: () =>
    set((state) => ({
      phase: 'playing',
      showWelcome: true,
      restartToken: state.restartToken + 1,
      playerState: {
        position: [SPAWN_CONFIG.x, SPAWN_CONFIG.y, SPAWN_CONFIG.z],
        rotationY: SPAWN_CONFIG.rotationY,
        speed: 0,
        isRunning: false,
        isGrounded: true,
        currentLocation: 'KL University Main Gate',
      },
    })),

  exitToCharacterCreation: () =>
    set({
      phase: 'character-creation',
      showWelcome: false,
    }),

  setShowWelcome: (val) => set({ showWelcome: val }),

  updatePlayerState: (partial) =>
    set((state) => ({
      playerState: {
        ...state.playerState,
        ...partial,
      },
    })),

  setMobileInput: (partial) =>
    set((state) => ({
      mobileInput: {
        ...state.mobileInput,
        ...partial,
      },
    })),
}));
