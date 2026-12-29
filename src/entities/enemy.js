import * as THREE from 'three';
import { WORLD_CONFIG } from '../config.js';
import { ENEMIES, LANES } from '../data/gameData.js';
import { buildGoblinModel } from '../art/models/goblinModel.js';
import { updateRigAnimation } from '../art/modelKit.js';
import { getTerrainHeight } from '../world/terrain.js';
import { sfx } from '../audio/sfx.js';

export class Enemy {
  constructor(scene, mats, enemyKey = 'goblin', laneKey = 'main') {
    this.scene = scene;
    this.mats = mats;
    this.key = enemyKey;
    this.data = ENEMIES[enemyKey] || ENEMIES.goblin;
    this.waypoints = LANES[laneKey] || LANES.main;

    this.rig = buildGoblinModel(mats);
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

    this.maxHp = this.data.stats.hp;
    this.hp = this.maxHp;
    this.armour = this.data.stats.armour || 0;
    this.baseSpeed = this.data.stats.speed * WORLD_CONFIG.speedScale;
    this.damage = this.data.stats.damage;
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

  takeDamage(rawAmount, color = '#ffe58a', vfx = null) {
    if (this.dead) return 0;
    const effective = Math.max(1, rawAmount - this.armour * 0.45);
    this.hp = Math.max(0, this.hp - effective);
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

  update(dt, enemies, wizard, vfx, gameApi, camera) {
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

    // Engage MainWizard if close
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

    this.rig.root.position.copy(this.position);
    updateRigAnimation(this.rig, dt, 'walk');
  }

  dispose() {
    this.scene.remove(this.rig.root);
  }
}
