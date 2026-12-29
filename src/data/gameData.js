/**
 * Runes & Ramparts 3D — Core Game Data
 * Reuses palette, economy, unit/enemy stats, and wave definitions from data.js,
 * adapted to ES modules and the 3D diorama coordinate system.
 */

export const PALETTE = {
  forestDark: '#233827',
  forestMid: '#2e4733',
  forestLight: '#3f5d40',
  meadowMid: '#4c6642',
  meadowWarm: '#5d7349',
  dirtLight: '#9c8360',
  dirtMid: '#7d6649',
  dirtDark: '#5b4933',
  stoneDark: '#3f4348',
  stoneMid: '#5c6066',
  stoneLight: '#7b7f84',
  woodDark: '#473222',
  woodMid: '#684a31',
  woodLight: '#876342',
  thatch: '#b59254',
  slateRoof: '#3b4a59',
  waterDeep: '#24404d',
  waterMid: '#345866',
  twilightBg: '#192433',
  plumDark: '#331c2f',
  plumMid: '#56344f',
  ochre: '#c49a52',
  ember: '#c2572b',
  parchment: '#e5d6b8',
  corruptGlow: '#a84fd4',
  corruptCrimson: '#d94452'
};

export const ECONOMY = {
  starting: { gold: 150, nectar: 20, diamonds: 5 },
  rewards: {
    waveClearBase: 35,
    noHarmBonus: 25
  }
};

export const VILLAGE_DATA = {
  name: 'Oakhaven',
  maxHp: 20,
  maxLevel: 5
};

export const MAIN_WIZARD_DATA = {
  name: 'MainWizard',
  maxHp: 180,
  moveSpeed: 10.5,
  wandDamage: 24,
  wandRange: 14.5,
  wandFireRate: 1.85, // shots per second
  wandProjectileSpeed: 32,
  respawnDelay: 6.0,
  runeheartRadius: 11.0,
  runeheartAttackSpeedBonus: 0.22,
  xpCurve: [0, 80, 170, 290, 440, 630, 860, 1140],
  abilities: {
    blink: {
      name: 'Blink Dash',
      cooldown: 4.5,
      distance: 10.5
    },
    fireBurst: {
      name: 'Fire Burst',
      cooldown: 6.5,
      radius: 8.5,
      damage: 58,
      burnDps: 10,
      burnDuration: 3.5
    },
    frostWall: {
      name: 'Frost Wall',
      cooldown: 9.0,
      width: 9.5,
      duration: 5.5,
      dps: 14,
      slowFactor: 0.42
    },
    dragonstorm: {
      name: 'Dragonstorm',
      chargeRequired: 100,
      radius: 14.5,
      duration: 4.0,
      tickDamage: 34,
      tickInterval: 0.45
    }
  },
  levelUpChoices: [
    { id: 'wand_power', title: 'Arcane Surge', desc: '+22% Wand Bolt damage and +10% projectile speed.' },
    { id: 'wand_haste', title: 'Swift Casting', desc: '+20% Wand Bolt fire rate and +12% movement speed.' },
    { id: 'fire_mastery', title: 'Cinder Nova', desc: 'Fire Burst deals +35% damage and +2.0 wider radius.' },
    { id: 'frost_mastery', title: 'Glacial Bulwark', desc: 'Frost Wall lasts +2.0s longer and slows foes further.' },
    { id: 'blink_cd', title: 'Phase Step', desc: 'Blink Dash cooldown reduced by 30% and grants a brief speed burst.' },
    { id: 'runeheart_aura', title: 'Bright Runeheart', desc: 'Runeheart aura radius +35% and heals MainWizard +35 Max HP.' },
    { id: 'storm_charge', title: 'Dragonheart', desc: 'Dragonstorm charges 30% faster and deals +25% storm damage.' }
  ]
};

// Reused enemy stats from data.js (Phase 1 uses Goblin; remaining roster activates in Phase 5)
export const ENEMIES = {
  goblin: {
    id: 'goblin',
    name: 'Goblin',
    type: 'ground',
    role: 'Scrappy leather-clad raider prowling in noisy packs with notched iron daggers.',
    ability: 'Pack Rush (moves faster in groups)',
    rangeColour: '#7b8c4c',
    stats: { hp: 85, speed: 68, armour: 1, damage: 10, range: 52 },
    rewards: { gold: 10, diamonds: 0, xp: 24 },
    villageDamage: 1
  }
};

// Main lane waypoints in 3D world space (East Citadel -> Stone Bridge -> Oakhaven Gate)
export const LANES = {
  main: [
    { x: 58, z: 0 },
    { x: 44, z: 4.5 },
    { x: 28, z: 2.5 },
    { x: 14, z: 0 },
    { x: 4, z: 0 },      // Stone Bridge
    { x: -10, z: -2.0 },
    { x: -24, z: -3.5 }, // Passes below High Ground plateau
    { x: -38, z: -1.0 },
    { x: -50, z: 0 }     // Oakhaven Gate
  ]
};

// 24 Stone Build Pads distributed across the diorama (ready for Phase 4 tower building)
export const BUILD_PADS = [
  { id: 'pad_01', x: -42, z: -9, highGround: false },
  { id: 'pad_02', x: -42, z: 9, highGround: false },
  { id: 'pad_03', x: -30, z: -11, highGround: false },
  { id: 'pad_04', x: -28, z: 8, highGround: false },
  { id: 'pad_05', x: -19, z: -17, highGround: true },
  { id: 'pad_06', x: -13, z: -19, highGround: true },
  { id: 'pad_07', x: -14, z: 8, highGround: false },
  { id: 'pad_08', x: -4, z: -10, highGround: false },
  { id: 'pad_09', x: -4, z: 10, highGround: false },
  { id: 'pad_10', x: 14, z: -9, highGround: false },
  { id: 'pad_11', x: 15, z: 9, highGround: false },
  { id: 'pad_12', x: 28, z: -8, highGround: false },
  { id: 'pad_13', x: 30, z: 11, highGround: false },
  { id: 'pad_14', x: 43, z: -6, highGround: false },
  { id: 'pad_15', x: 44, z: 13, highGround: false },
  { id: 'pad_16', x: -34, z: -26, highGround: false },
  { id: 'pad_17', x: -18, z: -31, highGround: false },
  { id: 'pad_18', x: 2, z: -28, highGround: false },
  { id: 'pad_19', x: 22, z: -26, highGround: false },
  { id: 'pad_20', x: 38, z: -22, highGround: false },
  { id: 'pad_21', x: -34, z: 24, highGround: false },
  { id: 'pad_22', x: -12, z: 26, highGround: false },
  { id: 'pad_23', x: 16, z: 25, highGround: false },
  { id: 'pad_24', x: 38, z: 24, highGround: false }
];

// Phase 1 skirmish waves to test combat, Pack Rush, level-up, win & lose
export const PHASE1_WAVES = [
  {
    id: 1,
    name: 'Goblin Scouts',
    clearGold: 35,
    groups: [{ key: 'goblin', count: 6, interval: 1.15 }]
  },
  {
    id: 2,
    name: 'Bridge Raiders',
    clearGold: 50,
    groups: [{ key: 'goblin', count: 10, interval: 0.85 }]
  },
  {
    id: 3,
    name: 'Pack Rush Vanguard',
    clearGold: 75,
    groups: [{ key: 'goblin', count: 14, interval: 0.62 }]
  }
];
