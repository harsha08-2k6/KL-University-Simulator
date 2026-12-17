import React, { useMemo } from 'react';
import {
  Compass,
  Gamepad2,
  MapPin,
  Navigation,
  ArrowRight,
  Sparkles,
  Trophy,
  Building2,
} from 'lucide-react';
import { useGameStore } from '../../store/gameStore.js';
import { BUILDINGS } from '../../data/buildings.js';
import { ROADS } from '../../data/roads.js';
import { SPORTS_FACILITIES } from '../../data/facilities.js';

const PREVIEW_W = 360;
const PREVIEW_H = 180;
const MIN_X = -480;
const MAX_X = 480;
const MIN_Z = -250;
const MAX_Z = 250;

function mapX(x) {
  return ((x - MIN_X) / (MAX_X - MIN_X)) * PREVIEW_W;
}

function mapY(z) {
  return ((z - MIN_Z) / (MAX_Z - MIN_Z)) * PREVIEW_H;
}

function CampusMapPreviewSVG() {
  const roadPaths = useMemo(
    () =>
      ROADS.map((road) => {
        const d = road.points
          .map(([rx, rz], i) => `${i === 0 ? 'M' : 'L'}${mapX(rx).toFixed(1)},${mapY(rz).toFixed(1)}`)
          .join(' ');
        return { id: road.id, d, isMain: road.type === 'main' || road.type === 'highway' };
      }),
    []
  );

  // Sample route from Main Gate (-370, -23) along KL Univ Main Rd to Central Library (-198, 26)
  const sampleRoute = `M${mapX(-370).toFixed(1)},${mapY(-23).toFixed(1)} L${mapX(-234).toFixed(1)},${mapY(-21).toFixed(1)} L${mapX(-198).toFixed(1)},${mapY(26).toFixed(1)}`;

  return (
    <svg
      viewBox={`0 0 ${PREVIEW_W} ${PREVIEW_H}`}
      className="kl-nav-preview-svg"
      role="img"
      aria-label="Preview of KL University Campus Map"
    >
      <defs>
        <linearGradient id="navMapBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#eff6ff" />
          <stop offset="100%" stopColor="#dbeafe" />
        </linearGradient>
      </defs>
      <rect width={PREVIEW_W} height={PREVIEW_H} rx="12" fill="url(#navMapBg)" />

      {/* Sports Facilities */}
      {SPORTS_FACILITIES.map((f) => {
        const x = mapX(f.position[0]);
        const y = mapY(f.position[1]);
        const w = Math.max(6, (f.width / (MAX_X - MIN_X)) * PREVIEW_W);
        const h = Math.max(5, (f.depth / (MAX_Z - MIN_Z)) * PREVIEW_H);
        return (
          <rect
            key={f.id}
            x={x - w / 2}
            y={y - h / 2}
            width={w}
            height={h}
            rx="2"
            fill={f.type === 'cricket' ? '#bbf7d0' : '#bae6fd'}
            stroke={f.type === 'cricket' ? '#22c55e' : '#38bdf8'}
            strokeWidth="0.7"
          />
        );
      })}

      {/* Roads */}
      {roadPaths.map((r) => (
        <path
          key={r.id}
          d={r.d}
          fill="none"
          stroke={r.isMain ? '#64748b' : '#94a3b8'}
          strokeWidth={r.isMain ? 2.4 : 1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}

      {/* Buildings */}
      {BUILDINGS.map((b) => {
        const x = mapX(b.position[0]);
        const y = mapY(b.position[1]);
        const w = Math.max(5, (b.width / (MAX_X - MIN_X)) * PREVIEW_W);
        const h = Math.max(4, (b.depth / (MAX_Z - MIN_Z)) * PREVIEW_H);
        return (
          <rect
            key={b.id}
            x={x - w / 2}
            y={y - h / 2}
            width={w}
            height={h}
            rx="1.5"
            fill="#ffffff"
            stroke="#1e40af"
            strokeOpacity="0.45"
            strokeWidth="0.9"
          />
        );
      })}

      {/* Highlighted Navigation Path */}
      <path
        d={sampleRoute}
        fill="none"
        stroke="#0284c7"
        strokeWidth="3"
        strokeDasharray="4 3"
        strokeLinecap="round"
      />

      {/* Location Pins */}
      {[
        { x: -370, z: -23, color: '#16a34a', label: 'Gate' },
        { x: -198, z: 26, color: '#2563eb', label: 'Library' },
        { x: -41.2, z: 144.8, color: '#0284c7', label: 'R Block' },
        { x: 20, z: 62.6, color: '#ea580c', label: 'Canteen' },
      ].map((pin) => (
        <g key={pin.label} transform={`translate(${mapX(pin.x)}, ${mapY(pin.z)})`}>
          <circle r="6.5" fill={pin.color} fillOpacity="0.2" />
          <circle r="3.6" fill={pin.color} stroke="#ffffff" strokeWidth="1.2" />
        </g>
      ))}
    </svg>
  );
}

export default function ExperienceSelectionScreen() {
  const enterNavigationMode = useGameStore((s) => s.enterNavigationMode);
  const enterGameMode = useGameStore((s) => s.enterGameMode);
  const hasStartedGame = useGameStore((s) => s.hasStartedGame);

  return (
    <div className="klnav-home">
      <div className="klnav-home-inner">
        {/* Top Brand Header */}
        <header className="klnav-home-header">
          <div className="klnav-brand-pill">
            <img
              src="./klu-logo.png"
              alt="KL University Logo"
              className="klnav-brand-logo"
            />
            <div className="klnav-brand-divider" />
            <div className="klnav-brand-text">
              <span className="klnav-brand-name">KL NAV</span>
              <span className="klnav-brand-sub">KL University · Vaddeswaram Campus</span>
            </div>
          </div>
        </header>

        {/* Hero Heading */}
        <div className="klnav-hero">
          <h1 className="klnav-hero-title">Welcome to KL NAV</h1>
          <p className="klnav-hero-subtitle">
            Your campus, your way. Navigate your university or explore it through an interactive adventure.
          </p>
        </div>

        {/* Dual Experience Selection Cards */}
        <div className="klnav-cards-grid">
          {/* Option A: Campus Navigation */}
          <article className="klnav-card klnav-card-nav" onClick={enterNavigationMode}>
            <div className="klnav-card-preview klnav-card-preview-nav">
              <CampusMapPreviewSVG />
              <div className="klnav-preview-badge klnav-preview-badge-nav">
                <Navigation size={13} />
                <span>Interactive 3D Directory &amp; Routes</span>
              </div>
            </div>

            <div className="klnav-card-body">
              <div className="klnav-card-tag klnav-card-tag-nav">
                <MapPin size={13} />
                <span>WAYFINDING &amp; DIRECTORY</span>
              </div>
              <h2 className="klnav-card-title klnav-card-title-nav">Campus Navigation</h2>
              <p className="klnav-card-desc klnav-card-desc-nav">
                Find classrooms, departments, laboratories, libraries, offices, cafeterias, and other university facilities with ease.
              </p>

              <div className="klnav-card-features klnav-card-features-nav">
                <span><Building2 size={14} /> Searchable Directory</span>
                <span><Compass size={14} /> Campus Road Directions</span>
              </div>

              <button
                type="button"
                className="klnav-card-btn klnav-card-btn-nav"
                onClick={(e) => {
                  e.stopPropagation();
                  enterNavigationMode();
                }}
              >
                <span>Explore Campus Map</span>
                <ArrowRight size={17} />
              </button>
            </div>
          </article>

          {/* Option B: Campus Exploration Game */}
          <article className="klnav-card klnav-card-game" onClick={enterGameMode}>
            <div className="klnav-card-preview klnav-card-preview-game">
              <div className="klnav-game-visual">
                <img
                  src="./game-preview.jpg"
                  alt="KL University 3D Campus Exploration Game preview"
                  className="klnav-game-preview-img"
                  loading="eager"
                />
                <div className="klnav-game-preview-scrim" />
                <div className="klnav-game-chips">
                  <span>3D Third-Person Avatar</span>
                  <span>10-Day Story Missions</span>
                  <span>Campus Wallet &amp; Backpack</span>
                </div>
              </div>
              <div className="klnav-preview-badge klnav-preview-badge-game">
                <Sparkles size={13} />
                <span>{hasStartedGame ? 'Adventure In Progress' : '3D Open-World Simulator'}</span>
              </div>
            </div>

            <div className="klnav-card-body">
              <div className="klnav-card-tag klnav-card-tag-game">
                <Trophy size={13} />
                <span>INTERACTIVE ADVENTURE</span>
              </div>
              <h2 className="klnav-card-title klnav-card-title-game">Campus Exploration Game</h2>
              <p className="klnav-card-desc klnav-card-desc-game">
                Discover KL University through interactive exploration, missions, challenges, and exciting campus activities.
              </p>

              <div className="klnav-card-features klnav-card-features-game">
                <span><Sparkles size={14} /> Story &amp; Missions</span>
                <span><Gamepad2 size={14} /> Walk, Sprint &amp; Explore</span>
              </div>

              <button
                type="button"
                className="klnav-card-btn klnav-card-btn-game"
                onClick={(e) => {
                  e.stopPropagation();
                  enterGameMode();
                }}
              >
                <span>Start Exploring</span>
                <ArrowRight size={17} />
              </button>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
