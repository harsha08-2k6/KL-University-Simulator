import React, { useEffect } from 'react';
import { useGameStore } from './store/gameStore.js';
import CampusScene from './components/Scene/CampusScene.jsx';
import CampusHeader from './components/UI/CampusHeader.jsx';
import NavigationPanel from './components/UI/NavigationPanel.jsx';
import MapControls from './components/UI/MapControls.jsx';
import WelcomeNoticeModal, { UpdatesComingSoonBadge } from './components/UI/WelcomeNoticeModal.jsx';
import CharacterCreation from './components/Character/CharacterCreation.jsx';
import GameScene from './components/Game/GameScene.jsx';
import GameHUD from './components/Game/GameHUD.jsx';
import GamePauseMenu from './components/Game/GamePauseMenu.jsx';
import DaySelectionScreen from './components/Game/DaySelectionScreen.jsx';
import WelcomeScreen from './components/Game/WelcomeScreen.jsx';
import MobileControls from './components/Controls/MobileControls.jsx';
import LoadingScreen from './components/UI/LoadingScreen.jsx';

export default function App() {
  const appMode = useGameStore((s) => s.appMode);
  const phase = useGameStore((s) => s.phase);
  const daySelectionOpen = useGameStore((s) => s.daySelectionOpen);
  const welcomeBackMessage = useGameStore((s) => s.welcomeBackMessage);
  const clearWelcomeBackMessage = useGameStore((s) => s.clearWelcomeBackMessage);

  useEffect(() => {
    if (!welcomeBackMessage || appMode !== 'game' || phase !== 'playing') return undefined;
    const timer = setTimeout(() => {
      clearWelcomeBackMessage();
    }, 5500);
    return () => clearTimeout(timer);
  }, [welcomeBackMessage, appMode, phase, clearWelcomeBackMessage]);

  const welcomeBackToast =
    welcomeBackMessage && appMode === 'game' && phase === 'playing' ? (
      <div
        className="hud-glass"
        onClick={clearWelcomeBackMessage}
        role="status"
        style={{
          position: 'fixed',
          top: '76px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 45,
          padding: '10px 18px',
          borderRadius: '999px',
          border: '1px solid rgba(56, 189, 248, 0.4)',
          color: '#e0f2fe',
          fontSize: '13px',
          fontWeight: 600,
          cursor: 'pointer',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.4)',
          whiteSpace: 'nowrap',
        }}
      >
        {welcomeBackMessage}
      </div>
    ) : null;

  // Optional: Campus Overview / Building Stage
  if (appMode === 'builder') {
    return (
      <div className="app-container">
        <div className="canvas-wrapper">
          <CampusScene />
        </div>
        <CampusHeader />
        <NavigationPanel />
        <MapControls />
        <LoadingScreen />
        <UpdatesComingSoonBadge />
        {daySelectionOpen && <DaySelectionScreen />}
        <WelcomeNoticeModal />
      </div>
    );
  }

  // Third-Person Gameplay Mode
  if (phase === 'character-creation') {
    return (
      <div className="app-container">
        <CharacterCreation />
        <UpdatesComingSoonBadge />
        {daySelectionOpen && <DaySelectionScreen />}
        <WelcomeNoticeModal />
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="canvas-wrapper">
        <GameScene />
      </div>
      <GameHUD />
      <WelcomeScreen />
      {welcomeBackToast}
      <GamePauseMenu />
      <MobileControls />
      <LoadingScreen />
      <UpdatesComingSoonBadge />
      {daySelectionOpen && phase !== 'playing' && <DaySelectionScreen />}
      <WelcomeNoticeModal />
    </div>
  );
}
