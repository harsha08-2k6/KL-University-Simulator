import { create } from 'zustand';

export const useDoorStore = create((set, get) => ({
  openDoors: {},
  nearbyDoor: null,

  setDoorOpen: (id, isOpen) =>
    set((state) => ({
      openDoors: { ...state.openDoors, [id]: Boolean(isOpen) },
    })),

  toggleDoor: (id) =>
    set((state) => ({
      openDoors: { ...state.openDoors, [id]: !state.openDoors[id] },
    })),

  setNearbyDoor: (door) => {
    const prev = get().nearbyDoor;
    if (
      prev?.id === door?.id &&
      prev?.isOpen === door?.isOpen &&
      prev?.label === door?.label
    ) {
      return;
    }
    set({ nearbyDoor: door || null });
  },
}));
