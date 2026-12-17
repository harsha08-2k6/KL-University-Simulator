import React, { useState } from 'react';
import { Play, RotateCw, RotateCcw, User, Sparkles, AlertTriangle, Calendar, Lock, Home, Compass } from 'lucide-react';
import { GENDERS, OUTFITS } from '../../data/characterConfig.js';
import { useGameStore } from '../../store/gameStore.js';
import { useMissionStore } from '../../store/missionStore.js';
import CharacterPreview from './CharacterPreview.jsx';

const ACCESSORIES = [
  { id: 'none', label: 'None' },
  { id: 'glasses', label: 'Glasses' },
  { id: 'cap', label: 'Cap' },
  { id: 'watch', label: 'Watch' },
];

export default function CharacterCreation() {
  const character = useGameStore((s) => s.character);
  const hasStartedGame = useGameStore((s) => s.hasStartedGame);
  const setCharacterField = useGameStore((s) => s.setCharacterField);
  const startGame = useGameStore((s) => s.startGame);
  const newGame = useGameStore((s) => s.newGame);
  const enterBuilderMode = useGameStore((s) => s.enterBuilderMode);
  const enterWelcomeMode = useGameStore((s) => s.enterWelcomeMode);
  const enterNavigationMode = useGameStore((s) => s.enterNavigationMode);
  const openDaySelection = useGameStore((s) => s.openDaySelection);
  const returnToStoryMode = useMissionStore((s) => s.returnToStoryMode);
  const completedDays = useMissionStore((s) => s.completedDays);
  const currentDay = useMissionStore((s) => s.currentDay);
  const isCompleted = useMissionStore((s) => s.isCompleted);
  const daySelectionUnlocked = Array.isArray(completedDays)
    ? completedDays.includes(1) && completedDays.includes(2)
    : Boolean(isCompleted || currentDay >= 3);

  const handleContinueStory = () => {
    const trimmed = nameInput.trim() || character.name || 'Student';
    setCharacterField('name', trimmed);
    returnToStoryMode?.();
    startGame(trimmed, { preservePosition: true });
  };

  const [autoRotate, setAutoRotate] = useState(true);
  const [confirmingNewGame, setConfirmingNewGame] = useState(false);
  const [nameInput, setNameInput] = useState(
    character.name === 'Student' ? '' : character.name
  );

  const handleStart = (e) => {
    e.preventDefault();
    const trimmed = nameInput.trim() || 'Student';
    setCharacterField('name', trimmed);
    startGame(trimmed);
  };

  const handleConfirmNewGame = () => {
    setConfirmingNewGame(false);
    setNameInput('');
    newGame();
  };

  return (
    <div className="char-creation-backdrop">
      <div
        style={{
          position: 'fixed',
          top: '16px',
          left: '16px',
          zIndex: 40,
          display: 'flex',
          gap: '8px',
          flexWrap: 'wrap',
        }}
      >
        <button
          type="button"
          className="hud-button"
          onClick={enterWelcomeMode}
          style={{ padding: '7px 12px' }}
        >
          <Home size={14} />
          <span>KL NAV Home</span>
        </button>
        <button
          type="button"
          className="hud-button"
          onClick={enterNavigationMode}
          style={{ padding: '7px 12px' }}
        >
          <Compass size={14} />
          <span>Campus Navigation</span>
        </button>
      </div>
      <div className="char-creation-card hud-glass">
        {/* Left: Interactive 3D Character Preview */}
        <div className="char-preview-pane">
          <div className="char-preview-badge">
            <Sparkles size={14} color="#38bdf8" />
            <span>3D Character Preview — Drag to Rotate</span>
          </div>

          <CharacterPreview
            gender={character.gender}
            outfitId={character.outfitId}
            accessory={character.accessory || 'none'}
            autoRotate={autoRotate}
          />

          <button
            type="button"
            className="hud-button char-rotate-btn"
            onClick={() => setAutoRotate((v) => !v)}
          >
            <RotateCw size={14} />
            <span>{autoRotate ? 'Auto-Rotate: On' : 'Auto-Rotate: Off'}</span>
          </button>
        </div>

        {/* Right: Customization Form */}
        <form className="char-form-pane" onSubmit={handleStart}>
          <div>
            <div
              className="char-kicker"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <img
                src="./klu-logo.png"
                alt="KL University Campus Simulator logo"
                style={{
                  height: '28px',
                  width: 'auto',
                  flexShrink: 0,
                  filter: 'drop-shadow(0 0 4px rgba(248, 250, 252, 0.35))',
                }}
              />
              <span>KL UNIVERSITY • OPEN-WORLD SIMULATOR</span>
            </div>
            <h2 className="char-title">Create Your Student</h2>
            <p className="char-subtitle">
              Customize your character before spawning at the KL University Main Gate.
            </p>
          </div>

          {/* Character Name */}
          <div className="char-field">
            <label htmlFor="character-name-input" className="char-label">
              Character Name
            </label>
            <div className="char-input-wrap">
              <User size={16} color="#94a3b8" />
              <input
                id="character-name-input"
                type="text"
                maxLength={24}
                placeholder="Enter your name (e.g., Aarav)"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="char-input"
              />
            </div>
          </div>

          {/* Gender Selection */}
          <div className="char-field">
            <span className="char-label">Gender</span>
            <div className="char-gender-grid">
              {GENDERS.map((g) => {
                const active = character.gender === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setCharacterField('gender', g.id)}
                    className={`char-option-card ${active ? 'active' : ''}`}
                  >
                    <span className="char-option-title">{g.label}</span>
                    <span className="char-option-desc">{g.description}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Outfit Selection */}
          <div className="char-field">
            <span className="char-label">Campus Outfit</span>
            <div className="char-outfit-grid">
              {OUTFITS.map((o) => {
                const active = character.outfitId === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setCharacterField('outfitId', o.id)}
                    className={`char-outfit-chip ${active ? 'active' : ''}`}
                  >
                    <span
                      className="char-swatch"
                      style={{ background: o.topColor }}
                    />
                    <span>{o.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accessory Selection */}
          <div className="char-field">
            <span className="char-label">Accessory</span>
            <div className="char-outfit-grid">
              {ACCESSORIES.map((acc) => {
                const active = (character.accessory || 'none') === acc.id;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => setCharacterField('accessory', acc.id)}
                    className={`char-outfit-chip ${active ? 'active' : ''}`}
                  >
                    <span>{acc.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Explicit New Game Confirmation */}
          {confirmingNewGame && (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                padding: '12px',
                borderRadius: '10px',
                background: 'rgba(127, 29, 29, 0.25)',
                border: '1px solid rgba(248, 113, 113, 0.35)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', color: '#fecaca', fontSize: '12.5px', lineHeight: 1.45 }}>
                <AlertTriangle size={16} color="#f87171" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>
                  Are you sure you want to start a new game? Your existing progress,
                  wallet, and collected documents will be reset.
                </span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="hud-button"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => setConfirmingNewGame(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="hud-button"
                  style={{
                    flex: 1,
                    justifyContent: 'center',
                    background: 'rgba(220, 38, 38, 0.35)',
                    borderColor: 'rgba(248, 113, 113, 0.5)',
                    color: '#fecaca',
                  }}
                  onClick={handleConfirmNewGame}
                >
                  Confirm New Game
                </button>
              </div>
            </div>
          )}

          {/* Start Game CTA */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="hud-button"
              onClick={openDaySelection}
              disabled={!daySelectionUnlocked}
              style={{
                padding: '14px 14px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                ...(daySelectionUnlocked ? {} : { opacity: 0.55, cursor: 'not-allowed' }),
              }}
              title={
                daySelectionUnlocked
                  ? 'Practice any day in Free Day Selection Mode'
                  : 'Complete Day 1 & Day 2 to collect your University ID Card and unlock Day Selection'
              }
            >
              {daySelectionUnlocked ? <Calendar size={15} /> : <Lock size={15} />}
              <span>{daySelectionUnlocked ? 'SELECT DAY' : 'SELECT DAY (Unlocks after Day 2)'}</span>
            </button>
            {hasStartedGame && (
              <button
                type="button"
                className="hud-button active"
                onClick={handleContinueStory}
                style={{ padding: '14px 14px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                title="Resume your saved Story Progression"
              >
                <Play size={14} fill="currentColor" />
                <span>CONTINUE STORY</span>
              </button>
            )}
            <button
              type="button"
              className="hud-button"
              onClick={enterBuilderMode}
              style={{ padding: '14px 16px' }}
            >
              Campus View
            </button>
            <button
              type="button"
              className="hud-button"
              onClick={() => setConfirmingNewGame(true)}
              title={hasStartedGame ? 'Reset saved progress and start fresh' : 'Reset character customization'}
              style={{ padding: '14px 14px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <RotateCcw size={15} />
              <span>NEW GAME</span>
            </button>
            <button type="submit" className="char-start-btn" style={{ flex: 1 }}>
              <Play size={18} fill="currentColor" />
              <span>{hasStartedGame ? 'START AT GATE' : 'START GAME'}</span>
            </button>
          </div>

          <p
            style={{
              margin: '2px 0 0 0',
              fontSize: '11.5px',
              color: '#94a3b8',
              lineHeight: 1.4,
            }}
          >
            <strong style={{ color: '#cbd5e1' }}>RECOMMENDED:</strong> For the
            best and smoothest gameplay experience, we recommend playing on a
            laptop or desktop computer.
          </p>
        </form>
      </div>
    </div>
  );
}
