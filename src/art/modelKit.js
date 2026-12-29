import * as THREE from 'three';

/**
 * Shared low-poly character rig builder and procedural animation solver.
 * Used by MainWizard, all 16 Heroes (Phases 2–3), and all Enemies/Bosses (Phase 5)
 * so silhouettes, proportions, shadows, and states stay consistent.
 */

export function enableShadows(object, cast = true, receive = true) {
  object.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

export function createRigRoot() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  return {
    root,
    body,
    parts: {},
    animState: 'idle',
    animTime: Math.random() * 6,
    castTimer: 0,
    attackTimer: 0,
    hurtTimer: 0,
    deathTimer: 0,
    isStone: false,
    _origMaterials: null
  };
}

export function addPart(parent, geometry, material, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function setRigStoneState(rig, isStone, stoneMat) {
  if (rig.isStone === isStone) return;
  rig.isStone = isStone;
  if (isStone) {
    rig._origMaterials = new Map();
    rig.body.traverse((child) => {
      if (child.isMesh) {
        rig._origMaterials.set(child.uuid, child.material);
        child.material = stoneMat;
      }
    });
  } else if (rig._origMaterials) {
    rig.body.traverse((child) => {
      if (child.isMesh && rig._origMaterials.has(child.uuid)) {
        child.material = rig._origMaterials.get(child.uuid);
      }
    });
    rig._origMaterials = null;
  }
}

/**
 * Shared procedural animation solver supporting:
 * idle, walk, attack, cast, hurt, stone, and death.
 */
export function updateRigAnimation(rig, dt, state = 'idle') {
  rig.animState = state;
  rig.animTime += dt;

  if (rig.attackTimer > 0) rig.attackTimer = Math.max(0, rig.attackTimer - dt);
  if (rig.castTimer > 0) rig.castTimer = Math.max(0, rig.castTimer - dt);
  if (rig.hurtTimer > 0) rig.hurtTimer = Math.max(0, rig.hurtTimer - dt);

  const p = rig.parts;
  const t = rig.animTime;

  if (state === 'stone') {
    rig.body.position.y = 0;
    rig.body.rotation.set(0, 0, 0);
    return;
  }

  if (state === 'death') {
    rig.deathTimer += dt;
    const fall = Math.min(1, rig.deathTimer / 0.45);
    rig.body.rotation.x = -fall * (Math.PI * 0.48);
    rig.body.position.y = -fall * 0.35;
    return;
  }

  // Base idle / walk motion
  if (state === 'walk') {
    const stride = Math.sin(t * 11);
    const bounce = Math.abs(Math.cos(t * 11));
    rig.body.position.y = bounce * 0.14;
    rig.body.rotation.z = stride * 0.07;
    rig.body.rotation.x = 0.08;
    if (p.leftLeg) p.leftLeg.rotation.x = stride * 0.7;
    if (p.rightLeg) p.rightLeg.rotation.x = -stride * 0.7;
    if (p.leftArm) p.leftArm.rotation.x = -stride * 0.45;
    if (p.rightArm) p.rightArm.rotation.x = stride * 0.45;
  } else {
    // Idle breathing
    rig.body.position.y = Math.sin(t * 2.6) * 0.05;
    rig.body.rotation.z = Math.sin(t * 1.4) * 0.025;
    rig.body.rotation.x = 0;
    if (p.leftLeg) p.leftLeg.rotation.x *= 0.85;
    if (p.rightLeg) p.rightLeg.rotation.x *= 0.85;
    if (p.leftArm) p.leftArm.rotation.x = Math.sin(t * 2.2) * 0.08;
    if (p.rightArm) p.rightArm.rotation.x = -Math.sin(t * 2.2) * 0.08;
  }

  // Head subtle look
  if (p.head) {
    p.head.rotation.y = Math.sin(t * 1.3) * 0.08;
  }

  // Floating orb / rune ring spin
  if (p.floatingOrb) {
    p.floatingOrb.position.y = (p.floatingOrb.userData.baseY || 2.1) + Math.sin(t * 3.8) * 0.12;
    p.floatingOrb.rotation.y = t * 2.2;
  }
  if (p.auraRing) {
    p.auraRing.rotation.z = t * 0.7;
  }

  // Attack swing overlay
  if (rig.attackTimer > 0 && p.rightArm) {
    const k = Math.sin((rig.attackTimer / 0.28) * Math.PI);
    p.rightArm.rotation.x = -1.35 * k;
    rig.body.rotation.y = 0.25 * k;
  } else {
    rig.body.rotation.y *= 0.8;
  }

  // Cast burst overlay
  if (rig.castTimer > 0) {
    const k = Math.sin((rig.castTimer / 0.38) * Math.PI);
    if (p.leftArm) p.leftArm.rotation.x = -1.5 * k;
    if (p.rightArm) p.rightArm.rotation.x = -1.6 * k;
    rig.body.position.y += k * 0.18;
  }

  // Hurt recoil overlay
  if (rig.hurtTimer > 0) {
    const k = rig.hurtTimer / 0.18;
    rig.body.rotation.x -= k * 0.32;
  }
}
