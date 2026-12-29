import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

import { GRAPHICS_PRESETS } from '../config.js';
import { ECONOMY, VILLAGE_DATA, PHASE1_WAVES } from '../data/gameData.js';
import { loadSave, writeSave, resetSave } from '../storage/saveManager.js';
import { sfx } from '../audio/sfx.js';
import { createMaterialLibrary } from '../art/materials.js';
import { buildDioramaWorld } from '../world/terrain.js';
import { VfxManager } from '../vfx/vfxManager.js';
import { MainWizard } from '../entities/mainWizard.js';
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
    this.rimLight.position.set(65, 28, -28);
    this.scene.add(this.rimLight);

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
    this.wizard = new MainWizard(this.scene, this.mats);
    this.enemies = [];
  }

  _initSystems() {
    this.input = new InputController(this.canvas, this.camera, {
      onAbility: (key) => this._triggerAbility(key),
      onZoomDelta: (delta) => {
        this.cameraZoom = THREE.MathUtils.clamp(this.cameraZoom + delta, 18, 56);
      }
    });

    this.hud = new HudController({
      onAbility: (key) => this._triggerAbility(key),
      onStartNextWave: () => this._startWave(this.waveIndex + 1),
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

  _startWave(index) {
    if (index >= PHASE1_WAVES.length) return;
    this.waveIndex = index;
    this.waitingForWave = false;
    const wave = PHASE1_WAVES[index];
    this.spawnQueue = [];
    wave.groups.forEach((g) => {
      for (let i = 0; i < g.count; i++) {
        this.spawnQueue.push({ key: g.key, interval: g.interval });
      }
    });
    this.spawnTimer = 0.6;
  }

  _triggerAbility(key) {
    if (this.paused || this.gameOver) return;
    this.wizard.castAbility(key, this.enemies, this.vfx, this._gameApi());
  }

  _gameApi() {
    return {
      hasMouseAim: this.input.hasMouseAim,
      damageEnemy: (enemy, dmg, color) => {
        const wasDead = enemy.dead;
        enemy.takeDamage(dmg, color, this.vfx);
        if (!wasDead && enemy.dead) {
          this.onEnemyKilled(enemy);
        }
      },
      onEnemyKilled: (enemy) => this.onEnemyKilled(enemy),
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
    this.wizard.addUltCharge(9);
    this.wizard.addXp(enemy.data.rewards.xp || 24, (newLevel, choices) => {
      this.paused = true;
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
      totalWaves: PHASE1_WAVES.length,
      kills: this.kills,
      wizardLevel: this.wizard.level
    });
  }

  _updateCamera(dt) {
    const target = this.wizard.position;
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

    if (!this.paused) {
      this.elapsed += dt;
      this.diorama.update(dt, this.elapsed);

      if (!this.gameOver) {
        const api = this._gameApi();

        // Wave spawning
        if (this.spawnQueue.length > 0) {
          this.spawnTimer -= dt;
          if (this.spawnTimer <= 0) {
            const next = this.spawnQueue.shift();
            this.enemies.push(new Enemy(this.scene, this.mats, next.key, 'main'));
            this.spawnTimer = next.interval;
          }
        }

        // Update MainWizard
        this.wizard.update(dt, this.input, this.enemies, this.vfx, api);

        // Update Enemies
        for (let i = this.enemies.length - 1; i >= 0; i--) {
          const e = this.enemies[i];
          e.update(dt, this.enemies, this.wizard, this.vfx, api, this.camera);
          if (e.removeMe) {
            e.dispose();
            this.enemies.splice(i, 1);
          }
        }

        // Update VFX & Zone damage
        this.vfx.update(dt, this.enemies, (enemy, dmg, color) => {
          api.damageEnemy(enemy, dmg, color);
        });

        // Wave clear check
        const aliveFoes = this.enemies.filter((e) => !e.dead).length + this.spawnQueue.length;
        if (aliveFoes === 0 && !this.waitingForWave) {
          const wave = PHASE1_WAVES[this.waveIndex];
          this.resources.gold += wave.clearGold || ECONOMY.rewards.waveClearBase;
          if (this.waveIndex + 1 >= PHASE1_WAVES.length) {
            this._endGame(true);
          } else {
            this.waitingForWave = true;
          }
        }
      }

      this._updateCamera(dt);

      const wave = PHASE1_WAVES[this.waveIndex];
      const remainingFoes = this.enemies.filter((e) => !e.dead).length + this.spawnQueue.length;
      this.hud.update({
        villageHp: this.villageHp,
        villageMaxHp: this.villageMaxHp,
        resources: this.resources,
        waveNumber: this.waveIndex + 1,
        totalWaves: PHASE1_WAVES.length,
        waveName: wave.name,
        remainingFoes,
        waitingForWave: this.waitingForWave,
        wizard: this.wizard
      });
    }

    if (this.activePreset && this.activePreset.bloom) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }
}
