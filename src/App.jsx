import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Maximize2, Smartphone } from 'lucide-react';
import { useGameStore } from './store/gameStore.js';
import CampusHeader from './components/UI/CampusHeader.jsx';
import NavigationPanel from './components/UI/NavigationPanel.jsx';
import MapControls from './components/UI/MapControls.jsx';
import WelcomeNoticeModal, { UpdatesComingSoonBadge } from './components/UI/WelcomeNoticeModal.jsx';
import GameHUD from './components/Game/GameHUD.jsx';
import GamePauseMenu from './components/Game/GamePauseMenu.jsx';
import DaySelectionScreen from './components/Game/DaySelectionScreen.jsx';
import WelcomeScreen from './components/Game/WelcomeScreen.jsx';
import MobileControls from './components/Controls/MobileControls.jsx';
import LoadingScreen from './components/UI/LoadingScreen.jsx';
import ExperienceSelectionScreen from './components/Home/ExperienceSelectionScreen.jsx';

const CampusScene = lazy(() => import('./components/Scene/CampusScene.jsx'));
const CampusNavigationView = lazy(() => import('./components/Navigation/CampusNavigationView.jsx'));
const CharacterCreation = lazy(() => import('./components/Character/CharacterCreation.jsx'));
const GameScene = lazy(() => import('./components/Game/GameScene.jsx'));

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
    <section className="sr-only" aria-label="About KL NAV">
      <h1>KL NAV — KL University Navigation &amp; 3D Campus Explorer</h1>
      <p>
        Explore KL University through KL NAV. Choose Campus Navigation to search academic blocks,
        departments, libraries, hostels, cafeterias, sports facilities, and parking areas with
        3D campus map directions, or launch the Campus Exploration Game to experience the virtual
        university environment.
      </p>
    </section>
  );

  // Initial Experience Selection Screen (KL NAV Home)
  if (appMode === 'welcome') {
    return (
      <div className="app-container">
        {seoSummary}
        <ExperienceSelectionScreen />
      </div>
    );
  }

  // Campus Navigation Dual Experience
  if (appMode === 'navigation') {
    return (
      <div className="app-container">
        {seoSummary}
        <Suspense fallback={<div style={{ width: '100%', height: '100%', background: '#0f172a' }} />}>
          <CampusNavigationView />
        </Suspense>
      </div>
    );
  }

  // Optional: Campus Overview / Building Stage
  if (appMode === 'builder') {
    return (
      <div className="app-container">
        {seoSummary}
        <div className="canvas-wrapper">
          <Suspense fallback={null}>
            <CampusScene />
          </Suspense>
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
        <Suspense fallback={<LoadingScreen />}>
          <CharacterCreation />
        </Suspense>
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
        <Suspense fallback={null}>
          <GameScene />
        </Suspense>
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
