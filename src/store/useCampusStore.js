import { create } from 'zustand';

const DEFAULT_CAMERA_TARGET = {
  position: [0, 380, 420],
  target: [0, 0, 0],
};

export const useCampusStore = create((set) => ({
  selectedLocation: null,
  setSelectedLocation: (loc) => set({ selectedLocation: loc }),

  cameraMode: 'overview',
  setCameraMode: (mode) => set({ cameraMode: mode }),

  cameraTarget: null,
  flyTo: (position, target) =>
    set({
      cameraTarget: {
        position,
        target,
        timestamp: Date.now(),
      },
    }),

  resetCamera: () =>
    set({
      cameraMode: 'overview',
      cameraTarget: {
        position: [...DEFAULT_CAMERA_TARGET.position],
        target: [...DEFAULT_CAMERA_TARGET.target],
        timestamp: Date.now(),
      },
    }),

  zoomAction: null,
  triggerZoom: (type) =>
    set({
      zoomAction: {
        type,
        timestamp: Date.now(),
      },
    }),

  isLoaded: false,
  setIsLoaded: (val) => set({ isLoaded: val }),
}));
