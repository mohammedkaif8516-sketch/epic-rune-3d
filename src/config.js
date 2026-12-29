/**
 * Runes & Ramparts 3D — Editable Game Limits & Global Config
 *
 * All gameplay logic, difficulty scaling, and UI counters read these values.
 * Never hard-code hero or tower caps elsewhere.
 */

// Maximum AI heroes deployed on the battlefield alongside MainWizard.
// MainWizard does NOT count toward this limit.
// Supported range: 0 to 16.
export const MAX_HEROES = 10;

// Maximum defensive towers built simultaneously across the 24 stone build pads.
// Supported range: 0 to 24.
export const MAX_TOWERS = 8;

// Hard safety clamps so any user-edited value in the valid range works seamlessly.
/* TUTORIAL_BOLT_PLACEMENT_APPLIED */
// Maximum copies of the SAME hero type allowed on the field at once (H).
// Example: MAX_SAME_HERO = 3 allows up to 3 Archmages (still capped by MAX_HEROES).
export const MAX_SAME_HERO = 3;

export function getMaxSameHero() {
  return Math.max(1, Math.min(16, Math.floor(Number(MAX_SAME_HERO) || 1)));
}

export function getMaxHeroes() {
  return Math.max(0, Math.min(16, Math.floor(Number(MAX_HEROES) || 0)));
}

/* POSSESSION_APPLIED */
// Duration (Z seconds) that MainWizard can possess and directly control another hero.
// Edit this value freely (e.g., 8, 15, 30, 60).
export const POSSESSION_DURATION = 15;

// Time in seconds for MainWizard's soul to slowly leave his body and glide into the target hero.
export const POSSESSION_SOUL_TRAVEL_TIME = 1.35;

export function getPossessionDuration() {
  return Math.max(2, Number(POSSESSION_DURATION) || 15);
}

export function getMaxTowers() {
  return Math.max(0, Math.min(24, Math.floor(Number(MAX_TOWERS) || 0)));
}

export const WORLD_CONFIG = {
  width: 160,
  depth: 100,
  // Conversion from data.js 2D pixel speeds/ranges to 3D diorama world units
  speedScale: 1 / 12,
  rangeScale: 1 / 13,
  highGroundRangeBonus: 0.25,
  highGroundCenter: { x: -16, z: -18 },
  highGroundRadius: 11.5,
  highGroundHeight: 2.3,
  bridgeCenter: { x: 4, z: 0 },
  bridgeWidth: 9.5,
  bridgeLength: 12.0,
  villagePos: { x: -62, z: 0 },
  villageGatePos: { x: -50, z: 0 },
  enemyBasePos: { x: 64, z: 0 }
};

export const GRAPHICS_PRESETS = {
  low: {
    id: 'low',
    label: 'Low',
    pixelRatioCap: 1.0,
    shadows: false,
    shadowMapSize: 512,
    bloom: false,
    bloomStrength: 0,
    sceneryDensity: 0.45,
    particleScale: 0.45,
    antialias: false
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    pixelRatioCap: 1.5,
    shadows: true,
    shadowMapSize: 1024,
    bloom: true,
    bloomStrength: 0.35,
    sceneryDensity: 0.78,
    particleScale: 0.8,
    antialias: true
  },
  high: {
    id: 'high',
    label: 'High',
    pixelRatioCap: 2.0,
    shadows: true,
    shadowMapSize: 2048,
    bloom: true,
    bloomStrength: 0.52,
    sceneryDensity: 1.0,
    particleScale: 1.0,
    antialias: true
  }
};

export const SAVE_KEY = 'runes_and_ramparts_3d_save_v1';
