import React from 'react';
import { useGameStore } from '../../store/gameStore.js';

/**
 * Responsive mobile touch controls (virtual D-pad, Run, Jump) hidden on desktop.
 * Uses touch-action: none and onTouchCancel guards for smooth mobile landscape play.
 */
export default function MobileControls() {
  const setMobileInput = useGameStore((s) => s.setMobileInput);

  const setMove = (mx, my) => setMobileInput({ moveX: mx, moveY: my });

  const bindTouch = (onStart, onEnd) => ({
    onTouchStart: (e) => {
      e.stopPropagation();
      onStart();
    },
    onTouchEnd: (e) => {
      e.stopPropagation();
      onEnd();
    },
    onTouchCancel: (e) => {
      e.stopPropagation();
      onEnd();
    },
  });

  return (
    <div className="mobile-controls-layer">
      {/* Left Virtual D-Pad */}
      <div className="mobile-dpad">
        <button
          type="button"
          className="mobile-btn up"
          aria-label="Move Forward"
          {...bindTouch(() => setMove(0, 1), () => setMove(0, 0))}
        >
          ▲
        </button>
        <button
          type="button"
          className="mobile-btn left"
          aria-label="Move Left"
          {...bindTouch(() => setMove(-1, 0), () => setMove(0, 0))}
        >
          ◀
        </button>
        <button
          type="button"
          className="mobile-btn right"
          aria-label="Move Right"
          {...bindTouch(() => setMove(1, 0), () => setMove(0, 0))}
        >
          ▶
        </button>
        <button
          type="button"
          className="mobile-btn down"
          aria-label="Move Backward"
          {...bindTouch(() => setMove(0, -1), () => setMove(0, 0))}
        >
          ▼
        </button>
      </div>

      {/* Right Action Buttons */}
      <div className="mobile-actions">
        <button
          type="button"
          className="mobile-action-btn"
          aria-label="Run"
          {...bindTouch(
            () => setMobileInput({ run: true }),
            () => setMobileInput({ run: false })
          )}
        >
          RUN
        </button>
        <button
          type="button"
          className="mobile-action-btn jump"
          aria-label="Jump"
          {...bindTouch(
            () => setMobileInput({ jump: true }),
            () => setMobileInput({ jump: false })
          )}
        >
          JUMP
        </button>
      </div>
    </div>
  );
}
