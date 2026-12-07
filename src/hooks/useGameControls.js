import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore.js';

/**
 * Tracks desktop keyboard input (WASD / Arrows, Shift, Space, Esc)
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
    const onKeyDown = (e) => {
      // Ignore keyboard movement while typing in character name input
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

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
        case 'Escape': {
          const { phase, pauseGame, resumeGame } = useGameStore.getState();
          if (phase === 'playing') pauseGame();
          else if (phase === 'paused') resumeGame();
          break;
        }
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
      keysRef.current = {
        forward: false,
        backward: false,
        left: false,
        right: false,
        run: false,
        jump: false,
      };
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
