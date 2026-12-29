import { SAVE_KEY } from '../config.js';

const DEFAULT_SAVE = {
  version: 1,
  settings: {
    graphics: 'high',
    screenShake: true,
    audio: true
  },
  stats: {
    bestWave: 0,
    totalKills: 0,
    victories: 0
  }
};

function cloneDefaults() {
  return JSON.parse(JSON.stringify(DEFAULT_SAVE));
}

export function loadSave() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return cloneDefaults();
    const parsed = JSON.parse(raw);
    return {
      version: 1,
      settings: {
        ...DEFAULT_SAVE.settings,
        ...(parsed.settings || {})
      },
      stats: {
        ...DEFAULT_SAVE.stats,
        ...(parsed.stats || {})
      }
    };
  } catch {
    return cloneDefaults();
  }
}

export function writeSave(data) {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export function resetSave() {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore
  }
  return cloneDefaults();
}
