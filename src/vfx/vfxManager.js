import * as THREE from 'three';

/**
 * Manages projectiles, particle bursts, Frost Wall barriers,
 * Dragonstorm vortexes, and projected HTML floating damage numbers.
 */
export class VfxManager {
  constructor(scene, camera, floatingLayerEl) {
    this.scene = scene;
    this.camera = camera;
    this.floatingLayer = floatingLayerEl;

    this.projectiles = [];
    this.particles = [];
    this.zones = [];
    this.floatingNums = [];
    this.particleScale = 1.0;

    this._projGeo = new THREE.OctahedronGeometry(0.28, 0);
    this._partGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
    this._tmpVec = new THREE.Vector3();
  }

  setParticleScale(scale) {
    this.particleScale = scale;
  }

  spawnProjectile({ start, dir, speed, range, damage, color = '#78c6ff', onHitEnemy }) {
    const mat = new THREE.MeshBasicMaterial({ color });
    const mesh = new THREE.Mesh(this._projGeo, mat);
    mesh.position.copy(start);
    this.scene.add(mesh);

    this.projectiles.push({
      mesh,
      dir: dir.clone().normalize(),
      speed,
      traveled: 0,
      maxRange: range,
      damage,
      color,
      onHitEnemy
    });
  }

  spawnBurst(pos, color, count = 10, speed = 6, life = 0.45) {
    const actualCount = Math.max(2, Math.round(count * this.particleScale));
    for (let i = 0; i < actualCount; i++) {
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(this._partGeo, mat);
      mesh.position.copy(pos);
      const angle = Math.random() * Math.PI * 2;
      const up = 0.35 + Math.random() * 0.9;
      const spd = speed * (0.45 + Math.random() * 0.75);
      const vel = new THREE.Vector3(Math.cos(angle) * spd, up * spd, Math.sin(angle) * spd);
      this.scene.add(mesh);
      this.particles.push({ mesh, vel, life, maxLife: life });
    }
  }

  spawnRingWave(pos, radius, color, duration = 0.4) {
    const geo = new THREE.RingGeometry(0.5, 1.1, 24);
    const mat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(pos.x, pos.y + 0.15, pos.z);
    this.scene.add(mesh);

    this.zones.push({
      kind: 'ring',
      mesh,
      life: duration,
      maxLife: duration,
      maxRadius: radius
    });
  }

  spawnFrostWall({ center, angleY, width, duration, dps, slowFactor }) {
    const group = new THREE.Group();
    group.position.set(center.x, center.y, center.z);
    group.rotation.y = angleY;

    const shardMat = new THREE.MeshStandardMaterial({
      color: '#8fd8ff',
      emissive: new THREE.Color('#3b8ec2'),
      emissiveIntensity: 1.4,
      roughness: 0.25,
      transparent: true,
      opacity: 0.82,
      flatShading: true
    });

    const count = 7;
    for (let i = 0; i < count; i++) {
      const t = (i / (count - 1)) - 0.5;
      const h = 2.0 + Math.sin((i / (count - 1)) * Math.PI) * 1.4;
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.75, h, 5), shardMat);
      shard.position.set(t * width, h * 0.45, (i % 2 === 0 ? 0.2 : -0.2));
      group.add(shard);
    }

    this.scene.add(group);
    const zone = {
      kind: 'frostWall',
      mesh: group,
      center: center.clone(),
      width,
      radius: width * 0.55,
      life: duration,
      maxLife: duration,
      dps,
      slowFactor,
      tickAcc: 0
    };
    this.zones.push(zone);
    return zone;
  }

  spawnDragonstorm({ center, radius, duration, tickDamage, tickInterval }) {
    const group = new THREE.Group();
    group.position.set(center.x, center.y + 0.12, center.z);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius - 0.9, radius, 32),
      new THREE.MeshBasicMaterial({ color: '#ff8a3d', side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    ring.rotation.x = -Math.PI / 2;
    group.add(ring);

    const inner = new THREE.Mesh(
      new THREE.CircleGeometry(radius * 0.92, 24),
      new THREE.MeshBasicMaterial({ color: '#c24121', side: THREE.DoubleSide, transparent: true, opacity: 0.22 })
    );
    inner.rotation.x = -Math.PI / 2;
    group.add(inner);

    this.scene.add(group);
    const zone = {
      kind: 'dragonstorm',
      mesh: group,
      center: center.clone(),
      radius,
      life: duration,
      maxLife: duration,
      tickDamage,
      tickInterval,
      tickAcc: tickInterval // immediate first strike
    };
    this.zones.push(zone);
    return zone;
  }

  spawnDamageNumber(worldPos, text, color = '#ffe58a') {
    const el = document.createElement('div');
    el.className = 'dmg-num';
    el.textContent = text;
    el.style.color = color;
    this.floatingLayer.appendChild(el);

    this.floatingNums.push({
      el,
      pos: worldPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.8, 2.2, 0)),
      life: 0.78,
      maxLife: 0.78
    });
  }

  update(dt, enemies, onZoneDamage) {
    // 1. Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      const step = p.speed * dt;
      p.mesh.position.addScaledVector(p.dir, step);
      p.mesh.rotation.y += dt * 10;
      p.traveled += step;

      let hit = false;
      for (const enemy of enemies) {
        if (enemy.dead) continue;
        const dx = enemy.position.x - p.mesh.position.x;
        const dz = enemy.position.z - p.mesh.position.z;
        if (dx * dx + dz * dz < 1.55 * 1.55) {
          hit = true;
          if (p.onHitEnemy) p.onHitEnemy(enemy, p.damage);
          this.spawnBurst(p.mesh.position, p.color, 6, 4.5, 0.28);
          break;
        }
      }

      if (hit || p.traveled >= p.maxRange) {
        this.scene.remove(p.mesh);
        p.mesh.material.dispose();
        this.projectiles.splice(i, 1);
      }
    }

    // 2. Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.vel.y -= 14 * dt;
      pt.mesh.position.addScaledVector(pt.vel, dt);
      pt.mesh.scale.setScalar(Math.max(0.01, pt.life / pt.maxLife));
      pt.mesh.material.opacity = Math.max(0, pt.life / pt.maxLife);
      if (pt.life <= 0) {
        this.scene.remove(pt.mesh);
        pt.mesh.material.dispose();
        this.particles.splice(i, 1);
      }
    }

    // 3. Zones (Ring waves, Frost Wall, Dragonstorm)
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i];
      z.life -= dt;

      if (z.kind === 'ring') {
        const k = 1 - Math.max(0, z.life / z.maxLife);
        z.mesh.scale.setScalar(1 + k * z.maxRadius);
        z.mesh.material.opacity = (1 - k) * 0.85;
      } else if (z.kind === 'frostWall') {
        z.tickAcc += dt;
        const doTick = z.tickAcc >= 0.4;
        if (doTick) z.tickAcc = 0;

        for (const e of enemies) {
          if (e.dead) continue;
          if (e.position.distanceTo(z.center) <= z.radius) {
            e.applySlow(z.slowFactor, 0.6);
            if (doTick && onZoneDamage) {
              onZoneDamage(e, z.dps * 0.4, '#8fd8ff');
            }
          }
        }
      } else if (z.kind === 'dragonstorm') {
        z.mesh.rotation.y += dt * 2.8;
        z.tickAcc += dt;
        if (z.tickAcc >= z.tickInterval) {
          z.tickAcc = 0;
          const randPos = z.center.clone().add(
            new THREE.Vector3((Math.random() - 0.5) * z.radius, 0.5, (Math.random() - 0.5) * z.radius)
          );
          this.spawnBurst(randPos, '#ff9438', 10, 7.5, 0.4);
          for (const e of enemies) {
            if (e.dead) continue;
            if (e.position.distanceTo(z.center) <= z.radius) {
              if (onZoneDamage) onZoneDamage(e, z.tickDamage, '#ff9438');
            }
          }
        }
      }

      if (z.life <= 0) {
        this.scene.remove(z.mesh);
        this.zones.splice(i, 1);
      }
    }

    // 4. Floating Damage Numbers
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (let i = this.floatingNums.length - 1; i >= 0; i--) {
      const fn = this.floatingNums[i];
      fn.life -= dt;
      fn.pos.y += dt * 1.9;
      this._tmpVec.copy(fn.pos).project(this.camera);

      const sx = (this._tmpVec.x * 0.5 + 0.5) * w;
      const sy = (-this._tmpVec.y * 0.5 + 0.5) * h;
      fn.el.style.left = `${sx}px`;
      fn.el.style.top = `${sy}px`;
      fn.el.style.opacity = String(Math.max(0, fn.life / fn.maxLife));

      if (fn.life <= 0) {
        fn.el.remove();
        this.floatingNums.splice(i, 1);
      }
    }
  }

  clearAll() {
    this.projectiles.forEach((p) => this.scene.remove(p.mesh));
    this.particles.forEach((p) => this.scene.remove(p.mesh));
    this.zones.forEach((z) => this.scene.remove(z.mesh));
    this.floatingNums.forEach((f) => f.el.remove());
    this.projectiles = [];
    this.particles = [];
    this.zones = [];
    this.floatingNums = [];
  }
}
