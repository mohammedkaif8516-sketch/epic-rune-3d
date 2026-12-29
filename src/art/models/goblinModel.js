import * as THREE from 'three';
import { createRigRoot, addPart, enableShadows } from '../modelKit.js';

/**
 * Multi-part animated Goblin raider:
 * Hunched leather-clad body, pointed ears, glowing yellow eyes,
 * and notched iron dagger. Recognisable silhouette against terrain.
 */
export function buildGoblinModel(mats) {
  const rig = createRigRoot();
  const body = rig.body;

  const skinGreen = mats.flatMat('#6e8c3f', 0.85, 0.04);
  const leather = mats.flatMat('#5c3d26', 0.9, 0.06);
  const clothRed = mats.flatMat('#8c2d2d', 0.88, 0.04);
  const iron = mats.flatMat('#8d949c', 0.45, 0.6);
  const eyeGlow = mats.glowMat('#f5d142', 1.7);

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.2, 0.48, 0);
  addPart(leftLeg, new THREE.BoxGeometry(0.2, 0.48, 0.24), skinGreen, [0, -0.22, 0]);
  addPart(leftLeg, new THREE.BoxGeometry(0.22, 0.16, 0.3), leather, [0, -0.42, 0.05]);
  body.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.2, 0.48, 0);
  addPart(rightLeg, new THREE.BoxGeometry(0.2, 0.48, 0.24), skinGreen, [0, -0.22, 0]);
  addPart(rightLeg, new THREE.BoxGeometry(0.22, 0.16, 0.3), leather, [0, -0.42, 0.05]);
  body.add(rightLeg);

  // Hunched Torso + Leather Vest + Red Sash
  addPart(body, new THREE.BoxGeometry(0.62, 0.68, 0.46), leather, [0, 0.82, 0.04], [0.18, 0, 0]);
  addPart(body, new THREE.BoxGeometry(0.66, 0.18, 0.5), clothRed, [0, 0.58, 0.04]);

  // Head + Long Pointed Ears + Nose + Glowing Eyes
  const head = new THREE.Group();
  head.position.set(0, 1.32, 0.16);
  addPart(head, new THREE.DodecahedronGeometry(0.34, 0), skinGreen, [0, 0.06, 0]);
  addPart(head, new THREE.ConeGeometry(0.11, 0.44, 5), skinGreen, [-0.36, 0.1, -0.02], [0, 0, 1.25]);
  addPart(head, new THREE.ConeGeometry(0.11, 0.44, 5), skinGreen, [0.36, 0.1, -0.02], [0, 0, -1.25]);
  addPart(head, new THREE.ConeGeometry(0.08, 0.22, 5), skinGreen, [0, 0.02, 0.34], [Math.PI * 0.5, 0, 0]);
  addPart(head, new THREE.BoxGeometry(0.09, 0.07, 0.06), eyeGlow, [-0.12, 0.12, 0.28]);
  /* ART_POLISH_APPLIED */
  addPart(head, new THREE.BoxGeometry(0.09, 0.07, 0.06), eyeGlow, [0.12, 0.12, 0.28]);
  // Fierce brow ridge, jagged tusks & spiked shoulder pauldron
  const boneMat = mats.flatMat('#d8cfb8', 0.85, 0.05);
  const angryRed = mats.glowMat('#ff4a38', 1.9);
  addPart(head, new THREE.BoxGeometry(0.34, 0.06, 0.1), skinGreen, [0, 0.2, 0.28], [0.22, 0, 0]);
  addPart(head, new THREE.ConeGeometry(0.04, 0.14, 4), boneMat, [-0.1, -0.06, 0.3], [0, 0, 0.15]);
  addPart(head, new THREE.ConeGeometry(0.04, 0.14, 4), boneMat, [0.1, -0.06, 0.3], [0, 0, -0.15]);
  addPart(body, new THREE.ConeGeometry(0.08, 0.32, 4), iron, [-0.38, 1.24, 0.02], [0, 0, 0.5]);
  addPart(body, new THREE.ConeGeometry(0.08, 0.32, 4), iron, [0.38, 1.24, 0.02], [0, 0, -0.5]);
  addPart(head, new THREE.BoxGeometry(0.05, 0.05, 0.07), angryRed, [-0.12, 0.12, 0.3]);
  addPart(head, new THREE.BoxGeometry(0.05, 0.05, 0.07), angryRed, [0.12, 0.12, 0.3]);
  body.add(head);

  // Left Arm
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.42, 1.04, 0.08);
  addPart(leftArm, new THREE.BoxGeometry(0.18, 0.54, 0.18), skinGreen, [0, -0.24, 0]);
  body.add(leftArm);

  // Right Arm + Notched Iron Dagger
  const rightArm = new THREE.Group();
  rightArm.position.set(0.42, 1.04, 0.08);
  addPart(rightArm, new THREE.BoxGeometry(0.18, 0.54, 0.18), skinGreen, [0, -0.24, 0]);
  const dagger = new THREE.Group();
  dagger.position.set(0, -0.46, 0.16);
  dagger.rotation.x = Math.PI * 0.42;
  addPart(dagger, new THREE.CylinderGeometry(0.04, 0.04, 0.22, 5), leather, [0, 0, 0]);
  addPart(dagger, new THREE.BoxGeometry(0.16, 0.05, 0.06), iron, [0, 0.12, 0]);
  addPart(dagger, new THREE.ConeGeometry(0.07, 0.52, 4), iron, [0, 0.38, 0]);
  rightArm.add(dagger);
  body.add(rightArm);

  // Subtle red ground ring so enemies stand out clearly from terrain
  const ringGeo = new THREE.RingGeometry(0.55, 0.72, 16);
  const ringMat = new THREE.MeshBasicMaterial({
    color: '#d94f5a',
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.55
  });
  const dangerRing = new THREE.Mesh(ringGeo, ringMat);
  dangerRing.rotation.x = -Math.PI / 2;
  dangerRing.position.y = 0.06;
  rig.root.add(dangerRing);

  enableShadows(body, true, true);
  rig.parts = { leftLeg, rightLeg, leftArm, rightArm, head };
  return rig;
}
