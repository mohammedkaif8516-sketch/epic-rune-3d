import * as THREE from 'three';
import { WORLD_CONFIG } from '../config.js';
import { TOWERS } from '../data/gameData.js';
/* TOWER_AGGRO_REGEN_APPLIED */
import { buildTowerModel } from '../art/models/towerModels.js';
import { createOverheadHpBar, syncOverheadHpBar } from '../vfx/hpBar.js';
import { sfx } from '../audio/sfx.js';

export class Tower {
  constructor(scene, mats, towerKey, pad) {
    this.scene = scene;
    this.mats = mats;
    this.key = towerKey;
    this.pad = pad;
    this.data = TOWERS[towerKey];
    this.level = 1;
    this.maxLevel = 5;
    this.investedGold = this.data.cost.gold;

    this.model = buildTowerModel(towerKey, mats);
    this.maxHp = towerKey === 'brazier' ? 320 : (towerKey === 'spire' ? 280 : 360);
    this.hp = this.maxHp;
    this.dead = false;
    this.outOfCombatTimer = 0;
    this.hpBar = createOverheadHpBar({
      width: 1.8,
      height: 0.2,
      yOffset: 4.1,
      fillColor: '#4da6ff'
    });
    const hpParent = this.model?.root || this.model?.group || (typeof this.model?.add === 'function' ? this.model : null);
    if (hpParent) hpParent.add(this.hpBar.group);

    this.takeDamage = (amount, vfx = null) => {
      if (this.dead) return;
      this.hp = Math.max(0, this.hp - amount);
      this.outOfCombatTimer = 0;
      if (vfx && vfx.spawnBurst && this.pad) {
        vfx.spawnBurst(this.pad.position.clone().setY(2.2), '#ff8a5c', 5, 4, 0.25);
      }
      if (this.hp <= 0) {
        this.dead = true;
        if (vfx && vfx.spawnRingWave && this.pad) {
          vfx.spawnRingWave(this.pad.position.clone(), 4.0, '#ff5555', 0.45);
        }
      }
    };

    this.tickRegen = (dt) => {
      if (this.dead) return;
      this.outOfCombatTimer += dt;
      if (this.outOfCombatTimer > 5.0 && this.hp < this.maxHp) {
        this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.05 * dt);
      }
    };

    this.syncHpBar = (camera) => {
      const ratio = this.maxHp > 0 ? this.hp / this.maxHp : 0;
      const col = ratio < 0.35 ? '#ff7a42' : '#4da6ff';
      syncOverheadHpBar(this.hpBar, camera, this.hp, this.maxHp, {
        visible: !this.dead,
        color: col
      });
    };
    this.position = pad.position.clone();
    this.model.root.position.copy(this.position);
    this.scene.add(this.model.root);

    this.attackCooldown = 0;
    this.selected = false;
    this._recalcStats();
    this._syncVisualLevel();
  }

  _recalcStats() {
    const base = this.data.stats;
    const lvMult = 1 + (this.level - 1) * 0.32;
    const hgMult = this.pad.userData.highGround ? (1 + WORLD_CONFIG.highGroundRangeBonus) : 1.0;
    this.damage = Math.round(base.damage * lvMult);
    this.range = (base.range * WORLD_CONFIG.rangeScale) * (1 + (this.level - 1) * 0.08) * hgMult;
    this.attackSpeed = base.attackSpeed * (1 + (this.level - 1) * 0.1);
    this.projectileSpeed = base.projectileSpeed * WORLD_CONFIG.speedScale * 1.1;
    this.splash = base.splash ? (base.splash * WORLD_CONFIG.rangeScale) * (1 + (this.level - 1) * 0.1) : 0;
    this.pierceArmour = Boolean(base.pierceArmour);
    this.model.rangeRing.scale.setScalar(this.range);
  }

  _syncVisualLevel() {
    this.model.tierGroups.forEach((g, idx) => {
      g.visible = idx < this.level;
    });
  }

  getUpgradeCost() {
    if (this.level >= this.maxLevel) return null;
    return Math.round(this.data.cost.gold * (0.75 + this.level * 0.45));
  }

  getSellValue() {
    return Math.round(this.investedGold * 0.7);
  }

  upgrade() {
    if (this.level >= this.maxLevel) return false;
    const cost = this.getUpgradeCost();
    this.investedGold += cost;
    this.level += 1;
    this._recalcStats();
    this._syncVisualLevel();
    sfx.levelUp();
    return true;
  }

  setSelected(flag) {
    this.selected = flag;
    this.model.rangeRing.visible = flag;
  }

  update(dt, time, enemies, vfx, gameApi) {
    if (this.model.topEmitter) {
      this.model.topEmitter.rotation.y = time * 2.0;
      const s = 1 + Math.sin(time * 5.0) * 0.08;
      this.model.topEmitter.scale.setScalar(s);
    }

    this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    if (this.attackCooldown > 0) return;

    // Pick closest valid target in range
    let target = null;
    let bestDist = this.range;
    for (const e of enemies) {
      if (e.dead) continue;
      if (this.data.targetType === 'ground' && e.data.type === 'flying') continue;
      const d = this.position.distanceTo(e.position);
      if (d <= bestDist) {
        bestDist = d;
        target = e;
      }
    }
    if (!target) return;

    this.attackCooldown = 1 / this.attackSpeed;
    const start = this.position.clone().add(new THREE.Vector3(0, 3.6, 0));
    const dir = target.position.clone().sub(this.position).setY(0).normalize();
    const color = this.data.rangeColour || '#ffe27a';

    vfx.spawnProjectile({
      start,
      dir,
      speed: Math.max(20, this.projectileSpeed),
      range: this.range + 4,
      damage: this.damage,
      color,
      onHitEnemy: (enemy, dmg) => {
        const finalDmg = this.pierceArmour ? dmg + enemy.armour * 0.45 : dmg;
        gameApi.damageEnemy(enemy, finalDmg, color);
        if (this.splash > 0) {
          vfx.spawnRingWave(enemy.position, this.splash, '#ff772e', 0.32);
          enemies.forEach((other) => {
            if (other !== enemy && !other.dead && other.position.distanceTo(enemy.position) <= this.splash) {
              gameApi.damageEnemy(other, finalDmg * 0.65, '#ff772e');
            }
          });
        }
      }
    });
  }

  dispose() {
    this.scene.remove(this.model.root);
  }
}
