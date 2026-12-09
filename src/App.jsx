import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Smartphone } from 'lucide-react';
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

export function isTouchDevice() {
  if (typeof window === 'undefined') return false;
  return (
    Boolean(window.matchMedia?.('(pointer: coarse)')?.matches) ||
    'ontouchstart' in window ||
    (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0)
  );
}

export function requestLandscapeFullscreen() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  try {
    const el = document.documentElement;
    const req =
      el.requestFullscreen ||
      el.webkitRequestFullscreen ||
      el.msRequestFullscreen;
    if (typeof req === 'function' && !document.fullscreenElement) {
      Promise.resolve(req.call(el)).catch(() => {});
    }
  } catch {
    // Ignore fullscreen errors on unsupported browsers
  }
  try {
    window.screen?.orientation?.lock?.('landscape')?.catch?.(() => {});
  } catch {
    // Ignore orientation lock errors (e.g., iOS Safari)
  }
}

export default function App() {
  const appMode = useGameStore((s) => s.appMode);
  const phase = useGameStore((s) => s.phase);
  const daySelectionOpen = useGameStore((s) => s.daySelectionOpen);
  const welcomeBackMessage = useGameStore((s) => s.welcomeBackMessage);
  const clearWelcomeBackMessage = useGameStore((s) => s.clearWelcomeBackMessage);

  const [isTouch] = useState(() => isTouchDevice());
  const [isPortrait, setIsPortrait] = useState(() =>
    typeof window !== 'undefined' ? window.innerHeight > window.innerWidth : false
  );
  const [dismissedPortraitPrompt, setDismissedPortraitPrompt] = useState(false);
  const prevPhaseRef = useRef(phase);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const updateOrientation = () => {
      const portrait = window.innerHeight > window.innerWidth;
      setIsPortrait(portrait);
      if (!portrait) {
        setDismissedPortraitPrompt(false);
      }
    };
    window.addEventListener('resize', updateOrientation);
    window.addEventListener('orientationchange', updateOrientation);
    return () => {
      window.removeEventListener('resize', updateOrientation);
      window.removeEventListener('orientationchange', updateOrientation);
    };
  }, []);

  // Attempt landscape fullscreen automatically when entering playing phase on touch devices
  useEffect(() => {
    if (isTouch && appMode === 'game' && phase === 'playing' && prevPhaseRef.current !== 'playing') {
      requestLandscapeFullscreen();
    }
    prevPhaseRef.current = phase;
  }, [isTouch, appMode, phase]);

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

  const showLandscapePrompt =
    isTouch &&
    appMode === 'game' &&
    phase === 'playing' &&
    isPortrait &&
    !dismissedPortraitPrompt;

  const landscapePromptOverlay = showLandscapePrompt ? (
    <div className="mobile-landscape-overlay" role="dialog" aria-modal="true">
      <div className="hud-glass mobile-landscape-card">
        <div className="mobile-landscape-icon">
          <Smartphone size={28} color="#38bdf8" />
        </div>
        <h3 className="mobile-landscape-title">Rotate for Best Experience</h3>
        <p className="mobile-landscape-desc">
          Play KL University Campus Simulator in horizontal landscape fullscreen
          for smoother controls and full HUD visibility.
        </p>
        <div className="mobile-landscape-actions">
          <button
            type="button"
            className="char-start-btn"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={() => {
              requestLandscapeFullscreen();
            }}
          >
            <Maximize2 size={16} />
            <span>TAP FOR LANDSCAPE FULLSCREEN</span>
          </button>
          <button
            type="button"
            className="hud-button"
            style={{ width: '100%', justifyContent: 'center', padding: '10px 14px' }}
            onClick={() => setDismissedPortraitPrompt(true)}
          >
            Continue Anyway
          </button>
        </div>
      </div>
    </div>
  ) : null;

  const seoSummary = (
    <section className="sr-only" aria-label="About KL University Campus Simulator">
      <h1>KL University Campus Simulator — Explore KL University in 3D</h1>
      <p>
        Explore KL University through an interactive 3D campus simulator. Discover academic
        blocks including R Block, navigate campus roads and landmarks from the Main Gate, visit
        the Main Canteen, Sateesh Canteen, Fee Cabin, and sports facilities, complete campus
        missions, and experience a virtual university environment.
      </p>
    </section>
  );

  // Optional: Campus Overview / Building Stage
  if (appMode === 'builder') {
    return (
      <div className="app-container">
        {seoSummary}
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
        {seoSummary}
        <CharacterCreation />
        <UpdatesComingSoonBadge />
        {daySelectionOpen && <DaySelectionScreen />}
        <WelcomeNoticeModal />
      </div>
    );
  }

  return (
    <div className="app-container">
      {seoSummary}
      <div className="canvas-wrapper">
        <GameScene />
      </div>
      <GameHUD />
      <WelcomeScreen />
      {welcomeBackToast}
      <GamePauseMenu />
      <MobileControls />
      {landscapePromptOverlay}
      <LoadingScreen />
      <UpdatesComingSoonBadge />
      {daySelectionOpen && phase !== 'playing' && <DaySelectionScreen />}
      <WelcomeNoticeModal />
    </div>
  );
}
