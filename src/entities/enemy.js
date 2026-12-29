/* HP_BARS_APPLIED */
import * as THREE from 'three';
import { createOverheadHpBar, syncOverheadHpBar } from '../vfx/hpBar.js';
import { WORLD_CONFIG } from '../config.js';
import { ENEMIES, LANES } from '../data/gameData.js';
/* PHASE5_APPLIED */
import { buildEnemyModel } from '../art/models/enemyModels.js';
import { updateRigAnimation } from '../art/modelKit.js';
import { getTerrainHeight } from '../world/terrain.js';
import { sfx } from '../audio/sfx.js';

export class Enemy {
  constructor(scene, mats, enemyKey = 'goblin', laneKey = 'main', scaleMods = { hp: 1, dmg: 1, spd: 1 }) {
    this.scene = scene;
    this.mats = mats;
    this.key = enemyKey;
    this.data = ENEMIES[enemyKey] || ENEMIES.goblin;
    this.isBoss = Boolean(this.data.isBoss);
    this.isFlying = this.data.type === 'flying';
    this.waypoints = LANES[this.isFlying ? 'air' : laneKey] || LANES.main;

    this.rig = buildEnemyModel(enemyKey, this.data, mats);
    this.scene.add(this.rig.root);

    // Health bar above enemy
    this.hpBarGroup = new THREE.Group();
    this.hpBarBg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 0.2),
      new THREE.MeshBasicMaterial({ color: '#1b1d24', side: THREE.DoubleSide })
    );
    this.hpBarFill = new THREE.Mesh(
      new THREE.PlaneGeometry(1.42, 0.14),
      new THREE.MeshBasicMaterial({ color: '#e04f5a', side: THREE.DoubleSide })
    );
    this.hpBarFill.position.z = 0.01;
    this.hpBarGroup.add(this.hpBarBg, this.hpBarFill);
    this.hpBarGroup.position.set(0, 2.25, 0);
    this.rig.root.add(this.hpBarGroup);

    this.maxHp = Math.round(this.data.stats.hp * (scaleMods.hp || 1));
    this.hp = this.maxHp;
    this.armour = this.data.stats.armour || 0;
    this.baseSpeed = this.data.stats.speed * WORLD_CONFIG.speedScale * (scaleMods.spd || 1);
    this.damage = Math.round(this.data.stats.damage * (scaleMods.dmg || 1));
    /* THRILL_PACK_APPLIED */
    this.runeShield = this.isBoss ? Math.round(this.maxHp * 0.25) : 0;
    this.shieldElement = null;
    this.isTreasureRunner = false;
    this.obeliskShielded = false;
    if (this.isBoss) {
      const shieldTypes = [
        { id: 'ember', weakTo: 'frost', color: '#ff6a33', label: 'Ember Shield (Weak: Frost)' },
        { id: 'frost', weakTo: 'fire', color: '#6ecbff', label: 'Frost Shield (Weak: Fire)' },
        { id: 'void', weakTo: 'bolt', color: '#b46bff', label: 'Void Shield (Weak: Bolt)' }
      ];
      this.shieldElement = shieldTypes[Math.floor(Math.random() * shieldTypes.length)];
      if (this.rig.parts.shieldMesh) {
        this.rig.parts.shieldMesh.material.color.set(this.shieldElement.color);
      }
    }
    this.phase = 1;
    this.telegraphTimer = 0;
    this.telegraphCenter = null;
    this.maxRuneShield = this.runeShield || 1;
    this.hpBar = createOverheadHpBar({
      width: this.isBoss ? 3.0 : 1.55,
      height: this.isBoss ? 0.28 : 0.18,
      yOffset: this.isBoss ? 4.3 : 2.55,
      fillColor: this.isBoss ? '#ff385c' : '#ff5555',
      hasShield: this.isBoss
    });
    this.rig.root.add(this.hpBar.group);
    this.attackRange = Math.max(2.1, this.data.stats.range * WORLD_CONFIG.rangeScale);
    this.attackCooldown = 0;

    // Spawn at first waypoint with slight lateral spread
    const startWp = this.waypoints[0];
    this.lateralOffset = (Math.random() - 0.5) * 2.2;
    this.position = new THREE.Vector3(startWp.x, 0, startWp.z + this.lateralOffset);
    this.position.y = getTerrainHeight(this.position.x, this.position.z);
    this.waypointIndex = 1;

    this.dead = false;
    this.removeMe = false;
    this.deathElapsed = 0;

    this.slowFactor = 1.0;
    this.slowTimer = 0;
    this.burnDps = 0;
    this.burnTimer = 0;
    this.burnTickAcc = 0;

    this.rig.root.position.copy(this.position);
  }

  applySlow(factor, duration) {
    this.slowFactor = Math.min(this.slowFactor, factor);
    this.slowTimer = Math.max(this.slowTimer, duration);
  }

  applyBurn(dps, duration) {
    this.burnDps = Math.max(this.burnDps, dps);
    this.burnTimer = Math.max(this.burnTimer, duration);
  }

  syncHpBar(camera) {
    const col = this.isTreasureRunner ? '#ffe47a' : (this.isBoss ? '#ff385c' : '#ff5555');
    syncOverheadHpBar(this.hpBar, camera, this.hp, this.maxHp, {
      visible: !this.dead,
      color: col,
      shield: this.runeShield || 0,
      maxShield: this.maxRuneShield || 1
    });
  }

  takeDamage(rawAmount, color = '#ffe58a', vfx = null, element = null) {
    if (this.dead) return 0;
    let effective = Math.max(1, rawAmount - this.armour * 0.45);
    if (this.obeliskShielded && !this.isBoss) {
      effective *= 0.35;
    }
    if (this.runeShield > 0) {
      const isWeak = this.shieldElement && element && this.shieldElement.weakTo === element;
      const shieldDmg = isWeak ? effective * 3.0 : effective;
      const absorbed = Math.min(this.runeShield, shieldDmg);
      this.runeShield -= absorbed;
      effective -= absorbed;
      const sCol = this.shieldElement ? this.shieldElement.color : '#7cc4ff';
      const tag = (this.shieldElement && element === this.shieldElement.weakTo) ? '💥3x ' : '🛡️';
      if (vfx) vfx.spawnDamageNumber(this.position, `${tag}-${Math.round(absorbed)}`, sCol);
      /* THRILL_POLISH_APPLIED */
      if (this.runeShield <= 0 && this.rig.parts.shieldMesh) {
        this.rig.parts.shieldMesh.visible = false;
        sfx.shieldBreak();
        if (vfx) {
          vfx.spawnBurst(this.position.clone().add(new THREE.Vector3(0, 2.2, 0)), sCol, 18, 8.5, 0.5);
          vfx.spawnRingWave(this.position, 6.5, sCol, 0.45);
          vfx.spawnDamageNumber(this.position, '💥 SHIELD SHATTERED!', sCol);
        }
      }
      if (effective <= 0) return absorbed;
    }
    this.hp = Math.max(0, this.hp - effective);
    if (this.isBoss && this.phase === 1 && this.hp <= this.maxHp * 0.6) {
      this.phase = 2;
      this.baseSpeed *= 1.15;
      this.telegraphTimer = 1.5;
      this.telegraphCenter = this.position.clone();
      if (vfx) vfx.spawnTelegraph(this.telegraphCenter, 9.5, 1.5, '#ff2a44');
    } else if (this.isBoss && this.phase === 2 && this.hp <= this.maxHp * 0.3) {
      this.phase = 3;
      this.runeShield = Math.round(this.maxHp * 0.18);
      if (this.rig.parts.shieldMesh) this.rig.parts.shieldMesh.visible = true;
      this.telegraphTimer = 1.5;
      this.telegraphCenter = this.position.clone();
      if (vfx) vfx.spawnTelegraph(this.telegraphCenter, 11.0, 1.5, '#d44fff');
    }
    this.rig.hurtTimer = 0.16;

    if (vfx) {
      vfx.spawnDamageNumber(this.position, `${Math.round(effective)}`, color);
    }
    sfx.hit();

    const ratio = Math.max(0, this.hp / this.maxHp);
    this.hpBarFill.scale.x = Math.max(0.001, ratio);
    this.hpBarFill.position.x = -(1 - ratio) * 0.71;

    if (this.hp <= 0) {
      this.dead = true;
      this.hpBarGroup.visible = false;
      sfx.goblinDeath();
      if (vfx) {
        vfx.spawnBurst(this.position.clone().add(new THREE.Vector3(0, 1.0, 0)), '#85a84c', 10, 5.5, 0.4);
      }
    }
    return effective;
  }

  /* PHASE2_APPLIED */
  update(dt, enemies, wizard, vfx, gameApi, camera, heroes = []) {
    if (this.hpBarGroup.visible && camera) {
      this.hpBarGroup.quaternion.copy(camera.quaternion);
    }

    if (this.dead) {
      this.deathElapsed += dt;
      updateRigAnimation(this.rig, dt, 'death');
      if (this.deathElapsed >= 0.75) {
        this.removeMe = true;
      }
      return;
    }

    // Status effects
    if (this.slowTimer > 0) {
      this.slowTimer -= dt;
      if (this.slowTimer <= 0) this.slowFactor = 1.0;
    }

    if (this.burnTimer > 0) {
      this.burnTimer -= dt;
      this.burnTickAcc += dt;
      if (this.burnTickAcc >= 0.5) {
        this.burnTickAcc = 0;
        const diedBefore = this.dead;
        this.takeDamage(this.burnDps * 0.5, '#ff8e42', vfx);
        if (!diedBefore && this.dead) {
          gameApi.onEnemyKilled(this);
          return;
        }
      }
    }

    this.attackCooldown = Math.max(0, this.attackCooldown - dt);

    // Pack Rush passive (from data.js: Goblins move faster in groups)
    let packMult = 1.0;
    if (this.key === 'goblin') {
      let nearby = 0;
      for (const other of enemies) {
        if (other === this || other.dead) continue;
        if (other.position.distanceToSquared(this.position) < 6.5 * 6.5) {
          nearby += 1;
        }
      }
      if (nearby >= 1) {
        packMult = 1 + Math.min(0.28, nearby * 0.08);
      }
    }

    // Engage nearest alive Hero or MainWizard if close
    let meleeTarget = null;
    let bestDist = this.attackRange;
    if (!wizard.dead) {
      const dw = this.position.distanceTo(wizard.position);
      if (dw <= bestDist) { bestDist = dw; meleeTarget = wizard; }
    }
    for (const h of heroes) {
      if (h.isStone) continue;
      const dh = this.position.distanceTo(h.position);
      if (dh <= bestDist) { bestDist = dh; meleeTarget = h; }
    }
    if (meleeTarget) {
      const angle = Math.atan2(meleeTarget.position.x - this.position.x, meleeTarget.position.z - this.position.z);
      this.rig.root.rotation.y = angle;
      if (this.attackCooldown <= 0) {
        this.attackCooldown = 1.15;
        this.rig.attackTimer = 0.28;
        meleeTarget.takeDamage(this.damage, vfx);
      }
      updateRigAnimation(this.rig, dt, 'idle');
      return;
    }
    // Original MainWizard block bypassed when handled above
    if (false) // Engage MainWizard if close
    if (!wizard.dead) {
      const distToWiz = this.position.distanceTo(wizard.position);
      if (distToWiz <= this.attackRange) {
        const angle = Math.atan2(wizard.position.x - this.position.x, wizard.position.z - this.position.z);
        this.rig.root.rotation.y = angle;
        if (this.attackCooldown <= 0) {
          this.attackCooldown = 1.15;
          this.rig.attackTimer = 0.28;
          wizard.takeDamage(this.damage, vfx);
        }
        updateRigAnimation(this.rig, dt, 'idle');
        return;
      }
    }

    // March along lane waypoints
    const wp = this.waypoints[this.waypointIndex];
    if (!wp) {
      // Reached Oakhaven Village Gate
      gameApi.damageVillage(this.data.villageDamage || 1, this);
      this.dead = true;
      this.removeMe = true;
      return;
    }

    const targetX = wp.x;
    const targetZ = wp.z + this.lateralOffset * (this.waypointIndex < this.waypoints.length - 1 ? 1 : 0.2);
    const dx = targetX - this.position.x;
    const dz = targetZ - this.position.z;
    const dist = Math.hypot(dx, dz);

    if (dist < 1.1) {
      this.waypointIndex += 1;
    } else {
      const speed = this.baseSpeed * packMult * this.slowFactor;
      const step = Math.min(dist, speed * dt);
      this.position.x += (dx / dist) * step;
      this.position.z += (dz / dist) * step;
      this.position.y = getTerrainHeight(this.position.x, this.position.z);
      this.rig.root.rotation.y = Math.atan2(dx, dz);
    }

    if (this.telegraphTimer > 0) {
      this.telegraphTimer -= dt;
      if (this.telegraphTimer <= 0) {
        // Telegraphed Boss Shockwave hits nearby defenders
        const slamCenter = this.telegraphCenter || this.position;
        const slamRad = this.phase >= 3 ? 11.0 : 9.5;
        vfx.spawnBurst(slamCenter.clone().add(new THREE.Vector3(0, 1.5, 0)), '#ff2a44', 18, 9.5, 0.48);
        if (!wizard.dead && wizard.position.distanceTo(slamCenter) <= slamRad) wizard.takeDamage(this.damage * 1.15, vfx);
        heroes.forEach((h) => {
          if (!h.isStone && h.position.distanceTo(slamCenter) <= slamRad) h.takeDamage(this.damage * 1.15, vfx);
        });
      }
    }
    this.rig.root.position.copy(this.position);
    // Animate elemental Rune Shield & Treasure Runner beacon/coin trail
    if (this.rig.parts.shieldMesh && this.rig.parts.shieldMesh.visible) {
      this.rig.parts.shieldMesh.rotation.y += dt * 1.4;
      this.rig.parts.shieldMesh.rotation.x += dt * 0.7;
      const pulse = 1 + Math.sin(this.rig.animTime * 5.0) * 0.06;
      this.rig.parts.shieldMesh.scale.setScalar(pulse);
    }
    if (this.isTreasureRunner) {
      if (this.rig.parts.treasureBeacon) {
        this.rig.parts.treasureBeacon.rotation.y += dt * 3.5;
        this.rig.parts.treasureBeacon.position.y = 3.1 + Math.sin(this.rig.animTime * 6.0) * 0.25;
      }
      if (Math.random() < dt * 8 && vfx) {
        vfx.spawnBurst(this.position.clone().add(new THREE.Vector3(0, 0.8, 0)), Math.random() > 0.4 ? '#ffe47a' : '#7ce8ff', 2, 2.5, 0.32);
      }
    }
    if (this.isFlying) {
      this.rig.root.position.y += 3.2 + Math.sin(this.rig.animTime * 3.5) * 0.3;
    }
    updateRigAnimation(this.rig, dt, 'walk');
  }

  dispose() {
    this.scene.remove(this.rig.root);
  }
}
