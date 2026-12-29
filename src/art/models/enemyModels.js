import * as THREE from 'three';
import { createRigRoot, addPart, enableShadows } from '../modelKit.js';
import { buildGoblinModel } from './goblinModel.js';

/**
 * Distinct multi-part low-poly models for all enemy archetypes & huge multi-phase bosses.
 * Includes a toggleable Rune Shield sphere and Phase Aura ring for bosses.
 */
export function buildEnemyModel(enemyKey, data, mats) {
  if (enemyKey === 'goblin') {
    return buildGoblinModel(mats);
  }

  const rig = createRigRoot();
  const body = rig.body;
  const isBoss = Boolean(data.isBoss);
  const isFlying = data.type === 'flying';
  const accent = data.rangeColour || '#9c3f34';
  const scale = isBoss ? 2.15 : (data.sizeScale || 1.0);

  const primaryMat = mats.flatMat(accent, 0.78, 0.14);
  const darkMat = mats.obsidian;
  const glowMat = mats.glowMat(isBoss ? '#ff5468' : accent, isBoss ? 2.4 : 1.7);
  const boneMat = mats.flatMat('#d4ccb8', 0.85, 0.05);

  // Legs (ground units) or spectral tail (flyers)
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.24, 0.5, 0);
  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.24, 0.5, 0);

  if (!isFlying) {
    const legMat = enemyKey.includes('skeleton') || enemyKey.includes('bone') ? boneMat : darkMat;
    addPart(leftLeg, new THREE.BoxGeometry(0.22, 0.52, 0.26), legMat, [0, -0.24, 0]);
    addPart(rightLeg, new THREE.BoxGeometry(0.22, 0.52, 0.26), legMat, [0, -0.24, 0]);
    body.add(leftLeg, rightLeg);
  }

  const head = new THREE.Group();
  head.position.set(0, 1.55, 0.08);
  body.add(head);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.52, 1.25, 0);
  body.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.52, 1.25, 0);
  body.add(rightArm);

  if (isFlying) {
    // Winged / Spectral Flyer (Wraith, Harpy, Gargoyle, Bat Swarm, Drakes, Elder Dragon, Dread Seraph)
    addPart(body, new THREE.BoxGeometry(0.75, 0.85, 1.15), primaryMat, [0, 1.1, 0]);
    addPart(head, new THREE.DodecahedronGeometry(0.36, 0), isBoss ? darkMat : primaryMat, [0, 0.05, 0.25]);
    addPart(head, new THREE.BoxGeometry(0.12, 0.08, 0.08), glowMat, [-0.13, 0.1, 0.54]);
    addPart(head, new THREE.BoxGeometry(0.12, 0.08, 0.08), glowMat, [0.13, 0.1, 0.54]);
    // Wide flapping wings
    addPart(leftArm, new THREE.BoxGeometry(1.65, 0.12, 0.95), darkMat, [-0.85, 0.1, -0.05], [0, 0, 0.25]);
    addPart(rightArm, new THREE.BoxGeometry(1.65, 0.12, 0.95), darkMat, [0.85, 0.1, -0.05], [0, 0, -0.25]);
    if (isBoss) {
      addPart(head, new THREE.ConeGeometry(0.14, 0.7, 5), glowMat, [-0.28, 0.42, 0.1], [0, 0, 0.45]);
      addPart(head, new THREE.ConeGeometry(0.14, 0.7, 5), glowMat, [0.28, 0.42, 0.1], [0, 0, -0.45]);
    }
  /* ENDLESS_BOSSES_APPLIED */
  } else if (enemyKey.includes('golem') || enemyKey.includes('troll') || enemyKey.includes('colossus') || enemyKey.includes('behemoth') || enemyKey.includes('titan')) {
    // Hulking Brute / Monolith
    addPart(body, new THREE.DodecahedronGeometry(0.72, 0), primaryMat, [0, 1.05, 0], [0, 0, 0], [1.15, 1.05, 0.9]);
    addPart(head, new THREE.BoxGeometry(0.48, 0.42, 0.46), darkMat, [0, 0.15, 0.12]);
    addPart(head, new THREE.BoxGeometry(0.32, 0.1, 0.08), glowMat, [0, 0.18, 0.36]);
    addPart(leftArm, new THREE.BoxGeometry(0.34, 0.92, 0.34), primaryMat, [-0.14, -0.35, 0]);
    addPart(rightArm, new THREE.BoxGeometry(0.34, 0.92, 0.34), primaryMat, [0.14, -0.35, 0]);
    if (enemyKey === 'gem_golem' || isBoss) {
      addPart(body, new THREE.OctahedronGeometry(0.38, 0), glowMat, [0, 1.75, -0.2]);
    }
  } else if (enemyKey.includes('skeleton') || enemyKey.includes('bone')) {
    // Undead Skeleton / Bone Juggernaut
    addPart(body, new THREE.BoxGeometry(0.56, 0.88, 0.38), boneMat, [0, 1.0, 0]);
    addPart(head, new THREE.DodecahedronGeometry(0.3, 0), boneMat, [0, 0.08, 0]);
    addPart(head, new THREE.BoxGeometry(0.09, 0.08, 0.08), glowMat, [-0.1, 0.1, 0.26]);
    addPart(head, new THREE.BoxGeometry(0.09, 0.08, 0.08), glowMat, [0.1, 0.1, 0.26]);
    addPart(leftArm, new THREE.BoxGeometry(0.16, 0.62, 0.16), boneMat, [0, -0.26, 0]);
    addPart(rightArm, new THREE.BoxGeometry(0.16, 0.62, 0.16), boneMat, [0, -0.26, 0]);
    addPart(rightArm, new THREE.BoxGeometry(0.1, 1.05, 0.18), mats.stoneLight, [0, -0.2, 0.45], [Math.PI * 0.4, 0, 0]);
  } else {
    // Dark Casters, Assassins & Overlord Bosses (Warlock, Necromancer, Hag, Hexer, Void Sovereign, Eclipse Overlord)
    addPart(body, new THREE.CylinderGeometry(0.36, 0.68, 1.28, 7), darkMat, [0, 0.96, 0]);
    addPart(body, new THREE.CylinderGeometry(0.46, 0.72, 0.32, 7), primaryMat, [0, 1.56, 0]);
    addPart(head, new THREE.ConeGeometry(0.36, 0.72, 7), darkMat, [0, 0.35, 0]);
    addPart(head, new THREE.BoxGeometry(0.24, 0.08, 0.08), glowMat, [0, 0.12, 0.3]);
    addPart(leftArm, new THREE.BoxGeometry(0.18, 0.64, 0.18), darkMat, [0, -0.28, 0]);
    addPart(rightArm, new THREE.BoxGeometry(0.18, 0.64, 0.18), darkMat, [0, -0.28, 0]);
    addPart(rightArm, new THREE.CylinderGeometry(0.05, 0.06, 1.7, 6), darkMat, [0, -0.1, 0.28], [Math.PI * 0.3, 0, 0]);
    addPart(rightArm, new THREE.OctahedronGeometry(0.24, 0), glowMat, [0, 0.62, 0.9]);
  }

  /* ART_POLISH_APPLIED */
  // Menacing curved horns & jagged dorsal spikes for darker, scarier silhouettes
  const spikeMat = mats.obsidian;
  const menaceGlow = mats.glowMat(isBoss ? '#ff2a44' : '#ff5a36', isBoss ? 2.5 : 1.7);
  addPart(head, new THREE.ConeGeometry(0.11, 0.46, 5), spikeMat, [-0.26, 0.36, 0.02], [0.18, 0, 0.48]);
  addPart(head, new THREE.ConeGeometry(0.11, 0.46, 5), spikeMat, [0.26, 0.36, 0.02], [0.18, 0, -0.48]);
  addPart(body, new THREE.ConeGeometry(0.12, 0.48, 4), spikeMat, [0, 1.45, -0.34], [-0.55, 0, 0]);
  addPart(body, new THREE.ConeGeometry(0.1, 0.38, 4), spikeMat, [0, 1.05, -0.38], [-0.65, 0, 0]);
  addPart(head, new THREE.BoxGeometry(0.28, 0.05, 0.08), menaceGlow, [0, 0.14, 0.34]);

  if (isBoss) {
    // Ominous floating crown of jagged obsidian & crimson shards
    for (let s = 0; s < 5; s++) {
      const a = (s / 5) * Math.PI * 2;
      addPart(
        body,
        new THREE.ConeGeometry(0.14, 0.65, 4),
        s % 2 === 0 ? menaceGlow : spikeMat,
        [Math.cos(a) * 0.95, 2.35, Math.sin(a) * 0.95],
        [Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25]
      );
    }
    // Dark shadow miasma disc under bosses
    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(1.85, 20),
      new THREE.MeshBasicMaterial({ color: '#140814', transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.05;
    rig.root.add(shadowDisc);
  }

  body.scale.setScalar(scale);

  // Enemy ground danger ring
  const ringRadius = isBoss ? 1.65 : 0.65;
  const dangerRing = new THREE.Mesh(
    new THREE.RingGeometry(ringRadius, ringRadius + 0.2, 20),
    new THREE.MeshBasicMaterial({ color: isBoss ? '#ff3b5c' : '#d94f5a', side: THREE.DoubleSide, transparent: true, opacity: isBoss ? 0.8 : 0.5 })
  );
  dangerRing.rotation.x = -Math.PI / 2;
  dangerRing.position.y = 0.07;
  rig.root.add(dangerRing);

  // Boss Rune Shield dome (visible while runeShield > 0)
  let shieldMesh = null;
  if (isBoss) {
    shieldMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.3, 1),
      new THREE.MeshBasicMaterial({ color: '#7cc4ff', wireframe: true, transparent: true, opacity: 0.55 })
    );
    shieldMesh.position.y = 2.2;
    rig.root.add(shieldMesh);
  }

  enableShadows(body, true, true);
  rig.parts = { leftLeg, rightLeg, leftArm, rightArm, head, dangerRing, shieldMesh };
  return rig;
}
