import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

import { GRAPHICS_PRESETS } from '../config.js';
/* PHASE5_APPLIED */
/* ENDLESS_BOSSES_APPLIED */
import { ECONOMY, VILLAGE_DATA, WAVES_32, DIFFICULTIES, REALM_EVENTS, RUNES, ENEMIES, ENDLESS_BOSS_ROSTER } from '../data/gameData.js';
import { loadSave, writeSave, resetSave } from '../storage/saveManager.js';
import { sfx } from '../audio/sfx.js';
import { createMaterialLibrary } from '../art/materials.js';
import { buildDioramaWorld } from '../world/terrain.js';
import { VfxManager } from '../vfx/vfxManager.js';
/* PHASE2_APPLIED */
/* PHASE4_APPLIED */
/* POSSESSION_APPLIED */
/* TUTORIAL_BOLT_PLACEMENT_APPLIED */
/* CODEX_LANDSCAPE_APPLIED */
import { getMaxHeroes, getMaxTowers, getMaxSameHero, getPossessionDuration, POSSESSION_SOUL_TRAVEL_TIME } from '../config.js';
import { initCodexAndLandscapeLock } from '../ui/codex.js';
import { Tower } from '../entities/tower.js';
/* PHASE3_APPLIED */
import { HEROES, HERO_SYNERGIES, TOWERS, RELICS } from '../data/gameData.js';
import { MainWizard } from '../entities/mainWizard.js';
import { Hero } from '../entities/hero.js';
import { Enemy } from '../entities/enemy.js';
import { InputController } from './input.js';
import { HudController } from '../ui/hud.js';

export class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.floatingLayer = document.getElementById('floating-layer');
    this.saveData = loadSave();

    this.paused = false;
    this.gameOver = false;
    this.elapsed = 0;
    this.shakeTime = 0;
    this.shakeIntensity = 0;
    this.cameraZoom = 34;

    this._initThree();
    this._initWorld();
    this._initSystems();
    this._applyGraphics(this.saveData.settings.graphics);
    sfx.setEnabled(this.saveData.settings.audio);
    this.hud.syncSettingsUI(this.saveData.settings);

    this.startNewRun();
    initCodexAndLandscapeLock();
    if (!this.saveData.tutorialDone) {
      this.spawnQueue = [];
      this.waitingForWave = true;
      setTimeout(() => this.hud.startTutorial(), 450);
    }
    this._lastFrame = performance.now();
    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  _initThree() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#243040', 0.0046);

    this.camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.5, 420);
    this.camera.position.set(-40, 32, 34);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Warm key sun light + cool twilight hemisphere fill
    this.hemiLight = new THREE.HemisphereLight('#ffe7c2', '#26344a', 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#ffd9a0', 1.65);
    this.sunLight.position.set(-48, 62, 34);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.camera.left = -82;
    this.sunLight.shadow.camera.right = 82;
    this.sunLight.shadow.camera.top = 56;
    this.sunLight.shadow.camera.bottom = -56;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 190;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    // Subtle cold rim light from the eastern citadel
    this.rimLight = new THREE.DirectionalLight('#7a65b8', 0.45);
    /* ART_POLISH_APPLIED */
    this.rimLight.position.set(65, 28, -28);
    this.scene.add(this.rimLight);
    // Warm meadow bounce light to make heroes & village pop against the dark east
    this.bounceLight = new THREE.DirectionalLight('#e8b878', 0.32);
    this.bounceLight.position.set(-25, 18, -42);
    this.scene.add(this.bounceLight);

    // Post-processing Bloom Composer
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.45,
      0.55,
      0.78
    );
    this.composer.addPass(this.bloomPass);

    window.addEventListener('resize', () => this._onResize());
  }

  _initWorld() {
    this.mats = createMaterialLibrary();
    this.diorama = buildDioramaWorld(this.scene, this.mats);
    this.vfx = new VfxManager(this.scene, this.camera, this.floatingLayer);
    if (this.wizard?.rig?.root) this.scene.remove(this.wizard.rig.root);
    this.wizard = new MainWizard(this.scene, this.mats);
    this.enemies = [];
    this.heroes = [];
    this.selectedHero = null;
    this.squadOrder = 'hold';
    this.synergyLines = [];
    this.towers = [];
    this.selectedPad = null;
    this.villageLevel = 1;
    this.villageVolleyCd = 0;
    this.relics = { phoenix_feather: false, runic_hourglass: false, kings_banner: false };
    this.phoenixUsedThisWave = false;
    this.barrageCd = 0;
    this.difficultyId = 'normal';
    this.activeEvent = null;
    this.runeCds = { ward: 0, bolt: 0, fire: 0, frost: 0 };
    /* THRILL_PACK_APPLIED */
    /* THRILL_POLISH_APPLIED */
    this.endlessCycle = 0;
    this.obelisks = [];
    this.obeliskTethers = [];
    this.hitStopTimer = 0;
    /* POSSESSION_POLISH_APPLIED */
    /* SYNERGY_TOAST_REPOSITION_APPLIED */
    /* TOWER_AGGRO_REGEN_APPLIED */
    this.pendingHeroKey = null;
    this.repositioningHero = null;
    this.placementPreview = null;
    this.villageOutOfCombatTimer = 0;
    this._prevVillageHp = null;

    // Expose console helpers (e.g. addGold(500))
    /* RUN_AUTOSAVE_APPLIED */
    window.game = this;
    this._autoSaveTimer = 0;
    window.clearSave = () => {
      localStorage.removeItem('rr3d_active_run_v1');
      console.log('[Runes & Ramparts] Active run save cleared. Reload for a fresh Wave 1.');
    };
    window.addEventListener('beforeunload', () => this._saveRunState());
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this._saveRunState();
    });
    setTimeout(() => this._restoreRunState(), 80);
    window.addGold = (amount = 500) => {
      const n = Number(amount) || 0;
      this.resources.gold = Math.max(0, (this.resources.gold || 0) + n);
      console.log(`[Runes & Ramparts] Gold updated: ${this.resources.gold}`);
      return this.resources.gold;
    };
    this.possession = {
      mode: 'idle',
      hero: null,
      timer: 0,
      maxTimer: 15,
      progress: 0,
      startPos: new THREE.Vector3(),
      soulMesh: null,
      tetherLine: null,
      bodyStasis: null,
      heroCrown: null
    };
    this.waveElapsed = 0;
    this.runnerSpawnedThisWave = false;
    this.obeliskSpawnedThisWave = false;
  }

  _initSystems() {
    this.input = new InputController(this.canvas, this.camera, {
      onAbility: (key) => this._triggerAbility(key),
      onOrder: (order) => this._setSquadOrder(order),
      onSelectHeroIndex: (idx) => this._selectHero(idx),
      onCommandClick: (worldPt) => this._handleHeroCommandClick(worldPt),
      onWorldClick: (worldPt) => this._handleWorldClick(worldPt),
      onPlacementMove: (worldPt) => this._updatePlacementPreview(worldPt),
      onCancelPlacement: () => this._cancelHeroPlacement(),
      onEndPossession: () => this._endPossession(),
      onZoomDelta: (delta) => {
        this.cameraZoom = THREE.MathUtils.clamp(this.cameraZoom + delta, 18, 56);
      }
    });

    this.hud = new HudController({
      onAbility: (key) => this._triggerAbility(key),
      onStartNextWave: () => this._startWave(this.waveIndex + 1),
      onCallEarlyWave: () => this._callEarlyWave(),
      onPauseChanged: (isPaused) => {
        this.paused = isPaused;
        this.input.setEnabled(!isPaused && !this.gameOver);
      },
      onSetGraphics: (quality) => {
        this.saveData.settings.graphics = quality;
        writeSave(this.saveData);
        this._applyGraphics(quality);
        this.hud.syncSettingsUI(this.saveData.settings);
      },
      onToggleShake: (enabled) => {
        this.saveData.settings.screenShake = enabled;
        writeSave(this.saveData);
      },
      onToggleAudio: (enabled) => {
        this.saveData.settings.audio = enabled;
        sfx.setEnabled(enabled);
        writeSave(this.saveData);
      },
      onResetSave: () => {
        this.saveData = resetSave();
        this._applyGraphics(this.saveData.settings.graphics);
        sfx.setEnabled(this.saveData.settings.audio);
        this.hud.syncSettingsUI(this.saveData.settings);
      },
      onPickLevelUp: (choiceId) => {
        this.wizard.applyUpgradeChoice(choiceId);
        this.paused = false;
        this.input.setEnabled(!this.gameOver);
      },
      onSquadOrder: (order) => this._setSquadOrder(order),
      onSummonHero: (key) => this._summonHero(key),
      onSelectHero: (idx) => this._selectHero(idx),
      onUpgradeSelectedHero: () => this._upgradeSelectedHero(),
      onToggleSelectedAuto: () => {
        if (this.selectedHero) {
          this.selectedHero.autoSpecial = !this.selectedHero.autoSpecial;
          this.hud.renderHeroesUI(this.heroes, this.selectedHero, this.squadOrder, this.resources);
        }
      },
      onDismissSelectedHero: () => this._dismissSelectedHero(),
      onPossessSelectedHero: () => this._startPossession(this.selectedHero),
      onRepositionSelectedHero: () => this._startHeroReposition(this.selectedHero),
      onEndPossession: () => this._endPossession(),
      onCancelPlacement: () => this._cancelHeroPlacement(),
      onTutorialDone: () => {
        this.saveData.tutorialDone = true;
        writeSave(this.saveData);
        if (this.waitingForWave && this.waveIndex === 0 && this.enemies.length === 0) {
          this._startWave(0);
        }
      },
      onCloseTowerPanel: () => this._selectPad(null),
      onBuildTower: (pad, key) => this._buildTower(pad, key),
      onUpgradeTower: (tower) => this._upgradeTower(tower),
      onSellTower: (tower) => this._sellTower(tower),
      onRefreshRealm: () => this.hud.renderRealmPanel(this.villageLevel, this.relics, this.resources, this.barrageCd),
      onUpgradeVillage: () => this._upgradeVillage(),
      onBuyRelic: (id) => this._buyRelic(id),
      onTriggerBarrage: () => this._triggerKingsBannerBarrage(),
      onCastRune: (runeId) => this._castRune(runeId),
      onSetDifficulty: (diffId) => { this.difficultyId = diffId; },
      onRestart: () => this.startNewRun()
    });
  }

  _applyGraphics(qualityId) {
    const preset = GRAPHICS_PRESETS[qualityId] || GRAPHICS_PRESETS.high;
    this.activePreset = preset;

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, preset.pixelRatioCap));
    this.renderer.shadowMap.enabled = preset.shadows;
    this.sunLight.castShadow = preset.shadows;
    if (preset.shadows && this.sunLight.shadow.mapSize.x !== preset.shadowMapSize) {
      this.sunLight.shadow.mapSize.set(preset.shadowMapSize, preset.shadowMapSize);
      if (this.sunLight.shadow.map) {
        this.sunLight.shadow.map.dispose();
        this.sunLight.shadow.map = null;
      }
    }

    this.bloomPass.enabled = preset.bloom;
    this.bloomPass.strength = preset.bloomStrength;
    this.vfx.setParticleScale(preset.particleScale);
    this.diorama.applyGraphicsPreset(preset);
    this._onResize();
  }

  _onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
  }

  startNewRun() {
    this.towers.forEach((t) => t.dispose());
    this.towers = [];
    this.selectedPad = null;
    this.villageLevel = 1;
    this.diorama.setVillageLevel(1);
    this.relics = { phoenix_feather: false, runic_hourglass: false, kings_banner: false };
    this.barrageCd = 0;
    this._cancelHeroPlacement();
    this._cleanupPossessionVisuals();
    this.possession.mode = 'idle';
    this.possession.hero = null;
    this.heroes.forEach((h) => h.dispose());
    this.heroes = [];
    this.selectedHero = null;
    this.input.commandMode = false;
    this.obelisks.forEach((o) => this.scene.remove(o.group));
    this.obelisks = [];
    this.obeliskTethers.forEach((l) => { this.scene.remove(l); l.geometry.dispose(); l.material.dispose(); });
    this.obeliskTethers = [];
    this.enemies.forEach((e) => e.dispose());
    this.enemies = [];
    this.vfx.clearAll();
    this.wizard.reset();

    this.villageMaxHp = VILLAGE_DATA.maxHp;
    this.villageHp = this.villageMaxHp;
    this.resources = { ...ECONOMY.starting };
    this.kills = 0;
    this.gameOver = false;
    this.paused = false;
    this.input.setEnabled(true);

    this.waveIndex = 0;
    this.waitingForWave = false;
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this._startWave(0);
  }

  _getWaveDef(index) {
    const base = WAVES_32[index % WAVES_32.length];
    return base;
  }

  _getDifficultyScale() {
    const diff = DIFFICULTIES[this.difficultyId] || DIFFICULTIES.normal;
    // Scale difficulty with configured MAX_HEROES & MAX_TOWERS so higher caps stay challenging
    const capFactor = 0.8 + (getMaxHeroes() / 4) * 0.15 + (getMaxTowers() / 6) * 0.15;
    const cycleMult = 1 + Math.floor(this.waveIndex / WAVES_32.length) * 0.45;
    const eventSpd = this.activeEvent && this.activeEvent.id === 'blood_moon' ? 1.15 : 1.0;
    return {
      hp: diff.hpMult * capFactor * cycleMult,
      dmg: diff.dmgMult * cycleMult,
      spd: diff.spdMult * eventSpd,
      goldMult: diff.goldMult * (this.activeEvent && this.activeEvent.id === 'blood_moon' ? 2.0 : 1.0)
    };
  }

  _applyEventMood(ev) {
    this.activeEvent = ev;
    if (ev) {
      this.scene.fog.color.set(ev.fog);
      this.sunLight.color.set(ev.sun);
    } else {
      this.scene.fog.color.set('#243040');
      this.sunLight.color.set('#ffd9a0');
    }
  }

  _startWave(index) {
    this.waveIndex = index;
    this.endlessCycle = Math.floor(index / WAVES_32.length);
    this.waitingForWave = false;
    const wave = this._getWaveDef(index);

    // Trigger Realm Event every 4th wave
    if ((index + 1) % 4 === 0) {
      this._applyEventMood(REALM_EVENTS[(index / 4 | 0) % REALM_EVENTS.length]);
    } else {
      this._applyEventMood(null);
    }

    this.spawnQueue = [];
    wave.groups.forEach((g) => {
      for (let i = 0; i < g.count; i++) {
        this.spawnQueue.push({ key: g.key, lane: g.lane, interval: g.interval });
      }
    });
    if (this.activeEvent && this.activeEvent.id === 'eclipse_dusk') {
      this.spawnQueue.push({ key: 'dread_knight', lane: 'north', interval: 1.0 }, { key: 'dread_knight', lane: 'south', interval: 1.0 });
    }
    // Cycle 2+ (Wave 33+): inject a rotating Endless Boss every 2 waves (33, 35, 37...)
    if (this.endlessCycle >= 1) {
      const waveInCycle = index % WAVES_32.length;
      if (waveInCycle % 2 === 0) {
        const bossStep = Math.floor((index - WAVES_32.length) / 2);
        const bossKey = ENDLESS_BOSS_ROSTER[bossStep % ENDLESS_BOSS_ROSTER.length];
        const bossData = ENEMIES[bossKey];
        const lane = bossData && bossData.type === 'flying' ? 'air' : 'main';
        const extraBossCount = Math.min(2, 1 + Math.floor((this.endlessCycle - 1) / 2));
        for (let b = 0; b < extraBossCount; b++) {
          this.spawnQueue.push({ key: bossKey, lane, interval: 2.0 });
        }
      }
    }
    this.phoenixUsedThisWave = false;
    this.waveElapsed = 0;
    this.runnerSpawnedThisWave = false;
    this.obeliskSpawnedThisWave = false;
    this.spawnTimer = 0.6;
  }

  _castRune(runeId) {
    if (this.paused || this.gameOver || this.wizard.dead) return;
    if (this.runeCds[runeId] > 0) return;
    const r = RUNES[runeId];
    if (!r) return;
    const cdMult = this.activeEvent && this.activeEvent.id === 'arcane_tempest' ? 0.5 : 1.0;
    const durMult = this.relics.runic_hourglass ? 1.35 : 1.0;
    this.runeCds[runeId] = r.cooldown * cdMult;
    const center = this.wizard.position.clone();
    const api = this._gameApi();

    sfx.runeCast();
    this.hud.notifyTutorialAction('rune');
    if (runeId === 'ward') {
      this.vfx.spawnRingWave(center, r.radius, r.color, 0.55);
      this.wizard.hp = Math.min(this.wizard.maxHp, this.wizard.hp + r.heal);
      this.heroes.forEach((h) => {
        if (h.position.distanceTo(center) <= r.radius) {
          if (h.isStone) {
            // Ward Rune immediately triggers Shatter Revive on petrified heroes!
            h.stoneTimer = 0;
            this.vfx.spawnDamageNumber(h.position, '✦ SHATTER REVIVE!', '#ffe47a');
          } else {
            h.heal(r.heal, this.vfx);
          }
        }
      });
    } else if (runeId === 'bolt') {
      this.vfx.spawnRingWave(center, r.radius, '#9cd8ff', 0.45);
      const targets = this.enemies
        .filter((e) => !e.dead && e.position.distanceTo(center) <= r.radius)
        .sort((a, b) => a.position.distanceTo(center) - b.position.distanceTo(center))
        .slice(0, r.maxTargets);
      let prevPos = center.clone().add(new THREE.Vector3(0, 1.8, 0));
      if (targets.length === 0) {
        // Still show dramatic forward lightning arcs even if cast on open ground
        for (let a = 0; a < 3; a++) {
          const ang = this.wizard.facingAngle + (a - 1) * 0.45;
          const endPos = center.clone().add(new THREE.Vector3(Math.sin(ang) * 7.5, 0.6, Math.cos(ang) * 7.5));
          this.vfx.spawnLightningArc(prevPos, endPos, '#9cd8ff', 0.38);
        }
      } else {
        targets.forEach((e) => {
          const ePos = e.position.clone().add(new THREE.Vector3(0, 1.4, 0));
          this.vfx.spawnLightningArc(prevPos, ePos, '#9cd8ff', 0.42);
          this.vfx.spawnBurst(ePos, '#c4ecff', 8, 6, 0.32);
          api.damageEnemy(e, r.damage, '#9cd8ff', 'bolt');
          prevPos = ePos;
        });
      }
      api.triggerShake(0.22);
    } else if (runeId === 'fire') {
      this.vfx.spawnRingWave(center, r.radius, r.color, 0.5);
      this.enemies.forEach((e) => {
        if (!e.dead && e.position.distanceTo(center) <= r.radius) {
          api.damageEnemy(e, r.damage, r.color, 'fire');
          e.applyBurn(14, r.burnDuration * durMult);
        }
      });
    } else if (runeId === 'frost') {
      this.vfx.spawnFrostWall({
        center: center.clone().add(new THREE.Vector3(4, 0, 0)),
        angleY: this.wizard.facingAngle,
        width: r.width,
        duration: r.duration * durMult,
        dps: r.dps,
        slowFactor: 0.38
      });
    }
  }

  _triggerAbility(key) {
    if (this.paused || this.gameOver) return;
    if (this.possession.mode === 'possessing' && this.possession.hero) {
      const map = { blink: 0, fireBurst: 1, frostWall: 2, dragonstorm: 3 };
      const idx = map[key];
      if (idx !== undefined) {
        this.possession.hero.castHeroAbility(idx, this.enemies, this.heroes, this.vfx, this._gameApi());
      }
      return;
    }
    if (this.possession.mode !== 'idle') return;
    if (this.wizard.castAbility(key, this.enemies, this.vfx, this._gameApi())) {
      this.hud.notifyTutorialAction('ability');
    }
  }

  _gameApi() {
    return {
      hasMouseAim: this.input.hasMouseAim,
      showCombatToast: (text, isSynergy = false) => this.hud.showCombatToast(text, isSynergy),
      damageEnemy: (enemy, dmg, color, element = null) => {
        const wasDead = enemy.dead;
        const inferredEl = element || (color === '#8fd8ff' ? 'frost' : (color === '#ff9438' ? 'fire' : null));
        enemy.takeDamage(dmg, color, this.vfx, inferredEl);
        if (!wasDead && enemy.dead) {
          this.onEnemyKilled(enemy);
        }
      },
      onEnemyKilled: (enemy) => this.onEnemyKilled(enemy),
      addResources: (r) => {
        if (r.gold) this.resources.gold += r.gold;
        if (r.nectar) this.resources.nectar += r.nectar;
        if (r.diamonds) this.resources.diamonds += r.diamonds;
      },
      damageVillage: (amount) => this.damageVillage(amount),
      triggerShake: (intensity) => {
        if (!this.saveData.settings.screenShake) return;
        this.shakeTime = 0.25;
        this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
      }
    };
  }

  onEnemyKilled(enemy) {
    this.kills += 1;
    this.resources.gold += enemy.data.rewards.gold || 10;
    this.resources.diamonds += enemy.data.rewards.diamonds || 0;
    if (enemy.isTreasureRunner) {
      this.resources.diamonds += 3;
      this.resources.nectar += 15;
      this.vfx.spawnBurst(enemy.position.clone().add(new THREE.Vector3(0, 1.4, 0)), '#ffe47a', 20, 9, 0.55);
      this.vfx.spawnDamageNumber(enemy.position, '+3◆ +15 Nectar!', '#7ce8ff');
      sfx.levelUp();
    }
    this.wizard.addUltCharge(9);
    this.wizard.addXp(enemy.data.rewards.xp || 24, (newLevel, choices) => {
      // this.paused = true;
      this.input.setEnabled(false);
      this.hud.showLevelUpModal(newLevel, choices);
    });
  }

  damageVillage(amount) {
    if (this.gameOver) return;
    this.villageHp = Math.max(0, this.villageHp - amount);
    sfx.villageHit();
    if (this.saveData.settings.screenShake) {
      this.shakeTime = 0.3;
      this.shakeIntensity = 0.45;
    }

    if (this.villageHp <= 0) {
      this._endGame(false);
    }
  }

  _endGame(victory) {
    this.gameOver = true;
    this.input.setEnabled(false);
    if (victory) {
      sfx.victory();
      this.saveData.stats.victories += 1;
    } else {
      sfx.defeat();
    }
    this.saveData.stats.totalKills += this.kills;
    this.saveData.stats.bestWave = Math.max(this.saveData.stats.bestWave, this.waveIndex + 1);
    writeSave(this.saveData);

    this.hud.showEndgame(victory, {
      wave: this.waveIndex + 1,
      totalWaves: WAVES_32.length,
      kills: this.kills,
      wizardLevel: this.wizard.level
    });
  }

  _setSquadOrder(order) {
    this.squadOrder = order;
    this.hud.notifyTutorialAction('order');
    if (order === 'hold') {
      this.heroes.forEach((h) => h.holdAnchor.copy(h.position));
    }
    this.hud.renderHeroesUI(this.heroes, this.selectedHero, this.squadOrder, this.resources);
  }

  _summonHero(key) {
    if (this.heroes.length >= getMaxHeroes()) return;
    const sameCount = this.heroes.filter((h) => h.key === key).length;
    if (sameCount >= getMaxSameHero()) return;
    const hd = HEROES[key];
    if (!hd) return;
    if (this.resources.gold < hd.cost.gold || this.resources.nectar < hd.cost.nectar || this.resources.diamonds < hd.cost.diamonds) return;

    // Enter Place-Anywhere Mode!
    this._cancelHeroPlacement();
    this.pendingHeroKey = key;
    this.input.placementMode = true;
    if (this.hud.el.summonDrawer) this.hud.el.summonDrawer.classList.add('hidden');
    this.hud.renderPlacementBanner(key);

    const preview = new THREE.Mesh(
      new THREE.RingGeometry(0.8, 1.35, 24),
      new THREE.MeshBasicMaterial({ color: hd.rangeColour || '#8ef596', side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    preview.rotation.x = -Math.PI / 2;
    preview.position.copy(this.wizard.position).add(new THREE.Vector3(3, 0.16, 0));
    this.scene.add(preview);
    this.placementPreview = preview;
  }

  _updatePlacementPreview(worldPt) {
    if (!this.placementPreview) return;
    const x = THREE.MathUtils.clamp(worldPt.x, -54, 54);
    const z = THREE.MathUtils.clamp(worldPt.z, -36, 36);
    this.placementPreview.position.set(x, 0.2, z);
  }

  _startHeroReposition(hero) {
    if (!hero || hero.isStone) return;
    this._cancelHeroPlacement();
    this.repositioningHero = hero;
    this.input.placementMode = true;
    this.hud.renderPlacementBanner(null, `Click / Tap anywhere to reposition ${hero.data.icon} ${hero.data.name}`);

    const preview = new THREE.Mesh(
      new THREE.RingGeometry(0.8, 1.35, 24),
      new THREE.MeshBasicMaterial({ color: '#7ce8ff', side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    preview.rotation.x = -Math.PI / 2;
    preview.position.copy(hero.position).setY(0.18);
    this.scene.add(preview);
    this.placementPreview = preview;
  }

  _cancelHeroPlacement() {
    this.pendingHeroKey = null;
    this.repositioningHero = null;
    this.input.placementMode = false;
    if (this.placementPreview) {
      this.scene.remove(this.placementPreview);
      this.placementPreview.geometry.dispose();
      this.placementPreview.material.dispose();
      this.placementPreview = null;
    }
    this.hud.renderPlacementBanner(null);
  }

  _handleWorldClick(worldPt) {
    // 1. Repositioning an existing hero anywhere on the map (unlimited!)
    if (this.repositioningHero) {
      const h = this.repositioningHero;
      const x = THREE.MathUtils.clamp(worldPt.x, -54, 54);
      const z = THREE.MathUtils.clamp(worldPt.z, -36, 36);
      h.position.set(x, 0, z);
      h.holdAnchor.set(x, 0, z);
      h.rig.root.position.set(x, 0, z);
      this.vfx.spawnRingWave(h.position, 3.2, '#7ce8ff', 0.4);
      sfx.blink?.();
      this._cancelHeroPlacement();
      return true;
    }

    // 2. Placing a newly summoned hero
    if (this.pendingHeroKey) {
      const key = this.pendingHeroKey;
      const hd = HEROES[key];
      const sameCount = this.heroes.filter((h) => h.key === key).length;
      if (hd && this.heroes.length < getMaxHeroes() && sameCount < getMaxSameHero() &&
          this.resources.gold >= hd.cost.gold && this.resources.nectar >= hd.cost.nectar && this.resources.diamonds >= hd.cost.diamonds) {
        this.resources.gold -= hd.cost.gold;
        this.resources.nectar -= hd.cost.nectar;
        this.resources.diamonds -= hd.cost.diamonds;
        const pos = new THREE.Vector3(
          THREE.MathUtils.clamp(worldPt.x, -54, 54),
          0,
          THREE.MathUtils.clamp(worldPt.z, -36, 36)
        );
        const hero = new Hero(this.scene, this.mats, key, pos);
        this.heroes.push(hero);
        this.vfx.spawnRingWave(hero.position, 3.4, hd.rangeColour, 0.4);
        if (this.vfx.spawnPillar) this.vfx.spawnPillar(hero.position, hd.rangeColour, 7, 0.4);
        sfx.towerBuild?.();
        this.hud.notifyTutorialAction('place_hero');
      }
      this._cancelHeroPlacement();
      this.hud.renderHeroesUI(this.heroes, this.selectedHero, this.squadOrder, this.resources);
      return true;
    }
    // 3. Clicking/tapping directly on a deployed hero selects them (shows Possess / Move / Upgrade)
    for (let i = 0; i < this.heroes.length; i++) {
      const h = this.heroes[i];
      if (Math.hypot(h.position.x - worldPt.x, h.position.z - worldPt.z) <= 2.4) {
        this._selectHero(i);
        return true;
      }
    }
    return this._handlePadClick(worldPt);
  }

  _selectHero(idx) {
    this.heroes.forEach((h) => h.setSelected(false));
    if (idx < 0 || idx >= this.heroes.length || this.selectedHero === this.heroes[idx]) {
      this.selectedHero = null;
      this.input.commandMode = false;
    } else {
      this.selectedHero = this.heroes[idx];
      this.selectedHero.setSelected(true);
      this.input.commandMode = true;
    }
    this.hud.renderHeroesUI(this.heroes, this.selectedHero, this.squadOrder, this.resources);
  }

  _handleHeroCommandClick(worldPt) {
    if (!this.selectedHero) return;
    let clickedEnemy = null;
    let bestD = 3.2;
    for (const e of this.enemies) {
      if (e.dead) continue;
      const d = Math.hypot(e.position.x - worldPt.x, e.position.z - worldPt.z);
      if (d < bestD) { bestD = d; clickedEnemy = e; }
    }
    if (clickedEnemy) {
      this.selectedHero.setFocusOrder(clickedEnemy);
      this.vfx.spawnRingWave(clickedEnemy.position, 2.2, '#ff6b6b', 0.35);
    } else {
      this.selectedHero.setMoveOrder(worldPt);
      this.vfx.spawnRingWave(worldPt, 2.2, '#78c6ff', 0.35);
    }
    this._selectHero(-1);
  }

  _upgradeSelectedHero() {
    if (!this.selectedHero) return;
    const cost = this.selectedHero.getUpgradeCost();
    if (!cost) return;
    if (this.resources.gold < cost.gold || this.resources.nectar < cost.nectar || this.resources.diamonds < cost.diamonds) return;
    this.resources.gold -= cost.gold;
    this.resources.nectar -= cost.nectar;
    this.resources.diamonds -= cost.diamonds;
    this.selectedHero.upgrade();
    this.vfx.spawnRingWave(this.selectedHero.position, 3.6, '#ffe27a', 0.4);
    this.hud.renderHeroesUI(this.heroes, this.selectedHero, this.squadOrder, this.resources);
  }

  _dismissSelectedHero() {
    if (!this.selectedHero) return;
    const idx = this.heroes.indexOf(this.selectedHero);
    if (idx !== -1) {
      this.selectedHero.dispose();
      this.heroes.splice(idx, 1);
    }
    this._selectHero(-1);
  }

  _updateTowerAggroAndRegen(dt) {
    // 1. Sync & regen living towers (> 5s out of combat), remove destroyed towers
    for (let i = this.towers.length - 1; i >= 0; i--) {
      const t = this.towers[i];
      if (t.dead) {
        if (t.dispose) t.dispose();
        this.towers.splice(i, 1);
        continue;
      }
      if (t.tickRegen) t.tickRegen(dt);
      if (t.syncHpBar) t.syncHpBar(this.camera);
    }

    // 2. Enforce Tower-First Aggro: if ANY tower is alive, ALL ground & air enemies must clear towers first
    const livingTowers = this.towers.filter((t) => !t.dead && t.hp > 0 && t.pad);
    if (livingTowers.length > 0) {
      // Restore village HP if any enemy tried to sneak a hit in the same frame
      if (this._prevVillageHp !== null && typeof this.villageHp === 'number' && this.villageHp < this._prevVillageHp) {
        this.villageHp = this._prevVillageHp;
      }

      for (const e of this.enemies) {
        if (e.dead || e.isTreasureRunner) continue;
        // Find nearest living tower
        let nearest = null;
        let bestDist = Infinity;
        for (const t of livingTowers) {
          const d = Math.hypot(t.pad.position.x - e.position.x, t.pad.position.z - e.position.z);
          if (d < bestDist) { bestDist = d; nearest = t; }
        }
        if (!nearest) continue;

        const tx = nearest.pad.position.x;
        const tz = nearest.pad.position.z;
        const dx = tx - e.position.x;
        const dz = tz - e.position.z;
        const dist = Math.hypot(dx, dz) || 0.001;

        // Reset any competing movement from enemy.update() while towers are alive
        if (e._aggroPos) {
          e.position.x = e._aggroPos.x;
          e.position.z = e._aggroPos.z;
        }

        const reach = e.isBoss ? 3.8 : 2.6;
        const dx2 = tx - e.position.x;
        const dz2 = tz - e.position.z;
        const dist2 = Math.hypot(dx2, dz2) || 0.001;

        if (dist2 > reach) {
          const spd = (e.speed || 3.2) * dt;
          e.position.x += (dx2 / dist2) * spd;
          e.position.z += (dz2 / dist2) * spd;
          if (e.position.x < -26) e.position.x = -26;
          if (e.rig && e.rig.root) {
            e.rig.root.position.x = e.position.x;
            e.rig.root.position.z = e.position.z;
            e.rig.root.rotation.y = Math.atan2(dx2, dz2);
          }
        } else {
          // Attack the tower
          e._towerAtkCd = Math.max(0, (e._towerAtkCd || 0) - dt);
          if (e._towerAtkCd <= 0) {
            const dmg = e.isBoss ? 28 : (e.damage || 12);
            nearest.takeDamage(dmg, this.vfx);
            e._towerAtkCd = 1.1;
          }
        }
          e._aggroPos = { x: e.position.x, z: e.position.z };

      }
    }

    // 3. Village Out-of-Combat Regen (> 10s without taking damage)
    if (typeof this.villageHp === 'number') {
      const maxV = this.maxVillageHp || 20;
      if (this._prevVillageHp !== null && this.villageHp < this._prevVillageHp - 0.001) {
        this.villageOutOfCombatTimer = 0;
      } else {
        this.villageOutOfCombatTimer += dt;
        if (this.villageOutOfCombatTimer > 10.0 && this.villageHp > 0 && this.villageHp < maxV) {
          this.villageHp = Math.min(maxV, this.villageHp + 0.4 * dt);
        }
      }
      this._prevVillageHp = this.villageHp;
    }
  }

  _tickAutoSave(dt) {
    if (this.gameOver) {
      localStorage.removeItem('rr3d_active_run_v1');
      return;
    }
    this._autoSaveTimer = (this._autoSaveTimer || 0) + dt;
    if (this._autoSaveTimer >= 3.0) {
      this._autoSaveTimer = 0;
      this._saveRunState();
    }
  }

  _saveRunState() {
    if (this.gameOver) return;
    try {
      const pads = this.diorama?.padMeshes || [];
      const data = {
        v: 1,
        waveIndex: this.waveIndex || 0,
        resources: { ...(this.resources || {}) },
        villageHp: this.villageHp,
        wizard: this.wizard ? {
          x: this.wizard.position.x,
          z: this.wizard.position.z,
          hp: this.wizard.hp,
          maxHp: this.wizard.maxHp,
          level: this.wizard.level || 1,
          xp: this.wizard.xp || 0
        } : null,
        towers: (this.towers || [])
          .filter((t) => !t.dead && t.pad)
          .map((t) => ({
            padIndex: pads.indexOf(t.pad),
            key: t.towerKey || t.key || t.type,
            level: t.level || 1,
            hp: t.hp
          }))
          .filter((t) => t.padIndex >= 0 && t.key),
        heroes: (this.heroes || []).map((h) => ({
          key: h.key,
          x: h.position.x,
          z: h.position.z,
          level: h.level || 1,
          hp: h.hp
        }))
      };
      localStorage.setItem('rr3d_active_run_v1', JSON.stringify(data));
    } catch (err) {
      console.warn('[AutoSave] Failed to save:', err);
    }
  }

  _restoreRunState() {
    try {
      const raw = localStorage.getItem('rr3d_active_run_v1');
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!data || data.v !== 1) return;

      // Restore resources & village HP
      if (data.resources && this.resources) {
        Object.assign(this.resources, data.resources);
      }
      if (typeof data.villageHp === 'number') {
        this.villageHp = data.villageHp;
      }

      // Restore MainWizard
      if (data.wizard && this.wizard) {
        this.wizard.position.x = data.wizard.x;
        this.wizard.position.z = data.wizard.z;
        if (this.wizard.rig?.root) {
          this.wizard.rig.root.position.x = data.wizard.x;
          this.wizard.rig.root.position.z = data.wizard.z;
        }
        if (typeof data.wizard.maxHp === 'number') this.wizard.maxHp = data.wizard.maxHp;
        if (typeof data.wizard.hp === 'number') this.wizard.hp = Math.min(this.wizard.maxHp, data.wizard.hp);
        if (typeof data.wizard.level === 'number') this.wizard.level = data.wizard.level;
        if (typeof data.wizard.xp === 'number') this.wizard.xp = data.wizard.xp;
      }

      // Restore Towers
      const pads = this.diorama?.padMeshes || [];
      if (Array.isArray(data.towers) && pads.length > 0) {
        for (const tData of data.towers) {
          const pad = pads[tData.padIndex];
          if (!pad || this.towers.some((t) => t.pad === pad)) continue;
          const tower = new Tower(this.scene, this.mats, tData.key, pad);
          if (tData.level > 1 && typeof tower.upgrade === 'function') {
            for (let lv = 1; lv < tData.level; lv++) tower.upgrade();
          }
          if (typeof tData.hp === 'number') tower.hp = Math.min(tower.maxHp, tData.hp);
          this.towers.push(tower);
        }
      }

      // Restore Heroes
      if (Array.isArray(data.heroes)) {
        for (const hData of data.heroes) {
          try {
            const hero = new Hero(this.scene, this.mats, hData.key, new THREE.Vector3(hData.x, 0, hData.z));
            if (hData.level > 1 && typeof hero.upgrade === 'function') {
              for (let lv = 1; lv < hData.level; lv++) hero.upgrade();
            }
            if (typeof hData.hp === 'number') hero.hp = Math.min(hero.maxHp, hData.hp);
            this.heroes.push(hero);
          } catch (e) {
            console.warn('[AutoSave] Hero restore skipped:', hData.key, e);
          }
        }
      }

      // Restore Wave (if past Wave 1)
      if (typeof data.waveIndex === 'number' && data.waveIndex > 0) {
        this.waveIndex = data.waveIndex;
        if (typeof this._startWave === 'function') {
          this._startWave(data.waveIndex);
        }
      }

      console.log(`[Runes & Ramparts] Restored saved run (Wave ${(data.waveIndex || 0) + 1}, ${this.towers.length} towers, ${this.heroes.length} heroes)`);
    } catch (err) {
      console.warn('[AutoSave] Failed to restore:', err);
    }
  }

  _handlePadClick(worldPt) {
    let bestPad = null;
    let bestD = 3.2;
    for (const pad of this.diorama.padMeshes) {
      const d = Math.hypot(pad.position.x - worldPt.x, pad.position.z - worldPt.z);
      if (d < bestD) { bestD = d; bestPad = pad; }
    }
    if (!bestPad) return false;
    this._buildMenuOpenedAt = performance.now();
    this._selectPad(bestPad);
    return true;
  }

  _selectPad(pad) {
    this.towers.forEach((t) => t.setSelected(false));
    this.selectedPad = pad;
    if (!pad) {
      this.hud.renderTowerPanel(null, null, this.towers.length, this.resources);
      return;
    }
    const existing = this.towers.find((t) => t.pad === pad) || null;
    if (existing) existing.setSelected(true);
    this.hud.renderTowerPanel(pad, existing, this.towers.length, this.resources);
  }

  _buildTower(pad, towerKey) {
    if (performance.now() - (this._buildMenuOpenedAt || 0) < 280) return;
    if (this.towers.length >= getMaxTowers()) return;
    if (this.towers.some((t) => t.pad === pad)) return;
    const td = TOWERS[towerKey];
    if (!td || this.resources.gold < td.cost.gold) return;
    this.resources.gold -= td.cost.gold;
    const tower = new Tower(this.scene, this.mats, towerKey, pad);
    this.towers.push(tower);
    this.hud.notifyTutorialAction('tower');
    /* PHASE6_APPLIED */
    sfx.towerBuild();
    this.vfx.spawnRingWave(tower.position, 3.2, td.rangeColour, 0.35);
    this._selectPad(pad);
  }

  _upgradeTower(tower) {
    const cost = tower.getUpgradeCost();
    if (!cost || this.resources.gold < cost) return;
    this.resources.gold -= cost;
    tower.upgrade();
    this.vfx.spawnRingWave(tower.position, 3.8, '#ffe27a', 0.4);
    this._selectPad(tower.pad);
  }

  _sellTower(tower) {
    const idx = this.towers.indexOf(tower);
    if (idx === -1) return;
    this.resources.gold += tower.getSellValue();
    tower.dispose();
    this.towers.splice(idx, 1);
    this._selectPad(null);
  }

  _upgradeVillage() {
    if (this.villageLevel >= 5) return;
    const cost = 120 * this.villageLevel;
    if (this.resources.gold < cost) return;
    this.resources.gold -= cost;
    this.villageLevel += 1;
    this.villageMaxHp += 4;
    this.villageHp = Math.min(this.villageMaxHp, this.villageHp + 5);
    this.diorama.setVillageLevel(this.villageLevel);
    this.vfx.spawnRingWave(new THREE.Vector3(-54, 1, 0), 8, '#ffe27a', 0.5);
    this.hud.renderRealmPanel(this.villageLevel, this.relics, this.resources, this.barrageCd);
  }

  _buyRelic(id) {
    const r = RELICS.find((x) => x.id === id);
    if (!r || this.relics[id]) return;
    if (this.resources.gold < r.cost.gold || this.resources.nectar < r.cost.nectar || this.resources.diamonds < r.cost.diamonds) return;
    this.resources.gold -= r.cost.gold;
    this.resources.nectar -= r.cost.nectar;
    this.resources.diamonds -= r.cost.diamonds;
    this.relics[id] = true;
    if (id === 'runic_hourglass') {
      this.wizard.frostBonusDuration += 2.2;
    }
    this.hud.renderRealmPanel(this.villageLevel, this.relics, this.resources, this.barrageCd);
  }

  _triggerKingsBannerBarrage() {
    if (!this.relics.kings_banner || this.barrageCd > 0 || this.resources.gold < 120) return;
    this.resources.gold -= 120;
    this.barrageCd = 18;
    const api = this._gameApi();
    sfx.barrage();
    api.triggerShake(0.45);
    this.enemies.forEach((e) => {
      if (e.dead) return;
      this.vfx.spawnBurst(e.position.clone().add(new THREE.Vector3(0, 1.5, 0)), '#ffe27a', 8, 6, 0.35);
      api.damageEnemy(e, 75, '#ffe27a');
    });
  }

  _updateVillageDefense(dt, api) {
    if (this.villageLevel < 2) return;
    this.villageVolleyCd = Math.max(0, this.villageVolleyCd - dt);
    if (this.villageVolleyCd > 0) return;
    const target = this.enemies.find((e) => !e.dead && e.position.x < -20);
    if (!target) return;
    this.villageVolleyCd = Math.max(0.7, 2.2 - this.villageLevel * 0.25);
    const start = new THREE.Vector3(-50, 6.5, 0);
    const dir = target.position.clone().sub(start).setY(0).normalize();
    this.vfx.spawnProjectile({
      start,
      dir,
      speed: 30,
      range: 42,
      damage: 16 + this.villageLevel * 8,
      color: '#ffe27a',
      onHitEnemy: (enemy, dmg) => api.damageEnemy(enemy, dmg, '#ffe27a')
    });
  }

  _callEarlyWave() {
    if (this.waitingForWave || this.gameOver) return;
    this.resources.gold += 35;
    this.wizard.addUltCharge(25);
    this.vfx.spawnDamageNumber(this.wizard.position, '+35g · +25% Storm!', '#ffe47a');
    this._startWave(this.waveIndex + 1);
  }

  _updateStoneRescue(dt) {
    if (this.wizard.dead) return;
    const stoneHero = this.heroes.find((h) => h.isStone && h.position.distanceTo(this.wizard.position) <= 4.2);
    if (stoneHero) {
      stoneHero.stoneTimer -= dt * 5.0; // 2-second Shatter Revive channel
      if (Math.random() < dt * 6) {
        this.vfx.spawnBurst(stoneHero.position.clone().add(new THREE.Vector3(0, 1.2, 0)), '#ffe47a', 3, 3.5, 0.25);
      }
      if (Math.random() < dt * 3.5 && this.vfx.spawnPillar) {
        this.vfx.spawnPillar(stoneHero.position, '#ffe47a', 7.5, 0.28);
      }
      if (stoneHero.stoneTimer <= 0) {
        this.vfx.spawnDamageNumber(stoneHero.position, '✦ RESCUED!', '#fff0a8');
        this.vfx.spawnRingWave(stoneHero.position, 5.2, '#ffe47a', 0.45);
        sfx.rescueChime();
      }
    }
  }

  _updateMidWaveTwists(dt, api) {
    // 1. Treasure Runner: spawns 5s into every even wave (Wave 2, 4, 6...) on a flank lane
    if (!this.runnerSpawnedThisWave && this.waveIndex >= 1 && (this.waveIndex + 1) % 2 === 0 && this.waveElapsed >= 5.0) {
      this.runnerSpawnedThisWave = true;
      const lane = Math.random() > 0.5 ? 'north' : 'south';
      const key = Math.random() > 0.5 ? 'gem_golem' : 'goblin';
      const runner = new Enemy(this.scene, this.mats, key, lane, { hp: 1.1, dmg: 0.5, spd: 1.45 });
      runner.isTreasureRunner = true;
      const goldRing = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.25, 20),
        new THREE.MeshBasicMaterial({ color: '#ffe47a', side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
      );
      goldRing.rotation.x = -Math.PI / 2;
      goldRing.position.y = 0.1;
      runner.rig.root.add(goldRing);
      // Floating golden diamond crown beacon so Treasure Runner pops across the map
      const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), this.mats.glowMat('#7ce8ff', 2.4));
      beacon.position.y = 3.1;
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.75, 0.08, 6, 14),
        this.mats.glowMat('#ffe47a', 2.0)
      );
      halo.rotation.x = Math.PI / 2;
      beacon.add(halo);
      runner.rig.root.add(beacon);
      runner.rig.parts.treasureBeacon = beacon;
      this.enemies.push(runner);
      this.vfx.spawnDamageNumber(runner.position, '💎 TREASURE RUNNER!', '#ffe47a');
    }

    // 2. Void Obelisk Drop: slams into the battlefield 9s into every 3rd wave (Wave 3, 6, 9...)
    if (!this.obeliskSpawnedThisWave && (this.waveIndex + 1) % 3 === 0 && this.waveElapsed >= 9.0) {
      this.obeliskSpawnedThisWave = true;
      const ox = -6 + (Math.random() - 0.5) * 24;
      const oz = (Math.random() - 0.5) * 18;
      const group = new THREE.Group();
      group.position.set(ox, 0, oz);
      // Upgraded Void Obelisk: obsidian pedestal, towering crystal, 3 orbiting shards & HP bar
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.85, 1.0, 7), this.mats.obsidian);
      pedestal.position.y = 0.5;
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.35, 0), this.mats.corruptGlow);
      crystal.scale.set(0.85, 1.65, 0.85);
      crystal.position.y = 2.8;
      const orbitGroup = new THREE.Group();
      orbitGroup.position.y = 2.8;
      for (let s = 0; s < 3; s++) {
        const a = (s / 3) * Math.PI * 2;
        const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), this.mats.crimsonGlow);
        shard.position.set(Math.cos(a) * 2.1, 0, Math.sin(a) * 2.1);
        orbitGroup.add(shard);
      }
      const aura = new THREE.Mesh(
        new THREE.RingGeometry(10.5, 11.1, 36),
        new THREE.MeshBasicMaterial({ color: '#b45cff', side: THREE.DoubleSide, transparent: true, opacity: 0.52 })
      );
      aura.rotation.x = -Math.PI / 2;
      aura.position.y = 0.14;
      const hpGroup = new THREE.Group();
      const hpBg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.28), new THREE.MeshBasicMaterial({ color: '#140c1c', side: THREE.DoubleSide }));
      const hpFill = new THREE.Mesh(new THREE.PlaneGeometry(2.48, 0.2), new THREE.MeshBasicMaterial({ color: '#c46bff', side: THREE.DoubleSide }));
      hpFill.position.z = 0.02;
      hpGroup.add(hpBg, hpFill);
      hpGroup.position.y = 5.4;

      group.add(pedestal, crystal, orbitGroup, aura, hpGroup);
      this.scene.add(group);
      const maxHp = 180 + this.waveIndex * 22;
      this.obelisks.push({ group, crystal, orbitGroup, hpGroup, hpFill, position: group.position.clone(), hp: maxHp, maxHp, radius: 11.0 });
      this.vfx.spawnRingWave(group.position, 11.0, '#b45cff', 0.65);
      if (this.vfx.spawnPillar) this.vfx.spawnPillar(group.position, '#a84fd4', 14, 0.6);
      this.vfx.spawnDamageNumber(group.position, '🔮 VOID OBELISK!', '#e0a8ff');
      sfx.obeliskDrop();
      api.triggerShake(0.42);
    }

    // Clear previous obelisk shield tethers
    this.obeliskTethers.forEach((l) => { this.scene.remove(l); l.geometry.dispose(); l.material.dispose(); });
    this.obeliskTethers = [];

    // Update active Void Obelisks & shield nearby enemies with visible purple tethers
    this.enemies.forEach((e) => { e.obeliskShielded = false; });
    for (let i = this.obelisks.length - 1; i >= 0; i--) {
      const ob = this.obelisks[i];
      ob.crystal.rotation.y += dt * 1.8;
      ob.crystal.position.y = 2.8 + Math.sin(this.elapsed * 3.0) * 0.28;
      if (ob.orbitGroup) ob.orbitGroup.rotation.y -= dt * 2.4;
      if (ob.hpGroup) {
        ob.hpGroup.quaternion.copy(this.camera.quaternion);
        const ratio = Math.max(0.001, ob.hp / ob.maxHp);
        ob.hpFill.scale.x = ratio;
        ob.hpFill.position.x = -(1 - ratio) * 1.24;
      }

      for (const e of this.enemies) {
        if (!e.dead && e.position.distanceTo(ob.position) <= ob.radius) {
          e.obeliskShielded = true;
          const tLine = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([
              ob.position.clone().add(new THREE.Vector3(0, 2.8, 0)),
              e.position.clone().add(new THREE.Vector3(0, 1.3, 0))
            ]),
            new THREE.LineBasicMaterial({ color: '#c46bff', transparent: true, opacity: 0.72 })
          );
          this.scene.add(tLine);
          this.obeliskTethers.push(tLine);
        }
      }

      // MainWizard & Heroes within range automatically damage the Void Obelisk
      let dps = 0;
      if (!this.wizard.dead && this.wizard.position.distanceTo(ob.position) <= this.wizard.getEffectiveRange() && this.input.isFiring()) {
        dps += this.wizard.wandDamage * this.wizard.wandFireRate * 0.8;
      }
      for (const h of this.heroes) {
        if (!h.isStone && h.position.distanceTo(ob.position) <= h.range) {
          dps += h.damage * h.attackSpeed * 0.7;
        }
      }
      if (dps > 0) {
        ob.hp -= dps * dt;
        if (Math.random() < dt * 5) {
          this.vfx.spawnBurst(ob.position.clone().add(new THREE.Vector3(0, 1.8, 0)), '#d48cff', 3, 4, 0.22);
        }
      }

      if (ob.hp <= 0) {
        this.scene.remove(ob.group);
        this.obelisks.splice(i, 1);
        this.resources.gold += 45;
        this.resources.diamonds += 1;
        this.hitStopTimer = 0.045;
        this.vfx.spawnRingWave(ob.position, 9.0, '#d48cff', 0.5);
        this.vfx.spawnBurst(ob.position.clone().add(new THREE.Vector3(0, 2.2, 0)), '#d48cff', 20, 8.5, 0.55);
        this.vfx.spawnDamageNumber(ob.position, 'Obelisk Shattered! +45g +1◆', '#d48cff');
        sfx.fireBurst();
      }
    }
  }

  _updateSynergies() {
    // Clear previous tether lines
    this.synergyLines.forEach((l) => {
      this.scene.remove(l);
      l.geometry.dispose();
      l.material.dispose();
    });
    this.synergyLines = [];

    for (const h of this.heroes) {
      h.synergyBuff = { dmgMult: 1, spdMult: 1, rangeMult: 1, cdMult: 1, chainBonus: 0, regenMult: 1, names: [] };
    }

    const SYNERGY_DIST = 11.5;
    for (const syn of HERO_SYNERGIES) {
      const a = this.heroes.find((h) => !h.isStone && h.key === syn.pair[0]);
      const b = this.heroes.find((h) => !h.isStone && h.key === syn.pair[1]);
      if (a && b && a.position.distanceTo(b.position) <= SYNERGY_DIST) {
        [a, b].forEach((h) => {
          h.synergyBuff.dmgMult *= syn.dmgMult;
          h.synergyBuff.spdMult *= syn.spdMult;
          h.synergyBuff.rangeMult *= syn.rangeMult;
          h.synergyBuff.cdMult *= syn.cdMult;
          h.synergyBuff.chainBonus += syn.chainBonus;
          h.synergyBuff.regenMult *= syn.regenMult;
          h.synergyBuff.names.push(syn.name);
        });
        const pts = [
          a.rig.root.position.clone().add(new THREE.Vector3(0, 1.3, 0)),
          b.rig.root.position.clone().add(new THREE.Vector3(0, 1.3, 0))
        ];
        const line = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineBasicMaterial({ color: syn.colour, transparent: true, opacity: 0.78 })
        );
        this.scene.add(line);
        this.synergyLines.push(line);
      }
    }
  }

  _createSoulWispMesh() {
    const g = new THREE.Group();
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), this.mats.glowMat('#c2f6ff', 3.0));
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.06, 6, 16), this.mats.glowMat('#66d9ff', 2.2));
    ring1.rotation.x = Math.PI / 2;
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.045, 6, 14), this.mats.glowMat('#ffe47a', 2.0));
    ring2.rotation.y = Math.PI / 3;
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.15, 6), this.mats.glowMat('#5ec8ff', 1.7));
    tail.position.y = -0.65;
    tail.rotation.x = Math.PI;
    const light = new THREE.PointLight('#7ce8ff', 10, 14, 1.8);
    g.add(core, ring1, ring2, tail, light);
    return g;
  }

  _updateCurvedSoulTether(fromPos, toPos, color = '#7ce8ff') {
    if (this.possession.tetherLine) {
      this.scene.remove(this.possession.tetherLine);
      this.possession.tetherLine.geometry.dispose();
      this.possession.tetherLine.material.dispose();
    }
    const mid = fromPos.clone().lerp(toPos, 0.5);
    mid.y += 2.6 + Math.sin(this.elapsed * 3.5) * 0.45;
    const curve = new THREE.QuadraticBezierCurve3(fromPos, mid, toPos);
    const pts = curve.getPoints(18);
    this.possession.tetherLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.42 })
    );
    this.scene.add(this.possession.tetherLine);
  }

  _cleanupPossessionVisuals() {
    if (this.possession.soulMesh) {
      this.scene.remove(this.possession.soulMesh);
      this.possession.soulMesh = null;
    }
    if (this.possession.tetherLine) {
      this.scene.remove(this.possession.tetherLine);
      this.possession.tetherLine.geometry.dispose();
      this.possession.tetherLine.material.dispose();
      this.possession.tetherLine = null;
    }
    if (this.possession.bodyStasis) {
      this.scene.remove(this.possession.bodyStasis);
      this.possession.bodyStasis = null;
    }
    if (this.possession.heroCrown) {
      if (this.possession.heroCrown.parent) this.possession.heroCrown.parent.remove(this.possession.heroCrown);
      this.possession.heroCrown = null;
    }
  }

  _startPossession(hero) {
    if (!hero || hero.isStone || this.wizard.dead || this.possession.mode !== 'idle') return;
    this._selectHero(-1);
    this._cleanupPossessionVisuals();

    // Create multi-layered spectral Soul Wisp with glowing light & orbiting rings
    const soulGroup = this._createSoulWispMesh();
    soulGroup.position.copy(this.wizard.position).add(new THREE.Vector3(0, 1.8, 0));
    this.scene.add(soulGroup);

    // Create glowing Meditative Stasis Circle around MainWizard's resting body
    const stasis = new THREE.Group();
    stasis.position.copy(this.wizard.position);
    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.38, 24),
      new THREE.MeshBasicMaterial({ color: '#7ce8ff', side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
    );
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.1;
    const innerRunes = new THREE.Mesh(
      new THREE.RingGeometry(0.7, 0.84, 6),
      new THREE.MeshBasicMaterial({ color: '#ffe47a', side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
    );
    innerRunes.rotation.x = -Math.PI / 2;
    innerRunes.position.y = 0.12;
    const shell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.15, 2.3, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: '#7ce8ff', side: THREE.DoubleSide, transparent: true, opacity: 0.16 })
    );
    shell.position.y = 1.15;
    stasis.add(outerRing, innerRunes, shell);
    stasis.userData = { outerRing, innerRunes, shell };
    this.scene.add(stasis);
    this.possession.bodyStasis = stasis;

    this.possession.mode = 'transfer_in';
    this.possession.hero = hero;
    this.possession.progress = 0;
    this.possession.startPos.copy(soulGroup.position);
    this.possession.soulMesh = soulGroup;
    this.vfx.spawnRingWave(this.wizard.position, 4.0, '#7ce8ff', 0.5);
    sfx.soulDepart();
    this.hud.notifyTutorialAction('possess');
  }

  _endPossession() {
    if (this.possession.mode !== 'possessing' || !this.possession.hero) return;
    const hero = this.possession.hero;
    hero.possessed = false;

    if (this.possession.heroCrown) {
      if (this.possession.heroCrown.parent) this.possession.heroCrown.parent.remove(this.possession.heroCrown);
      this.possession.heroCrown = null;
    }
    const soulGroup = this._createSoulWispMesh();
    soulGroup.position.copy(hero.position).add(new THREE.Vector3(0, 1.8, 0));
    this.scene.add(soulGroup);

    this.possession.mode = 'transfer_out';
    this.possession.progress = 0;
    this.possession.startPos.copy(soulGroup.position);
    this.possession.soulMesh = soulGroup;
    sfx.soulReturn();
  }

  _updatePossession(dt, api) {
    const p = this.possession;
    if (p.mode === 'idle') return;

    if (p.mode === 'transfer_in') {
      if (!p.hero || p.hero.isStone || !this.heroes.includes(p.hero)) {
        this._cleanupPossessionVisuals();
        p.mode = 'idle';
        p.hero = null;
        return;
      }
      p.progress = Math.min(1, p.progress + dt / POSSESSION_SOUL_TRAVEL_TIME);
      const ease = p.progress * p.progress * (3 - 2 * p.progress);
      const dest = p.hero.position.clone().add(new THREE.Vector3(0, 1.8, 0));
      p.soulMesh.position.lerpVectors(p.startPos, dest, ease);
      p.soulMesh.position.y += Math.sin(ease * Math.PI) * 3.8; // Graceful floating arc
      p.soulMesh.rotation.y += dt * 5.0;

      if (Math.random() < dt * 16) {
        this.vfx.spawnBurst(p.soulMesh.position.clone(), '#7ce8ff', 2, 2.2, 0.35);
      }
      // Ethereal tether from empty body to soul
      if (p.tetherLine) {
        this.scene.remove(p.tetherLine);
        p.tetherLine.geometry.dispose();
        p.tetherLine.material.dispose();
      }
      p.tetherLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          this.wizard.position.clone().add(new THREE.Vector3(0, 1.6, 0)),
          p.soulMesh.position.clone()
        ]),
        new THREE.LineBasicMaterial({ color: '#7ce8ff', transparent: true, opacity: 0.72 })
      );
      this.scene.add(p.tetherLine);

      if (p.progress >= 1) {
        if (p.soulMesh) { this.scene.remove(p.soulMesh); p.soulMesh = null; }
        p.mode = 'possessing';
        p.maxTimer = getPossessionDuration();
        p.timer = p.maxTimer;
        p.hero.possessed = true;

        // Attach floating Spectral Possession Crown to the controlled hero
        const crown = new THREE.Group();
        crown.position.y = 2.85;
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.06, 6, 16), this.mats.glowMat('#7ce8ff', 2.4));
        halo.rotation.x = Math.PI / 2;
        const moteA = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), this.mats.glowMat('#e6f9ff', 2.4));
        moteA.position.set(0.65, 0, 0);
        const moteB = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), this.mats.glowMat('#ffe47a', 2.2));
        moteB.position.set(-0.65, 0, 0);
        crown.add(halo, moteA, moteB);
        p.hero.rig.root.add(crown);
        p.heroCrown = crown;

        this.hitStopTimer = 0.04;
        this.vfx.spawnRingWave(p.hero.position, 5.8, '#7ce8ff', 0.55);
        this.vfx.spawnRingWave(p.hero.position, 3.6, '#ffe47a', 0.4);
        if (this.vfx.spawnPillar) this.vfx.spawnPillar(p.hero.position, '#7ce8ff', 12, 0.58);
        this.vfx.spawnDamageNumber(p.hero.position, `👻 POSSESSED (${p.timer}s)!`, '#b8f4ff');
        sfx.soulAnchor();
      }
    } else if (p.mode === 'possessing') {
      p.timer -= dt;
      // Animate resting body stasis circle, floating crown & curved spectral tether
      if (p.bodyStasis) {
        p.bodyStasis.userData.innerRunes.rotation.z += dt * 1.6;
        p.bodyStasis.userData.outerRing.rotation.z -= dt * 0.9;
        if (Math.random() < dt * 4) {
          this.vfx.spawnBurst(this.wizard.position.clone().add(new THREE.Vector3(0, 1.1, 0)), '#7ce8ff', 1, 1.8, 0.35);
        }
      }
      if (p.heroCrown) {
        p.heroCrown.rotation.y += dt * 2.8;
        p.heroCrown.position.y = 2.85 + Math.sin(this.elapsed * 4.0) * 0.14;
      }
      if (p.hero) {
        this._updateCurvedSoulTether(
          this.wizard.position.clone().add(new THREE.Vector3(0, 1.5, 0)),
          p.hero.rig.root.position.clone().add(new THREE.Vector3(0, 1.7, 0)),
          p.timer <= 3.5 ? '#ffb05c' : '#7ce8ff'
        );
      }
      if (!p.hero || p.hero.isStone || !this.heroes.includes(p.hero) || this.wizard.dead || p.timer <= 0) {
        this._endPossession();
      }
    } else if (p.mode === 'transfer_out') {
      p.progress = Math.min(1, p.progress + dt / (POSSESSION_SOUL_TRAVEL_TIME * 0.75));
      const ease = p.progress * p.progress * (3 - 2 * p.progress);
      const dest = this.wizard.position.clone().add(new THREE.Vector3(0, 1.8, 0));
      p.soulMesh.position.lerpVectors(p.startPos, dest, ease);
      p.soulMesh.position.y += Math.sin(ease * Math.PI) * 3.0;
      p.soulMesh.rotation.y += dt * 6.0;
      if (Math.random() < dt * 14) {
        this.vfx.spawnBurst(p.soulMesh.position.clone(), '#7ce8ff', 2, 2.0, 0.28);
      }
      if (p.progress >= 1) {
        this._cleanupPossessionVisuals();
        p.mode = 'idle';
        p.hero = null;
        this.wizard.rig.body.rotation.x = 0;
        this.vfx.spawnRingWave(this.wizard.position, 3.8, '#e6c365', 0.4);
      }
    }
  }

  _updateCamera(dt) {
    let target = this.wizard.position;
    if (this.possession.mode === 'possessing' && this.possession.hero) {
      target = this.possession.hero.position;
    } else if ((this.possession.mode === 'transfer_in' || this.possession.mode === 'transfer_out') && this.possession.soulMesh) {
      target = this.possession.soulMesh.position;
    }
    const zoom = this.cameraZoom;
    const desired = new THREE.Vector3(target.x - zoom * 0.25, zoom * 0.82, target.z + zoom * 0.92);
    this.camera.position.lerp(desired, Math.min(1, dt * 6));

    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      this.camera.position.x += (Math.random() - 0.5) * this.shakeIntensity;
      this.camera.position.y += (Math.random() - 0.5) * this.shakeIntensity;
    } else {
      this.shakeIntensity = 0;
    }

    this.camera.lookAt(target.x + 2, target.y + 1.2, target.z);
  }

  _loop(now) {
    requestAnimationFrame(this._loop);
    const dt = Math.min(0.05, (now - this._lastFrame) / 1000);
    this._lastFrame = now;

    if (!this.paused && this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
    } else if (!this.paused) {
      const simDt = this.selectedHero ? dt * 0.2 : dt;
      this.elapsed += simDt;
      this.diorama.update(dt, this.elapsed);

      if (!this.gameOver) {
        const api = this._gameApi();

        // Wave spawning
        if (this.spawnQueue.length > 0) {
          this.spawnTimer -= dt;
          if (this.spawnTimer <= 0) {
            const next = this.spawnQueue.shift();
            const lanePool = ['main', 'north', 'south'];
            const lane = next.lane || lanePool[this.enemies.length % lanePool.length];
            const spawned = new Enemy(this.scene, this.mats, next.key, lane, this._getDifficultyScale());
            if (spawned.isBoss) sfx.bossRoar();
            this.enemies.push(spawned);
            this.spawnTimer = next.interval;
          }
        }

        this.waveElapsed += simDt;
        this._updateMidWaveTwists(simDt, api);
        this._updateStoneRescue(simDt);

        this._updatePossession(simDt, api);

        // Update MainWizard (when idle, player controls MainWizard; when possessing, body rests in meditative shell)
        if (this.possession.mode === 'idle') {
          if (this.input.getMoveVector().lengthSq() > 0.05) this.hud.notifyTutorialAction('move');
          if (this.input.isFiring()) this.hud.notifyTutorialAction('fire');
          this.wizard.update(simDt, this.input, this.enemies, this.vfx, api);
        } else {
          this.wizard.rig.body.position.y = -0.18 + Math.sin(this.elapsed * 2.5) * 0.04;
          this.wizard.rig.body.rotation.x = 0.25;
        }
        this._updateSynergies();
        for (const h of this.heroes) {
          const wasStone = h.isStone;
          if (this.possession.mode === 'possessing' && this.possession.hero === h) {
            h.updatePossessed(simDt, this.input, this.heroes, this.enemies, this.vfx, api);
          } else {
            h.update(simDt, this.wizard, this.heroes, this.enemies, this.squadOrder, this.vfx, api);
          }
          if (!wasStone && h.isStone && this.relics.phoenix_feather && !this.phoenixUsedThisWave) {
            this.phoenixUsedThisWave = true;
            h.stoneTimer = 0;
            this.vfx.spawnBurst(h.position.clone().add(new THREE.Vector3(0, 1.4, 0)), '#ff8a38', 18, 8, 0.5);
          }
        }
        for (const t of this.towers) {
          t.update(simDt, this.elapsed, this.enemies, this.vfx, api);
        }
        this._updateVillageDefense(simDt, api);
        this.barrageCd = Math.max(0, this.barrageCd - simDt);
        Object.keys(this.runeCds).forEach((k) => { this.runeCds[k] = Math.max(0, this.runeCds[k] - simDt); });

        // Update Enemies
        for (let i = this.enemies.length - 1; i >= 0; i--) {
          const e = this.enemies[i];
          e.update(simDt, this.enemies, this.wizard, this.vfx, api, this.camera, this.heroes);
          if (e.removeMe) {
            e.dispose();
            this.enemies.splice(i, 1);
          }
        }

        // Update VFX & Zone damage
        this.vfx.update(simDt, this.enemies, (enemy, dmg, color) => {
          api.damageEnemy(enemy, dmg, color);
        });

        // Wave clear check (32 waves then Endless Cycles)
        const aliveFoes = this.enemies.filter((e) => !e.dead).length + this.spawnQueue.length;
        if (aliveFoes === 0 && !this.waitingForWave) {
          const wave = this._getWaveDef(this.waveIndex);
          this.resources.gold += wave.clearGold || ECONOMY.rewards.waveClearBase;
          if (this.activeEvent && this.activeEvent.id === 'eclipse_dusk') {
            this.resources.gold += 180;
            this.resources.diamonds += 2;
          }
          this.waitingForWave = true;
        }
      }

      /* HP_BARS_APPLIED */
    this._updateCamera(dt);
    this._updateTowerAggroAndRegen(dt);
    this._tickAutoSave(dt);
    if (this.wizard && this.wizard.syncHpBar) this.wizard.syncHpBar(this.camera);
    for (const h of this.heroes) { if (h.syncHpBar) h.syncHpBar(this.camera); }
    for (const e of this.enemies) { if (e.syncHpBar) e.syncHpBar(this.camera); }

      const wave = this._getWaveDef(this.waveIndex);
      const remainingFoes = this.enemies.filter((e) => !e.dead).length + this.spawnQueue.length;
      const activeBoss = this.enemies.find((e) => !e.dead && e.isBoss) || null;
      this.hud._lastTowerCount = this.towers.length;
      this.hud.renderHeroesUI(this.heroes, this.selectedHero, this.squadOrder, this.resources);
      this.hud.renderRealmPanel(this.villageLevel, this.relics, this.resources, this.barrageCd);
      this.hud.renderPhase5UI(this.activeEvent, activeBoss, this.runeCds);
      this.hud.update({
        villageHp: this.villageHp,
        villageMaxHp: this.villageMaxHp,
        resources: this.resources,
        waveNumber: this.waveIndex + 1,
        totalWaves: this.endlessCycle > 0 ? `∞ (C${this.endlessCycle + 1})` : WAVES_32.length,
        waveName: wave.name,
        remainingFoes,
        waitingForWave: this.waitingForWave,
        canCallEarly: !this.waitingForWave && this.spawnQueue.length === 0 && this.enemies.filter((e) => !e.dead).length <= 4,
        wizard: this.wizard,
        possession: this.possession
      });
    }

    if (this.activePreset && this.activePreset.bloom) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }
}
