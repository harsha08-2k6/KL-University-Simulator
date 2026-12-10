import React from 'react';
import { MapPin, X, Building2, Layers, Play } from 'lucide-react';
import { useCampusStore } from '../../store/useCampusStore.js';
import { useGameStore } from '../../store/gameStore.js';
import { CAMPUS_INFO } from '../../data/campusLayout.js';

export default function CampusHeader() {
  const selectedLocation = useCampusStore((state) => state.selectedLocation);
  const setSelectedLocation = useCampusStore((state) => state.setSelectedLocation);
  const enterGameMode = useGameStore((state) => state.enterGameMode);
  const hasStartedGame = useGameStore((state) => state.hasStartedGame);

  const locationCategory = selectedLocation
    ? selectedLocation.category || selectedLocation.type || 'Location'
    : null;

  return (
    <header
      style={{
        position: 'fixed',
        top: '16px',
        left: '16px',
        right: '16px',
        zIndex: 20,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: '12px',
        pointerEvents: 'none',
      }}
    >
      {/* Title & Phase Badge */}
      <div
        className="hud-glass"
        style={{
          pointerEvents: 'auto',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '10px',
          padding: '8px 14px',
        }}
      >
        <img
          src="./klu-logo.png"
          alt="KL University Campus Simulator logo"
          style={{
            height: '26px',
            width: 'auto',
            flexShrink: 0,
            filter: 'drop-shadow(0 0 4px rgba(248, 250, 252, 0.35))',
          }}
        />
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
          <span
            style={{
              fontSize: '14px',
              fontWeight: 600,
              letterSpacing: '0.01em',
              color: '#f8fafc',
            }}
          >
            {CAMPUS_INFO.name}
          </span>
          <span
            style={{
              fontSize: '11px',
              color: '#94a3b8',
              display: 'inline',
            }}
          >
            {CAMPUS_INFO.subtitle}
          </span>
        </div>
        <span
          style={{
            fontSize: '10px',
            fontWeight: 600,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            padding: '2px 7px',
            borderRadius: '999px',
            background: 'rgba(56, 189, 248, 0.16)',
            border: '1px solid rgba(56, 189, 248, 0.4)',
            color: '#7dd3fc',
          }}
        >
          Phase 1
        </span>
        <button
          type="button"
          className="hud-button active"
          onClick={enterGameMode}
          style={{ marginLeft: '6px', padding: '5px 10px' }}
          title={hasStartedGame ? 'Return to Third-Person Simulator' : 'Launch Third-Person Simulator'}
        >
          <Play size={12} fill="currentColor" />
          <span>{hasStartedGame ? 'RETURN TO GAME' : 'Play Mode'}</span>
        </button>
      </div>

      {/* Selected Location Info Pill */}
      {selectedLocation && (
        <div
          className="hud-glass"
          style={{
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '8px 12px',
            maxWidth: '420px',
          }}
        >
          <MapPin size={15} color="#38bdf8" style={{ flexShrink: 0 }} />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#f8fafc',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {selectedLocation.name}
              </span>
              {locationCategory && (
                <span
                  style={{
                    fontSize: '10px',
                    textTransform: 'capitalize',
                    padding: '1px 6px',
                    borderRadius: '999px',
                    background: 'rgba(148, 163, 184, 0.16)',
                    color: '#cbd5e1',
                  }}
                >
                  {locationCategory}
                </span>
              )}
              {typeof selectedLocation.floors === 'number' && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px',
                    fontSize: '10px',
                    color: '#94a3b8',
                  }}
                >
                  <Layers size={10} />
                  {selectedLocation.floors}F
                </span>
              )}
            </div>
            {selectedLocation.description && (
              <p
                style={{
                  fontSize: '11px',
                  color: '#94a3b8',
                  marginTop: '2px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
                title={selectedLocation.description}
              >
                {selectedLocation.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSelectedLocation(null)}
            title="Clear selection"
            aria-label="Clear selected location"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '3px',
              borderRadius: '6px',
            }}
          >
            <X size={14} />
          </button>
        </div>
      )}
    </header>
  );
}
