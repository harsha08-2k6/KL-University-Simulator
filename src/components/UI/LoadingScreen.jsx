import React, { useEffect, useState } from 'react';
import { useCampusStore } from '../../store/useCampusStore.js';
import { CAMPUS_INFO } from '../../data/campusLayout.js';

export default function LoadingScreen() {
  const isLoaded = useCampusStore((state) => state.isLoaded);
  const setIsLoaded = useCampusStore((state) => state.setIsLoaded);
  const [shouldRender, setShouldRender] = useState(true);

  useEffect(() => {
    if (isLoaded) return undefined;
    const fallbackTimer = setTimeout(() => {
      setIsLoaded(true);
    }, 3000);
    return () => clearTimeout(fallbackTimer);
  }, [isLoaded, setIsLoaded]);

  useEffect(() => {
    if (!isLoaded) {
      setShouldRender(true);
      return;
    }
    const timer = setTimeout(() => {
      setShouldRender(false);
    }, 650);
    return () => clearTimeout(timer);
  }, [isLoaded]);

  if (!shouldRender) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at 50% 40%, #132038 0%, #090e1a 100%)',
        color: '#f8fafc',
        opacity: isLoaded ? 0 : 1,
        pointerEvents: isLoaded ? 'none' : 'auto',
        transition: 'opacity 0.6s ease',
      }}
      aria-hidden={isLoaded}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '14px',
          textAlign: 'center',
          padding: '24px',
        }}
      >
        <img
          src="./klu-logo.png"
          alt="KL University Campus Simulator logo"
          style={{
            height: '52px',
            width: 'auto',
            filter: 'drop-shadow(0 0 6px rgba(248, 250, 252, 0.35))',
          }}
        />
        <div
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            border: '3px solid rgba(56, 189, 248, 0.2)',
            borderTopColor: '#38bdf8',
            animation: 'kluSpin 0.9s linear infinite',
          }}
        />
        <h2
          style={{
            fontSize: '20px',
            fontWeight: 600,
            letterSpacing: '0.02em',
            color: '#f8fafc',
          }}
        >
          {CAMPUS_INFO.name} — 3D Campus Simulator
        </h2>
        <p
          style={{
            fontSize: '13px',
            color: '#94a3b8',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}
        >
          {CAMPUS_INFO.subtitle} · Loading 3D Environment
        </p>
      </div>
      <style>{`
        @keyframes kluSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
