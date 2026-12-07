import React from 'react';
import { useGameStore } from '../../store/gameStore.js';

/**
 * Responsive mobile touch controls (virtual D-pad, Run, Jump) hidden on desktop.
 * Keeps desktop keyboard controls completely unobstructed while preparing mobile play.
 */
export default function MobileControls() {
  const setMobileInput = useGameStore((s) => s.setMobileInput);

  const setMove = (mx, my) => setMobileInput({ moveX: mx, moveY: my });

  return (
    <div className="mobile-controls-layer">
      {/* Left Virtual D-Pad */}
      <div className="mobile-dpad">
        <button
          type="button"
          className="mobile-btn up"
          onTouchStart={() => setMove(0, 1)}
          onTouchEnd={() => setMove(0, 0)}
        >
          ▲
        </button>
        <button
          type="button"
          className="mobile-btn left"
          onTouchStart={() => setMove(-1, 0)}
          onTouchEnd={() => setMove(0, 0)}
        >
          ◀
        </button>
        <button
          type="button"
          className="mobile-btn right"
          onTouchStart={() => setMove(1, 0)}
          onTouchEnd={() => setMove(0, 0)}
        >
          ▶
        </button>
        <button
          type="button"
          className="mobile-btn down"
          onTouchStart={() => setMove(0, -1)}
          onTouchEnd={() => setMove(0, 0)}
        >
          ▼
        </button>
      </div>

      {/* Right Action Buttons */}
      <div className="mobile-actions">
        <button
          type="button"
          className="mobile-action-btn"
          onTouchStart={() => setMobileInput({ run: true })}
          onTouchEnd={() => setMobileInput({ run: false })}
        >
          RUN
        </button>
        <button
          type="button"
          className="mobile-action-btn jump"
          onTouchStart={() => setMobileInput({ jump: true })}
          onTouchEnd={() => setMobileInput({ jump: false })}
        >
          JUMP
        </button>
      </div>
    </div>
  );
}
