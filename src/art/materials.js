import * as THREE from 'three';
import { PALETTE } from '../data/gameData.js';

/**
 * Procedural painted canvas textures and shared diorama materials.
 * Keeps the hand-crafted fantasy look consistent across terrain, buildings, and characters.
 */
function makeCanvasTexture(size, drawFn, repeatX = 1, repeatY = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createMaterialLibrary() {
  // Painted meadow grass texture
  const grassTex = makeCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = PALETTE.meadowMid;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 420; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const r = 4 + Math.random() * 14;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(93,115,73,0.35)' : 'rgba(35,56,39,0.28)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 240; i++) {
      ctx.strokeStyle = Math.random() > 0.4 ? 'rgba(138,168,73,0.32)' : 'rgba(46,71,51,0.4)';
      ctx.lineWidth = 1.5;
      const x = Math.random() * s;
      const y = Math.random() * s;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (Math.random() - 0.5) * 4, y - 5 - Math.random() * 5);
      ctx.stroke();
    }
  }, 14, 10);

  // Dirt & cobblestone road texture
  const roadTex = makeCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = PALETTE.dirtMid;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? PALETTE.dirtLight : PALETTE.dirtDark;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.ellipse(Math.random() * s, Math.random() * s, 5 + Math.random() * 12, 3 + Math.random() * 7, Math.random() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 55; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      ctx.fillStyle = Math.random() > 0.5 ? PALETTE.stoneLight : PALETTE.stoneMid;
      ctx.beginPath();
      ctx.roundRect(x, y, 10 + Math.random() * 12, 7 + Math.random() * 8, 3);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, 10, 1);

  // Ashlar stone masonry texture
  const stoneTex = makeCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(0, 0, s, s);
    const rows = 6;
    const rowH = s / rows;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * 28;
      for (let x = -32; x < s + 32; x += 56) {
        ctx.fillStyle = (r + x) % 3 === 0 ? PALETTE.stoneLight : PALETTE.stoneMid;
        ctx.fillRect(x + offset + 2, r * rowH + 2, 52, rowH - 4);
      }
    }
  }, 2, 2);

  // Timber plank texture
  const woodTex = makeCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? PALETTE.woodLight : PALETTE.woodMid;
      ctx.fillRect(0, y, s, 30);
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(0, y + 30, s, 2);
    }
  }, 2, 2);

  // Thatch roof texture
  const thatchTex = makeCanvasTexture(128, (ctx, s) => {
    ctx.fillStyle = PALETTE.thatch;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 180; i++) {
      ctx.strokeStyle = Math.random() > 0.5 ? '#c9a969' : '#8f6f39';
      ctx.lineWidth = 2;
      const x = Math.random() * s;
      const y = Math.random() * s;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 2, y + 14);
      ctx.stroke();
    }
  }, 3, 2);

  // Water ripple texture
  const waterTex = makeCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = PALETTE.waterDeep;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 90; i++) {
      ctx.strokeStyle = 'rgba(130, 195, 215, 0.25)';
      ctx.lineWidth = 2;
      const x = Math.random() * s;
      const y = Math.random() * s;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 14, y - 5, x + 28, y);
      ctx.stroke();
    }
  }, 2, 8);

  const flatMat = (color, roughness = 0.85, metalness = 0.05) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, flatShading: true });

  const glowMat = (color, intensity = 1.6) =>
    new THREE.MeshStandardMaterial({
      color,
      emissive: new THREE.Color(color),
      emissiveIntensity: intensity,
      roughness: 0.3,
      metalness: 0.1
    });

  return {
    textures: { grassTex, roadTex, stoneTex, woodTex, thatchTex, waterTex },
    terrain: new THREE.MeshStandardMaterial({
      map: grassTex,
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02,
      flatShading: true
    }),
    road: new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.94,
      metalness: 0.02
    }),
    stone: new THREE.MeshStandardMaterial({
      map: stoneTex,
      roughness: 0.88,
      metalness: 0.06,
      flatShading: true
    }),
    stoneDark: flatMat(PALETTE.stoneDark, 0.9, 0.08),
    obsidian: flatMat('#22192a', 0.55, 0.28),
    wood: new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.86,
      metalness: 0.04
    }),
    woodDark: flatMat(PALETTE.woodDark, 0.9, 0.04),
    thatch: new THREE.MeshStandardMaterial({
      map: thatchTex,
      roughness: 0.92,
      metalness: 0.02
    }),
    slateRoof: flatMat(PALETTE.slateRoof, 0.78, 0.12),
    plaster: flatMat('#e3d4b7', 0.9, 0.02),
    water: new THREE.MeshStandardMaterial({
      map: waterTex,
      color: '#4f8da3',
      roughness: 0.22,
      metalness: 0.18,
      transparent: true,
      opacity: 0.86
    }),
    foliageWarm: flatMat(PALETTE.forestLight, 0.88, 0.02),
    foliageDeep: flatMat(PALETTE.forestDark, 0.9, 0.02),
    foliageCorrupt: flatMat('#422a47', 0.88, 0.05),
    bannerWarm: flatMat('#c94a38', 0.75, 0.05),
    goldTrim: flatMat('#e6c365', 0.42, 0.65),
    windowGlow: glowMat('#ffcf75', 1.8),
    torchGlow: glowMat('#ff9438', 2.4),
    corruptGlow: glowMat(PALETTE.corruptGlow, 2.2),
    crimsonGlow: glowMat(PALETTE.corruptCrimson, 2.3),
    arcaneGlow: glowMat('#78c6ff', 2.2),
    stoneStatue: flatMat('#8b9096', 0.92, 0.05),
    flatMat,
    glowMat
  };
}
