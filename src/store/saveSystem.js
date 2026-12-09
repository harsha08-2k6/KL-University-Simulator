const UNIFIED_SAVE_KEY = 'klu_simulator_save_v1';
const LEGACY_GAME_KEY = 'klu_campus_save_v1';
const LEGACY_MISSIONS_KEY = 'klu_missions_v1';
const LEGACY_INVENTORY_KEY = 'klu_inventory_v1';
const WALLET_KEY = 'klu_wallet_v1';
const SCHEMA_VERSION = 1;

// Cached store references to allow synchronous saveAllProgress() without circular imports
const storeCache = {
  game: null,
  mission: null,
  inventory: null,
  wallet: null,
};

function warmStoreCache() {
  if (typeof window === 'undefined') return;
  import('./gameStore.js')
    .then((m) => {
      storeCache.game = m.useGameStore || m.default || null;
    })
    .catch(() => {});
  import('./missionStore.js')
    .then((m) => {
      storeCache.mission = m.useMissionStore || m.default || null;
    })
    .catch(() => {});
  import('./inventoryStore.js')
    .then((m) => {
      storeCache.inventory = m.useInventoryStore || m.default || null;
    })
    .catch(() => {});
  import('./walletStore.js')
    .then((m) => {
      storeCache.wallet = m.useWalletStore || m.default || null;
    })
    .catch(() => {});
}

warmStoreCache();

function safeGetItem(key) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

function safeRemoveItem(key) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

function safeParseJSON(raw) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function unwrapZustandPersist(parsed) {
  if (!parsed || typeof parsed !== 'object') return null;
  if (parsed.state && typeof parsed.state === 'object') {
    return parsed.state;
  }
  return parsed;
}

export function computeCompletedDays(missionState) {
  if (!missionState || typeof missionState !== 'object') return [];
  if (missionState.isCompleted) {
    return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  }
  const currentDay = Number(missionState.currentDay) || 1;
  const days = [];
  for (let d = 1; d < currentDay && d <= 10; d += 1) {
    days.push(d);
  }
  return days;
}

function buildSavePayloadFromStores() {
  const gameState = storeCache.game?.getState?.();
  const missionState = storeCache.mission?.getState?.();
  const inventoryState = storeCache.inventory?.getState?.();
  const walletState = storeCache.wallet?.getState?.();

  const legacyGame = safeParseJSON(safeGetItem(LEGACY_GAME_KEY));
  const legacyMission = unwrapZustandPersist(safeParseJSON(safeGetItem(LEGACY_MISSIONS_KEY)));
  const legacyInventory = unwrapZustandPersist(safeParseJSON(safeGetItem(LEGACY_INVENTORY_KEY)));
  const legacyWallet = unwrapZustandPersist(safeParseJSON(safeGetItem(WALLET_KEY)));

  const g = gameState || legacyGame || {};
  const m = missionState || legacyMission || {};
  const inv = inventoryState || legacyInventory || {};
  const w = walletState || legacyWallet || {};

  const items = Array.isArray(inv.items) ? inv.items : [];
  const admissionForm = items.find((i) => i.id === 'admission_form') || null;
  const feeReceipt = items.find((i) => i.id === 'fee_receipt') || null;
  const universityId = items.find((i) => i.id === 'university_id') || null;

  const completedDays = computeCompletedDays(m);

  return {
    schemaVersion: SCHEMA_VERSION,
    player: {
      playerName: g.character?.name || g.playerName || 'Student',
      gender: g.character?.gender === 'female' ? 'female' : 'male',
      outfit: g.character?.outfitId || g.outfit || 'kl-casual',
      accessory: g.character?.accessory || g.accessory || 'none',
      playerPosition: Array.isArray(g.playerPosition) ? [...g.playerPosition] : [-376, 1.25, -16.2],
      rotationY: typeof g.playerState?.rotationY === 'number' ? g.playerState.rotationY : Math.PI / 2,
    },
    progression: {
      currentDay: Number(m.currentDay) || 1,
      currentTaskIndex: Number(m.currentTaskIndex) || 0,
      completedTasks: m.completedTasks && typeof m.completedTasks === 'object' ? m.completedTasks : {},
      completedDays,
      unlockedDays: Number(m.unlockedDays) || 1,
      isCompleted: Boolean(m.isCompleted),
      freeExplorationMode: Boolean(m.freeExplorationMode),
      seniorConvoStep: m.seniorConvoStep ?? null,
      seniorConvoState: m.seniorConvoState && typeof m.seniorConvoState === 'object' ? m.seniorConvoState : null,
    },
    wallet: {
      balance: typeof w.balance === 'number' ? w.balance : 10000,
      startingBalance: typeof w.startingBalance === 'number' ? w.startingBalance : 10000,
      transactions: Array.isArray(w.transactions) ? w.transactions : [],
    },
    documents: {
      admissionForm,
      feeReceipt,
      universityId,
    },
    inventory: {
      items,
      idCardEquipped: Boolean(inv.idCardEquipped),
      contacts: Array.isArray(inv.contacts) ? inv.contacts : [],
    },
    gateAccess: {
      mainGateOpen: Boolean(g.mainGateOpen),
      hasIdCard: Boolean(universityId),
      idCardVerified: Boolean(universityId && inv.idCardEquipped),
    },
    gameplay: {
      hasStartedGame: Boolean(g.hasStartedGame),
      phase: g.phase || 'character-creation',
      appMode: g.appMode || 'game',
      lastSavedAt: Date.now(),
    },
    freeDay: {
      playModeType: m.playModeType || 'story',
      freeDayNumber: Number(m.freeDayNumber) || 1,
      freeCompletedTasks:
        m.freeCompletedTasks && typeof m.freeCompletedTasks === 'object'
          ? m.freeCompletedTasks
          : {},
      storySavedPosition: g.storySavedPosition || null,
    },
  };
}

/**
 * Persists unified simulator state to `klu_simulator_save_v1`.
 */
export function saveAllProgress() {
  try {
    const payload = buildSavePayloadFromStores();
    safeSetItem(UNIFIED_SAVE_KEY, JSON.stringify(payload));
    return payload;
  } catch {
    return null;
  }
}

function sanitizeLoadedSave(save) {
  if (!save || typeof save !== 'object') return save;

  const completedDays = Array.isArray(save.progression?.completedDays)
    ? save.progression.completedDays
    : computeCompletedDays(save.progression);
  const hasUnlockedFreeDay =
    completedDays.includes(1) && completedDays.includes(2);

  if (save.freeDay?.playModeType === 'free-day' && !hasUnlockedFreeDay) {
    save.freeDay = {
      ...save.freeDay,
      playModeType: 'story',
      freeDayNumber: 1,
    };
  }

  const items = Array.isArray(save.inventory?.items) ? save.inventory.items : [];
  const hasUniversityId = Boolean(
    save.documents?.universityId ||
      items.some((item) => item && item.id === 'university_id')
  );

  if (!hasUniversityId) {
    if (save.inventory && typeof save.inventory === 'object') {
      save.inventory.idCardEquipped = false;
    }
    if (save.gateAccess && typeof save.gateAccess === 'object') {
      save.gateAccess.hasIdCard = false;
      save.gateAccess.idCardVerified = false;
    }
  }

  return save;
}

/**
 * Loads unified simulator save (`klu_simulator_save_v1`) with safe migration
 * from legacy keys (`klu_campus_save_v1`, `klu_missions_v1`, `klu_inventory_v1`).
 */
export function loadAllProgress() {
  const existing = safeParseJSON(safeGetItem(UNIFIED_SAVE_KEY));
  if (existing && existing.schemaVersion === SCHEMA_VERSION && existing.player) {
    const sanitized = sanitizeLoadedSave(existing);
    safeSetItem(UNIFIED_SAVE_KEY, JSON.stringify(sanitized));
    return sanitized;
  }

  // Attempt migration from legacy keys if any exist
  const legacyGame = safeParseJSON(safeGetItem(LEGACY_GAME_KEY));
  const legacyMission = unwrapZustandPersist(safeParseJSON(safeGetItem(LEGACY_MISSIONS_KEY)));
  const legacyInventory = unwrapZustandPersist(safeParseJSON(safeGetItem(LEGACY_INVENTORY_KEY)));

  if (!legacyGame && !legacyMission && !legacyInventory) {
    return null;
  }

  try {
    const migrated = sanitizeLoadedSave(buildSavePayloadFromStores());
    safeSetItem(UNIFIED_SAVE_KEY, JSON.stringify(migrated));
    return migrated;
  } catch {
    return null;
  }
}

/**
 * Resets all gameplay, mission, inventory, and wallet saves.
 * Explicitly preserves `klu_campus_notice_seen_v1`.
 */
export function resetAllProgress() {
  safeRemoveItem(UNIFIED_SAVE_KEY);
  safeRemoveItem(LEGACY_GAME_KEY);
  safeRemoveItem(LEGACY_MISSIONS_KEY);
  safeRemoveItem(LEGACY_INVENTORY_KEY);
  safeRemoveItem(WALLET_KEY);

  try {
    storeCache.inventory?.getState?.()?.resetInventory?.();
  } catch {
    // Ignore
  }
  try {
    storeCache.mission?.getState?.()?.resetMissions?.();
  } catch {
    // Ignore
  }
  try {
    storeCache.wallet?.getState?.()?.resetWallet?.();
  } catch {
    // Ignore
  }

  // Also trigger async reset in case a store wasn't cached yet
  import('./inventoryStore.js')
    .then((m) => m.useInventoryStore?.getState?.()?.resetInventory?.())
    .catch(() => {});
  import('./missionStore.js')
    .then((m) => m.useMissionStore?.getState?.()?.resetMissions?.())
    .catch(() => {});
  import('./walletStore.js')
    .then((m) => m.useWalletStore?.getState?.()?.resetWallet?.())
    .catch(() => {});
}
