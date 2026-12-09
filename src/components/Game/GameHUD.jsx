import React, { useEffect, useRef } from 'react';
import { Backpack as BackpackIcon, Eye, MapPin, Pause, User, Wallet } from 'lucide-react';
import { useGameStore } from '../../store/gameStore.js';
import { useMissionStore } from '../../store/missionStore.js';
import { useWalletStore } from '../../store/walletStore.js';
import { useDoorStore } from '../../store/doorStore.js';
import { formatCurrency } from '../../data/walletConfig.js';
import { MISSION_DAYS } from '../../data/missions.js';
import { ROADS } from '../../data/roads.js';
import { BUILDINGS } from '../../data/buildings.js';
import { SPORTS_FACILITIES } from '../../data/facilities.js';
import { MAIN_CANTEEN_CONFIG } from '../Scene/Buildings/MainCanteen.jsx';
import MissionHUD from './MissionHUD.jsx';
import DialogueBox from './DialogueBox.jsx';
import DaySelectionScreen from './DaySelectionScreen.jsx';
import Backpack from '../Inventory/Backpack.jsx';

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

function CampusMinimap({ playerPos, rotationY, waypoint }) {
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

    const px = toMapX(playerPos[0]);
    const py = toMapY(playerPos[2]);

    // Active Mission Waypoint + Direction Line
    if (waypoint) {
      const wx = toMapX(waypoint[0]);
      const wy = toMapY(waypoint[2]);

      // Dashed guide line from player to waypoint
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(wx, wy);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.7)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      // Waypoint pulsing ring & dot
      ctx.beginPath();
      ctx.arc(wx, wy, 5.5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(wx, wy, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = '#facc15';
      ctx.fill();

      // Direction arrow around player pointing toward waypoint
      const angle = Math.atan2(wy - py, wx - px);
      const arrowDist = 11;
      const ax = px + Math.cos(angle) * arrowDist;
      const ay = py + Math.sin(angle) * arrowDist;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(4, 0);
      ctx.lineTo(-2.5, -2.5);
      ctx.lineTo(-2.5, 2.5);
      ctx.closePath();
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.restore();
    }

    // Player position & direction arrow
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
  }, [playerPos, rotationY, waypoint]);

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
  const toggleBackpack = useGameStore((s) => s.toggleBackpack);
  const enterBuilderMode = useGameStore((s) => s.enterBuilderMode);
  const isBackpackOpen = useGameStore((s) => s.isBackpackOpen || s.backpackOpen);
  const isDialogueOpen = useGameStore((s) => s.isDialogueOpen);

  const nearbyInteractable = useMissionStore((s) => s.nearbyInteractable);
  const interactNearby = useMissionStore((s) => s.interactNearby);
  const currentDay = useMissionStore((s) => s.currentDay);
  const currentTaskIndex = useMissionStore((s) => s.currentTaskIndex);
  const isCompleted = useMissionStore((s) => s.isCompleted);
  const playModeType = useMissionStore((s) => s.playModeType);
  const freeDayNumber = useMissionStore((s) => s.freeDayNumber);
  const freeTaskIndex = useMissionStore((s) => s.freeTaskIndex);
  const freeIsCompleted = useMissionStore((s) => s.freeIsCompleted);
  const walletBalance = useWalletStore((s) => s.balance);
  const nearbyDoor = useDoorStore((s) => s.nearbyDoor);
  const openDoors = useDoorStore((s) => s.openDoors);
  const toggleDoor = useDoorStore((s) => s.toggleDoor);

  const activeDayNum = playModeType === 'free-day' ? freeDayNumber : currentDay;
  const activeTaskIdx = playModeType === 'free-day' ? freeTaskIndex : currentTaskIndex;
  const activeIsCompleted = playModeType === 'free-day' ? freeIsCompleted : isCompleted;

  const dayData = MISSION_DAYS.find((d) => d.day === activeDayNum);
  const currentTask = !activeIsCompleted && dayData ? dayData.tasks[activeTaskIdx] : null;
  const activeWaypoint = currentTask?.targetPosition || null;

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

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            className="hud-glass wallet-hud-pill"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              fontSize: 12,
              fontWeight: 700,
              color: '#34d399',
              borderColor: 'rgba(52, 211, 153, 0.35)',
            }}
            title="Student Wallet Balance"
          >
            <Wallet size={14} color="#34d399" />
            <span>WALLET: {formatCurrency(walletBalance)}</span>
          </div>

          <button
            type="button"
            className={`hud-glass hud-button ${isBackpackOpen ? 'active' : ''}`}
            onClick={toggleBackpack}
            title="Open Backpack (B)"
          >
            <BackpackIcon size={15} />
            <span>Backpack [B]</span>
          </button>

          <button
            type="button"
            className="hud-glass hud-button"
            onClick={enterBuilderMode}
            title="Switch to Campus Overview"
          >
            <Eye size={15} />
            <span>Campus View</span>
          </button>

          <button
            type="button"
            className="hud-glass hud-button game-pause-btn"
            onClick={pauseGame}
            title="Pause Game (ESC)"
          >
            <Pause size={15} />
            <span>Pause</span>
          </button>
        </div>
      </header>

      {/* Mission HUD */}
      <MissionHUD />

      {/* Press E to Interact / Door Prompt */}
      {!isDialogueOpen && !isBackpackOpen && (nearbyInteractable || nearbyDoor) && (
        <div
          style={{
            position: 'fixed',
            bottom: 92,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 40,
          }}
        >
          <button
            type="button"
            className="hud-glass hud-button active"
            style={{
              padding: '9px 18px',
              fontSize: 13,
              fontWeight: 700,
              boxShadow: '0 0 20px rgba(56, 189, 248, 0.35)',
            }}
            onClick={() => {
              if (nearbyInteractable) interactNearby();
              else if (nearbyDoor) toggleDoor(nearbyDoor.id);
            }}
          >
            <kbd
              style={{
                background: 'rgba(15, 23, 42, 0.8)',
                border: '1px solid rgba(56, 189, 248, 0.6)',
                borderRadius: 4,
                padding: '1px 6px',
                fontSize: 12,
              }}
            >
              E
            </kbd>
            <span>
              {nearbyInteractable
                ? nearbyInteractable.prompt ||
                  ((nearbyInteractable.id || nearbyInteractable.npcId) === 'senior_student'
                    ? 'Press E to Talk'
                    : `Interact with ${nearbyInteractable.npcName || nearbyInteractable.label || 'NPC'}`)
                : openDoors?.[nearbyDoor.id]
                  ? `Close ${nearbyDoor.label || 'Door'}`
                  : `Open ${nearbyDoor.label || 'Door'}`}
            </span>
          </button>
        </div>
      )}

      {/* Dialogue, Day Selection & Backpack Modals */}
      <DialogueBox />
      <DaySelectionScreen />
      <Backpack />

      {/* Bottom-Left Minimap */}
      <div className="game-minimap-wrap">
        <CampusMinimap
          playerPos={playerState.position}
          rotationY={playerState.rotationY}
          waypoint={activeWaypoint}
        />
      </div>

      {/* Bottom-Center Controls Legend */}
      <div className="game-controls-legend hud-glass">
        <span><kbd>WASD</kbd> Move</span>
        <span><kbd>SHIFT</kbd> Run</span>
        <span><kbd>SPACE</kbd> Jump</span>
        <span><kbd>E</kbd> Interact</span>
        <span><kbd>B</kbd> Backpack</span>
        <span><kbd>ESC</kbd> Pause</span>
      </div>
    </>
  );
}
