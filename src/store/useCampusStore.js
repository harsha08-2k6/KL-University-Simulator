import { create } from 'zustand';

const DEFAULT_CAMERA_TARGET = {
  position: [0, 380, 420],
  target: [0, 0, 0],
};

export const useCampusStore = create((set) => ({
  selectedLocation: null,
  setSelectedLocation: (loc) =>
    set((state) => {
      if (!loc) return { selectedLocation: null };
      const prev = state.recentLocations.filter((item) => item.id !== loc.id);
      return {
        selectedLocation: loc,
        recentLocations: [loc, ...prev].slice(0, 5),
      };
    }),

  recentLocations: [],

  activeRoute: null,
  setActiveRoute: (route) => set({ activeRoute: route }),
  clearActiveRoute: () => set({ activeRoute: null }),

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
