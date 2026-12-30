/* HP_BARS_APPLIED */
import * as THREE from 'three';
import { createOverheadHpBar, syncOverheadHpBar } from '../vfx/hpBar.js';
import { WORLD_CONFIG } from '../config.js';
import { MAIN_WIZARD_DATA } from '../data/gameData.js';
import { buildMainWizardModel } from '../art/models/mainWizardModel.js';
import { updateRigAnimation } from '../art/modelKit.js';
import { getTerrainHeight, isOnHighGround } from '../world/terrain.js';
import { sfx } from '../audio/sfx.js';

export class MainWizard {
  constructor(scene, mats) {
    this.scene = scene;
    this.mats = mats;
    this.rig = buildMainWizardModel(mats);
    this.scene.add(this.rig.root);

    this.reset();
  }

  reset() {
    const base = MAIN_WIZARD_DATA;
    this.position = new THREE.Vector3(WORLD_CONFIG.villageGatePos.x + 8, 0, 0);
    this.position.y = getTerrainHeight(this.position.x, this.position.z);
    this.facingAngle = 0;

    this.level = 1;
    this.xp = 0;
    this.maxHp = base.maxHp;
    this.hp = this.maxHp;
    this.moveSpeed = base.moveSpeed;
    this.wandDamage = base.wandDamage;
    this.wandRange = base.wandRange;
    this.wandFireRate = base.wandFireRate;
    this.wandProjectileSpeed = base.wandProjectileSpeed;
    this.runeheartRadius = base.runeheartRadius;
    this.stormChargeMult = 1.0;
    this.stormDamageMult = 1.0;
    this.fireBonusDamage = 1.0;
    this.fireBonusRadius = 0;
    this.frostBonusDuration = 0;
    this.blinkCdMult = 1.0;

    this.dead = false;
    this.respawnTimer = 0;
    this.speedBoostTimer = 0;
    this.wandCooldown = 0;
    /* THRILL_PACK_APPLIED */
    this.onHighGround = false;
    this.momentumHits = 0;
    this.momentumTier = 0;
    this.rescueTarget = null;
    this.rescueProgress = 0;
    this.rig.root.children
      .filter((c) => c.userData?.isHpBar)
      .forEach((c) => this.rig.root.remove(c));
    this.hpBar = createOverheadHpBar({
      width: 1.9,
      height: 0.22,
      yOffset: 2.95,
      fillColor: '#56e88a'
    });
    this.hpBar.group.userData.isHpBar = true;
    this.rig.root.add(this.hpBar.group);

    this.cooldowns = {
      blink: 0,
      fireBurst: 0,
      frostWall: 0
    };
    this.ultCharge = 35; // Starts partially charged for quick testing

    this.rig.root.visible = true;
    this.rig.root.position.copy(this.position);
    this._syncAuraScale();
  }

  _syncAuraScale() {
    if (this.rig.parts.auraRing) {
      this.rig.parts.auraRing.scale.setScalar(this.runeheartRadius / 2.2);
    }
  }

  getNextLevelXp() {
    const curve = MAIN_WIZARD_DATA.xpCurve;
    return curve[this.level] || Math.round(curve[curve.length - 1] * Math.pow(1.28, this.level - curve.length + 1));
  }

  addXp(amount, onLevelUp) {
    this.xp += amount;
    const req = this.getNextLevelXp();
    if (this.xp >= req) {
      this.xp -= req;
      this.level += 1;
      this.maxHp += 18;
      this.hp = Math.min(this.maxHp, this.hp + 35);
      sfx.levelUp();
      if (onLevelUp) onLevelUp(this.level, this._pickTwoChoices());
    }
  }

  _pickTwoChoices() {
    const pool = [...MAIN_WIZARD_DATA.levelUpChoices];
    const firstIdx = Math.floor(Math.random() * pool.length);
    const first = pool.splice(firstIdx, 1)[0];
    const second = pool[Math.floor(Math.random() * pool.length)];
    return [first, second];
  }

  applyUpgradeChoice(choiceId) {
    switch (choiceId) {
      case 'wand_power':
        this.wandDamage *= 1.22;
        this.wandProjectileSpeed *= 1.1;
        break;
      case 'wand_haste':
        this.wandFireRate *= 1.2;
        this.moveSpeed *= 1.12;
        break;
      case 'fire_mastery':
        this.fireBonusDamage *= 1.35;
        this.fireBonusRadius += 2.0;
        break;
      case 'frost_mastery':
        this.frostBonusDuration += 2.0;
        break;
      case 'blink_cd':
        this.blinkCdMult *= 0.7;
        break;
      case 'runeheart_aura':
        this.runeheartRadius *= 1.35;
        this.maxHp += 35;
        this.hp = Math.min(this.maxHp, this.hp + 35);
        this._syncAuraScale();
        break;
      case 'storm_charge':
        this.stormChargeMult *= 1.3;
        this.stormDamageMult *= 1.25;
        break;
      default:
        break;
    }
  }

  addUltCharge(amount) {
    this.ultCharge = Math.min(
      MAIN_WIZARD_DATA.abilities.dragonstorm.chargeRequired,
      this.ultCharge + amount * this.stormChargeMult
    );
  }

  syncHpBar(camera) {
    const ratio = this.maxHp > 0 ? this.hp / this.maxHp : 0;
    const col = ratio < 0.35 ? '#ff7a42' : '#56e88a';
    syncOverheadHpBar(this.hpBar, camera, this.hp, this.maxHp, {
      visible: !this.dead,
      color: col
    });
  }

  takeDamage(amount, vfx) {
    if (this.dead) return;
    this.hp = Math.max(0, this.hp - amount);
    // Getting hit resets Arcane Momentum
    this.momentumHits = 0;
    this.momentumTier = 0;
    this.rig.hurtTimer = 0.18;
    vfx.spawnDamageNumber(this.position, `-${Math.round(amount)}`, '#ff7b89');

    if (this.hp <= 0) {
      this.dead = true;
      this.respawnTimer = MAIN_WIZARD_DATA.respawnDelay;
      this.rig.root.visible = false;
      vfx.spawnBurst(this.position.clone().add(new THREE.Vector3(0, 1.2, 0)), '#78c6ff', 14, 7, 0.5);
    }
  }

  getEffectiveRange() {
    return this.onHighGround
      ? this.wandRange * (1 + WORLD_CONFIG.highGroundRangeBonus)
      : this.wandRange;
  }

  update(dt, input, enemies, vfx, gameApi) {
    // Cooldowns tick even while respawning
    this.wandCooldown = Math.max(0, this.wandCooldown - dt);
    this.cooldowns.blink = Math.max(0, this.cooldowns.blink - dt);
    this.cooldowns.fireBurst = Math.max(0, this.cooldowns.fireBurst - dt);
    this.cooldowns.frostWall = Math.max(0, this.cooldowns.frostWall - dt);
    this.speedBoostTimer = Math.max(0, this.speedBoostTimer - dt);

    if (this.dead) {
      this.respawnTimer -= dt;
      if (this.respawnTimer <= 0) {
        this.dead = false;
        this.hp = this.maxHp;
        this.position.set(WORLD_CONFIG.villageGatePos.x + 6, 0, 0);
        this.position.y = getTerrainHeight(this.position.x, this.position.z);
        this.rig.root.position.copy(this.position);
        this.rig.root.visible = true;
        vfx.spawnRingWave(this.position, 4.5, '#e6c365', 0.45);
      }
      return;
    }

    // Passive gentle HP regen when near Oakhaven
    if (this.position.x < -42 && this.hp < this.maxHp) {
      this.hp = Math.min(this.maxHp, this.hp + dt * 8);
    }

    // Movement
    const move = input.getMoveVector();
    const isMoving = move.lengthSq() > 0.01;
    if (isMoving) {
      const spd = this.moveSpeed * (this.speedBoostTimer > 0 ? 1.35 : 1.0);
      this.position.x = THREE.MathUtils.clamp(this.position.x + move.x * spd * dt, -56, 56);
      this.position.z = THREE.MathUtils.clamp(this.position.z + move.z * spd * dt, -38, 38);
      this.position.y = getTerrainHeight(this.position.x, this.position.z);
    }

    this.onHighGround = isOnHighGround(this.position.x, this.position.z);

    // Facing direction (mouse aim on desktop, movement/nearest enemy on mobile)
    const aimPoint = input.getAimWorldPoint(this.position);
    if (aimPoint) {
      this.facingAngle = Math.atan2(aimPoint.x - this.position.x, aimPoint.z - this.position.z);
    } else if (isMoving) {
      this.facingAngle = Math.atan2(move.x, move.z);
    }

    /* THRILL_POLISH_APPLIED */
    this.rig.root.position.copy(this.position);
    this.rig.root.rotation.y = this.facingAngle;
    // Arcane Momentum visual flair: faster orb spin, brighter aura & trailing golden sparks
    if (this.rig.parts.floatingOrb && this.momentumTier > 0) {
      this.rig.parts.floatingOrb.rotation.y += dt * (2.5 * this.momentumTier);
      this.rig.parts.floatingOrb.scale.setScalar(1 + this.momentumTier * 0.14);
    } else if (this.rig.parts.floatingOrb) {
      this.rig.parts.floatingOrb.scale.setScalar(1);
    }
    if (this.rig.parts.auraRing) {
      this.rig.parts.auraRing.material.opacity = 0.38 + this.momentumTier * 0.16;
    }
    if (this.momentumTier >= 2 && Math.random() < dt * (this.momentumTier * 4.5)) {
      vfx.spawnBurst(
        this.position.clone().add(new THREE.Vector3(0, 1.5, 0)),
        this.momentumTier >= 3 ? '#fff0a8' : '#ff9c42',
        2,
        2.8,
        0.28
      );
    }

    // Basic Wand Bolt
    if (input.isFiring() && this.wandCooldown <= 0) {
      this._fireWandBolt(enemies, vfx, gameApi);
    }

    updateRigAnimation(this.rig, dt, isMoving ? 'walk' : 'idle');
  }

  _fireWandBolt(enemies, vfx, gameApi) {
    const momentumMult = 1 + this.momentumTier * 0.14;
    this.wandCooldown = 1 / (this.wandFireRate * momentumMult);
    this.rig.attackTimer = 0.24;

    const dir = new THREE.Vector3(Math.sin(this.facingAngle), 0, Math.cos(this.facingAngle));
    // Soft auto-assist toward nearest enemy within cone (helps mobile play feel snappy)
    const range = this.getEffectiveRange();
    let bestEnemy = null;
    let bestDist = range;
    for (const e of enemies) {
      if (e.dead) continue;
      const d = e.position.distanceTo(this.position);
      if (d < bestDist) {
        bestDist = d;
        bestEnemy = e;
      }
    }
    /* WIZARD_RANGE_PATCH_APPLIED */
    if (bestEnemy && (!gameApi.hasMouseAim || bestDist < range)) {
      dir.subVectors(bestEnemy.position, this.position).setY(0).normalize();
      this.facingAngle = Math.atan2(dir.x, dir.z);
    }

    const start = this.position.clone().add(new THREE.Vector3(0, 1.5, 0)).addScaledVector(dir, 0.9);
    sfx.wandBolt();
    vfx.spawnProjectile({
      start,
      dir,
      speed: this.wandProjectileSpeed,
      range,
      damage: this.wandDamage,
      color: '#78c6ff',
      onHitEnemy: (enemy, dmg) => {
        this.momentumHits += 1;
        this.momentumTier = Math.min(3, Math.floor(this.momentumHits / 5));
        gameApi.damageEnemy(enemy, dmg, '#8cd6ff', 'arcane');
        this.addUltCharge(7);
      }
    });
  }

  castAbility(key, enemies, vfx, gameApi) {
    if (this.dead) return false;
    const cfg = MAIN_WIZARD_DATA.abilities;
    const forward = new THREE.Vector3(Math.sin(this.facingAngle), 0, Math.cos(this.facingAngle));

    if (key === 'blink' && this.cooldowns.blink <= 0) {
      const origin = this.position.clone();
      vfx.spawnBurst(origin.clone().add(new THREE.Vector3(0, 1.2, 0)), '#78c6ff', 10, 5, 0.35);
      this.position.x = THREE.MathUtils.clamp(this.position.x + forward.x * cfg.blink.distance, -56, 56);
      this.position.z = THREE.MathUtils.clamp(this.position.z + forward.z * cfg.blink.distance, -38, 38);
      this.position.y = getTerrainHeight(this.position.x, this.position.z);
      this.rig.root.position.copy(this.position);
      this.cooldowns.blink = cfg.blink.cooldown * this.blinkCdMult;
      this.speedBoostTimer = 1.1;
      this.rig.castTimer = 0.32;
      vfx.spawnRingWave(this.position, 3.2, '#78c6ff', 0.3);
      sfx.blink();
      return true;
    }

    if (key === 'fireBurst' && this.cooldowns.fireBurst <= 0) {
      const radius = cfg.fireBurst.radius + this.fireBonusRadius;
      const dmg = cfg.fireBurst.damage * this.fireBonusDamage;
      this.cooldowns.fireBurst = cfg.fireBurst.cooldown;
      this.rig.castTimer = 0.38;

      vfx.spawnRingWave(this.position, radius, '#ff7b33', 0.45);
      vfx.spawnBurst(this.position.clone().add(new THREE.Vector3(0, 1.0, 0)), '#ff9438', 18, 9, 0.45);
      sfx.fireBurst();
      gameApi.triggerShake(0.28);

      for (const e of enemies) {
        if (e.dead) continue;
        if (e.position.distanceTo(this.position) <= radius) {
          gameApi.damageEnemy(e, dmg, '#ff9438', 'fire');
          e.applyBurn(cfg.fireBurst.burnDps, cfg.fireBurst.burnDuration);
          this.addUltCharge(5);
        }
      }
      return true;
    }

    if (key === 'frostWall' && this.cooldowns.frostWall <= 0) {
      const wallCenter = this.position.clone().addScaledVector(forward, 6.5);
      wallCenter.y = getTerrainHeight(wallCenter.x, wallCenter.z);
      this.cooldowns.frostWall = cfg.frostWall.cooldown;
      this.rig.castTimer = 0.38;

      vfx.spawnFrostWall({
        center: wallCenter,
        angleY: this.facingAngle,
        width: cfg.frostWall.width,
        duration: cfg.frostWall.duration + this.frostBonusDuration,
        dps: cfg.frostWall.dps,
        slowFactor: cfg.frostWall.slowFactor
      });
      sfx.frostWall();
      return true;
    }

    if (key === 'dragonstorm' && this.ultCharge >= cfg.dragonstorm.chargeRequired) {
      const targetCenter = this.position.clone().addScaledVector(forward, 8.0);
      targetCenter.y = getTerrainHeight(targetCenter.x, targetCenter.z);
      this.ultCharge = 0;
      this.rig.castTimer = 0.45;

      vfx.spawnDragonstorm({
        center: targetCenter,
        radius: cfg.dragonstorm.radius,
        duration: cfg.dragonstorm.duration,
        tickDamage: cfg.dragonstorm.tickDamage * this.stormDamageMult,
        tickInterval: cfg.dragonstorm.tickInterval
      });
      sfx.dragonstorm();
      gameApi.triggerShake(0.5);
      return true;
    }

    return false;
  }
}
