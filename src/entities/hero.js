/* HP_BARS_APPLIED */
import * as THREE from 'three';
import { createOverheadHpBar, syncOverheadHpBar } from '../vfx/hpBar.js';
import { WORLD_CONFIG } from '../config.js';
/* POSSESSION_APPLIED */
import { HEROES, UPGRADES, MAIN_WIZARD_DATA, HERO_ABILITIES } from '../data/gameData.js';
import { buildHeroModel } from '../art/models/heroModels.js';
import { updateRigAnimation, setRigStoneState } from '../art/modelKit.js';
import { getTerrainHeight, isOnHighGround } from '../world/terrain.js';
import { sfx } from '../audio/sfx.js';

export class Hero {
  constructor(scene, mats, heroKey, spawnPos) {
    this.scene = scene;
    this.mats = mats;
    this.key = heroKey;
    this.data = HEROES[heroKey];
    this.level = 1;
    this.autoSpecial = true;

    this.rig = buildHeroModel(heroKey, mats);
    this.scene.add(this.rig.root);

    this.position = spawnPos.clone();
    this.position.y = getTerrainHeight(this.position.x, this.position.z);
    this.holdAnchor = this.position.clone();
    this.moveTarget = null;
    this.focusEnemy = null;

    this.isStone = false;
    this.stoneTimer = 0;
    this.stoneDuration = 12.0;

    this.attackCooldown = 0;
    this.specialCooldown = 2.0;
    this.passiveTimer = 0;
    this.castCount = 0;
    /* PHASE3_APPLIED */
    this.selected = false;
    this.isFlying = this.data.type === 'flying';
    this.elementToggle = 0;
    this.synergyBuff = { dmgMult: 1, spdMult: 1, rangeMult: 1, cdMult: 1, chainBonus: 0, regenMult: 1, names: [] };
    this.possessed = false;
    this.facingAngle = 0;
    this.abilities = HERO_ABILITIES[heroKey] || HERO_ABILITIES.villager;
    /* TOWER_AGGRO_REGEN_APPLIED */
    this.abilityCds = [0, 0, 0, 0];
    this.outOfCombatTimer = 0;
    this._prevHp = this.hp;
    this.hpBar = createOverheadHpBar({
      width: 1.7,
      height: 0.2,
      yOffset: 2.65,
      fillColor: '#4de068'
    });
    this.rig.root.add(this.hpBar.group);

    this._recalcStats(true);
    this._syncVisualMilestones();
    this.rig.root.position.copy(this.position);
  }

  _recalcStats(fullHeal = false) {
    const idx = Math.max(0, Math.min(UPGRADES.maxLevel - 1, this.level - 1));
    const base = this.data.stats;
    const prevMax = this.maxHp || base.hp;
    this.maxHp = Math.round(base.hp * UPGRADES.hpMult[idx]);
    this.hp = fullHeal ? this.maxHp : Math.min(this.maxHp, this.hp + (this.maxHp - prevMax));
    this.damage = base.damage * UPGRADES.damageMult[idx];
    this.range = Math.max(2.6, (base.range + UPGRADES.rangeAdd[idx]) * WORLD_CONFIG.rangeScale);
    this.attackSpeed = base.attackSpeed * UPGRADES.speedMult[idx];
    this.armour = base.armour + Math.floor(this.level / 2);
    this.moveSpeed = 8.4;
  }

  _syncVisualMilestones() {
    if (this.rig.parts.lv3Group) this.rig.parts.lv3Group.visible = this.level >= 3;
    if (this.rig.parts.lv5Group) this.rig.parts.lv5Group.visible = this.level >= 5;
    if (this.rig.parts.lv8Group) this.rig.parts.lv8Group.visible = this.level >= 8;
  }

  getUpgradeCost() {
    if (this.level >= UPGRADES.maxLevel) return null;
    const nextLv = this.level + 1;
    const cfg = UPGRADES.costs[nextLv];
    return {
      gold: Math.round(this.data.cost.gold * cfg.goldMult),
      nectar: cfg.nectar,
      diamonds: cfg.diamonds
    };
  }

  upgrade() {
    if (this.level >= UPGRADES.maxLevel) return false;
    this.level += 1;
    this._recalcStats(false);
    this._syncVisualMilestones();
    sfx.levelUp();
    return true;
  }

  setSelected(flag) {
    this.selected = flag;
    if (this.rig.parts.selectRing) {
      this.rig.parts.selectRing.scale.setScalar(flag ? 1.35 : 1.0);
      this.rig.parts.selectRing.material.opacity = flag ? 0.92 : 0.45;
    }
  }

  setMoveOrder(pos) {
    this.moveTarget = pos.clone();
    this.holdAnchor.copy(pos);
    this.focusEnemy = null;
  }

  setFocusOrder(enemy) {
    this.focusEnemy = enemy;
    this.moveTarget = null;
  }

  takeDamage(rawAmount, vfx) {
    if (this.isStone) return;
    const eff = Math.max(1, rawAmount - this.armour * 0.4);
    this.hp = Math.max(0, this.hp - eff);
    this.rig.hurtTimer = 0.16;
    if (vfx) vfx.spawnDamageNumber(this.position, `-${Math.round(eff)}`, '#ffb3ba');

    if (this.hp <= 0) {
      this.isStone = true;
      this.stoneTimer = this.stoneDuration;
      setRigStoneState(this.rig, true, this.mats.stoneStatue);
      if (vfx) vfx.spawnBurst(this.position.clone().add(new THREE.Vector3(0, 1.1, 0)), '#9aa0a6', 10, 4.5, 0.45);
    }
  }

  heal(amount, vfx) {
    if (this.isStone || this.hp >= this.maxHp) return;
    this.hp = Math.min(this.maxHp, this.hp + amount);
    if (vfx) vfx.spawnDamageNumber(this.position, `+${Math.round(amount)}`, '#8ef596');
  }

  syncHpBar(camera) {
    const ratio = this.maxHp > 0 ? this.hp / this.maxHp : 0;
    const col = this.isStone ? '#b8a890' : (this.possessed ? '#7ce8ff' : (ratio < 0.35 ? '#ffb042' : '#4de068'));
    syncOverheadHpBar(this.hpBar, camera, this.isStone ? this.maxHp : this.hp, this.maxHp, {
      visible: true,
      color: col
    });
  }

  updatePossessed(dt, input, heroes, enemies, vfx, gameApi) {
    this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    for (let i = 0; i < 4; i++) {
      this.abilityCds[i] = Math.max(0, this.abilityCds[i] - dt * (this.synergyBuff.cdMult || 1));
    }
    if (this.isStone) return;

    const move = input.getMoveVector();
    const isMoving = move.lengthSq() > 0.01;
    if (isMoving) {
      const spd = this.moveSpeed * 1.18;
      this.position.x = THREE.MathUtils.clamp(this.position.x + move.x * spd * dt, -56, 56);
      this.position.z = THREE.MathUtils.clamp(this.position.z + move.z * spd * dt, -38, 38);
      this.position.y = getTerrainHeight(this.position.x, this.position.z);
      this.holdAnchor.copy(this.position);
    }

    const aimPt = input.getAimWorldPoint(this.position);
    if (aimPt) {
      this.facingAngle = Math.atan2(aimPt.x - this.position.x, aimPt.z - this.position.z);
    } else if (isMoving) {
      this.facingAngle = Math.atan2(move.x, move.z);
    }

    this.rig.root.position.copy(this.position);
    if (this.isFlying) {
      this.rig.root.position.y += 2.15 + Math.sin(this.rig.animTime * 3.2) * 0.25;
    }
    this.rig.root.rotation.y = this.facingAngle;

    // Manual Basic Attack
    if (input.isFiring() && this.attackCooldown <= 0) {
      const effectiveRange = isOnHighGround(this.position.x, this.position.z)
        ? this.range * (1 + WORLD_CONFIG.highGroundRangeBonus)
        : this.range;
      let target = null;
      let bestDist = effectiveRange + 3.0;
      for (const e of enemies) {
        if (e.dead) continue;
        const d = this.position.distanceTo(e.position);
        if (d < bestDist) { bestDist = d; target = e; }
      }
      if (target) {
        this._basicAttack(target, enemies, vfx, gameApi, 1.15 * this.synergyBuff.spdMult);
      } else {
        // Free-aim bolt forward
        this.attackCooldown = 1 / (this.attackSpeed * 1.15);
        this.rig.attackTimer = 0.24;
        const dir = new THREE.Vector3(Math.sin(this.facingAngle), 0, Math.cos(this.facingAngle));
        vfx.spawnProjectile({
          start: this.position.clone().add(new THREE.Vector3(0, 1.45, 0)),
          dir,
          speed: 28,
          range: effectiveRange,
          damage: this.damage * this.synergyBuff.dmgMult,
          color: this.data.rangeColour || '#ffe27a',
          onHitEnemy: (enemy, dmg) => gameApi.damageEnemy(enemy, dmg, this.data.rangeColour || '#ffe27a')
        });
      }
    }

    updateRigAnimation(this.rig, dt, isMoving ? 'walk' : 'idle');
  }

  castHeroAbility(slotIdx, enemies, heroes, vfx, gameApi) {
    if (this.isStone) return false;
    const ab = this.abilities[slotIdx];
    if (!ab || this.level < ab.unlockLv || this.abilityCds[slotIdx] > 0) return false;

    this.abilityCds[slotIdx] = ab.cd;
    this.rig.castTimer = 0.38;
    if (gameApi.showCombatToast) {
      gameApi.showCombatToast(`👻 ${this.data.name} cast ${ab.icon} ${ab.name}!`, false);
    }
    const dmg = this.damage * (ab.dmgMult || 1.6) * this.synergyBuff.dmgMult;
    const forward = new THREE.Vector3(Math.sin(this.facingAngle), 0, Math.cos(this.facingAngle));
    const center = this.position.clone().addScaledVector(forward, ab.kind === 'cone' ? 3.2 : 0);

    if (ab.kind === 'dash_nova') {
      vfx.spawnBurst(this.position.clone().add(new THREE.Vector3(0, 1.2, 0)), ab.color, 10, 5, 0.35);
      this.position.x = THREE.MathUtils.clamp(this.position.x + forward.x * 9.5, -56, 56);
      this.position.z = THREE.MathUtils.clamp(this.position.z + forward.z * 9.5, -38, 38);
      this.position.y = getTerrainHeight(this.position.x, this.position.z);
      this.holdAnchor.copy(this.position);
      vfx.spawnRingWave(this.position, ab.radius, ab.color, 0.45);
      enemies.forEach((e) => {
        if (!e.dead && e.position.distanceTo(this.position) <= ab.radius) gameApi.damageEnemy(e, dmg, ab.color);
      });
      sfx.blink();
    } else if (ab.kind === 'heal_self_allies') {
      vfx.spawnRingWave(this.position, ab.radius, ab.color, 0.5);
      this.heal(ab.heal, vfx);
      heroes.forEach((h) => {
        if (!h.isStone && h !== this && h.position.distanceTo(this.position) <= ab.radius) h.heal(ab.heal, vfx);
      });
      sfx.levelUp();
    } else if (ab.kind === 'chain') {
      let cur = enemies.find((e) => !e.dead && e.position.distanceTo(this.position) <= 14) || null;
      const hitSet = new Set();
      for (let j = 0; j < (ab.jumps || 4) && cur; j++) {
        hitSet.add(cur);
        gameApi.damageEnemy(cur, dmg * (j === 0 ? 1 : 0.78), ab.color, 'bolt');
        vfx.spawnBurst(cur.position.clone().add(new THREE.Vector3(0, 1.3, 0)), ab.color, 6, 5, 0.25);
        cur = enemies.find((e) => !e.dead && !hitSet.has(e) && e.position.distanceTo(cur.position) <= 8.5) || null;
      }
      sfx.runeCast?.();
    } else {
      // cone, nova, aoe_slow, burn_aoe, shred_aoe
      vfx.spawnRingWave(center, ab.radius, ab.color, 0.48);
      vfx.spawnBurst(center.clone().add(new THREE.Vector3(0, 1.2, 0)), ab.color, 14, 7.5, 0.42);
      if (ab.unlockLv >= 8 && vfx.spawnPillar) vfx.spawnPillar(center, ab.color, 11, 0.55);
      const elem = ab.kind === 'burn_aoe' ? 'fire' : (ab.kind === 'aoe_slow' ? 'frost' : null);
      enemies.forEach((e) => {
        if (!e.dead && e.position.distanceTo(center) <= ab.radius) {
          gameApi.damageEnemy(e, dmg, ab.color, elem);
          if (ab.slow) e.applySlow(ab.slow, 3.0);
          if (ab.burn) e.applyBurn(ab.burn, 3.5);
          if (ab.shred) e.armour = Math.max(0, e.armour - ab.shred);
        }
      });
      sfx.fireBurst();
      gameApi.triggerShake(ab.unlockLv >= 8 ? 0.35 : 0.18);
    }
    return true;
  }

  update(dt, wizard, heroes, enemies, squadOrder, vfx, gameApi) {
    if (this.isStone) {
      this.stoneTimer -= dt;
      updateRigAnimation(this.rig, dt, 'stone');
      if (this.stoneTimer <= 0) {
        this.isStone = false;
        this.hp = this.maxHp;
        setRigStoneState(this.rig, false, this.mats.stoneStatue);
        vfx.spawnRingWave(this.position, 3.2, '#e6c365', 0.4);
      }
      return;
    }

    for (let i = 0; i < 4; i++) {
      this.abilityCds[i] = Math.max(0, this.abilityCds[i] - dt * (this.synergyBuff.cdMult || 1));
    }
    this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    this.specialCooldown = Math.max(0, this.specialCooldown - dt * this.synergyBuff.cdMult);
    if (this.hp < (this._prevHp ?? this.hp) - 0.01) {
      this.outOfCombatTimer = 0;
    } else {
      this.outOfCombatTimer += dt;
      if (!this.isStone && this.outOfCombatTimer > 5.0 && this.hp > 0 && this.hp < this.maxHp) {
        this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.06 * dt);
      }
    }
    this._prevHp = this.hp;
    if (this.hp < this.maxHp && this.synergyBuff.regenMult > 1) {
      this.hp = Math.min(this.maxHp, this.hp + dt * 3.5 * this.synergyBuff.regenMult);
    }
    this.passiveTimer += dt;

    // Passive resource generation (Druid gathers Nectar, Villager gathers Gold)
    if (this.passiveTimer >= 7.0) {
      this.passiveTimer = 0;
      if (this.key === 'druid') {
        gameApi.addResources({ nectar: 2 });
        vfx.spawnDamageNumber(this.position, '+2 Nectar', '#7fe083');
      } else if (this.key === 'villager') {
        gameApi.addResources({ gold: 6 });
        vfx.spawnDamageNumber(this.position, '+6g', '#ffe27a');
      }
    }

    // Runeheart aura from MainWizard
    const nearWizard = !wizard.dead && this.position.distanceTo(wizard.position) <= wizard.runeheartRadius;
    const atkSpeedMult = (nearWizard ? 1 + MAIN_WIZARD_DATA.runeheartAttackSpeedBonus : 1.0) * this.synergyBuff.spdMult;

    // High Ground + Synergy range bonus
    const hgMult = isOnHighGround(this.position.x, this.position.z) ? (1 + WORLD_CONFIG.highGroundRangeBonus) : 1.0;
    const effectiveRange = this.range * hgMult * this.synergyBuff.rangeMult;

    // Target acquisition
    if (this.focusEnemy && this.focusEnemy.dead) this.focusEnemy = null;
    let target = this.focusEnemy;
    if (!target) {
      let bestDist = squadOrder === 'attack' ? 32 : effectiveRange + 4.5;
      for (const e of enemies) {
        if (e.dead) continue;
        const d = this.position.distanceTo(e.position);
        if (d < bestDist) {
          bestDist = d;
          target = e;
        }
      }
    }

    // Determine movement destination
    let dest = null;
    if (this.moveTarget) {
      if (this.position.distanceTo(this.moveTarget) > 0.7) {
        dest = this.moveTarget;
      } else {
        this.moveTarget = null;
      }
    } else if (target && this.position.distanceTo(target.position) > effectiveRange * 0.92) {
      if (squadOrder === 'attack' || this.focusEnemy) {
        dest = target.position;
      }
    } else if (squadOrder === 'follow' && !wizard.dead) {
      const distW = this.position.distanceTo(wizard.position);
      if (distW > 5.8) dest = wizard.position;
    } else if (squadOrder === 'hold') {
      if (this.position.distanceTo(this.holdAnchor) > 1.2) dest = this.holdAnchor;
    }

    let moving = false;
    if (dest) {
      const dx = dest.x - this.position.x;
      const dz = dest.z - this.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.35) {
        const step = Math.min(dist, this.moveSpeed * dt);
        this.position.x = THREE.MathUtils.clamp(this.position.x + (dx / dist) * step, -54, 54);
        this.position.z = THREE.MathUtils.clamp(this.position.z + (dz / dist) * step, -36, 36);
        this.position.y = getTerrainHeight(this.position.x, this.position.z);
        this.rig.root.rotation.y = Math.atan2(dx, dz);
        moving = true;
      }
    }

    // Combat attack & auto-special
    if (target && !target.dead && this.position.distanceTo(target.position) <= effectiveRange) {
      const angle = Math.atan2(target.position.x - this.position.x, target.position.z - this.position.z);
      this.rig.root.rotation.y = angle;

      if (this.autoSpecial && this.specialCooldown <= 0) {
        this._castSpecial(target, heroes, enemies, vfx, gameApi);
      } else if (this.attackCooldown <= 0) {
        this._basicAttack(target, enemies, vfx, gameApi, atkSpeedMult);
      }
    }

    this.rig.root.position.copy(this.position);
    if (this.isFlying) {
      this.rig.root.position.y += 2.15 + Math.sin(this.rig.animTime * 3.2) * 0.25;
    }
    updateRigAnimation(this.rig, dt, moving ? 'walk' : 'idle');
  }

  _basicAttack(target, enemies, vfx, gameApi, atkSpeedMult) {
    this.attackCooldown = 1 / (this.attackSpeed * atkSpeedMult);
    this.rig.attackTimer = 0.26;
    this.castCount += 1;

    const effectiveDmg = this.damage * this.synergyBuff.dmgMult;

    if (this.key === 'villager' || this.key === 'paladin') {
      gameApi.damageEnemy(target, effectiveDmg, this.key === 'paladin' ? '#ffe47a' : '#e8d5b0');
      if (this.key === 'paladin') {
        const splash = this.level >= 3 ? 4.2 : 2.8;
        vfx.spawnRingWave(target.position, splash, '#ffe47a', 0.3);
        enemies.forEach((e) => {
          if (e !== target && !e.dead && e.position.distanceTo(target.position) <= splash) {
            gameApi.damageEnemy(e, effectiveDmg * 0.6, '#ffe47a');
          }
        });
      }
      if (this.key === 'villager' && this.level >= 5) gameApi.damageEnemy(target, effectiveDmg * 0.45, '#ffe27a');
      return;
    }

    if (this.key === 'sorceress') {
      const jumps = 2 + (this.level >= 3 ? 1 : 0) + (this.level >= 5 ? 1 : 0) + this.synergyBuff.chainBonus;
      const hitSet = new Set();
      let cur = target;
      for (let j = 0; j < jumps && cur; j++) {
        hitSet.add(cur);
        gameApi.damageEnemy(cur, effectiveDmg * (j === 0 ? 1 : 0.72), '#f08cd6');
        vfx.spawnBurst(cur.position.clone().add(new THREE.Vector3(0, 1.2, 0)), '#f08cd6', 4, 4, 0.22);
        cur = enemies.find((e) => !e.dead && !hitSet.has(e) && e.position.distanceTo(cur.position) <= 7.5) || null;
      }
      return;
    }

    if (false) if (this.key === 'villager') {
      gameApi.damageEnemy(target, this.damage, '#e8d5b0');
      if (this.level >= 5) gameApi.damageEnemy(target, this.damage * 0.45, '#ffe27a');
      if (this.level >= 8 && this.castCount % 4 === 0) {
        vfx.spawnRingWave(this.position, 4.2, '#e8d5b0', 0.35);
        enemies.forEach((e) => {
          if (!e.dead && e.position.distanceTo(this.position) <= 4.2) {
            gameApi.damageEnemy(e, this.damage * 0.8, '#ffe27a');
          }
        });
      }
      return;
    }

    const start = this.position.clone().add(new THREE.Vector3(0, 1.45, 0));
    const dir = target.position.clone().sub(this.position).setY(0).normalize();
    const color = this.data.rangeColour || '#ffe27a';

    vfx.spawnProjectile({
      start,
      dir,
      speed: this.key === 'archmage' && this.level >= 3 ? 30 : 25,
      range: this.range + 3,
      damage: effectiveDmg,
      color,
      onHitEnemy: (enemy, dmg) => {
        gameApi.damageEnemy(enemy, dmg, color);
        if (this.key === 'druid') {
          enemy.applySlow(0.55, this.level >= 3 ? 3.2 : 1.8);
        } else if (this.key === 'alchemist') {
          enemy.armour = Math.max(0, enemy.armour - (this.level >= 5 ? 4 : 2));
          const splash = this.level >= 3 ? 4.4 : 3.2;
          vfx.spawnRingWave(enemy.position, splash, '#a6e047', 0.3);
          enemies.forEach((other) => {
            if (other !== enemy && !other.dead && other.position.distanceTo(enemy.position) <= splash) {
              gameApi.damageEnemy(other, dmg * 0.55, '#a6e047');
            }
          });
        } else if (this.key === 'elementalist') {
          this.elementToggle = 1 - this.elementToggle;
          if (this.elementToggle === 0) enemy.applyBurn(10, 3.0);
          else enemy.applySlow(0.5, 2.2);
          if (this.level >= 3) {
            vfx.spawnRingWave(enemy.position, 3.8, '#e8a45a', 0.3);
            enemies.forEach((o) => {
              if (o !== enemy && !o.dead && o.position.distanceTo(enemy.position) <= 3.8) gameApi.damageEnemy(o, dmg * 0.5, '#e8a45a');
            });
          }
        } else if (this.key === 'young_dragon') {
          const splash = this.level >= 3 ? 5.2 : 3.8;
          vfx.spawnRingWave(enemy.position, splash, '#ff7838', 0.32);
          enemies.forEach((o) => {
            if (o !== enemy && !o.dead && o.position.distanceTo(enemy.position) <= splash) {
              o.applyBurn(12, 3.0);
              gameApi.damageEnemy(o, dmg * 0.65, '#ff7838');
            }
          });
        } else if (this.key === 'chronomancer') {
          enemy.applySlow(0.38, this.level >= 3 ? 4.2 : 2.6);
        } else if (this.key === 'valkyrie') {
          enemy.armour = Math.max(0, enemy.armour - (this.level >= 3 ? 5 : 3));
        } else if (this.key === 'seer') {
          enemy.armour = Math.max(0, enemy.armour - 3);
        } else if (this.key === 'enchantress') {
          enemy.applySlow(0.45, this.level >= 3 ? 3.2 : 2.0);
        } else if (this.key === 'archmage') {
          if (this.level >= 3) {
            enemies.forEach((other) => {
              if (other !== enemy && !other.dead && other.position.distanceTo(enemy.position) <= 2.8) {
                gameApi.damageEnemy(other, dmg * 0.45, '#ffe27a');
              }
            });
          }
          if (this.level >= 5) enemy.applySlow(0.65, 1.0);
        }
      }
    });
  }

  /* THRILL_PACK_APPLIED */
  _castSpecial(target, heroes, enemies, vfx, gameApi) {
    this.specialCooldown = 8.0;
    this.rig.castTimer = 0.38;
    if (gameApi.showCombatToast && (!this.synergyBuff || !this.synergyBuff.names || this.synergyBuff.names.length === 0)) {
      gameApi.showCombatToast(`${this.data.icon} ${this.data.name} cast ${this.data.specialName || 'Special Ability'}!`, false);
    }
    // Synergy Overdrive: if paired with an active synergy, unleash a combined overdrive blast!
    /* SYNERGY_TOAST_REPOSITION_APPLIED */
    if (this.synergyBuff && this.synergyBuff.names && this.synergyBuff.names.length > 0) {
      const ovName = this.synergyBuff.names[0];
      const partner = heroes.find((h) => h !== this && !h.isStone && h.position.distanceTo(this.position) <= 13);
      const pairLabel = partner ? `${this.data.name} + ${partner.data.name}` : this.data.name;
      if (gameApi.showCombatToast) {
        gameApi.showCombatToast(`✦ ${pairLabel} Synergy cast Overdrive: ${ovName}!`, true);
      }
      /* THRILL_POLISH_APPLIED */
      const sigCol = this.data.rangeColour || '#ffe47a';
      vfx.spawnRingWave(target.position, 7.6, '#ffe47a', 0.58);
      vfx.spawnRingWave(target.position, 5.4, sigCol, 0.42);
      if (vfx.spawnPillar) vfx.spawnPillar(target.position, '#ffe47a', 11, 0.55);
      vfx.spawnBurst(target.position.clone().add(new THREE.Vector3(0, 1.6, 0)), sigCol, 16, 8.5, 0.48);
      vfx.spawnDamageNumber(this.position, `✦ OVERDRIVE: ${ovName}!`, '#fff0a8');
      sfx.overdrive();
      enemies.forEach((e) => {
        if (!e.dead && e.position.distanceTo(target.position) <= 7.2) {
          gameApi.damageEnemy(e, this.damage * 1.1, '#ffe47a');
        }
      });
    }

    if (this.key === 'druid') {
      vfx.spawnRingWave(target.position, 5.2, '#6be072', 0.45);
      enemies.forEach((e) => {
        if (!e.dead && e.position.distanceTo(target.position) <= 5.2) {
          e.applySlow(0.35, 3.0);
          gameApi.damageEnemy(e, this.damage * 0.9, '#6be072');
        }
      });
      heroes.forEach((h) => {
        if (!h.isStone && h.position.distanceTo(this.position) <= 9) h.heal(28, vfx);
      });
    } else if (this.key === 'alchemist') {
      vfx.spawnRingWave(target.position, 5.6, '#a6e047', 0.45);
      enemies.forEach((e) => {
        if (!e.dead && e.position.distanceTo(target.position) <= 5.6) {
          e.armour = Math.max(0, e.armour - 5);
          e.applyBurn(12, 3.0);
          gameApi.damageEnemy(e, this.damage * 1.15, '#a6e047');
        }
      });
    } else if (this.key === 'archmage') {
      vfx.spawnRingWave(target.position, 4.8, '#ffe27a', 0.45);
      enemies.forEach((e) => {
        if (!e.dead && e.position.distanceTo(target.position) <= 4.8) {
          gameApi.damageEnemy(e, this.damage * 1.65, '#ffe27a');
        }
      });
    } else if (this.key === 'hedge_witch' || this.key === 'paladin') {
      vfx.spawnRingWave(this.position, 7.5, '#7fe083', 0.45);
      heroes.forEach((h) => {
        if (!h.isStone && h.position.distanceTo(this.position) <= 10) h.heal(this.level >= 3 ? 46 : 32, vfx);
      });
    } else if (this.key === 'summoner') {
      // Spawn a visible 3D Spectral Wolf that lunges at the target and bites nearby enemies
      const wolf = new THREE.Group();
      const furMat = new THREE.MeshStandardMaterial({ color: '#9ed8ff', emissive: '#2c6ea8', emissiveIntensity: 0.7 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.5, 1.15), furMat);
      body.position.y = 0.55;
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.4, 0.55), furMat);
      head.position.set(0, 0.75, 0.65);
      wolf.add(body, head);
      wolf.position.copy(this.position);
      this.scene.add(wolf);

      vfx.spawnRingWave(this.position, 3.2, '#7ce8ff', 0.35);
      const startPos = this.position.clone();
      const destPos = target.position.clone();
      const startT = performance.now();
      let bit = false;

      const animateWolf = () => {
        const elapsed = (performance.now() - startT) / 1000;
        if (elapsed < 0.35) {
          const p = elapsed / 0.35;
          wolf.position.lerpVectors(startPos, destPos, p);
          wolf.position.y = Math.sin(p * Math.PI) * 1.4;
          wolf.lookAt(destPos.x, wolf.position.y, destPos.z);
          requestAnimationFrame(animateWolf);
        } else {
          if (!bit) {
            bit = true;
            vfx.spawnRingWave(destPos, 4.8, '#7ce8ff', 0.4);
            const biteDmg = (this.data.damage || 18) * (1.8 + this.level * 0.25);
            enemies.forEach((e) => {
              if (!e.dead && e.position.distanceTo(destPos) <= 4.8) {
                e.takeDamage(biteDmg, '#7ce8ff', vfx);
                e.applySlow(0.35, 2.0);
              }
            });
          }
          if (elapsed < 1.1) {
            wolf.scale.setScalar(Math.max(0.01, 1 - (elapsed - 0.35) / 0.75));
            requestAnimationFrame(animateWolf);
          } else {
            this.scene.remove(wolf);
          }
        }
      };
      requestAnimationFrame(animateWolf);
    } else if (this.key === 'runesmith' || this.key === 'exorcist') {
      vfx.spawnRingWave(target.position, 5.5, this.data.rangeColour, 0.45);
      enemies.forEach((e) => {
        if (!e.dead && e.position.distanceTo(target.position) <= 5.5) {
          e.applySlow(0.4, 2.2);
          gameApi.damageEnemy(e, this.damage * 1.45 * this.synergyBuff.dmgMult, this.data.rangeColour);
        }
      });
    } else {
      // Villager / Elemental / Dragon / Chrono / Valkyrie / Seer / Enchantress burst
      vfx.spawnRingWave(this.position, 4.5, '#e8d5b0', 0.4);
      this.heal(30, vfx);
      gameApi.damageEnemy(target, this.damage * 1.5, '#ffe27a');
    }
  }

  dispose() {
    this.scene.remove(this.rig.root);
  }
}
