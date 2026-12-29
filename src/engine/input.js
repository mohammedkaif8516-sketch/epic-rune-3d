import * as THREE from 'three';

/**
 * Unified Desktop + Mobile input controller:
 * - Desktop: WASD movement, mouse aim raycast on ground plane, left-click/hold wand bolt,
 *            1-4 abilities, mouse wheel zoom.
 * - Mobile: Left virtual joystick, right wand-fire & ability buttons, 2-finger pinch zoom.
 */
export class InputController {
  constructor(canvas, camera, callbacks = {}) {
    this.canvas = canvas;
    this.camera = camera;
    this.onAbility = callbacks.onAbility || (() => {});
    this.onZoomDelta = callbacks.onZoomDelta || (() => {});
    /* PHASE2_APPLIED */
    this.onOrder = callbacks.onOrder || (() => {});
    this.onSelectHeroIndex = callbacks.onSelectHeroIndex || (() => {});
    /* POSSESSION_APPLIED */
    this.onCommandClick = callbacks.onCommandClick || (() => {});
    this.onEndPossession = callbacks.onEndPossession || (() => {});
    /* PHASE4_APPLIED */
    /* TUTORIAL_BOLT_PLACEMENT_APPLIED */
    this.onWorldClick = callbacks.onWorldClick || (() => false);
    this.onPlacementMove = callbacks.onPlacementMove || (() => {});
    this.onCancelPlacement = callbacks.onCancelPlacement || (() => {});
    this.placementMode = false;
    this.commandMode = false;

    this.enabled = true;
    this.keys = new Set();
    this.mouseDown = false;
    this.mobileFireDown = false;
    this.hasMouseAim = false;

    this.mouseNdc = new THREE.Vector2(0, 0);
    this.raycaster = new THREE.Raycaster();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this._aimHit = new THREE.Vector3();

    this.joyVec = new THREE.Vector2(0, 0);
    this.joyTouchId = null;
    this.pinchDist = null;

    this._bindDesktop();
    this._bindMobile();
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (!this.enabled) {
      this.keys.clear();
      this.mouseDown = false;
      this.mobileFireDown = false;
      this.joyVec.set(0, 0);
    }
  }

  _bindDesktop() {
    window.addEventListener('keydown', (e) => {
      if (!this.enabled) return;
      const code = e.code;
      this.keys.add(code);
      if (code === 'Digit1') this.onAbility('blink');
      if (code === 'Digit2') this.onAbility('fireBurst');
      if (code === 'Digit3') this.onAbility('frostWall');
      if (code === 'Digit4') this.onAbility('dragonstorm');
      if (code === 'KeyQ') this.onOrder('hold');
      if (code === 'KeyE') this.onOrder('follow');
      if (code === 'KeyR') this.onOrder('attack');
      if (code === 'Escape') { this.onCancelPlacement(); this.onSelectHeroIndex(-1); }
      if (code === 'Tab') { e.preventDefault(); this.onEndPossession(); }
      if (code.startsWith('F') && code.length <= 3) {
        const fNum = parseInt(code.slice(1), 10);
        if (fNum >= 1 && fNum <= 12) {
          e.preventDefault();
          this.onSelectHeroIndex(fNum - 1);
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      this.hasMouseAim = true;
      const rect = this.canvas.getBoundingClientRect();
      this.mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      if (this.placementMode) {
        this.groundPlane.constant = 0;
        this.raycaster.setFromCamera(this.mouseNdc, this.camera);
        const hoverHit = this.raycaster.ray.intersectPlane(this.groundPlane, this._aimHit);
        if (hoverHit) this.onPlacementMove(hoverHit.clone());
      }
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.enabled) return;
      if (this.commandMode) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        this.groundPlane.constant = 0;
        this.raycaster.setFromCamera(this.mouseNdc, this.camera);
        const hit = this.raycaster.ray.intersectPlane(this.groundPlane, this._aimHit);
        if (hit) this.onCommandClick(hit.clone());
        return;
      }
      if (e.pointerType === 'mouse' && e.button === 2 && this.placementMode) {
        this.onCancelPlacement();
        return;
      }
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const rect = this.canvas.getBoundingClientRect();
      this.mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.groundPlane.constant = 0;
      this.raycaster.setFromCamera(this.mouseNdc, this.camera);
      const clickHit = this.raycaster.ray.intersectPlane(this.groundPlane, this._aimHit);
  //    if (clickHit && this.onWorldClick(clickHit.clone())) return;
      if (clickHit && this.onWorldClick(clickHit.clone())) {
        e.preventDefault();
        return;
      }
      if (e.pointerType === 'mouse') this.mouseDown = true;
    });

    window.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'mouse' && e.button === 0) {
        this.mouseDown = false;
      }
    });

    this.canvas.addEventListener('wheel', (e) => {
      if (!this.enabled) return;
      e.preventDefault();
      this.onZoomDelta(Math.sign(e.deltaY) * 2.8);
    }, { passive: false });
  }

  _bindMobile() {
    const zone = document.getElementById('mobile-joystick-zone');
    const knob = document.getElementById('joystick-knob');
    const maxRadius = 38;

    const updateKnob = (clientX, clientY) => {
      const rect = zone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const len = Math.hypot(dx, dy);
      if (len > maxRadius) {
        dx = (dx / len) * maxRadius;
        dy = (dy / len) * maxRadius;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.joyVec.set(dx / maxRadius, dy / maxRadius);
    };

    if (zone && knob) {
      zone.addEventListener('touchstart', (e) => {
        if (!this.enabled) return;
        const t = e.changedTouches[0];
        this.joyTouchId = t.identifier;
        updateKnob(t.clientX, t.clientY);
      }, { passive: true });

      zone.addEventListener('touchmove', (e) => {
        for (const t of e.changedTouches) {
          if (t.identifier === this.joyTouchId) {
            updateKnob(t.clientX, t.clientY);
            break;
          }
        }
      }, { passive: true });

      const endJoy = (e) => {
        for (const t of e.changedTouches) {
          if (t.identifier === this.joyTouchId) {
            this.joyTouchId = null;
            this.joyVec.set(0, 0);
            knob.style.transform = 'translate(0px, 0px)';
            break;
          }
        }
      };
      zone.addEventListener('touchend', endJoy, { passive: true });
      zone.addEventListener('touchcancel', endJoy, { passive: true });
    }

    // Mobile Wand Fire button
    const fireBtn = document.getElementById('mobile-attack-btn');
    if (fireBtn) {
      fireBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (this.enabled) this.mobileFireDown = true;
      });
      const stopFire = () => { this.mobileFireDown = false; };
      fireBtn.addEventListener('pointerup', stopFire);
      fireBtn.addEventListener('pointercancel', stopFire);
      fireBtn.addEventListener('pointerleave', stopFire);
    }

    // Pinch-to-zoom on canvas
    this.canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        this.pinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    }, { passive: true });

    this.canvas.addEventListener('touchmove', (e) => {
      if (!this.enabled || e.touches.length !== 2 || this.pinchDist === null) return;
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const delta = (this.pinchDist - dist) * 0.08;
      this.pinchDist = dist;
      this.onZoomDelta(delta);
    }, { passive: true });

    this.canvas.addEventListener('touchend', (e) => {
      if (e.touches.length < 2) this.pinchDist = null;
    }, { passive: true });
  }

  getMoveVector() {
    const v = new THREE.Vector3(0, 0, 0);
    if (!this.enabled) return v;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) v.z -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) v.z += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) v.x -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) v.x += 1;

    if (this.joyVec.lengthSq() > 0.02) {
      v.x += this.joyVec.x;
      v.z += this.joyVec.y;
    }

    if (v.lengthSq() > 1) v.normalize();
    return v;
  }

  getAimWorldPoint(wizardPos) {
    if (!this.hasMouseAim) return null;
    this.groundPlane.constant = -wizardPos.y;
    this.raycaster.setFromCamera(this.mouseNdc, this.camera);
    const hit = this.raycaster.ray.intersectPlane(this.groundPlane, this._aimHit);
    return hit ? this._aimHit : null;
  }

  isFiring() {
    return this.enabled && (this.mouseDown || this.mobileFireDown || this.keys.has('Space'));
  }
}
