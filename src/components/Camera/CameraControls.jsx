import React from 'react';
import { Compass, ArrowDownToLine, Box, Footprints } from 'lucide-react';
import { useCampusStore } from '../../store/useCampusStore.js';
import { CAMERA_PRESETS } from './CameraController.jsx';

const PRESET_BUTTONS = [
  {
    id: 'overview',
    label: 'Overview',
    icon: Compass,
    position: CAMERA_PRESETS.overview.position,
    target: CAMERA_PRESETS.overview.target,
  },
  {
    id: 'top',
    label: 'Top-Down',
    icon: ArrowDownToLine,
    position: CAMERA_PRESETS.top.position,
    target: CAMERA_PRESETS.top.target,
  },
  {
    id: 'isometric',
    label: 'Isometric',
    icon: Box,
    position: CAMERA_PRESETS.isometric.position,
    target: CAMERA_PRESETS.isometric.target,
  },
  {
    id: 'ground',
    label: 'Ground Level',
    icon: Footprints,
    position: CAMERA_PRESETS.ground.position,
    target: CAMERA_PRESETS.ground.target,
  },
];

export function CameraControls({ compact = false }) {
  const cameraMode = useCampusStore((state) => state.cameraMode);
  const setCameraMode = useCampusStore((state) => state.setCameraMode);
  const flyTo = useCampusStore((state) => state.flyTo);

  const handleSelectPreset = (preset) => {
    setCameraMode(preset.id);
    flyTo([...preset.position], [...preset.target]);
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        flexWrap: 'wrap',
      }}
      role="group"
      aria-label="Camera View Presets"
    >
      {PRESET_BUTTONS.map((preset) => {
        const Icon = preset.icon;
        const isActive = cameraMode === preset.id;
        return (
          <button
            key={preset.id}
            type="button"
            className={`hud-button${isActive ? ' active' : ''}`}
            onClick={() => handleSelectPreset(preset)}
            title={`Switch to ${preset.label} view`}
            style={compact ? { padding: '6px 9px', fontSize: '11px' } : undefined}
          >
            <Icon size={14} />
            <span>{preset.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default CameraControls;
