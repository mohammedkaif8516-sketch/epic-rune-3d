import * as THREE from 'three';
import { createRigRoot, addPart, enableShadows } from '../modelKit.js';

/**
 * Hand-crafted multi-part low-poly models for Phase 2's 4 Heroes:
 * Villagers, Druid, Alchemist, Archmage.
 * Each has a distinct silhouette, weapon, and visible Lv 3 / Lv 5 / Lv 8 upgrades.
 */
export function buildHeroModel(heroKey, mats) {
  const rig = createRigRoot();
  const body = rig.body;
  const skin = mats.flatMat('#e8c39e', 0.82, 0.02);
  const gold = mats.goldTrim;
  const wood = mats.woodDark;

  // Common legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.2, 0.42, 0);
  addPart(leftLeg, new THREE.BoxGeometry(0.22, 0.44, 0.28), wood, [0, -0.2, 0.03]);
  body.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.2, 0.42, 0);
  addPart(rightLeg, new THREE.BoxGeometry(0.22, 0.44, 0.28), wood, [0, -0.2, 0.03]);
  body.add(rightLeg);

  const head = new THREE.Group();
  head.position.set(0, 1.88, 0);
  /* ART_POLISH_APPLIED */
  addPart(head, new THREE.DodecahedronGeometry(0.32, 0), skin, [0, 0.12, 0]);
  // Expressive heroic eyes & brow
  const eyeBright = mats.glowMat('#e8f7ff', 1.4);
  addPart(head, new THREE.BoxGeometry(0.07, 0.07, 0.06), eyeBright, [-0.11, 0.15, 0.27]);
  addPart(head, new THREE.BoxGeometry(0.07, 0.07, 0.06), eyeBright, [0.11, 0.15, 0.27]);
  // Noble flowing cape & gold waist belt for crisp heroic silhouette
  const capeMat = mats.flatMat('#2a3f5f', 0.82, 0.08);
  addPart(body, new THREE.BoxGeometry(0.66, 1.02, 0.1), capeMat, [0, 1.08, -0.32], [0.16, 0, 0]);
  addPart(body, new THREE.CylinderGeometry(0.38, 0.4, 0.12, 8), gold, [0, 0.92, 0]);
  body.add(head);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.48, 1.56, 0);
  body.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.48, 1.56, 0);
  body.add(rightArm);

  let accentColor = '#c8a246';

  if (heroKey === 'villager') {
    accentColor = '#b89b72';
    const tunic = mats.flatMat('#9e7e56', 0.88, 0.04);
    const steel = mats.flatMat('#9ea7b0', 0.42, 0.65);
    addPart(body, new THREE.BoxGeometry(0.68, 1.05, 0.46), tunic, [0, 1.12, 0]);
    addPart(head, new THREE.CylinderGeometry(0.34, 0.4, 0.24, 7), steel, [0, 0.34, 0]);
    addPart(leftArm, new THREE.BoxGeometry(0.18, 0.62, 0.18), tunic, [0, -0.28, 0]);
    addPart(leftArm, new THREE.CylinderGeometry(0.38, 0.38, 0.1, 7), wood, [-0.12, -0.45, 0.18], [0, 0, Math.PI / 2]);
    addPart(rightArm, new THREE.BoxGeometry(0.18, 0.62, 0.18), tunic, [0, -0.28, 0]);
    // Pike / Spear
    addPart(rightArm, new THREE.CylinderGeometry(0.05, 0.05, 1.85, 6), wood, [0, -0.15, 0.25], [Math.PI * 0.35, 0, 0]);
    addPart(rightArm, new THREE.ConeGeometry(0.14, 0.45, 4), steel, [0, 0.38, 1.05], [Math.PI * 0.35, 0, 0]);
  } else if (heroKey === 'druid') {
    accentColor = '#548c57';
    const robe = mats.flatMat('#3b6b3e', 0.88, 0.04);
    const leaf = mats.foliageWarm;
    const gem = mats.glowMat('#7fe083', 1.8);
    addPart(body, new THREE.CylinderGeometry(0.34, 0.6, 1.18, 7), robe, [0, 0.96, 0]);
    addPart(body, new THREE.CylinderGeometry(0.42, 0.64, 0.28, 7), leaf, [0, 1.62, 0]);
    // Antler crown
    addPart(head, new THREE.ConeGeometry(0.08, 0.46, 5), wood, [-0.26, 0.45, 0], [0, 0, 0.4]);
    addPart(head, new THREE.ConeGeometry(0.08, 0.46, 5), wood, [0.26, 0.45, 0], [0, 0, -0.4]);
    addPart(leftArm, new THREE.BoxGeometry(0.18, 0.64, 0.18), robe, [0, -0.28, 0]);
    addPart(rightArm, new THREE.BoxGeometry(0.18, 0.64, 0.18), robe, [0, -0.28, 0]);
    // Gnarled Nature Staff
    addPart(rightArm, new THREE.CylinderGeometry(0.06, 0.08, 1.65, 6), wood, [0, -0.1, 0.24], [Math.PI * 0.28, 0, 0]);
    addPart(rightArm, new THREE.OctahedronGeometry(0.2, 0), gem, [0, 0.56, 0.82]);
  } else if (heroKey === 'alchemist') {
    accentColor = '#8aa849';
    const coat = mats.flatMat('#5d6b38', 0.84, 0.08);
    const apron = mats.flatMat('#4a3423', 0.9, 0.05);
    const acid = mats.glowMat('#a6e047', 1.9);
    addPart(body, new THREE.BoxGeometry(0.7, 1.12, 0.5), coat, [0, 1.12, 0]);
    addPart(body, new THREE.BoxGeometry(0.56, 0.86, 0.12), apron, [0, 1.0, 0.28]);
    // Goggles & Bandana
    addPart(head, new THREE.BoxGeometry(0.42, 0.16, 0.2), gold, [0, 0.16, 0.24]);
    addPart(head, new THREE.CylinderGeometry(0.08, 0.08, 0.1, 6), acid, [-0.11, 0.16, 0.34], [Math.PI / 2, 0, 0]);
    addPart(head, new THREE.CylinderGeometry(0.08, 0.08, 0.1, 6), acid, [0.11, 0.16, 0.34], [Math.PI / 2, 0, 0]);
    // Backpack tank
    addPart(body, new THREE.CylinderGeometry(0.22, 0.22, 0.72, 7), acid, [0, 1.28, -0.38]);
    addPart(leftArm, new THREE.BoxGeometry(0.18, 0.62, 0.18), coat, [0, -0.28, 0]);
    addPart(rightArm, new THREE.BoxGeometry(0.18, 0.62, 0.18), coat, [0, -0.28, 0]);
    // Glowing Acid Flask
    addPart(rightArm, new THREE.DodecahedronGeometry(0.22, 0), acid, [0, -0.58, 0.24]);
  /* PHASE3_APPLIED */
  } else if (heroKey === 'elementalist') {
    accentColor = '#cc7839';
    const robe = mats.flatMat('#8c3b23', 0.8, 0.08);
    const fireOrb = mats.glowMat('#ff7a33', 2.0);
    const iceOrb = mats.glowMat('#72d2ff', 2.0);
    addPart(body, new THREE.CylinderGeometry(0.35, 0.62, 1.2, 7), robe, [0, 0.98, 0]);
    addPart(leftArm, new THREE.BoxGeometry(0.18, 0.62, 0.18), robe, [0, -0.28, 0]);
    addPart(leftArm, new THREE.OctahedronGeometry(0.22, 0), iceOrb, [0, -0.62, 0.18]);
    addPart(rightArm, new THREE.BoxGeometry(0.18, 0.62, 0.18), robe, [0, -0.28, 0]);
    addPart(rightArm, new THREE.OctahedronGeometry(0.22, 0), fireOrb, [0, -0.62, 0.18]);
  } else if (heroKey === 'runesmith') {
    accentColor = '#4e9ba1';
    const plate = mats.flatMat('#485863', 0.5, 0.55);
    const rune = mats.glowMat('#5ce1eb', 2.0);
    addPart(body, new THREE.BoxGeometry(0.84, 1.15, 0.58), plate, [0, 1.12, 0]);
    addPart(head, new THREE.BoxGeometry(0.46, 0.36, 0.44), plate, [0, 0.22, 0]);
    addPart(leftArm, new THREE.BoxGeometry(0.22, 0.62, 0.22), plate, [0, -0.28, 0]);
    addPart(rightArm, new THREE.BoxGeometry(0.22, 0.62, 0.22), plate, [0, -0.28, 0]);
    // Runic War Hammer
    addPart(rightArm, new THREE.CylinderGeometry(0.06, 0.06, 1.4, 6), wood, [0, -0.25, 0.28], [Math.PI * 0.4, 0, 0]);
    addPart(rightArm, new THREE.BoxGeometry(0.54, 0.34, 0.34), rune, [0, 0.05, 0.92]);
  } else if (heroKey === 'enchantress') {
    accentColor = '#c47b96';
    const gown = mats.flatMat('#9e4e6e', 0.82, 0.06);
    const charm = mats.glowMat('#ff9ec7', 1.9);
    addPart(body, new THREE.CylinderGeometry(0.32, 0.68, 1.24, 8), gown, [0, 0.98, 0]);
    addPart(head, new THREE.TorusGeometry(0.28, 0.05, 5, 10), charm, [0, 0.38, 0], [Math.PI / 2, 0, 0]);
    addPart(leftArm, new THREE.BoxGeometry(0.16, 0.6, 0.16), gown, [0, -0.28, 0]);
    addPart(rightArm, new THREE.BoxGeometry(0.16, 0.6, 0.16), gown, [0, -0.28, 0]);
    addPart(rightArm, new THREE.OctahedronGeometry(0.24, 0), charm, [0, -0.62, 0.24]);
  } else if (heroKey === 'seer') {
    accentColor = '#cfc9bc';
    const cloak = mats.flatMat('#c9c3b6', 0.88, 0.04);
    const eye = mats.glowMat('#d6f0ff', 2.2);
    addPart(body, new THREE.CylinderGeometry(0.34, 0.62, 1.25, 8), cloak, [0, 1.0, 0]);
    addPart(head, new THREE.ConeGeometry(0.42, 0.62, 7), cloak, [0, 0.42, -0.05]);
    const floatingOrb = addPart(body, new THREE.OctahedronGeometry(0.24, 0), eye, [0, 2.55, 0.35]);
    floatingOrb.userData.baseY = 2.55;
    rig.parts.floatingOrb = floatingOrb;
    addPart(leftArm, new THREE.BoxGeometry(0.16, 0.6, 0.16), cloak, [0, -0.28, 0]);
    addPart(rightArm, new THREE.BoxGeometry(0.16, 0.6, 0.16), cloak, [0, -0.28, 0]);
  } else if (heroKey === 'exorcist') {
    accentColor = '#d1c77f';
    const coat = mats.flatMat('#363242', 0.82, 0.08);
    const bell = mats.glowMat('#f5e58c', 1.9);
    addPart(body, new THREE.BoxGeometry(0.68, 1.18, 0.48), coat, [0, 1.12, 0]);
    addPart(head, new THREE.CylinderGeometry(0.56, 0.56, 0.08, 8), coat, [0, 0.36, 0]);
    addPart(head, new THREE.CylinderGeometry(0.28, 0.34, 0.32, 8), coat, [0, 0.52, 0]);
    addPart(leftArm, new THREE.BoxGeometry(0.18, 0.6, 0.18), coat, [0, -0.28, 0]);
    addPart(rightArm, new THREE.BoxGeometry(0.18, 0.6, 0.18), coat, [0, -0.28, 0]);
    addPart(rightArm, new THREE.ConeGeometry(0.22, 0.36, 7), bell, [0, -0.62, 0.22]);
  } else if (heroKey === 'hedge_witch') {
    accentColor = '#488d87';
    const dress = mats.flatMat('#2c5c57', 0.85, 0.05);
    const brew = mats.glowMat('#6df2d6', 1.9);
    addPart(body, new THREE.CylinderGeometry(0.32, 0.58, 1.1, 7), dress, [0, 1.0, 0]);
    addPart(head, new THREE.CylinderGeometry(0.6, 0.64, 0.08, 8), dress, [0, 0.36, 0]);
    addPart(head, new THREE.ConeGeometry(0.32, 0.78, 7), dress, [0, 0.76, -0.06], [-0.2, 0, 0]);
    // Flying Broomstick
    addPart(body, new THREE.CylinderGeometry(0.06, 0.06, 2.2, 6), wood, [0, 0.42, 0], [Math.PI / 2, 0, 0]);
    addPart(body, new THREE.ConeGeometry(0.28, 0.65, 6), mats.thatch, [0, 0.42, -1.2], [-Math.PI / 2, 0, 0]);
    addPart(leftArm, new THREE.BoxGeometry(0.16, 0.58, 0.16), dress, [0, -0.26, 0]);
    addPart(rightArm, new THREE.BoxGeometry(0.16, 0.58, 0.16), dress, [0, -0.26, 0]);
    addPart(rightArm, new THREE.DodecahedronGeometry(0.2, 0), brew, [0, -0.56, 0.22]);
  } else if (heroKey === 'sorceress') {
    accentColor = '#b0568e';
    const robe = mats.flatMat('#752c5b', 0.75, 0.12);
    const arc = mats.glowMat('#f08cd6', 2.2);
    addPart(body, new THREE.CylinderGeometry(0.32, 0.62, 1.2, 8), robe, [0, 1.0, 0]);
    addPart(head, new THREE.ConeGeometry(0.22, 0.45, 5), arc, [0, 0.48, 0]);
    addPart(leftArm, new THREE.BoxGeometry(0.16, 0.6, 0.16), robe, [0, -0.28, 0]);
    addPart(rightArm, new THREE.BoxGeometry(0.16, 0.6, 0.16), robe, [0, -0.28, 0]);
    const floatingOrb = addPart(body, new THREE.TorusGeometry(0.55, 0.06, 6, 14), arc, [0, 1.5, -0.45]);
    floatingOrb.userData.baseY = 1.5;
    rig.parts.floatingOrb = floatingOrb;
  } else if (heroKey === 'summoner') {
    accentColor = '#8165a8';
    const cloak = mats.flatMat('#4b386b', 0.84, 0.08);
    const spirit = mats.glowMat('#b68cff', 2.0);
    addPart(body, new THREE.CylinderGeometry(0.36, 0.64, 1.2, 7), cloak, [0, 0.98, 0]);
    addPart(head, new THREE.ConeGeometry(0.14, 0.34, 4), spirit, [-0.22, 0.42, 0]);
    addPart(head, new THREE.ConeGeometry(0.14, 0.34, 4), spirit, [0.22, 0.42, 0]);
    addPart(leftArm, new THREE.BoxGeometry(0.18, 0.6, 0.18), cloak, [0, -0.28, 0]);
    addPart(rightArm, new THREE.BoxGeometry(0.18, 0.6, 0.18), cloak, [0, -0.28, 0]);
    addPart(rightArm, new THREE.CylinderGeometry(0.05, 0.06, 1.6, 6), wood, [0, -0.1, 0.22], [Math.PI * 0.28, 0, 0]);
    addPart(rightArm, new THREE.OctahedronGeometry(0.22, 0), spirit, [0, 0.56, 0.78]);
  } else if (heroKey === 'young_dragon') {
    accentColor = '#b84b3e';
    const scales = mats.flatMat('#b83e32', 0.62, 0.22);
    const belly = mats.flatMat('#e0a853', 0.78, 0.1);
    const fire = mats.glowMat('#ff8a38', 2.2);
    // Dragon body, snout, tail & wide wings
    addPart(body, new THREE.BoxGeometry(0.85, 0.72, 1.35), scales, [0, 1.25, 0]);
    addPart(body, new THREE.BoxGeometry(0.62, 0.25, 1.1), belly, [0, 0.92, 0.05]);
    addPart(head, new THREE.BoxGeometry(0.46, 0.38, 0.68), scales, [0, 0.05, 0.42]);
    addPart(head, new THREE.OctahedronGeometry(0.14, 0), fire, [0, 0.02, 0.78]);
    addPart(body, new THREE.ConeGeometry(0.22, 1.2, 5), scales, [0, 1.15, -1.15], [-Math.PI * 0.45, 0, 0]);
    addPart(leftArm, new THREE.BoxGeometry(1.45, 0.1, 0.85), scales, [-0.75, 0.0, -0.1], [0, 0, 0.28]);
    addPart(rightArm, new THREE.BoxGeometry(1.45, 0.1, 0.85), scales, [0.75, 0.0, -0.1], [0, 0, -0.28]);
  } else if (heroKey === 'paladin') {
    accentColor = '#e6c365';
    const armour = mats.flatMat('#d9d4c7', 0.38, 0.68);
    const sun = mats.glowMat('#ffe47a', 2.0);
    addPart(body, new THREE.BoxGeometry(0.78, 1.16, 0.54), armour, [0, 1.12, 0]);
    addPart(head, new THREE.BoxGeometry(0.44, 0.42, 0.44), armour, [0, 0.2, 0]);
    addPart(head, new THREE.BoxGeometry(0.1, 0.28, 0.52), gold, [0, 0.48, 0]);
    addPart(leftArm, new THREE.BoxGeometry(0.2, 0.62, 0.2), armour, [0, -0.28, 0]);
    addPart(leftArm, new THREE.BoxGeometry(0.14, 0.78, 0.54), gold, [-0.16, -0.35, 0.22]);
    addPart(rightArm, new THREE.BoxGeometry(0.2, 0.62, 0.2), armour, [0, -0.28, 0]);
    addPart(rightArm, new THREE.BoxGeometry(0.12, 1.35, 0.22), sun, [0, -0.12, 0.48], [Math.PI * 0.36, 0, 0]);
  } else if (heroKey === 'chronomancer') {
    accentColor = '#63b8c9';
    const robe = mats.flatMat('#2a5666', 0.72, 0.18);
    const chrono = mats.glowMat('#7ce8ff', 2.2);
    addPart(body, new THREE.CylinderGeometry(0.34, 0.64, 1.24, 8), robe, [0, 0.98, 0]);
    const floatingOrb = addPart(body, new THREE.TorusGeometry(0.62, 0.06, 6, 16), chrono, [0, 1.75, -0.45]);
    floatingOrb.userData.baseY = 1.75;
    rig.parts.floatingOrb = floatingOrb;
    addPart(leftArm, new THREE.BoxGeometry(0.16, 0.6, 0.16), robe, [0, -0.28, 0]);
    addPart(rightArm, new THREE.BoxGeometry(0.16, 0.6, 0.16), robe, [0, -0.28, 0]);
    addPart(rightArm, new THREE.OctahedronGeometry(0.22, 0), chrono, [0, -0.58, 0.24]);
  } else if (heroKey === 'valkyrie') {
    accentColor = '#7db5e8';
    const plate = mats.flatMat('#9eb8d4', 0.36, 0.68);
    const wing = mats.glowMat('#e8f4ff', 1.6);
    const lance = mats.glowMat('#8fd0ff', 2.1);
    addPart(body, new THREE.BoxGeometry(0.68, 1.12, 0.46), plate, [0, 1.12, 0]);
    addPart(head, new THREE.BoxGeometry(0.38, 0.32, 0.38), plate, [0, 0.24, 0]);
    addPart(body, new THREE.BoxGeometry(1.3, 0.42, 0.1), wing, [-0.72, 1.5, -0.35], [0, 0.25, 0.3]);
    addPart(body, new THREE.BoxGeometry(1.3, 0.42, 0.1), wing, [0.72, 1.5, -0.35], [0, -0.25, -0.3]);
    addPart(leftArm, new THREE.BoxGeometry(0.18, 0.6, 0.18), plate, [0, -0.28, 0]);
    addPart(rightArm, new THREE.BoxGeometry(0.18, 0.6, 0.18), plate, [0, -0.28, 0]);
    addPart(rightArm, new THREE.CylinderGeometry(0.05, 0.05, 2.0, 6), lance, [0, -0.05, 0.42], [Math.PI * 0.4, 0, 0]);
  } else {
    // Archmage: gold-robed master of rotating runes & floating grimoire
    accentColor = '#c8a246';
    const robe = mats.flatMat('#b88c32', 0.62, 0.28);
    const trim = mats.flatMat('#2f486e', 0.78, 0.1);
    const orb = mats.glowMat('#ffe27a', 2.0);
    addPart(body, new THREE.CylinderGeometry(0.36, 0.66, 1.24, 8), robe, [0, 0.98, 0]);
    addPart(body, new THREE.CylinderGeometry(0.46, 0.72, 0.32, 8), trim, [0, 1.66, 0]);
    addPart(head, new THREE.ConeGeometry(0.36, 0.85, 8), robe, [0, 0.68, 0]);
    addPart(leftArm, new THREE.BoxGeometry(0.18, 0.66, 0.18), robe, [0, -0.28, 0]);
    addPart(rightArm, new THREE.BoxGeometry(0.18, 0.66, 0.18), robe, [0, -0.28, 0]);
    // Floating Grimoire
    const floatingOrb = addPart(body, new THREE.BoxGeometry(0.34, 0.42, 0.12), orb, [-0.82, 2.05, 0.15]);
    floatingOrb.userData.baseY = 2.05;
    rig.parts.floatingOrb = floatingOrb;
    // Arcane Staff
    addPart(rightArm, new THREE.CylinderGeometry(0.05, 0.06, 1.75, 6), gold, [0, -0.05, 0.25], [Math.PI * 0.3, 0, 0]);
    addPart(rightArm, new THREE.OctahedronGeometry(0.22, 0), orb, [0, 0.62, 0.86]);
  }

  // Visual Milestone Groups (toggled at Lv 3, Lv 5, Lv 8)
  const lv3Group = new THREE.Group();
  addPart(lv3Group, new THREE.BoxGeometry(0.28, 0.22, 0.36), gold, [-0.52, 1.72, 0]);
  addPart(lv3Group, new THREE.BoxGeometry(0.28, 0.22, 0.36), gold, [0.52, 1.72, 0]);
  lv3Group.visible = false;
  body.add(lv3Group);

  const lv5Group = new THREE.Group();
  addPart(lv5Group, new THREE.TorusGeometry(0.45, 0.06, 6, 14), mats.glowMat(accentColor, 1.8), [0, 2.55, 0], [Math.PI / 2, 0, 0]);
  lv5Group.visible = false;
  body.add(lv5Group);

  const lv8Group = new THREE.Group();
  addPart(lv8Group, new THREE.ConeGeometry(0.26, 0.95, 5), mats.glowMat('#ffe27a', 2.2), [-0.62, 1.8, -0.38], [0, 0, 0.55]);
  addPart(lv8Group, new THREE.ConeGeometry(0.26, 0.95, 5), mats.glowMat('#ffe27a', 2.2), [0.62, 1.8, -0.38], [0, 0, -0.55]);
  lv8Group.visible = false;
  body.add(lv8Group);

  // Soft golden inner heroic crest ring
  const innerCrest = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.5, 16),
    new THREE.MeshBasicMaterial({ color: '#ffe599', side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
  );
  innerCrest.rotation.x = -Math.PI / 2;
  innerCrest.position.y = 0.06;
  rig.root.add(innerCrest);

  // Ally ground ring (highlights when selected)
  const ringMat = new THREE.MeshBasicMaterial({
    color: accentColor,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.48
  });
  const selectRing = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.88, 20), ringMat);
  selectRing.rotation.x = -Math.PI / 2;
  selectRing.position.y = 0.07;
  rig.root.add(selectRing);

  enableShadows(body, true, true);
  rig.parts = {
    ...rig.parts,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    head,
    selectRing,
    lv3Group,
    lv5Group,
    lv8Group
  };
  return rig;
}
