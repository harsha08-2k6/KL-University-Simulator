import React, { useState } from 'react';
import { Play, RotateCw, User, Sparkles } from 'lucide-react';
import { GENDERS, OUTFITS } from '../../data/characterConfig.js';
import { useGameStore } from '../../store/gameStore.js';
import CharacterPreview from './CharacterPreview.jsx';

export default function CharacterCreation() {
  const character = useGameStore((s) => s.character);
  const setCharacterField = useGameStore((s) => s.setCharacterField);
  const startGame = useGameStore((s) => s.startGame);
  const enterBuilderMode = useGameStore((s) => s.enterBuilderMode);

  const [autoRotate, setAutoRotate] = useState(true);
  const [nameInput, setNameInput] = useState(
    character.name === 'Student' ? '' : character.name
  );

  const handleStart = (e) => {
    e.preventDefault();
    const trimmed = nameInput.trim() || 'Student';
    setCharacterField('name', trimmed);
    startGame();
  };

  return (
    <div className="char-creation-backdrop">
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
            <div className="char-kicker">KL UNIVERSITY • OPEN-WORLD SIMULATOR</div>
            <h1 className="char-title">Create Your Student</h1>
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

          {/* Start Game CTA */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              className="hud-button"
              onClick={enterBuilderMode}
              style={{ padding: '14px 16px' }}
            >
              Campus View
            </button>
            <button type="submit" className="char-start-btn" style={{ flex: 1 }}>
              <Play size={18} fill="currentColor" />
              <span>START GAME</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
