import React from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Map } from 'lucide-react';
import { useCampusStore } from '../../store/useCampusStore.js';
import CameraControls from '../Camera/CameraControls.jsx';
import { CAMERA_PRESETS } from '../Camera/CameraController.jsx';

export default function MapControls() {
  const cameraMode = useCampusStore((state) => state.cameraMode);
  const setCameraMode = useCampusStore((state) => state.setCameraMode);
  const flyTo = useCampusStore((state) => state.flyTo);
  const resetCamera = useCampusStore((state) => state.resetCamera);
  const triggerZoom = useCampusStore((state) => state.triggerZoom);

  const isTopOverview = cameraMode === 'top';

  const handleToggleMapOverview = () => {
    const nextMode = isTopOverview ? 'overview' : 'top';
    const preset = CAMERA_PRESETS[nextMode];
    setCameraMode(nextMode);
    flyTo([...preset.position], [...preset.target]);
  };

  return (
    <div
      className="hud-glass"
      style={{
        position: 'fixed',
        bottom: '16px',
        right: '16px',
        zIndex: 20,
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 10px',
        flexWrap: 'wrap',
        maxWidth: 'calc(100vw - 32px)',
      }}
      role="toolbar"
      aria-label="Map and Camera Controls"
    >
      {/* Zoom & Reset Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
        <button
          type="button"
          className="hud-button"
          onClick={() => triggerZoom('in')}
          title="Zoom In"
          aria-label="Zoom In"
          style={{ padding: '6px 8px' }}
        >
          <ZoomIn size={15} />
        </button>
        <button
          type="button"
          className="hud-button"
          onClick={() => triggerZoom('out')}
          title="Zoom Out"
          aria-label="Zoom Out"
          style={{ padding: '6px 8px' }}
        >
          <ZoomOut size={15} />
        </button>
        <button
          type="button"
          className="hud-button"
          onClick={resetCamera}
          title="Reset Camera"
          aria-label="Reset Camera"
          style={{ padding: '6px 9px', fontSize: '11px' }}
        >
          <RotateCcw size={14} />
          <span>Reset</span>
        </button>
        <button
          type="button"
          className={`hud-button${isTopOverview ? ' active' : ''}`}
          onClick={handleToggleMapOverview}
          title="Toggle Map Overview"
          aria-label="Toggle Map Overview"
          style={{ padding: '6px 9px', fontSize: '11px' }}
        >
          <Map size={14} />
          <span>Map</span>
        </button>
      </div>

      {/* Divider */}
      <div
        style={{
          width: '1px',
          height: '22px',
          background: 'rgba(148, 163, 184, 0.22)',
        }}
      />

      {/* Camera View Presets */}
      <CameraControls compact />
    </div>
  );
}
