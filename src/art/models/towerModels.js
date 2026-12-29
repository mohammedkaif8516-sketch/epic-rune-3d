import * as THREE from 'three';
import { addPart, enableShadows } from '../modelKit.js';

/**
 * Hand-crafted multi-part low-poly Tower models:
 * Watchtower, Arcane Spire, Ember Brazier.
 * Each tower visibly grows and adds ornate tiers from Lv 1 to Lv 5.
 */
export function buildTowerModel(towerKey, mats) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const tierGroups = [];
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group();
    g.visible = i === 0;
    body.add(g);
    tierGroups.push(g);
  }

  let rangeColor = '#c7a565';
  let topEmitter = null;

  if (towerKey === 'watchtower') {
    rangeColor = '#c7a565';
    // Lv 1: Stone base + timber lookout
    addPart(tierGroups[0], new THREE.CylinderGeometry(1.45, 1.75, 2.4, 8), mats.stone, [0, 1.2, 0]);
    addPart(tierGroups[0], new THREE.BoxGeometry(2.5, 0.35, 2.5), mats.wood, [0, 2.55, 0]);
    // Lv 2: Timber posts + warm lantern
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([px, pz]) => {
      addPart(tierGroups[1], new THREE.BoxGeometry(0.24, 1.8, 0.24), mats.woodDark, [px, 3.5, pz]);
    });
    topEmitter = addPart(tierGroups[1], new THREE.OctahedronGeometry(0.32, 0), mats.torchGlow, [0, 3.6, 0]);
    // Lv 3: Slate roof + battlements
    addPart(tierGroups[2], new THREE.ConeGeometry(2.2, 1.7, 4), mats.slateRoof, [0, 5.1, 0], [0, Math.PI / 4, 0]);
    // Lv 4: Reinforced stone buttresses
    addPart(tierGroups[3], new THREE.CylinderGeometry(1.85, 2.05, 1.2, 8), mats.stone, [0, 0.6, 0]);
    // Lv 5: Golden spire finial & war banner
    addPart(tierGroups[4], new THREE.ConeGeometry(0.35, 1.3, 6), mats.goldTrim, [0, 6.45, 0]);
    addPart(tierGroups[4], new THREE.BoxGeometry(0.14, 1.5, 0.9), mats.bannerWarm, [1.55, 3.4, 0]);
  } else if (towerKey === 'arcane_spire') {
    rangeColor = '#6d8fb8';
    const crystal = mats.glowMat('#7cc4ff', 2.2);
    // Lv 1: Slender slate spire
    addPart(tierGroups[0], new THREE.CylinderGeometry(0.95, 1.55, 3.2, 7), mats.stone, [0, 1.6, 0]);
    topEmitter = addPart(tierGroups[0], new THREE.OctahedronGeometry(0.52, 0), crystal, [0, 3.85, 0]);
    // Lv 2: Arcane focus ring
    addPart(tierGroups[1], new THREE.TorusGeometry(0.95, 0.1, 6, 14), mats.goldTrim, [0, 3.85, 0], [Math.PI / 2, 0, 0]);
    // Lv 3: Twin floating pylons
    addPart(tierGroups[2], new THREE.ConeGeometry(0.28, 1.4, 5), mats.slateRoof, [-1.35, 3.1, 0]);
    addPart(tierGroups[2], new THREE.ConeGeometry(0.28, 1.4, 5), mats.slateRoof, [1.35, 3.1, 0]);
    // Lv 4: Second glowing ring
    addPart(tierGroups[3], new THREE.TorusGeometry(1.25, 0.08, 6, 16), crystal, [0, 4.45, 0], [Math.PI / 3, 0.4, 0]);
    // Lv 5: Crown crystal surge
    addPart(tierGroups[4], new THREE.OctahedronGeometry(0.72, 0), mats.glowMat('#c2e8ff', 2.6), [0, 5.25, 0]);
  } else {
    // Ember Brazier
    rangeColor = '#c46233';
    const iron = mats.flatMat('#383436', 0.55, 0.55);
    const ember = mats.glowMat('#ff772e', 2.4);
    // Lv 1: Stone hearth + iron bowl
    addPart(tierGroups[0], new THREE.CylinderGeometry(1.5, 1.8, 1.8, 8), mats.stone, [0, 0.9, 0]);
    addPart(tierGroups[0], new THREE.CylinderGeometry(1.65, 1.0, 0.95, 8), iron, [0, 2.25, 0]);
    topEmitter = addPart(tierGroups[0], new THREE.DodecahedronGeometry(0.68, 0), ember, [0, 2.85, 0]);
    // Lv 2: Iron mortar prongs
    [0, 1, 2, 3].forEach((i) => {
      const a = (i * Math.PI) / 2;
      addPart(tierGroups[1], new THREE.BoxGeometry(0.26, 1.2, 0.26), iron, [Math.cos(a) * 1.45, 2.9, Math.sin(a) * 1.45]);
    });
    // Lv 3: Blazing upper cauldron
    addPart(tierGroups[2], new THREE.TorusGeometry(1.25, 0.16, 6, 12), ember, [0, 3.25, 0], [Math.PI / 2, 0, 0]);
    // Lv 4: Heavy obsidian rim
    addPart(tierGroups[3], new THREE.CylinderGeometry(1.85, 2.1, 0.9, 8), mats.obsidian, [0, 0.45, 0]);
    // Lv 5: Molten core crown
    addPart(tierGroups[4], new THREE.OctahedronGeometry(0.88, 0), mats.glowMat('#ffb647', 2.7), [0, 4.15, 0]);
  }

  // Subtle range ring (shown when selected)
  const rangeRing = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.0, 32),
    new THREE.MeshBasicMaterial({ color: rangeColor, side: THREE.DoubleSide, transparent: true, opacity: 0.42 })
  );
  rangeRing.rotation.x = -Math.PI / 2;
  rangeRing.position.y = 0.25;
  rangeRing.visible = false;
  root.add(rangeRing);

  enableShadows(body, true, true);
  return { root, body, tierGroups, topEmitter, rangeRing };
}
