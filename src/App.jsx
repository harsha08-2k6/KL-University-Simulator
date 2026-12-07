import React from 'react';
import { useGameStore } from './store/gameStore.js';
import CampusScene from './components/Scene/CampusScene.jsx';
import CampusHeader from './components/UI/CampusHeader.jsx';
import NavigationPanel from './components/UI/NavigationPanel.jsx';
import MapControls from './components/UI/MapControls.jsx';
import CharacterCreation from './components/Character/CharacterCreation.jsx';
import GameScene from './components/Game/GameScene.jsx';
import GameHUD from './components/Game/GameHUD.jsx';
import GamePauseMenu from './components/Game/GamePauseMenu.jsx';
import WelcomeScreen from './components/Game/WelcomeScreen.jsx';
import MobileControls from './components/Controls/MobileControls.jsx';
import LoadingScreen from './components/UI/LoadingScreen.jsx';

export default function App() {
  const appMode = useGameStore((s) => s.appMode);
  const phase = useGameStore((s) => s.phase);

  // Default: Campus Overview / Building Stage (just like before)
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
      </div>
    );
  }

  // Third-Person Gameplay Mode
  if (phase === 'character-creation') {
    return (
      <div className="app-container">
        <CharacterCreation />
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
      <GamePauseMenu />
      <MobileControls />
      <LoadingScreen />
    </div>
  );
}
