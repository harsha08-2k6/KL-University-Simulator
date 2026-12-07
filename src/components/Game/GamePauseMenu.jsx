import React from 'react';
import { Play, RotateCcw, Users } from 'lucide-react';
import { useGameStore } from '../../store/gameStore.js';

export default function GamePauseMenu() {
  const phase = useGameStore((s) => s.phase);
  const resumeGame = useGameStore((s) => s.resumeGame);
  const restartGame = useGameStore((s) => s.restartGame);
  const exitToCharacterCreation = useGameStore((s) => s.exitToCharacterCreation);
  const enterBuilderMode = useGameStore((s) => s.enterBuilderMode);

  if (phase !== 'paused') return null;

  return (
    <div className="pause-backdrop">
      <div className="hud-glass pause-card">
        <div className="pause-kicker">KL UNIVERSITY SIMULATOR</div>
        <h2 className="pause-title">Game Paused</h2>

        <div className="pause-actions">
          <button
            type="button"
            className="pause-btn primary"
            onClick={resumeGame}
          >
            <Play size={16} fill="currentColor" />
            <span>Resume</span>
          </button>

          <button
            type="button"
            className="pause-btn"
            onClick={restartGame}
          >
            <RotateCcw size={16} />
            <span>Restart at Main Gate</span>
          </button>

          <button
            type="button"
            className="pause-btn danger"
            onClick={exitToCharacterCreation}
          >
            <Users size={16} />
            <span>Exit to Character Selection</span>
          </button>

          <button
            type="button"
            className="pause-btn"
            onClick={enterBuilderMode}
          >
            <span>Return to Campus Builder View</span>
          </button>
        </div>
      </div>
    </div>
  );
}
