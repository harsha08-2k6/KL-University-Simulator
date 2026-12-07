import React, { useEffect } from 'react';
import { SPAWN_CONFIG } from '../../data/spawnConfig.js';
import { useGameStore } from '../../store/gameStore.js';

/**
 * Displays the brief welcome banner when spawning at the KL University Main Gate.
 */
export default function WelcomeScreen() {
  const showWelcome = useGameStore((s) => s.showWelcome);
  const setShowWelcome = useGameStore((s) => s.setShowWelcome);
  const characterName = useGameStore((s) => s.character.name);

  useEffect(() => {
    if (!showWelcome) return undefined;
    const timer = setTimeout(() => {
      setShowWelcome(false);
    }, SPAWN_CONFIG.welcomeDurationMs);
    return () => clearTimeout(timer);
  }, [showWelcome, setShowWelcome]);

  if (!showWelcome) return null;

  return (
    <div className="welcome-banner-wrap">
      <div className="hud-glass welcome-banner">
        <div className="welcome-kicker">KL UNIVERSITY • MAIN GATE</div>
        <div className="welcome-text">
          Welcome to KL University, {characterName}!
        </div>
      </div>
    </div>
  );
}
