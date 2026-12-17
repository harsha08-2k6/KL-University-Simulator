import React, { useState } from 'react';
import { Play, RotateCcw, Users, Map, Sparkles, AlertTriangle, Calendar, Lock, Home, Compass } from 'lucide-react';
import { useGameStore } from '../../store/gameStore.js';
import { useMissionStore } from '../../store/missionStore.js';

export default function GamePauseMenu() {
  const phase = useGameStore((s) => s.phase);
  const resumeGame = useGameStore((s) => s.resumeGame);
  const restartGame = useGameStore((s) => s.restartGame);
  const newGame = useGameStore((s) => s.newGame);
  const exitToCharacterCreation = useGameStore((s) => s.exitToCharacterCreation);
  const enterBuilderMode = useGameStore((s) => s.enterBuilderMode);
  const enterNavigationMode = useGameStore((s) => s.enterNavigationMode);
  const enterWelcomeMode = useGameStore((s) => s.enterWelcomeMode);
  const openDaySelection = useGameStore((s) => s.openDaySelection);
  const playModeType = useMissionStore((s) => s.playModeType);
  const returnToStoryMode = useMissionStore((s) => s.returnToStoryMode);
  const completedDays = useMissionStore((s) => s.completedDays);
  const currentDay = useMissionStore((s) => s.currentDay);
  const isCompleted = useMissionStore((s) => s.isCompleted);
  const daySelectionUnlocked = Array.isArray(completedDays)
    ? completedDays.includes(1) && completedDays.includes(2)
    : Boolean(isCompleted || currentDay >= 3);

  const [confirmingNewGame, setConfirmingNewGame] = useState(false);

  if (phase !== 'paused') return null;

  const handleConfirmNewGame = () => {
    setConfirmingNewGame(false);
    newGame();
  };

  const handleContinueStory = () => {
    returnToStoryMode?.();
    resumeGame();
  };

  const handleSelectDay = () => {
    openDaySelection();
  };

  return (
    <div className="pause-backdrop">
      <div className="hud-glass pause-card">
        <div className="pause-kicker">KL UNIVERSITY SIMULATOR</div>
        <h2 className="pause-title">Game Paused</h2>

        {confirmingNewGame ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              padding: '14px',
              borderRadius: '12px',
              background: 'rgba(127, 29, 29, 0.25)',
              border: '1px solid rgba(248, 113, 113, 0.35)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', color: '#fecaca', fontSize: '13px', lineHeight: 1.5 }}>
              <AlertTriangle size={18} color="#f87171" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>
                Are you sure you want to start a new game? Your existing progress,
                wallet, and collected documents will be reset.
              </span>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                className="pause-btn"
                style={{ flex: 1 }}
                onClick={() => setConfirmingNewGame(false)}
              >
                <span>Cancel</span>
              </button>
              <button
                type="button"
                className="pause-btn danger"
                style={{ flex: 1 }}
                onClick={handleConfirmNewGame}
              >
                <span>Confirm Reset</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="pause-actions">
            <button
              type="button"
              className="pause-btn primary"
              onClick={resumeGame}
            >
              <Play size={16} fill="currentColor" />
              <span>Resume</span>
            </button>

            {playModeType === 'free-day' && (
              <button
                type="button"
                className="pause-btn primary"
                onClick={handleContinueStory}
              >
                <Play size={16} fill="currentColor" />
                <span>CONTINUE STORY</span>
              </button>
            )}

            <button
              type="button"
              className="pause-btn"
              onClick={handleSelectDay}
              disabled={!daySelectionUnlocked}
              style={daySelectionUnlocked ? undefined : { opacity: 0.55, cursor: 'not-allowed' }}
              title={
                daySelectionUnlocked
                  ? 'Switch to another day in Practice Mode'
                  : 'Complete Day 1 & Day 2 to collect your University ID Card and unlock Day Selection'
              }
            >
              {daySelectionUnlocked ? <Calendar size={16} /> : <Lock size={16} />}
              <span>{daySelectionUnlocked ? 'SELECT DAY' : 'SELECT DAY (Unlocks after Day 2)'}</span>
            </button>

            <button
              type="button"
              className="pause-btn"
              onClick={enterNavigationMode}
            >
              <Compass size={16} />
              <span>Campus Navigation</span>
            </button>

            <button
              type="button"
              className="pause-btn"
              onClick={enterWelcomeMode}
            >
              <Home size={16} />
              <span>KL NAV Home</span>
            </button>

            <button
              type="button"
              className="pause-btn"
              onClick={enterBuilderMode}
            >
              <Map size={16} />
              <span>CAMPUS VIEW</span>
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
              className="pause-btn"
              onClick={exitToCharacterCreation}
            >
              <Users size={16} />
              <span>Exit to Character Selection</span>
            </button>

            <button
              type="button"
              className="pause-btn danger"
              onClick={() => setConfirmingNewGame(true)}
            >
              <Sparkles size={16} />
              <span>NEW GAME</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
