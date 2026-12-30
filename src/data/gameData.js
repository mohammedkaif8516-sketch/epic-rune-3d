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
  /* WIZARD_RANGE_PATCH_APPLIED */
  wandRange: 28.0,
  wandFireRate: 1.85, // shots per second
  wandProjectileSpeed: 32,
  respawnDelay: 6.0,
  runeheartRadius: 16.0,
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
      radius: 12.5,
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
      radius: 20.0,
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
/* PHASE2_APPLIED */
export const HEROES = {
  villager: {
    id: 'villager',
    name: 'Villagers',
    icon: '🛡️',
    type: 'ground',
    role: 'Stalwart militia holding lanes and gathering gold.',
    rangeColour: '#b89b72',
    cost: { gold: 50, nectar: 0, diamonds: 0 },
    stats: { hp: 145, damage: 12, range: 70, attackSpeed: 1.1, armour: 4 }
  },
  druid: {
    id: 'druid',
    name: 'Druid',
    icon: '🌿',
    type: 'ground',
    role: 'Snares foes in briar roots, mends allies, and gathers nectar.',
    rangeColour: '#548c57',
    cost: { gold: 90, nectar: 0, diamonds: 0 },
    stats: { hp: 195, damage: 16, range: 150, attackSpeed: 0.95, armour: 5 }
  },
  alchemist: {
    id: 'alchemist',
    name: 'Alchemist',
    icon: '🧪',
    type: 'ground',
    role: 'Hurls corrosive splash phials that soften heavy armour.',
    rangeColour: '#8aa849',
    cost: { gold: 95, nectar: 0, diamonds: 0 },
    stats: { hp: 175, damage: 20, range: 155, attackSpeed: 0.9, armour: 4 }
  },
  archmage: {
    id: 'archmage',
    name: 'Archmage',
    icon: '✨',
    type: 'ground',
    role: 'Gold-robed master of rotating runes launching arcane orbs.',
    rangeColour: '#c8a246',
    cost: { gold: 100, nectar: 0, diamonds: 0 },
    stats: { hp: 220, damage: 28, range: 175, attackSpeed: 1.05, armour: 6 }
  },
  /* PHASE3_APPLIED */
  elementalist: {
    id: 'elementalist',
    name: 'Elementalist',
    icon: '🔥',
    type: 'ground',
    role: 'Alternates fire and frost spells to trigger scalding steam combos.',
    rangeColour: '#cc7839',
    cost: { gold: 115, nectar: 0, diamonds: 0 },
    stats: { hp: 170, damage: 24, range: 165, attackSpeed: 1.15, armour: 3 }
  },
  runesmith: {
    id: 'runesmith',
    name: 'Runesmith',
    icon: '🔨',
    type: 'ground',
    role: 'Forges runic traps and stone wards along the approaches.',
    rangeColour: '#4e9ba1',
    cost: { gold: 110, nectar: 12, diamonds: 0 },
    stats: { hp: 260, damage: 18, range: 135, attackSpeed: 0.8, armour: 12 }
  },
  enchantress: {
    id: 'enchantress',
    name: 'Enchantress',
    icon: '🌸',
    type: 'ground',
    role: 'Charms and hexes advancing monsters to weaken their ranks.',
    rangeColour: '#c47b96',
    cost: { gold: 110, nectar: 18, diamonds: 0 },
    stats: { hp: 165, damage: 14, range: 160, attackSpeed: 0.85, armour: 3 }
  },
  seer: {
    id: 'seer',
    name: 'Seer',
    icon: '👁️',
    type: 'ground',
    role: 'Unveils hidden foes and marks targets to take extra damage.',
    rangeColour: '#cfc9bc',
    cost: { gold: 100, nectar: 16, diamonds: 0 },
    stats: { hp: 150, damage: 15, range: 210, attackSpeed: 0.9, armour: 2 }
  },
  exorcist: {
    id: 'exorcist',
    name: 'Exorcist',
    icon: '🔔',
    type: 'ground',
    role: 'Sanctified bells banish skeletons, wraiths, and dark magic.',
    rangeColour: '#d1c77f',
    cost: { gold: 115, nectar: 14, diamonds: 0 },
    stats: { hp: 190, damage: 26, range: 165, attackSpeed: 1.0, armour: 6 }
  },
  hedge_witch: {
    id: 'hedge_witch',
    name: 'Hedge Witch',
    icon: '🧹',
    type: 'flying',
    role: 'Broom-riding herbalist who heals wounded defenders from above.',
    rangeColour: '#488d87',
    cost: { gold: 105, nectar: 14, diamonds: 0 },
    stats: { hp: 155, damage: 12, range: 170, attackSpeed: 1.0, armour: 2 }
  },
  sorceress: {
    id: 'sorceress',
    name: 'Sorceress',
    icon: '⚡',
    type: 'flying',
    role: 'Airborne caster weaving chaining arcane arcs across clusters.',
    rangeColour: '#b0568e',
    cost: { gold: 120, nectar: 15, diamonds: 0 },
    stats: { hp: 160, damage: 22, range: 185, attackSpeed: 1.0, armour: 2 }
  },
  summoner: {
    id: 'summoner',
    name: 'Summoner',
    icon: '🐺',
    type: 'ground',
    role: 'Calls loyal spirit wolves to tear through choke points.',
    rangeColour: '#8165a8',
    cost: { gold: 130, nectar: 20, diamonds: 4 },
    stats: { hp: 185, damage: 19, range: 160, attackSpeed: 0.85, armour: 4 }
  },
  young_dragon: {
    id: 'young_dragon',
    name: 'Young Dragon',
    icon: '🐉',
    type: 'flying',
    role: 'Winged guardian unleashing sweeping cones of ember breath.',
    rangeColour: '#b84b3e',
    cost: { gold: 180, nectar: 25, diamonds: 8 },
    stats: { hp: 340, damage: 42, range: 190, attackSpeed: 0.85, armour: 10 }
  },
  paladin: {
    id: 'paladin',
    name: 'Paladin',
    icon: '⚔️',
    type: 'ground',
    role: 'Radiant knight whose sun-blade unleashes shockwaves and mends allies.',
    rangeColour: '#e6c365',
    cost: { gold: 135, nectar: 15, diamonds: 0 },
    stats: { hp: 310, damage: 26, range: 130, attackSpeed: 0.95, armour: 14 }
  },
  chronomancer: {
    id: 'chronomancer',
    name: 'Chronomancer',
    icon: '⏳',
    type: 'ground',
    role: 'Time-mage warping enemy speed with armour-piercing temporal orbs.',
    rangeColour: '#63b8c9',
    cost: { gold: 145, nectar: 22, diamonds: 3 },
    stats: { hp: 185, damage: 25, range: 195, attackSpeed: 0.9, armour: 4 }
  },
  valkyrie: {
    id: 'valkyrie',
    name: 'Valkyrie',
    icon: '🪽',
    type: 'flying',
    role: 'Winged sky-lancer hurling radiant javelins that shred heavy armour.',
    rangeColour: '#7db5e8',
    cost: { gold: 165, nectar: 24, diamonds: 5 },
    stats: { hp: 250, damage: 36, range: 200, attackSpeed: 1.05, armour: 8 }
  }
};

export const HERO_SYNERGIES = [
  { id: 'sacred_vanguard', name: 'Sacred Vanguard', pair: ['paladin', 'exorcist'], colour: '#f0d878', dmgMult: 1.22, spdMult: 1.0, rangeMult: 1.0, cdMult: 1.0, chainBonus: 0, regenMult: 1.0, desc: '+22% damage' },
  { id: 'temporal_arc', name: 'Temporal Arc', pair: ['chronomancer', 'sorceress'], colour: '#6ecce0', dmgMult: 1.0, spdMult: 1.18, rangeMult: 1.0, cdMult: 1.0, chainBonus: 1, regenMult: 1.0, desc: '+18% atk speed & +1 chain' },
  { id: 'blighted_roots', name: 'Blighted Roots', pair: ['druid', 'alchemist'], colour: '#7ec456', dmgMult: 1.20, spdMult: 1.0, rangeMult: 1.0, cdMult: 1.20, chainBonus: 0, regenMult: 1.0, desc: '+20% dmg & +20% special speed' },
  { id: 'astral_sight', name: 'Astral Sight', pair: ['archmage', 'seer'], colour: '#b8d4f5', dmgMult: 1.22, spdMult: 1.0, rangeMult: 1.15, cdMult: 1.0, chainBonus: 0, regenMult: 1.0, desc: '+22% dmg & +15% range' },
  { id: 'skybreakers', name: 'Skybreakers', pair: ['valkyrie', 'young_dragon'], colour: '#e88c4a', dmgMult: 1.20, spdMult: 1.15, rangeMult: 1.0, cdMult: 1.0, chainBonus: 0, regenMult: 1.0, desc: '+20% dmg & +15% atk speed' },
  { id: 'runic_forge', name: 'Runic Forge', pair: ['runesmith', 'elementalist'], colour: '#5ec2c9', dmgMult: 1.20, spdMult: 1.0, rangeMult: 1.0, cdMult: 1.15, chainBonus: 0, regenMult: 1.0, desc: '+20% dmg & +15% special speed' },
  { id: 'moonlit_coven', name: 'Moonlit Coven', pair: ['hedge_witch', 'enchantress'], colour: '#e394b8', dmgMult: 1.0, spdMult: 1.20, rangeMult: 1.0, cdMult: 1.25, chainBonus: 0, regenMult: 1.0, desc: '+20% atk speed & +25% special' },
  { id: 'pack_wardens', name: 'Pack Wardens', pair: ['summoner', 'villager'], colour: '#a98ae0', dmgMult: 1.25, spdMult: 1.20, rangeMult: 1.0, cdMult: 1.0, chainBonus: 0, regenMult: 1.0, desc: '+25% dmg & +20% atk speed' },
  { id: 'twin_arcana', name: 'Twin Arcana', pair: ['archmage', 'sorceress'], colour: '#d68cd4', dmgMult: 1.18, spdMult: 1.0, rangeMult: 1.0, cdMult: 1.0, chainBonus: 1, regenMult: 1.0, desc: '+18% dmg & +1 chain' },
  { id: 'aegis_bastion', name: 'Aegis Bastion', pair: ['paladin', 'runesmith'], colour: '#e6b85c', dmgMult: 1.20, spdMult: 1.0, rangeMult: 1.0, cdMult: 1.0, chainBonus: 0, regenMult: 1.35, desc: '+20% dmg & +35% regen' }
];

export const UPGRADES = {
  maxLevel: 8,
  damageMult: [1.0, 1.22, 1.46, 1.72, 2.02, 2.36, 2.75, 3.25],
  hpMult: [1.0, 1.18, 1.38, 1.60, 1.85, 2.12, 2.45, 2.90],
  rangeAdd: [0, 8, 16, 24, 32, 42, 52, 66],
  speedMult: [1.0, 1.05, 1.10, 1.16, 1.23, 1.30, 1.38, 1.48],
  costs: {
    2: { goldMult: 0.55, nectar: 0, diamonds: 0 },
    3: { goldMult: 0.80, nectar: 0, diamonds: 0 },
    4: { goldMult: 1.05, nectar: 6, diamonds: 0 },
    5: { goldMult: 1.30, nectar: 10, diamonds: 0 },
    6: { goldMult: 1.60, nectar: 14, diamonds: 0 },
    7: { goldMult: 1.95, nectar: 18, diamonds: 2 },
    8: { goldMult: 2.40, nectar: 24, diamonds: 4 }
  }
};

/* POSSESSION_APPLIED */
// 4 distinct active abilities per hero, unlocked at Lv 1, Lv 3, Lv 5, and Lv 8.
export const HERO_ABILITIES = {
  villager: [
    { id: 'pike_thrust', name: 'Pike Thrust', icon: '🗡️', unlockLv: 1, cd: 3.5, kind: 'cone', dmgMult: 1.6, radius: 5.2, color: '#e8d5b0' },
    { id: 'shield_bash', name: 'Shield Bash', icon: '🛡️', unlockLv: 3, cd: 6.0, kind: 'aoe_slow', dmgMult: 1.4, radius: 5.5, slow: 0.35, color: '#d4b886' },
    { id: 'militia_rally', name: 'Militia Rally', icon: '🚩', unlockLv: 5, cd: 9.0, kind: 'heal_self_allies', heal: 55, radius: 9.0, color: '#ffe27a' },
    { id: 'banner_cleave', name: 'Banner Cleave', icon: '⚔️', unlockLv: 8, cd: 12.0, kind: 'nova', dmgMult: 3.0, radius: 8.5, color: '#fff0a8' }
  ],
  druid: [
    { id: 'briar_snare', name: 'Briar Snare', icon: '🌿', unlockLv: 1, cd: 4.5, kind: 'aoe_slow', dmgMult: 1.3, radius: 6.2, slow: 0.3, color: '#6be072' },
    { id: 'grove_mend', name: 'Grove Mend', icon: '💚', unlockLv: 3, cd: 7.0, kind: 'heal_self_allies', heal: 65, radius: 10.5, color: '#7fe083' },
    { id: 'thorn_volley', name: 'Thorn Volley', icon: '🌵', unlockLv: 5, cd: 6.5, kind: 'nova', dmgMult: 2.1, radius: 7.8, color: '#548c57' },
    { id: 'elder_oak', name: 'Elder Oak', icon: '🌳', unlockLv: 8, cd: 13.0, kind: 'aoe_slow', dmgMult: 3.2, radius: 11.0, slow: 0.25, color: '#9ef58e' }
  ],
  alchemist: [
    { id: 'acid_flask', name: 'Acid Flask', icon: '🧪', unlockLv: 1, cd: 4.0, kind: 'shred_aoe', dmgMult: 1.5, radius: 5.8, shred: 5, color: '#a6e047' },
    { id: 'plague_mist', name: 'Plague Mist', icon: '☣️', unlockLv: 3, cd: 7.0, kind: 'burn_aoe', dmgMult: 1.6, radius: 7.2, burn: 16, color: '#8aa849' },
    { id: 'elixir_surge', name: 'Elixir Surge', icon: '⚗️', unlockLv: 5, cd: 9.0, kind: 'heal_self_allies', heal: 60, radius: 8.5, color: '#c4f56b' },
    { id: 'volatile_barrel', name: 'Volatile Barrel', icon: '💥', unlockLv: 8, cd: 12.5, kind: 'shred_aoe', dmgMult: 3.4, radius: 9.5, shred: 10, color: '#d4ff5c' }
  ],
  archmage: [
    { id: 'arcane_orb', name: 'Arcane Orb', icon: '🔮', unlockLv: 1, cd: 4.0, kind: 'nova', dmgMult: 1.8, radius: 6.0, color: '#ffe27a' },
    { id: 'command_sigil', name: 'Command Sigil', icon: '✨', unlockLv: 3, cd: 6.5, kind: 'aoe_slow', dmgMult: 1.9, radius: 7.5, slow: 0.4, color: '#7cc4ff' },
    { id: 'arcane_blink', name: 'Phase Blink', icon: '⚡', unlockLv: 5, cd: 5.5, kind: 'dash_nova', dmgMult: 1.7, radius: 6.0, color: '#9cd6ff' },
    { id: 'twin_starbolts', name: 'Twin Starbolts', icon: '🌟', unlockLv: 8, cd: 12.0, kind: 'nova', dmgMult: 3.6, radius: 10.5, color: '#fff2a6' }
  ],
  elementalist: [
    { id: 'ember_lance', name: 'Ember Lance', icon: '🔥', unlockLv: 1, cd: 3.8, kind: 'burn_aoe', dmgMult: 1.6, radius: 5.5, burn: 14, color: '#ff7a33' },
    { id: 'frost_ring', name: 'Frost Ring', icon: '❄️', unlockLv: 3, cd: 6.0, kind: 'aoe_slow', dmgMult: 1.5, radius: 7.0, slow: 0.35, color: '#72d2ff' },
    { id: 'steam_burst', name: 'Steam Burst', icon: '💨', unlockLv: 5, cd: 7.5, kind: 'shred_aoe', dmgMult: 2.3, radius: 8.2, shred: 6, color: '#e8c49a' },
    { id: 'tempest_nova', name: 'Tempest Nova', icon: '🌪️', unlockLv: 8, cd: 12.0, kind: 'burn_aoe', dmgMult: 3.5, radius: 11.0, burn: 22, color: '#ffb05c' }
  ],
  runesmith: [
    { id: 'anvil_slam', name: 'Anvil Slam', icon: '🔨', unlockLv: 1, cd: 4.2, kind: 'aoe_slow', dmgMult: 1.7, radius: 5.8, slow: 0.35, color: '#5ce1eb' },
    { id: 'runic_ward', name: 'Runic Ward', icon: '💠', unlockLv: 3, cd: 7.5, kind: 'heal_self_allies', heal: 65, radius: 9.0, color: '#4e9ba1' },
    { id: 'forge_shatter', name: 'Forge Shatter', icon: '⚒️', unlockLv: 5, cd: 7.0, kind: 'shred_aoe', dmgMult: 2.2, radius: 7.5, shred: 8, color: '#8af0f7' },
    { id: 'runic_quake', name: 'Runic Quake', icon: '🌋', unlockLv: 8, cd: 12.5, kind: 'nova', dmgMult: 3.5, radius: 10.5, color: '#7ce8ff' }
  ],
  enchantress: [
    { id: 'charm_pulse', name: 'Charm Pulse', icon: '🌸', unlockLv: 1, cd: 4.5, kind: 'aoe_slow', dmgMult: 1.4, radius: 6.5, slow: 0.3, color: '#ff9ec7' },
    { id: 'heartbreak_hex', name: 'Heartbreak', icon: '💔', unlockLv: 3, cd: 6.5, kind: 'shred_aoe', dmgMult: 1.9, radius: 7.0, shred: 7, color: '#c47b96' },
    { id: 'beguile_dash', name: 'Fae Step', icon: '🦋', unlockLv: 5, cd: 6.0, kind: 'dash_nova', dmgMult: 1.8, radius: 6.5, color: '#ffb8d9' },
    { id: 'siren_chorus', name: 'Siren Chorus', icon: '🎶', unlockLv: 8, cd: 12.0, kind: 'aoe_slow', dmgMult: 3.2, radius: 11.0, slow: 0.2, color: '#ff82bd' }
  ],
  seer: [
    { id: 'true_sight', name: 'True Sight', icon: '👁️', unlockLv: 1, cd: 4.5, kind: 'shred_aoe', dmgMult: 1.5, radius: 8.0, shred: 6, color: '#d6f0ff' },
    { id: 'astral_beam', name: 'Astral Beam', icon: '🌠', unlockLv: 3, cd: 6.0, kind: 'nova', dmgMult: 2.1, radius: 7.5, color: '#b8d4f5' },
    { id: 'foresight_mend', name: 'Foresight', icon: '✨', unlockLv: 5, cd: 8.5, kind: 'heal_self_allies', heal: 60, radius: 11.0, color: '#e8f4ff' },
    { id: 'oracle_prime', name: 'Oracle Prime', icon: '🌌', unlockLv: 8, cd: 12.5, kind: 'shred_aoe', dmgMult: 3.5, radius: 11.5, shred: 12, color: '#ffffff' }
  ],
  exorcist: [
    { id: 'silver_chime', name: 'Silver Chime', icon: '🔔', unlockLv: 1, cd: 4.0, kind: 'nova', dmgMult: 1.9, radius: 6.5, color: '#f5e58c' },
    { id: 'hallowed_ring', name: 'Hallowed Ring', icon: '✝️', unlockLv: 3, cd: 6.5, kind: 'aoe_slow', dmgMult: 1.8, radius: 7.5, slow: 0.35, color: '#d1c77f' },
    { id: 'purify_light', name: 'Purify Light', icon: '☀️', unlockLv: 5, cd: 8.0, kind: 'heal_self_allies', heal: 65, radius: 9.5, color: '#fff3a8' },
    { id: 'banish_bell', name: 'Banishing Bell', icon: '🛎️', unlockLv: 8, cd: 12.0, kind: 'nova', dmgMult: 3.7, radius: 10.5, color: '#ffe66d' }
  ],
  hedge_witch: [
    { id: 'herbal_salve', name: 'Herbal Salve', icon: '🌿', unlockLv: 1, cd: 4.5, kind: 'heal_self_allies', heal: 55, radius: 9.5, color: '#6df2d6' },
    { id: 'bog_hex', name: 'Bog Hex', icon: '🧪', unlockLv: 3, cd: 6.0, kind: 'aoe_slow', dmgMult: 1.6, radius: 7.0, slow: 0.35, color: '#488d87' },
    { id: 'broom_swoop', name: 'Broom Swoop', icon: '🧹', unlockLv: 5, cd: 5.5, kind: 'dash_nova', dmgMult: 1.9, radius: 6.8, color: '#7ff7df' },
    { id: 'moon_sanctuary', name: 'Moon Sanctuary', icon: '🌙', unlockLv: 8, cd: 12.0, kind: 'heal_self_allies', heal: 110, radius: 13.0, color: '#b5fff0' }
  ],
  sorceress: [
    { id: 'chain_arc', name: 'Chain Arc', icon: '⚡', unlockLv: 1, cd: 3.8, kind: 'chain', dmgMult: 1.6, jumps: 4, color: '#f08cd6' },
    { id: 'violet_surge', name: 'Violet Surge', icon: '💜', unlockLv: 3, cd: 6.0, kind: 'nova', dmgMult: 2.0, radius: 7.2, color: '#b0568e' },
    { id: 'astral_blink', name: 'Astral Dash', icon: '✨', unlockLv: 5, cd: 5.5, kind: 'dash_nova', dmgMult: 1.9, radius: 6.5, color: '#f7a6e3' },
    { id: 'storm_empress', name: 'Chain Surge', icon: '🌩️', unlockLv: 8, cd: 11.5, kind: 'chain', dmgMult: 3.2, jumps: 7, color: '#ffc2f0' }
  ],
  summoner: [
    { id: 'spirit_bite', name: 'Spirit Pack', icon: '🐺', unlockLv: 1, cd: 4.2, kind: 'nova', dmgMult: 1.8, radius: 6.5, color: '#b68cff' },
    { id: 'howl_snare', name: 'Pack Howl', icon: '🌙', unlockLv: 3, cd: 6.5, kind: 'aoe_slow', dmgMult: 1.7, radius: 7.8, slow: 0.35, color: '#8165a8' },
    { id: 'spirit_bond', name: 'Spirit Bond', icon: '💠', unlockLv: 5, cd: 8.0, kind: 'heal_self_allies', heal: 60, radius: 9.5, color: '#cfb3ff' },
    { id: 'alpha_stampede', name: 'Alpha Stampede', icon: '🐾', unlockLv: 8, cd: 12.0, kind: 'shred_aoe', dmgMult: 3.5, radius: 10.5, shred: 9, color: '#dfc9ff' }
  ],
  young_dragon: [
    { id: 'cinder_cone', name: 'Cinder Cone', icon: '🔥', unlockLv: 1, cd: 4.0, kind: 'burn_aoe', dmgMult: 1.7, radius: 7.0, burn: 16, color: '#ff8a38' },
    { id: 'wing_gust', name: 'Wing Gust', icon: '🪽', unlockLv: 3, cd: 6.0, kind: 'dash_nova', dmgMult: 1.8, radius: 7.5, color: '#e0a853' },
    { id: 'molten_scales', name: 'Molten Scales', icon: '🛡️', unlockLv: 5, cd: 7.5, kind: 'shred_aoe', dmgMult: 2.3, radius: 8.5, shred: 8, color: '#ff6629' },
    { id: 'dragonfire_barrage', name: 'Dragonfire', icon: '🐉', unlockLv: 8, cd: 12.0, kind: 'burn_aoe', dmgMult: 3.6, radius: 12.0, burn: 26, color: '#ffb84d' }
  ],
  paladin: [
    { id: 'sun_cleave', name: 'Sun Cleave', icon: '⚔️', unlockLv: 1, cd: 3.8, kind: 'nova', dmgMult: 1.8, radius: 6.0, color: '#ffe47a' },
    { id: 'aegis_mend', name: 'Aegis Aura', icon: '🛡️', unlockLv: 3, cd: 7.0, kind: 'heal_self_allies', heal: 70, radius: 9.5, color: '#e6c365' },
    { id: 'valiant_charge', name: 'Solar Charge', icon: '⚡', unlockLv: 5, cd: 6.0, kind: 'dash_nova', dmgMult: 2.1, radius: 6.8, color: '#fff0a8' },
    { id: 'radiant_nova', name: 'Radiant Nova', icon: '☀️', unlockLv: 8, cd: 12.0, kind: 'nova', dmgMult: 3.8, radius: 10.5, color: '#fff6c2' }
  ],
  chronomancer: [
    { id: 'time_warp', name: 'Time Dilation', icon: '⏳', unlockLv: 1, cd: 4.5, kind: 'aoe_slow', dmgMult: 1.5, radius: 7.5, slow: 0.25, color: '#7ce8ff' },
    { id: 'chrono_rift', name: 'Chrono Rift', icon: '🌀', unlockLv: 3, cd: 6.5, kind: 'shred_aoe', dmgMult: 2.0, radius: 7.5, shred: 7, color: '#63b8c9' },
    { id: 'rewind_step', name: 'Rewind Step', icon: '⏪', unlockLv: 5, cd: 6.0, kind: 'dash_nova', dmgMult: 1.8, radius: 6.5, color: '#9ef2ff' },
    { id: 'temporal_surge', name: 'Temporal Surge', icon: '🕰️', unlockLv: 8, cd: 12.5, kind: 'aoe_slow', dmgMult: 3.5, radius: 11.5, slow: 0.18, color: '#c4f7ff' }
  ],
  valkyrie: [
    { id: 'sky_javelin', name: 'Sky Javelin', icon: '🔱', unlockLv: 1, cd: 3.8, kind: 'shred_aoe', dmgMult: 1.7, radius: 6.0, shred: 6, color: '#8fd0ff' },
    { id: 'gale_dive', name: 'Gale Dive', icon: '🪽', unlockLv: 3, cd: 5.8, kind: 'dash_nova', dmgMult: 2.0, radius: 7.0, color: '#7db5e8' },
    { id: 'valhalla_cry', name: 'Valhalla Cry', icon: '🎺', unlockLv: 5, cd: 8.5, kind: 'heal_self_allies', heal: 65, radius: 10.0, color: '#d4ecff' },
    { id: 'spear_volley', name: 'Spear Volley', icon: '🌠', unlockLv: 8, cd: 12.0, kind: 'shred_aoe', dmgMult: 3.6, radius: 11.0, shred: 12, color: '#e8f7ff' }
  ]
};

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
  },
  /* PHASE5_APPLIED */
  skeleton: { id: 'skeleton', name: 'Skeleton', type: 'ground', rangeColour: '#aba596', stats: { hp: 115, speed: 48, armour: 4, damage: 14, range: 55 }, rewards: { gold: 14, diamonds: 0, xp: 28 }, villageDamage: 1 },
  troll: { id: 'troll', name: 'Troll', type: 'ground', sizeScale: 1.35, rangeColour: '#56785e', stats: { hp: 420, speed: 32, armour: 7, damage: 30, range: 64 }, rewards: { gold: 38, diamonds: 0, xp: 52 }, villageDamage: 2 },
  golem: { id: 'golem', name: 'Stone Golem', type: 'ground', sizeScale: 1.4, rangeColour: '#767d85', stats: { hp: 520, speed: 26, armour: 18, damage: 34, range: 68 }, rewards: { gold: 44, diamonds: 0, xp: 60 }, villageDamage: 2 },
  gem_golem: { id: 'gem_golem', name: 'Gem Golem', type: 'ground', sizeScale: 1.4, rangeColour: '#5c8da6', stats: { hp: 560, speed: 30, armour: 16, damage: 28, range: 68 }, rewards: { gold: 70, diamonds: 3, xp: 75 }, villageDamage: 2 },
  necromancer: { id: 'necromancer', name: 'Necromancer', type: 'ground', rangeColour: '#5f7356', stats: { hp: 310, speed: 38, armour: 4, damage: 20, range: 170 }, rewards: { gold: 45, diamonds: 0, xp: 55 }, villageDamage: 2 },
  hag: { id: 'hag', name: 'Hag', type: 'ground', rangeColour: '#6c7a49', stats: { hp: 240, speed: 42, armour: 3, damage: 18, range: 155 }, rewards: { gold: 32, diamonds: 0, xp: 44 }, villageDamage: 1 },
  hexer: { id: 'hexer', name: 'Hexer', type: 'ground', rangeColour: '#8f5d52', stats: { hp: 230, speed: 46, armour: 4, damage: 16, range: 165 }, rewards: { gold: 34, diamonds: 0, xp: 46 }, villageDamage: 1 },
  illusionist: { id: 'illusionist', name: 'Illusionist', type: 'ground', rangeColour: '#68799c', stats: { hp: 210, speed: 48, armour: 2, damage: 15, range: 150 }, rewards: { gold: 34, diamonds: 0, xp: 46 }, villageDamage: 1 },
  wraith: { id: 'wraith', name: 'Wraith', type: 'flying', rangeColour: '#5d7c8a', stats: { hp: 165, speed: 56, armour: 2, damage: 19, range: 120 }, rewards: { gold: 24, diamonds: 0, xp: 38 }, villageDamage: 1 },
  harpy: { id: 'harpy', name: 'Harpy', type: 'flying', rangeColour: '#9e755c', stats: { hp: 150, speed: 66, armour: 2, damage: 22, range: 85 }, rewards: { gold: 22, diamonds: 0, xp: 36 }, villageDamage: 1 },
  gargoyle: { id: 'gargoyle', name: 'Gargoyle', type: 'flying', sizeScale: 1.2, rangeColour: '#6e6a78', stats: { hp: 280, speed: 44, armour: 12, damage: 24, range: 95 }, rewards: { gold: 30, diamonds: 0, xp: 48 }, villageDamage: 2 },
  bat_swarm: { id: 'bat_swarm', name: 'Bat Swarm', type: 'flying', sizeScale: 0.85, rangeColour: '#69586e', stats: { hp: 70, speed: 74, armour: 0, damage: 8, range: 50 }, rewards: { gold: 9, diamonds: 0, xp: 18 }, villageDamage: 1 },
  blight_stalker: { id: 'blight_stalker', name: 'Blight Stalker', type: 'ground', rangeColour: '#7da84b', stats: { hp: 230, speed: 82, armour: 3, damage: 22, range: 60 }, rewards: { gold: 28, diamonds: 0, xp: 42 }, villageDamage: 2 },
  cinder_wyvern: { id: 'cinder_wyvern', name: 'Cinder Wyvern', type: 'flying', sizeScale: 1.25, rangeColour: '#d46934', stats: { hp: 420, speed: 60, armour: 8, damage: 30, range: 110 }, rewards: { gold: 44, diamonds: 0, xp: 58 }, villageDamage: 2 },
  dread_knight: { id: 'dread_knight', name: 'Dread Knight', type: 'ground', sizeScale: 1.25, rangeColour: '#5c6573', stats: { hp: 620, speed: 42, armour: 16, damage: 36, range: 70 }, rewards: { gold: 52, diamonds: 0, xp: 68 }, villageDamage: 3 },
  blood_reaver: { id: 'blood_reaver', name: 'Blood Reaver', type: 'ground', rangeColour: '#b8353d', stats: { hp: 460, speed: 84, armour: 6, damage: 34, range: 72 }, rewards: { gold: 42, diamonds: 0, xp: 58 }, villageDamage: 2 },
  plague_colossus: { id: 'plague_colossus', name: 'Plague Colossus', type: 'ground', sizeScale: 1.5, rangeColour: '#6da33e', stats: { hp: 920, speed: 34, armour: 14, damage: 42, range: 82 }, rewards: { gold: 64, diamonds: 0, xp: 82 }, villageDamage: 3 },
  shadow_drake: { id: 'shadow_drake', name: 'Shadow Drake', type: 'flying', sizeScale: 1.3, rangeColour: '#7f4fa8', stats: { hp: 580, speed: 66, armour: 10, damage: 36, range: 135 }, rewards: { gold: 56, diamonds: 0, xp: 74 }, villageDamage: 2 },
  bone_juggernaut: { id: 'bone_juggernaut', name: 'Bone Juggernaut', type: 'ground', sizeScale: 1.4, rangeColour: '#c2b59b', stats: { hp: 840, speed: 42, armour: 18, damage: 44, range: 78 }, rewards: { gold: 60, diamonds: 0, xp: 80 }, villageDamage: 3 },
  soul_reaper: { id: 'soul_reaper', name: 'Soul Reaper', type: 'flying', rangeColour: '#4fa3b0', stats: { hp: 520, speed: 62, armour: 5, damage: 40, range: 145 }, rewards: { gold: 58, diamonds: 0, xp: 76 }, villageDamage: 2 },
  hollow_stalker: { id: 'hollow_stalker', name: 'Hollow Stalker', type: 'ground', rangeColour: '#c9384e', stats: { hp: 340, speed: 88, armour: 4, damage: 32, range: 75 }, rewards: { gold: 40, diamonds: 0, xp: 56 }, villageDamage: 2 },
  flesh_golem: { id: 'flesh_golem', name: 'Flesh Golem', type: 'ground', sizeScale: 1.45, rangeColour: '#7ca84c', stats: { hp: 1150, speed: 30, armour: 15, damage: 48, range: 80 }, rewards: { gold: 72, diamonds: 0, xp: 90 }, villageDamage: 3 },
  nightmare_fiend: { id: 'nightmare_fiend', name: 'Nightmare Fiend', type: 'flying', sizeScale: 1.35, rangeColour: '#d94a38', stats: { hp: 680, speed: 64, armour: 9, damage: 44, range: 150 }, rewards: { gold: 66, diamonds: 0, xp: 84 }, villageDamage: 3 },
  // Bosses
  warlock: { id: 'warlock', name: 'Warlock', isBoss: true, type: 'ground', rangeColour: '#7d4d73', stats: { hp: 950, speed: 34, armour: 10, damage: 38, range: 195 }, rewards: { gold: 120, diamonds: 10, xp: 180 }, villageDamage: 5 },
  elder_dragon: { id: 'elder_dragon', name: 'Elder Dragon', isBoss: true, type: 'flying', rangeColour: '#9c3f34', stats: { hp: 1800, speed: 36, armour: 14, damage: 55, range: 210 }, rewards: { gold: 220, diamonds: 15, xp: 260 }, villageDamage: 6 },
  void_sovereign: { id: 'void_sovereign', name: 'Void Sovereign', isBoss: true, type: 'ground', rangeColour: '#7b4d9e', stats: { hp: 2600, speed: 34, armour: 14, damage: 55, range: 190 }, rewards: { gold: 240, diamonds: 10, xp: 320 }, villageDamage: 7 },
  abyssal_behemoth: { id: 'abyssal_behemoth', name: 'Abyssal Behemoth', isBoss: true, type: 'ground', rangeColour: '#a34368', stats: { hp: 4200, speed: 28, armour: 20, damage: 64, range: 165 }, rewards: { gold: 300, diamonds: 12, xp: 400 }, villageDamage: 8 },
  dread_seraph: { id: 'dread_seraph', name: 'Dread Seraph', isBoss: true, type: 'flying', rangeColour: '#c9493b', stats: { hp: 3800, speed: 42, armour: 15, damage: 68, range: 210 }, rewards: { gold: 320, diamonds: 14, xp: 420 }, villageDamage: 8 },
  eclipse_overlord: { id: 'eclipse_overlord', name: 'Eclipse Overlord', isBoss: true, type: 'ground', rangeColour: '#d48a3b', stats: { hp: 6200, speed: 30, armour: 18, damage: 78, range: 225 }, rewards: { gold: 450, diamonds: 20, xp: 550 }, villageDamage: 10 },
  /* ENDLESS_BOSSES_APPLIED */
  // Cycle 2+ Endless Bosses (spawn every 2 waves)
  astral_lich: { id: 'astral_lich', name: 'Astral Lich', isBoss: true, type: 'ground', rangeColour: '#8866e8', stats: { hp: 5400, speed: 34, armour: 16, damage: 72, range: 215 }, rewards: { gold: 380, diamonds: 14, xp: 480 }, villageDamage: 9 },
  magma_titan: { id: 'magma_titan', name: 'Magma Titan', isBoss: true, type: 'ground', rangeColour: '#e85d2a', stats: { hp: 7200, speed: 26, armour: 22, damage: 84, range: 175 }, rewards: { gold: 420, diamonds: 16, xp: 520 }, villageDamage: 10 },
  frost_wyrm: { id: 'frost_wyrm', name: 'Frost Wyrm', isBoss: true, type: 'flying', rangeColour: '#5ec8e8', stats: { hp: 5800, speed: 40, armour: 16, damage: 76, range: 210 }, rewards: { gold: 400, diamonds: 15, xp: 500 }, villageDamage: 9 },
  blood_archon: { id: 'blood_archon', name: 'Blood Archon', isBoss: true, type: 'flying', rangeColour: '#d92b45', stats: { hp: 6400, speed: 44, armour: 17, damage: 82, range: 215 }, rewards: { gold: 440, diamonds: 17, xp: 540 }, villageDamage: 10 },
  chronos_reaver: { id: 'chronos_reaver', name: 'Chronos Reaver', isBoss: true, type: 'ground', rangeColour: '#47d1c6', stats: { hp: 6000, speed: 46, armour: 18, damage: 80, range: 195 }, rewards: { gold: 430, diamonds: 16, xp: 530 }, villageDamage: 10 },
  void_leviathan: { id: 'void_leviathan', name: 'Void Leviathan', isBoss: true, type: 'flying', rangeColour: '#a84fd4', stats: { hp: 7800, speed: 35, armour: 20, damage: 90, range: 225 }, rewards: { gold: 500, diamonds: 22, xp: 620 }, villageDamage: 12 }
};

export const ENDLESS_BOSS_ROSTER = [
  'astral_lich',
  'magma_titan',
  'frost_wyrm',
  'blood_archon',
  'chronos_reaver',
  'void_leviathan'
];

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
  ],
  /* PHASE4_APPLIED */
  north: [
    { x: 58, z: 0 },
    { x: 42, z: -12 },
    { x: 24, z: -22 },
    { x: 4, z: -22 },
    { x: -16, z: -26 },
    { x: -36, z: -16 },
    { x: -50, z: 0 }
  ],
  south: [
    { x: 58, z: 0 },
    { x: 42, z: 14 },
    { x: 24, z: 22 },
    { x: 4, z: 22 },
    { x: -18, z: 22 },
    { x: -36, z: 14 },
    { x: -50, z: 0 }
  ],
  air: [
    { x: 60, z: -6 },
    { x: 30, z: -10 },
    { x: 0, z: -4 },
    { x: -28, z: -2 },
    { x: -50, z: 0 }
  ]
};

export const TOWERS = {
  watchtower: {
    id: 'watchtower',
    name: 'Watchtower',
    icon: '🏹',
    targetType: 'both',
    role: 'Swift arrows hitting ground & air.',
    rangeColour: '#c7a565',
    cost: { gold: 50, nectar: 0, diamonds: 0 },
    stats: { damage: 18, range: 190, attackSpeed: 1.35, projectileSpeed: 420, splash: 0, pierceArmour: false }
  },
  arcane_spire: {
    id: 'arcane_spire',
    name: 'Arcane Spire',
    icon: '🔮',
    targetType: 'both',
    role: 'Armour-piercing twilight bolts (ground & air).',
    rangeColour: '#6d8fb8',
    cost: { gold: 75, nectar: 0, diamonds: 0 },
    stats: { damage: 28, range: 205, attackSpeed: 0.9, projectileSpeed: 360, splash: 0, pierceArmour: true }
  },
  ember_brazier: {
    id: 'ember_brazier',
    name: 'Ember Brazier',
    icon: '🔥',
    targetType: 'ground',
    role: 'Splash mortar shells for ground crowds.',
    rangeColour: '#c46233',
    cost: { gold: 85, nectar: 0, diamonds: 0 },
    stats: { damage: 34, range: 175, attackSpeed: 0.65, projectileSpeed: 280, splash: 58, pierceArmour: false }
  }
};

export const RELICS = [
  {
    id: 'phoenix_feather',
    name: 'Phoenix Feather',
    icon: '🪶',
    cost: { gold: 220, nectar: 0, diamonds: 4 },
    desc: 'Once per wave, the first fallen hero revives instantly at 100% HP in a burst of fire.'
  },
  {
    id: 'runic_hourglass',
    name: 'Runic Hourglass',
    icon: '⏳',
    cost: { gold: 260, nectar: 10, diamonds: 5 },
    desc: 'Permanently extends Frost Wall & Rune durations by +35%.'
  },
  {
    id: 'kings_banner',
    name: "King's Banner",
    icon: '👑',
    cost: { gold: 320, nectar: 0, diamonds: 6 },
    desc: 'Unlocks the Village Barrage (120g · 18s CD) raining golden bolts on every enemy.'
  }
];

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
export const DIFFICULTIES = {
  easy: { id: 'easy', label: 'Easy', hpMult: 0.78, dmgMult: 0.78, spdMult: 0.92, goldMult: 1.2 },
  normal: { id: 'normal', label: 'Normal', hpMult: 1.0, dmgMult: 1.0, spdMult: 1.0, goldMult: 1.0 },
  hard: { id: 'hard', label: 'Hard', hpMult: 1.38, dmgMult: 1.32, spdMult: 1.12, goldMult: 0.9 }
};

export const REALM_EVENTS = [
  { id: 'blood_moon', name: 'Blood Moon', fog: '#3d151d', sun: '#ff7066', desc: 'Foes +15% faster · 2x Gold on kills' },
  { id: 'arcane_tempest', name: 'Arcane Tempest', fog: '#162b42', sun: '#85c7ff', desc: 'All Rune cooldowns halved (50% faster)' },
  { id: 'eclipse_dusk', name: 'Eclipse Dusk', fog: '#241833', sun: '#d99a4e', desc: 'Extra elites · Clear for +180g & +2◆' }
];

export const RUNES = {
  ward: { id: 'ward', name: 'Ward', icon: '⭕', cooldown: 11, radius: 10, heal: 55, color: '#d1b262' },
  bolt: { id: 'bolt', name: 'Bolt', icon: '⚡', cooldown: 9, radius: 13, damage: 85, maxTargets: 4, color: '#8bb4d4' },
  fire: { id: 'fire', name: 'Fire', icon: '🔺', cooldown: 10, radius: 9.5, damage: 95, burnDuration: 4.0, color: '#c96234' },
  frost: { id: 'frost', name: 'Frost', icon: '➖', cooldown: 10, width: 10, duration: 6.0, dps: 18, color: '#72a9bd' }
};

export const WAVES_32 = [
  { id: 1, name: 'Goblin Scouts', clearGold: 35, groups: [{ key: 'goblin', count: 6, lane: 'main', interval: 1.05 }] },
  { id: 2, name: 'Rattling Vanguard', clearGold: 45, groups: [{ key: 'goblin', count: 5, lane: 'north', interval: 0.9 }, { key: 'bat_swarm', count: 4, lane: 'air', interval: 0.85 }, { key: 'skeleton', count: 5, lane: 'main', interval: 1.1 }] },
  { id: 3, name: 'Moss & Granite', clearGold: 60, groups: [{ key: 'skeleton', count: 6, lane: 'south', interval: 0.95 }, { key: 'troll', count: 2, lane: 'main', interval: 2.0 }, { key: 'harpy', count: 4, lane: 'air', interval: 1.1 }] },
  { id: 4, name: 'Ironbound March', clearGold: 75, groups: [{ key: 'golem', count: 2, lane: 'main', interval: 2.4 }, { key: 'gem_golem', count: 1, lane: 'north', interval: 2.0 }, { key: 'wraith', count: 4, lane: 'air', interval: 1.2 }, { key: 'necromancer', count: 1, lane: 'south', interval: 1.8 }] },
  { id: 5, name: "Warlock's Assault", clearGold: 110, groups: [{ key: 'goblin', count: 8, lane: 'north', interval: 0.65 }, { key: 'golem', count: 2, lane: 'south', interval: 2.2 }, { key: 'hexer', count: 2, lane: 'main', interval: 1.4 }, { key: 'warlock', count: 1, lane: 'main', interval: 1.0 }] },
  { id: 6, name: "Elder Dragon's Descent", clearGold: 160, groups: [{ key: 'hag', count: 2, lane: 'north', interval: 1.4 }, { key: 'gargoyle', count: 3, lane: 'air', interval: 1.5 }, { key: 'elder_dragon', count: 1, lane: 'air', interval: 1.0 }] },
  { id: 7, name: 'Blight Ambush', clearGold: 175, groups: [{ key: 'blight_stalker', count: 5, lane: 'north', interval: 0.9 }, { key: 'hag', count: 2, lane: 'main', interval: 1.4 }, { key: 'gargoyle', count: 3, lane: 'air', interval: 1.3 }] },
  { id: 8, name: 'Cinder Skies', clearGold: 195, groups: [{ key: 'cinder_wyvern', count: 3, lane: 'air', interval: 1.5 }, { key: 'hexer', count: 3, lane: 'main', interval: 1.2 }, { key: 'troll', count: 3, lane: 'south', interval: 1.7 }] },
  { id: 9, name: 'Iron Vanguard', clearGold: 215, groups: [{ key: 'dread_knight', count: 4, lane: 'main', interval: 1.5 }, { key: 'illusionist', count: 3, lane: 'north', interval: 1.3 }, { key: 'gem_golem', count: 2, lane: 'south', interval: 2.0 }] },
  { id: 10, name: 'Twin Wyrm Siege', clearGold: 240, groups: [{ key: 'elder_dragon', count: 2, lane: 'air', interval: 2.4 }, { key: 'blight_stalker', count: 6, lane: 'north', interval: 0.8 }, { key: 'warlock', count: 1, lane: 'main', interval: 1.5 }] },
  { id: 11, name: 'Plague & Plate', clearGold: 260, groups: [{ key: 'dread_knight', count: 5, lane: 'main', interval: 1.3 }, { key: 'blight_stalker', count: 6, lane: 'south', interval: 0.75 }, { key: 'hag', count: 3, lane: 'north', interval: 1.2 }] },
  { id: 12, name: 'Ashen Brood', clearGold: 280, groups: [{ key: 'cinder_wyvern', count: 5, lane: 'air', interval: 1.2 }, { key: 'necromancer', count: 3, lane: 'north', interval: 1.3 }, { key: 'skeleton', count: 10, lane: 'main', interval: 0.55 }] },
  { id: 13, name: 'Phantasm Legion', clearGold: 305, groups: [{ key: 'illusionist', count: 5, lane: 'north', interval: 1.0 }, { key: 'hexer', count: 4, lane: 'south', interval: 1.1 }, { key: 'dread_knight', count: 4, lane: 'main', interval: 1.4 }] },
  { id: 14, name: 'Coven of Ruin', clearGold: 330, groups: [{ key: 'warlock', count: 2, lane: 'main', interval: 1.9 }, { key: 'cinder_wyvern', count: 4, lane: 'air', interval: 1.3 }, { key: 'blight_stalker', count: 6, lane: 'south', interval: 0.7 }] },
  { id: 15, name: 'Skyway Cataclysm', clearGold: 360, groups: [{ key: 'elder_dragon', count: 2, lane: 'air', interval: 1.9 }, { key: 'cinder_wyvern', count: 5, lane: 'air', interval: 1.0 }, { key: 'dread_knight', count: 5, lane: 'main', interval: 1.2 }] },
  { id: 16, name: 'Void Sovereign', clearGold: 450, groups: [{ key: 'void_sovereign', count: 1, lane: 'main', interval: 1.0 }, { key: 'elder_dragon', count: 1, lane: 'air', interval: 2.0 }, { key: 'dread_knight', count: 4, lane: 'north', interval: 1.3 }] },
  { id: 17, name: 'Crimson Reavers', clearGold: 480, groups: [{ key: 'blood_reaver', count: 7, lane: 'north', interval: 0.72 }, { key: 'bone_juggernaut', count: 4, lane: 'main', interval: 1.25 }, { key: 'shadow_drake', count: 4, lane: 'air', interval: 1.15 }] },
  { id: 18, name: 'Blighted March', clearGold: 505, groups: [{ key: 'flesh_golem', count: 4, lane: 'main', interval: 1.5 }, { key: 'hollow_stalker', count: 8, lane: 'south', interval: 0.65 }, { key: 'soul_reaper', count: 4, lane: 'air', interval: 1.1 }] },
  { id: 19, name: 'Shadow Wings', clearGold: 530, groups: [{ key: 'shadow_drake', count: 7, lane: 'air', interval: 0.9 }, { key: 'soul_reaper', count: 5, lane: 'air', interval: 1.0 }, { key: 'bone_juggernaut', count: 5, lane: 'main', interval: 1.15 }] },
  { id: 20, name: 'Abyssal Behemoth', clearGold: 590, groups: [{ key: 'abyssal_behemoth', count: 1, lane: 'main', interval: 1.0 }, { key: 'blood_reaver', count: 8, lane: 'north', interval: 0.65 }, { key: 'plague_colossus', count: 3, lane: 'south', interval: 1.5 }] },
  { id: 21, name: 'Scythe & Bone', clearGold: 620, groups: [{ key: 'nightmare_fiend', count: 6, lane: 'air', interval: 0.9 }, { key: 'bone_juggernaut', count: 6, lane: 'main', interval: 1.05 }, { key: 'hollow_stalker', count: 9, lane: 'north', interval: 0.58 }] },
  { id: 22, name: 'Venom Juggernauts', clearGold: 650, groups: [{ key: 'plague_colossus', count: 6, lane: 'main', interval: 1.2 }, { key: 'shadow_drake', count: 6, lane: 'air', interval: 0.9 }, { key: 'blood_reaver', count: 9, lane: 'south', interval: 0.58 }] },
  { id: 23, name: 'Obsidian Skies', clearGold: 685, groups: [{ key: 'shadow_drake', count: 8, lane: 'air', interval: 0.8 }, { key: 'soul_reaper', count: 6, lane: 'air', interval: 0.88 }, { key: 'plague_colossus', count: 5, lane: 'main', interval: 1.25 }] },
  { id: 24, name: 'Dread Seraph', clearGold: 740, groups: [{ key: 'dread_seraph', count: 1, lane: 'air', interval: 1.0 }, { key: 'bone_juggernaut', count: 6, lane: 'main', interval: 1.0 }, { key: 'blood_reaver', count: 8, lane: 'north', interval: 0.58 }] },
  { id: 25, name: 'Reaper Tide', clearGold: 775, groups: [{ key: 'soul_reaper', count: 9, lane: 'air', interval: 0.72 }, { key: 'blood_reaver', count: 12, lane: 'south', interval: 0.48 }, { key: 'bone_juggernaut', count: 6, lane: 'main', interval: 0.95 }] },
  { id: 26, name: 'Plague Titans', clearGold: 815, groups: [{ key: 'flesh_golem', count: 6, lane: 'main', interval: 1.15 }, { key: 'plague_colossus', count: 6, lane: 'north', interval: 1.05 }, { key: 'nightmare_fiend', count: 7, lane: 'air', interval: 0.82 }] },
  { id: 27, name: 'Crimson Harvest', clearGold: 860, groups: [{ key: 'blood_reaver', count: 14, lane: 'north', interval: 0.45 }, { key: 'soul_reaper', count: 8, lane: 'air', interval: 0.72 }, { key: 'plague_colossus', count: 6, lane: 'main', interval: 1.05 }] },
  { id: 28, name: 'Twin Behemoths', clearGold: 920, groups: [{ key: 'abyssal_behemoth', count: 2, lane: 'main', interval: 2.6 }, { key: 'shadow_drake', count: 8, lane: 'air', interval: 0.75 }, { key: 'blood_reaver', count: 10, lane: 'south', interval: 0.52 }] },
  { id: 29, name: 'Bone Legion', clearGold: 960, groups: [{ key: 'bone_juggernaut', count: 10, lane: 'main', interval: 0.8 }, { key: 'plague_colossus', count: 7, lane: 'north', interval: 1.0 }, { key: 'soul_reaper', count: 8, lane: 'air', interval: 0.7 }] },
  { id: 30, name: 'Seraphim Judgment', clearGold: 1040, groups: [{ key: 'dread_seraph', count: 2, lane: 'air', interval: 2.2 }, { key: 'abyssal_behemoth', count: 1, lane: 'main', interval: 1.5 }, { key: 'blood_reaver', count: 10, lane: 'south', interval: 0.5 }] },
  { id: 31, name: 'Abyssal Vanguard', clearGold: 1120, groups: [{ key: 'bone_juggernaut', count: 9, lane: 'main', interval: 0.75 }, { key: 'plague_colossus', count: 8, lane: 'north', interval: 0.9 }, { key: 'shadow_drake', count: 9, lane: 'air', interval: 0.68 }] },
  { id: 32, name: 'Eclipse of Oakhaven', clearGold: 1400, groups: [{ key: 'eclipse_overlord', count: 1, lane: 'main', interval: 1.0 }, { key: 'dread_seraph', count: 1, lane: 'air', interval: 2.0 }, { key: 'abyssal_behemoth', count: 1, lane: 'north', interval: 2.0 }, { key: 'blood_reaver', count: 10, lane: 'south', interval: 0.5 }] }
];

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
