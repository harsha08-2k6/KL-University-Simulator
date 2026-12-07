import React, { useEffect, useRef } from 'react';
import { MapPin, Pause, User } from 'lucide-react';
import { useGameStore } from '../../store/gameStore.js';
import { ROADS } from '../../data/roads.js';
import { BUILDINGS } from '../../data/buildings.js';
import { SPORTS_FACILITIES } from '../../data/facilities.js';
import { MAIN_CANTEEN_CONFIG } from '../Scene/Buildings/MainCanteen.jsx';

const MAP_W = 200;
const MAP_H = 128;
const WORLD_MIN_X = -520;
const WORLD_MAX_X = 520;
const WORLD_MIN_Z = -260;
const WORLD_MAX_Z = 260;

function toMapX(wx) {
  return ((wx - WORLD_MIN_X) / (WORLD_MAX_X - WORLD_MIN_X)) * MAP_W;
}

function toMapY(wz) {
  return ((wz - WORLD_MIN_Z) / (WORLD_MAX_Z - WORLD_MIN_Z)) * MAP_H;
}

function CampusMinimap({ playerPos, rotationY }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, MAP_W, MAP_H);

    // Background
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(0, 0, MAP_W, MAP_H);

    // Roads
    for (const road of ROADS) {
      ctx.beginPath();
      road.points.forEach(([rx, rz], idx) => {
        const mx = toMapX(rx);
        const my = toMapY(rz);
        if (idx === 0) ctx.moveTo(mx, my);
        else ctx.lineTo(mx, my);
      });
      ctx.strokeStyle = road.type === 'main' || road.type === 'highway' ? '#64748b' : '#475569';
      ctx.lineWidth = road.type === 'main' || road.type === 'highway' ? 2.4 : 1.4;
      ctx.stroke();
    }

    // Sports facilities
    for (const f of SPORTS_FACILITIES) {
      const mx = toMapX(f.position[0]);
      const my = toMapY(f.position[1]);
      const mw = Math.max(3, (f.width / (WORLD_MAX_X - WORLD_MIN_X)) * MAP_W);
      const mh = Math.max(3, (f.depth / (WORLD_MAX_Z - WORLD_MIN_Z)) * MAP_H);
      ctx.fillStyle = f.type === 'cricket' ? 'rgba(34, 197, 94, 0.45)' : 'rgba(56, 189, 248, 0.45)';
      ctx.fillRect(mx - mw / 2, my - mh / 2, mw, mh);
    }

    // Buildings
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    for (const b of BUILDINGS) {
      const mx = toMapX(b.position[0]);
      const my = toMapY(b.position[1]);
      const mw = Math.max(3, (b.width / (WORLD_MAX_X - WORLD_MIN_X)) * MAP_W);
      const mh = Math.max(3, (b.depth / (WORLD_MAX_Z - WORLD_MIN_Z)) * MAP_H);
      ctx.fillRect(mx - mw / 2, my - mh / 2, mw, mh);
    }

    // KL Main Canteen
    const cmx = toMapX(MAIN_CANTEEN_CONFIG.position[0]);
    const cmy = toMapY(MAIN_CANTEEN_CONFIG.position[2]);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cmx - 2.5, cmy - 2.5, 5, 5);

    // Player position & direction arrow
    const px = toMapX(playerPos[0]);
    const py = toMapY(playerPos[2]);

    ctx.save();
    ctx.translate(px, py);
    // rotationY = 0 faces +Z (down on map); sin(rotY) = +X, cos(rotY) = +Z
    ctx.rotate(-rotationY);
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(-4.2, -4.5);
    ctx.lineTo(0, -2.5);
    ctx.lineTo(4.2, -4.5);
    ctx.closePath();
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }, [playerPos, rotationY]);

  return (
    <div className="hud-glass minimap-card">
      <div className="minimap-header">CAMPUS MINIMAP</div>
      <canvas
        ref={canvasRef}
        width={MAP_W}
        height={MAP_H}
        className="minimap-canvas"
      />
    </div>
  );
}

export default function GameHUD() {
  const character = useGameStore((s) => s.character);
  const playerState = useGameStore((s) => s.playerState);
  const pauseGame = useGameStore((s) => s.pauseGame);

  const statusText = !playerState.isGrounded
    ? 'Jumping'
    : playerState.isRunning
      ? 'Running'
      : playerState.speed > 0.4
        ? 'Walking'
        : 'Idle';

  return (
    <>
      {/* Top HUD Bar */}
      <header className="game-hud-top">
        <div className="hud-glass game-player-pill">
          <div className="game-avatar-dot">
            <User size={15} color="#38bdf8" />
          </div>
          <div>
            <div className="game-player-name">
              {character.name}
              <span className="game-gender-tag">
                {character.gender === 'female' ? 'Female' : 'Male'}
              </span>
            </div>
            <div className="game-player-status">
              <span>{statusText}</span>
              <span>•</span>
              <MapPin size={12} color="#38bdf8" />
              <span>{playerState.currentLocation}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="hud-glass hud-button game-pause-btn"
          onClick={pauseGame}
          title="Pause Game (ESC)"
        >
          <Pause size={15} />
          <span>Pause</span>
        </button>
      </header>

      {/* Bottom-Left Minimap */}
      <div className="game-minimap-wrap">
        <CampusMinimap
          playerPos={playerState.position}
          rotationY={playerState.rotationY}
        />
      </div>

      {/* Bottom-Center Controls Legend */}
      <div className="game-controls-legend hud-glass">
        <span><kbd>WASD</kbd> Move</span>
        <span><kbd>SHIFT</kbd> Run</span>
        <span><kbd>SPACE</kbd> Jump</span>
        <span><kbd>Drag</kbd> Look</span>
        <span><kbd>Scroll</kbd> Zoom</span>
        <span><kbd>ESC</kbd> Pause</span>
      </div>
    </>
  );
}
