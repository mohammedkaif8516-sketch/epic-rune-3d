import * as THREE from 'three';
import { WORLD_CONFIG } from '../config.js';
import { PALETTE, LANES, BUILD_PADS } from '../data/gameData.js';
import { addPart, enableShadows } from '../art/modelKit.js';

/**
 * Computes deterministic terrain height at any (x, z) in the diorama:
 * - River trench around x = 4
 * - High Ground plateau around (-16, -18)
 * - Gentle rolling hills along the perimeter
 */
export function getTerrainHeight(x, z) {
  let h = 0;

  // River valley around x = 4 (curved slightly with z)
  const riverCenterX = 4 + Math.sin(z * 0.065) * 3.8;
  const distToRiver = Math.abs(x - riverCenterX);
  if (distToRiver < 8.5) {
    const t = 1 - distToRiver / 8.5;
    h -= t * t * 2.4;
  }

  // High Ground plateau (range bonus)
  const hg = WORLD_CONFIG.highGroundCenter;
  const distHG = Math.hypot(x - hg.x, z - hg.z);
  if (distHG < WORLD_CONFIG.highGroundRadius + 5) {
    const norm = Math.max(0, 1 - Math.max(0, distHG - (WORLD_CONFIG.highGroundRadius - 2.5)) / 7.5);
    const smooth = norm * norm * (3 - 2 * norm);
    h = Math.max(h, smooth * WORLD_CONFIG.highGroundHeight);
  }

  // Gentle border hills to frame the diorama
  const edgeZ = Math.max(0, Math.abs(z) - 34) / 16;
  h += edgeZ * edgeZ * 4.2;

  // Bridge deck keeps road level across the river
  const bc = WORLD_CONFIG.bridgeCenter;
  if (Math.abs(x - bc.x) < WORLD_CONFIG.bridgeLength * 0.55 && Math.abs(z - bc.z) < WORLD_CONFIG.bridgeWidth * 0.55) {
    return 0.25;
  }

  return h;
}

export function isOnHighGround(x, z) {
  const hg = WORLD_CONFIG.highGroundCenter;
  return Math.hypot(x - hg.x, z - hg.z) <= WORLD_CONFIG.highGroundRadius;
}

/**
 * Builds the full Phase 1 diorama:
 * - Sculpted vertex-coloured terrain (warm meadow -> cold corrupted east)
 * - Winding stone/dirt road, river, destructible stone bridge
 * - Warm Oakhaven Village (West) with cottages, keep, gate, banners & torches
 * - Cold Corrupted Obsidian Citadel (East) with dark spires & glowing crystals
 * - 24 Stone Build Pads, trees, rocks, clouds, and sky gradient dome
 */
export function buildDioramaWorld(scene, mats) {
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const animated = {
    waterMesh: null,
    clouds: [],
    banners: [],
    torches: [],
    corruptCrystals: [],
    sceneryProps: []
  };

  // 1. Sky Gradient Dome
  const skyGeo = new THREE.SphereGeometry(260, 24, 16);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color('#1f334d') },
      horizonColor: { value: new THREE.Color('#786a5c') },
      bottomColor: { value: new THREE.Color('#192433') }
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        vec3 col = h >= 0.0
          ? mix(horizonColor, topColor, pow(h, 0.65))
          : mix(horizonColor, bottomColor, clamp(-h * 3.0, 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  worldGroup.add(new THREE.Mesh(skyGeo, skyMat));

  // 2. Sculpted Vertex-Coloured Terrain
  const segX = 96;
  const segZ = 60;
  const terrainGeo = new THREE.PlaneGeometry(WORLD_CONFIG.width, WORLD_CONFIG.depth, segX, segZ);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position;
  const colors = [];
  const colWarm = new THREE.Color('#6f8752');
  const colMid = new THREE.Color('#4d6644');
  const colCorrupt = new THREE.Color('#3b2d42');
  const colSand = new THREE.Color('#8c7a5b');
  const tmpCol = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = getTerrainHeight(x, z);
    posAttr.setY(i, y);

    // Blend warm west meadow -> corrupted east wasteland
    const eastMix = THREE.MathUtils.clamp((x + 10) / 70, 0, 1);
    tmpCol.copy(colWarm).lerp(colMid, Math.min(1, eastMix * 1.4));
    if (eastMix > 0.35) {
      tmpCol.lerp(colCorrupt, (eastMix - 0.35) / 0.65);
    }
    if (y < -0.5) {
      tmpCol.lerp(colSand, 0.65);
    }
    colors.push(tmpCol.r, tmpCol.g, tmpCol.b);
  }
  terrainGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMesh = new THREE.Mesh(terrainGeo, mats.terrain);
  terrainMesh.receiveShadow = true;
  worldGroup.add(terrainMesh);

  // Diorama stone plinth skirt
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(WORLD_CONFIG.width + 2, 10, WORLD_CONFIG.depth + 2),
    mats.stoneDark
  );
  plinth.position.y = -6.8;
  worldGroup.add(plinth);

  // 3. River Water Plane
  const waterGeo = new THREE.PlaneGeometry(16, WORLD_CONFIG.depth - 4, 8, 32);
  waterGeo.rotateX(-Math.PI / 2);
  const wPos = waterGeo.attributes.position;
  for (let i = 0; i < wPos.count; i++) {
    const z = wPos.getZ(i);
    wPos.setX(i, wPos.getX(i) + 4 + Math.sin(z * 0.065) * 3.8);
  }
  const waterMesh = new THREE.Mesh(waterGeo, mats.water);
  waterMesh.position.y = -0.85;
  waterMesh.receiveShadow = true;
  worldGroup.add(waterMesh);
  animated.waterMesh = waterMesh;

  // 4. Main Winding Road Ribbon
  const curvePts = LANES.main.map((p) => new THREE.Vector3(p.x, getTerrainHeight(p.x, p.z) + 0.12, p.z));
  const roadCurve = new THREE.CatmullRomCurve3(curvePts);
  const roadSamples = 64;
  const roadWidth = 4.6;
  const roadPositions = [];
  const roadUvs = [];
  const roadIndices = [];

  for (let i = 0; i <= roadSamples; i++) {
    const u = i / roadSamples;
    const pt = roadCurve.getPoint(u);
    const tangent = roadCurve.getTangent(u).normalize();
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

    const left = pt.clone().addScaledVector(normal, roadWidth * 0.5);
    const right = pt.clone().addScaledVector(normal, -roadWidth * 0.5);
    left.y = getTerrainHeight(left.x, left.z) + 0.11;
    right.y = getTerrainHeight(right.x, right.z) + 0.11;

    roadPositions.push(left.x, left.y, left.z, right.x, right.y, right.z);
    roadUvs.push(u * 12, 0, u * 12, 1);

    if (i < roadSamples) {
      const a = i * 2;
      roadIndices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const roadGeo = new THREE.BufferGeometry();
  roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadPositions, 3));
  roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUvs, 2));
  roadGeo.setIndex(roadIndices);
  roadGeo.computeVertexNormals();
  const roadMesh = new THREE.Mesh(roadGeo, mats.road);
  roadMesh.receiveShadow = true;
  worldGroup.add(roadMesh);

  /* PHASE4_APPLIED */
  // North & South split lane ribbons
  ['north', 'south'].forEach((laneKey) => {
    const pts = LANES[laneKey];
    if (!pts) return;
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p.x, getTerrainHeight(p.x, p.z) + 0.1, p.z)));
    const samples = 48;
    const w = 3.2;
    const pos = [];
    const uvs = [];
    const idx = [];
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const pt = c.getPoint(u);
      const t = c.getTangent(u).normalize();
      const n = new THREE.Vector3(-t.z, 0, t.x).normalize();
      const l = pt.clone().addScaledVector(n, w * 0.5);
      const r = pt.clone().addScaledVector(n, -w * 0.5);
      l.y = getTerrainHeight(l.x, l.z) + 0.09;
      r.y = getTerrainHeight(r.x, r.z) + 0.09;
      pos.push(l.x, l.y, l.z, r.x, r.y, r.z);
      uvs.push(u * 10, 0, u * 10, 1);
      if (i < samples) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, mats.road);
    m.receiveShadow = true;
    worldGroup.add(m);
  });

  // 5. Destructible Stone Bridge (over river at x=4, z=0)
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(WORLD_CONFIG.bridgeCenter.x, 0, WORLD_CONFIG.bridgeCenter.z);
  addPart(bridgeGroup, new THREE.BoxGeometry(12.2, 0.7, 7.6), mats.stone, [0, 0.05, 0]);
  addPart(bridgeGroup, new THREE.BoxGeometry(12.2, 1.1, 0.7), mats.stone, [0, 0.85, -3.5]);
  addPart(bridgeGroup, new THREE.BoxGeometry(12.2, 1.1, 0.7), mats.stone, [0, 0.85, 3.5]);
  // Bridge pillars & lanterns
  [-5.4, 0, 5.4].forEach((px) => {
    [-3.5, 3.5].forEach((pz) => {
      addPart(bridgeGroup, new THREE.BoxGeometry(1.1, 1.7, 1.1), mats.stone, [px, 1.1, pz]);
      if (px !== 0) {
        const flame = addPart(bridgeGroup, new THREE.OctahedronGeometry(0.28, 0), mats.torchGlow, [px, 2.2, pz]);
        animated.torches.push(flame);
      }
    });
  });
  worldGroup.add(bridgeGroup);

  // 6. High Ground Plateau Rim & Rune Marker
  const hg = WORLD_CONFIG.highGroundCenter;
  const hgRing = new THREE.Mesh(
    new THREE.RingGeometry(WORLD_CONFIG.highGroundRadius - 1.2, WORLD_CONFIG.highGroundRadius - 0.5, 32),
    new THREE.MeshBasicMaterial({ color: '#9ed989', side: THREE.DoubleSide, transparent: true, opacity: 0.32 })
  );
  hgRing.rotation.x = -Math.PI / 2;
  hgRing.position.set(hg.x, WORLD_CONFIG.highGroundHeight + 0.08, hg.z);
  worldGroup.add(hgRing);

  // 7. Warm Oakhaven Village (West)
  const villageGroup = new THREE.Group();
  villageGroup.position.set(WORLD_CONFIG.villagePos.x, 0, WORLD_CONFIG.villagePos.z);

  // Central Keep
  addPart(villageGroup, new THREE.BoxGeometry(7.5, 6.2, 7.5), mats.stone, [0, 3.1, 0]);
  addPart(villageGroup, new THREE.ConeGeometry(6.2, 4.6, 4), mats.slateRoof, [0, 8.4, 0], [0, Math.PI / 4, 0]);
  addPart(villageGroup, new THREE.BoxGeometry(1.4, 1.8, 0.3), mats.windowGlow, [3.75, 3.6, 0]);
  addPart(villageGroup, new THREE.BoxGeometry(1.2, 1.6, 0.3), mats.windowGlow, [0, 3.6, 3.75]);

  // Timber & Thatch Cottages
  const cottages = [
    { x: -3, z: -11, ry: 0.25 },
    { x: 2, z: 11, ry: -0.3 },
    { x: -9, z: 6, ry: 0.4 }
  ];
  cottages.forEach((c) => {
    const cg = new THREE.Group();
    cg.position.set(c.x, 0, c.z);
    cg.rotation.y = c.ry;
    addPart(cg, new THREE.BoxGeometry(4.6, 3.1, 4.2), mats.plaster, [0, 1.55, 0]);
    addPart(cg, new THREE.ConeGeometry(3.8, 2.7, 4), mats.thatch, [0, 4.4, 0], [0, Math.PI / 4, 0]);
    addPart(cg, new THREE.BoxGeometry(0.9, 1.4, 0.2), mats.woodDark, [2.3, 0.8, 0]);
    addPart(cg, new THREE.BoxGeometry(0.8, 0.8, 0.2), mats.windowGlow, [2.3, 1.9, 1.1]);
    villageGroup.add(cg);
  });

  // Stone Gatehouse & Rampart Wall facing East
  addPart(villageGroup, new THREE.BoxGeometry(2.6, 5.2, 2.6), mats.stone, [11.5, 2.6, -4.4]);
  addPart(villageGroup, new THREE.BoxGeometry(2.6, 5.2, 2.6), mats.stone, [11.5, 2.6, 4.4]);
  addPart(villageGroup, new THREE.BoxGeometry(2.4, 1.6, 8.8), mats.stone, [11.5, 4.5, 0]);
  addPart(villageGroup, new THREE.BoxGeometry(1.6, 3.4, 12), mats.stone, [10.5, 1.7, -11.5]);
  addPart(villageGroup, new THREE.BoxGeometry(1.6, 3.4, 12), mats.stone, [10.5, 1.7, 11.5]);

  // Village Banners & Warm Torches
  [-4.4, 4.4].forEach((bz) => {
    addPart(villageGroup, new THREE.CylinderGeometry(0.1, 0.1, 3.2, 5), mats.woodDark, [11.5, 6.6, bz]);
    const banner = addPart(villageGroup, new THREE.BoxGeometry(0.12, 1.9, 1.1), mats.bannerWarm, [11.8, 6.9, bz]);
    animated.banners.push(banner);
    const flame = addPart(villageGroup, new THREE.OctahedronGeometry(0.36, 0), mats.torchGlow, [12.9, 4.2, bz]);
    animated.torches.push(flame);
  });

  // Village Lv 2-5 Visible Upgrade Tiers
  const villageTiers = [];
  for (let lv = 2; lv <= 5; lv++) {
    const tg = new THREE.Group();
    tg.visible = false;
    if (lv === 2) {
      addPart(tg, new THREE.BoxGeometry(2.6, 7.2, 2.6), mats.stone, [10.5, 3.6, -11.5]);
      addPart(tg, new THREE.ConeGeometry(2.2, 2.4, 4), mats.slateRoof, [10.5, 8.4, -11.5], [0, Math.PI / 4, 0]);
    } else if (lv === 3) {
      addPart(tg, new THREE.BoxGeometry(2.6, 7.2, 2.6), mats.stone, [10.5, 3.6, 11.5]);
      addPart(tg, new THREE.ConeGeometry(2.2, 2.4, 4), mats.slateRoof, [10.5, 8.4, 11.5], [0, Math.PI / 4, 0]);
    } else if (lv === 4) {
      addPart(tg, new THREE.CylinderGeometry(2.6, 3.2, 4.2, 8), mats.stone, [0, 8.2, 0]);
      addPart(tg, new THREE.ConeGeometry(3.2, 3.4, 8), mats.goldTrim, [0, 11.9, 0]);
    } else if (lv === 5) {
      addPart(tg, new THREE.OctahedronGeometry(1.1, 0), mats.glowMat('#ffe47a', 2.4), [0, 14.5, 0]);
    }
    villageGroup.add(tg);
    villageTiers.push(tg);
  }

  // Warm Village Point Light
  const villageLight = new THREE.PointLight('#ffb75e', 18, 36, 1.6);
  villageLight.position.set(10, 7.5, 0);
  villageGroup.add(villageLight);
  worldGroup.add(villageGroup);

  // 8. Cold Corrupted Enemy Citadel (East)
  const citadelGroup = new THREE.Group();
  citadelGroup.position.set(WORLD_CONFIG.enemyBasePos.x, 0, WORLD_CONFIG.enemyBasePos.z);

  addPart(citadelGroup, new THREE.CylinderGeometry(4.2, 6.2, 9.5, 7), mats.obsidian, [0, 4.75, 0]);
  addPart(citadelGroup, new THREE.ConeGeometry(4.4, 7.5, 7), mats.obsidian, [0, 13.2, 0]);
  // Jagged Side Spires
  [[-4.5, -7.5, 8.2], [-4.5, 7.5, 8.2], [4.5, -6, 10.5], [4.5, 6, 10.5]].forEach(([sx, sz, sh]) => {
    addPart(citadelGroup, new THREE.ConeGeometry(2.1, sh, 6), mats.obsidian, [sx, sh * 0.5, sz]);
  });
  // Glowing Portal Arch
  addPart(citadelGroup, new THREE.TorusGeometry(3.2, 0.55, 6, 12, Math.PI), mats.obsidian, [-5.5, 0.4, 0], [0, Math.PI / 2, 0]);
  const portalCore = addPart(citadelGroup, new THREE.CircleGeometry(2.7, 12), mats.corruptGlow, [-5.5, 2.2, 0], [0, -Math.PI / 2, 0]);
  animated.corruptCrystals.push(portalCore);

  // Floating Corrupted Crystals
  [[-7, 7.5, -4], [-7, 7.5, 4], [0, 18.2, 0]].forEach(([cx, cy, cz]) => {
    const crys = addPart(citadelGroup, new THREE.OctahedronGeometry(0.85, 0), mats.crimsonGlow, [cx, cy, cz]);
    crys.userData.baseY = cy;
    animated.corruptCrystals.push(crys);
  });

  const citadelLight = new THREE.PointLight('#b44cff', 20, 38, 1.5);
  citadelLight.position.set(-7, 7, 0);
  citadelGroup.add(citadelLight);
  worldGroup.add(citadelGroup);

  // 9. 24 Stone Build Pads (ready for Phase 4)
  const padMeshes = [];
  BUILD_PADS.forEach((pad) => {
    const py = getTerrainHeight(pad.x, pad.z);
    const padGroup = new THREE.Group();
    padGroup.position.set(pad.x, py, pad.z);
    padGroup.userData = { padId: pad.id, highGround: pad.highGround };

    addPart(padGroup, new THREE.CylinderGeometry(2.15, 2.45, 0.42, 8), mats.stone, [0, 0.21, 0]);
    const trim = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 1.85, 8),
      new THREE.MeshBasicMaterial({
        color: pad.highGround ? '#9ed989' : '#c49a52',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.48
      })
    );
    trim.rotation.x = -Math.PI / 2;
    trim.position.y = 0.44;
    padGroup.add(trim);
    worldGroup.add(padGroup);
    padMeshes.push(padGroup);
  });

  // 10. Stylised Trees & Rocks (tagged for Low/Med/High scenery density)
  const seededRand = (seed) => {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  for (let i = 0; i < 68; i++) {
    const rx = (seededRand(i * 3 + 1) - 0.5) * 144;
    const rz = (seededRand(i * 3 + 2) - 0.5) * 86;

    // Keep clear of village, citadel, river, road, and build pads
    if (rx < -46 || rx > 52) continue;
    if (Math.abs(rx - (4 + Math.sin(rz * 0.065) * 3.8)) < 9.5) continue;
    if (Math.abs(rz) < 8.5) continue;
    if (isOnHighGround(rx, rz)) continue;
    if (BUILD_PADS.some((p) => Math.hypot(p.x - rx, p.z - rz) < 5.5)) continue;

    const ty = getTerrainHeight(rx, rz);
    const prop = new THREE.Group();
    prop.position.set(rx, ty, rz);
    const isCorrupt = rx > 16;

    if (i % 4 === 0) {
      // Chunky boulder
      const s = 0.8 + seededRand(i * 7) * 1.1;
      addPart(prop, new THREE.DodecahedronGeometry(s, 0), isCorrupt ? mats.obsidian : mats.stone, [0, s * 0.5, 0]);
    } else {
      // Layered low-poly pine / oak tree
      const scale = 0.85 + seededRand(i * 5) * 0.65;
      addPart(prop, new THREE.CylinderGeometry(0.28 * scale, 0.42 * scale, 2.2 * scale, 6), mats.woodDark, [0, 1.1 * scale, 0]);
      const leafMat = isCorrupt ? mats.foliageCorrupt : (i % 2 === 0 ? mats.foliageWarm : mats.foliageDeep);
      addPart(prop, new THREE.ConeGeometry(2.1 * scale, 3.0 * scale, 7), leafMat, [0, 3.0 * scale, 0]);
      addPart(prop, new THREE.ConeGeometry(1.5 * scale, 2.5 * scale, 7), leafMat, [0, 4.6 * scale, 0]);
    }

    prop.userData.densityThreshold = (i % 10) / 10;
    worldGroup.add(prop);
    animated.sceneryProps.push(prop);
  }

  // 11. Drifting Low-Poly Clouds
  const cloudMat = new THREE.MeshStandardMaterial({
    color: '#efe7d8',
    roughness: 0.95,
    flatShading: true,
    transparent: true,
    opacity: 0.72
  });
  for (let i = 0; i < 8; i++) {
    const cg = new THREE.Group();
    cg.position.set(-70 + i * 22, 26 + (i % 3) * 4, -38 + (i % 4) * 24);
    addPart(cg, new THREE.DodecahedronGeometry(3.2, 0), cloudMat, [0, 0, 0], [0, 0, 0], [1.6, 0.7, 1.1]);
    addPart(cg, new THREE.DodecahedronGeometry(2.4, 0), cloudMat, [2.6, -0.3, 0.6], [0, 0, 0], [1.3, 0.65, 1.0]);
    addPart(cg, new THREE.DodecahedronGeometry(2.2, 0), cloudMat, [-2.5, -0.2, -0.5], [0, 0, 0], [1.2, 0.6, 0.95]);
    cg.traverse((c) => { if (c.isMesh) { c.castShadow = false; c.receiveShadow = false; } });
    worldGroup.add(cg);
    animated.clouds.push(cg);
  }

  return {
    worldGroup,
    villageGroup,
    citadelGroup,
    bridgeGroup,
    padMeshes,
    animated,
    update(dt, time) {
      if (animated.waterMesh) {
        mats.textures.waterTex.offset.y = (time * 0.08) % 1;
      }
      animated.clouds.forEach((c, idx) => {
        c.position.x += dt * (0.65 + (idx % 3) * 0.2);
        if (c.position.x > 95) c.position.x = -95;
      });
      animated.banners.forEach((b, idx) => {
        b.rotation.z = Math.sin(time * 3.5 + idx) * 0.14;
      });
      animated.torches.forEach((t, idx) => {
        const s = 0.9 + Math.sin(time * 12 + idx * 2.1) * 0.16;
        t.scale.setScalar(s);
      });
      animated.corruptCrystals.forEach((c, idx) => {
        c.rotation.y += dt * 1.1;
        if (c.userData.baseY !== undefined) {
          c.position.y = c.userData.baseY + Math.sin(time * 2.2 + idx) * 0.45;
        }
      });
    },
    setVillageLevel(lv) {
      villageTiers.forEach((tg, idx) => {
        tg.visible = idx + 2 <= lv;
      });
    },
    applyGraphicsPreset(preset) {
      animated.sceneryProps.forEach((p) => {
        p.visible = p.userData.densityThreshold < preset.sceneryDensity;
      });
    }
  };
}
