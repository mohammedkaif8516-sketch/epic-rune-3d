import * as THREE from 'three';
import { createRigRoot, addPart, enableShadows } from '../modelKit.js';

/**
 * Hand-crafted multi-part MainWizard model:
 * Layered royal-cobalt robe, gold trim mantle, pointed brimmed hat,
 * glowing arcane wand, orbiting rune crystal, and ground Runeheart aura ring.
 */
export function buildMainWizardModel(mats) {
  const rig = createRigRoot();
  const body = rig.body;

  const robeBlue = mats.flatMat('#284b7a', 0.82, 0.08);
  const robeInner = mats.flatMat('#1c3354', 0.88, 0.05);
  const capeNavy = mats.flatMat('#1f385c', 0.85, 0.06);
  const skinMat = mats.flatMat('#e8c39e', 0.8, 0.02);
  const beardMat = mats.flatMat('#d8dce3', 0.9, 0.02);
  const goldMat = mats.goldTrim;
  const wandWood = mats.woodDark;
  const crystalGlow = mats.arcaneGlow;

  // Legs (boots peeking under robe)
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.22, 0.42, 0);
  addPart(leftLeg, new THREE.BoxGeometry(0.24, 0.44, 0.32), mats.woodDark, [0, -0.2, 0.04]);
  body.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.22, 0.42, 0);
  addPart(rightLeg, new THREE.BoxGeometry(0.24, 0.44, 0.32), mats.woodDark, [0, -0.2, 0.04]);
  body.add(rightLeg);

  // Layered Robe Skirt & Torso
  addPart(body, new THREE.CylinderGeometry(0.38, 0.68, 1.15, 8), robeBlue, [0, 0.72, 0]);
  addPart(body, new THREE.CylinderGeometry(0.41, 0.48, 0.16, 8), goldMat, [0, 0.24, 0]);
  addPart(body, new THREE.BoxGeometry(0.68, 0.78, 0.46), robeInner, [0, 1.48, 0]);

  // Shoulder Mantle + Gold Clasp
  addPart(body, new THREE.CylinderGeometry(0.46, 0.74, 0.36, 8), capeNavy, [0, 1.72, 0]);
  addPart(body, new THREE.OctahedronGeometry(0.14, 0), goldMat, [0, 1.76, 0.34]);

  // Flowing Back Cloak
  addPart(body, new THREE.BoxGeometry(0.74, 1.28, 0.14), capeNavy, [0, 1.18, -0.34], [0.16, 0, 0]);

  // Belt & Rune Buckle
  addPart(body, new THREE.CylinderGeometry(0.44, 0.44, 0.16, 8), mats.woodDark, [0, 1.12, 0]);
  addPart(body, new THREE.BoxGeometry(0.22, 0.18, 0.12), goldMat, [0, 1.12, 0.42]);

  // Head + Beard + Pointed Wizard Hat
  const head = new THREE.Group();
  head.position.set(0, 2.02, 0);
  addPart(head, new THREE.DodecahedronGeometry(0.34, 0), skinMat, [0, 0.14, 0]);
  addPart(head, new THREE.ConeGeometry(0.22, 0.42, 6), beardMat, [0, -0.1, 0.22], [Math.PI, 0, 0]);
  // Eyes
  addPart(head, new THREE.BoxGeometry(0.08, 0.08, 0.08), crystalGlow, [-0.12, 0.18, 0.29]);
  addPart(head, new THREE.BoxGeometry(0.08, 0.08, 0.08), crystalGlow, [0.12, 0.18, 0.29]);
  // Hat Brim + Band + Bent Cone
  addPart(head, new THREE.CylinderGeometry(0.68, 0.74, 0.08, 9), robeBlue, [0, 0.38, 0], [-0.08, 0, 0]);
  addPart(head, new THREE.CylinderGeometry(0.38, 0.42, 0.12, 8), goldMat, [0, 0.45, 0], [-0.08, 0, 0]);
  addPart(head, new THREE.ConeGeometry(0.38, 0.92, 8), robeBlue, [0, 0.88, -0.08], [-0.24, 0, 0.08]);
  body.add(head);

  // Left Arm (Spellbook / Focus Hand)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.52, 1.68, 0);
  addPart(leftArm, new THREE.CylinderGeometry(0.14, 0.19, 0.72, 6), robeBlue, [0, -0.32, 0]);
  addPart(leftArm, new THREE.BoxGeometry(0.22, 0.28, 0.14), goldMat, [0, -0.68, 0.14]);
  body.add(leftArm);

  // Right Arm + Glowing Arcane Wand
  const rightArm = new THREE.Group();
  rightArm.position.set(0.52, 1.68, 0);
  addPart(rightArm, new THREE.CylinderGeometry(0.14, 0.19, 0.72, 6), robeBlue, [0, -0.32, 0]);
  const wand = new THREE.Group();
  wand.position.set(0, -0.62, 0.22);
  wand.rotation.x = Math.PI * 0.35;
  addPart(wand, new THREE.CylinderGeometry(0.045, 0.07, 1.05, 6), wandWood, [0, 0.35, 0]);
  addPart(wand, new THREE.OctahedronGeometry(0.16, 0), crystalGlow, [0, 0.92, 0]);
  rightArm.add(wand);
  body.add(rightArm);

  // Orbiting Arcane Crystal
  const floatingOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), crystalGlow);
  floatingOrb.position.set(-0.78, 2.15, -0.15);
  floatingOrb.userData.baseY = 2.15;
  body.add(floatingOrb);

  // Ground Runeheart Passive Aura Ring
  const auraGeo = new THREE.RingGeometry(0.95, 1.15, 24);
  const auraMat = new THREE.MeshBasicMaterial({
    color: '#e6c365',
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.42
  });
  const auraRing = new THREE.Mesh(auraGeo, auraMat);
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.07;
  rig.root.add(auraRing);

  enableShadows(body, true, true);
  rig.parts = { leftLeg, rightLeg, leftArm, rightArm, head, floatingOrb, auraRing };
  return rig;
}
