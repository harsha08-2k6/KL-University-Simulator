import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { useMissionStore } from '../store/missionStore.js';
import { useDoorStore } from '../store/doorStore.js';
import { SENIOR_CONVERSATION } from '../data/seniorConversation.js';

/**
 * Tracks desktop keyboard input (WASD / Arrows, Shift, Space, E, B, Esc)
 * and merges mobile joystick/button state from useGameStore.
 */
export function useGameControls() {
  const keysRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    run: false,
    jump: false,
  });

  useEffect(() => {
    const clearMovementKeys = () => {
      keysRef.current.forward = false;
      keysRef.current.backward = false;
      keysRef.current.left = false;
      keysRef.current.right = false;
      keysRef.current.run = false;
      keysRef.current.jump = false;
    };

    const onKeyDown = (e) => {
      // Ignore keyboard movement while typing in character name input
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const gameState = useGameStore.getState();
      const missionState = useMissionStore.getState();
      const isBackpackOpen = Boolean(gameState.isBackpackOpen || gameState.backpackOpen);
      const isDialogueOpen = Boolean(gameState.isDialogueOpen || missionState.activeDialogue);

      if (e.code === 'KeyB') {
        if (gameState.phase === 'playing' && !isDialogueOpen) {
          clearMovementKeys();
          gameState.toggleBackpack?.();
        }
        return;
      }

      if (e.code === 'Escape') {
        if (isDialogueOpen) {
          missionState.closeDialogue?.();
          return;
        }
        if (isBackpackOpen) {
          gameState.closeBackpack?.();
          return;
        }
        if (gameState.phase === 'playing') gameState.pauseGame();
        else if (gameState.phase === 'paused') gameState.resumeGame();
        return;
      }

      if (e.code === 'KeyE') {
        if (isDialogueOpen && missionState.activeDialogue?.isSeniorConvo && !e.repeat) {
          const node = SENIOR_CONVERSATION[missionState.activeDialogue.convoStepId];
          if (node && !node.choices) {
            missionState.advanceSeniorConvo?.();
          }
          return;
        }
        if (!isBackpackOpen && !isDialogueOpen && gameState.phase === 'playing' && !e.repeat) {
          if (missionState.nearbyInteractable) {
            missionState.interactNearby?.();
          } else {
            const doorState = useDoorStore.getState();
            if (doorState.nearbyDoor) {
              doorState.toggleDoor?.(doorState.nearbyDoor.id);
            }
          }
        }
        return;
      }

      if (isBackpackOpen || isDialogueOpen) {
        clearMovementKeys();
        return;
      }

      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          keysRef.current.forward = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keysRef.current.backward = true;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keysRef.current.left = true;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keysRef.current.right = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          keysRef.current.run = true;
          break;
        case 'Space':
          keysRef.current.jump = true;
          break;
        default:
          break;
      }
    };

    const onKeyUp = (e) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          keysRef.current.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keysRef.current.backward = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keysRef.current.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keysRef.current.right = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          keysRef.current.run = false;
          break;
        case 'Space':
          keysRef.current.jump = false;
          break;
        default:
          break;
      }
    };

    const onBlur = () => {
      clearMovementKeys();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  return keysRef;
}
