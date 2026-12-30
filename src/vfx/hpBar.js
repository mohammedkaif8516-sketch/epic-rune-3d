import * as THREE from 'three';

const _parentQ = new THREE.Quaternion();

export function createOverheadHpBar({
  width = 1.7,
  height = 0.2,
  yOffset = 2.85,
  fillColor = '#4de068',
  bgColor = '#12151f',
  hasShield = false
} = {}) {
  const group = new THREE.Group();
  group.position.y = yOffset;

  const border = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 0.1, height + 0.08),
    new THREE.MeshBasicMaterial({ color: '#090b10', side: THREE.DoubleSide, depthTest: false, depthWrite: false })
  );
  border.renderOrder = 998;

  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ color: bgColor, side: THREE.DoubleSide, depthTest: false, depthWrite: false })
  );
  bg.position.z = 0.01;
  bg.renderOrder = 999;

  const fillMat = new THREE.MeshBasicMaterial({ color: fillColor, side: THREE.DoubleSide, depthTest: false, depthWrite: false });
  const fill = new THREE.Mesh(new THREE.PlaneGeometry(width, height), fillMat);
  fill.position.z = 0.02;
  fill.renderOrder = 1000;

  group.add(border, bg, fill);

  let shieldFill = null;
  if (hasShield) {
    shieldFill = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height * 0.55),
      new THREE.MeshBasicMaterial({ color: '#7ce8ff', side: THREE.DoubleSide, depthTest: false, depthWrite: false })
    );
    shieldFill.position.set(0, height * 0.85, 0.02);
    shieldFill.renderOrder = 1001;
    group.add(shieldFill);
  }

  return { group, fill, fillMat, shieldFill, width };
}

export function syncOverheadHpBar(bar, camera, hp, maxHp, {
  visible = true,
  color = null,
  shield = 0,
  maxShield = 1
} = {}) {
  if (!bar) return;
  bar.group.visible = visible;
  if (!visible) return;

  if (camera) {
    if (bar.group.parent) {
      bar.group.parent.getWorldQuaternion(_parentQ);
      bar.group.quaternion.copy(_parentQ.invert()).multiply(camera.quaternion);
    } else {
      bar.group.quaternion.copy(camera.quaternion);
    }
  }

  const ratio = Math.max(0.001, Math.min(1, maxHp > 0 ? hp / maxHp : 0));
  bar.fill.scale.x = ratio;
  bar.fill.position.x = -(1 - ratio) * (bar.width * 0.5);

  if (color) {
    bar.fillMat.color.set(color);
  }

  if (bar.shieldFill) {
    const showShield = shield > 0 && maxShield > 0;
    bar.shieldFill.visible = showShield;
    if (showShield) {
      const sRatio = Math.max(0.001, Math.min(1, shield / maxShield));
      bar.shieldFill.scale.x = sRatio;
      bar.shieldFill.position.x = -(1 - sRatio) * (bar.width * 0.5);
    }
  }
}