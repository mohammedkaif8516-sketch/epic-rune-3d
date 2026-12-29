/**
 * Procedural WebAudio synthesizer — zero external audio files required.
 */
class SfxEngine {
  constructor() {
    /* ART_POLISH_APPLIED */
    this.ctx = null;
    this.masterBus = null;
    this.ambientGain = null;
    this.ambientStarted = false;
    this.enabled = true;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(this.enabled ? 0.035 : 0.0001, this.ctx.currentTime, 0.2);
    }
  }

  _ensureMasterBus() {
    if (!this.ctx || this.masterBus) return;
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 4;
    const warmth = this.ctx.createBiquadFilter();
    warmth.type = 'lowpass';
    warmth.frequency.value = 3400;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.85;
    gain.connect(warmth);
    warmth.connect(comp);
    comp.connect(this.ctx.destination);
    this.masterBus = gain;
    this._startAmbientDrone();
  }

  _startAmbientDrone() {
    if (this.ambientStarted || !this.ctx || !this.masterBus) return;
    this.ambientStarted = true;
    const now = this.ctx.currentTime;
    const ambGain = this.ctx.createGain();
    ambGain.gain.setValueAtTime(this.enabled ? 0.035 : 0.0001, now);
    const lpf = this.ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.value = 260;

    // Warm dark-fantasy fifth drone (D2 + A2)
    [73.42, 110.0].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      osc.connect(lpf);
      osc.start(now);
    });
    lpf.connect(ambGain);
    ambGain.connect(this.masterBus);
    this.ambientGain = ambGain;
  }

  unlock() {
    if (!this.enabled) return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx) {
      this._ensureMasterBus();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }
  }

  _tone({ type = 'sine', freqStart = 440, freqEnd = 220, duration = 0.14, gain = 0.12 }) {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(amp);
    amp.connect(this.masterBus || this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  _noise({ duration = 0.18, gain = 0.12, filterFreq = 900 }) {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const sampleCount = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, now);

    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(amp);
    amp.connect(this.masterBus || this.ctx.destination);
    src.start(now);
  }

  wandBolt() {
    this._tone({ type: 'triangle', freqStart: 760, freqEnd: 340, duration: 0.11, gain: 0.075 });
    this._tone({ type: 'sine', freqStart: 1140, freqEnd: 620, duration: 0.08, gain: 0.04 });
  }

  bossRoar() {
    this._noise({ duration: 0.65, gain: 0.18, filterFreq: 380 });
    this._tone({ type: 'sawtooth', freqStart: 115, freqEnd: 42, duration: 0.65, gain: 0.14 });
  }

  hit() {
    this._tone({ type: 'square', freqStart: 220, freqEnd: 95, duration: 0.07, gain: 0.06 });
  }

  goblinDeath() {
    this._tone({ type: 'sawtooth', freqStart: 340, freqEnd: 110, duration: 0.16, gain: 0.07 });
  }

  blink() {
    this._tone({ type: 'sine', freqStart: 380, freqEnd: 980, duration: 0.16, gain: 0.11 });
  }

  fireBurst() {
    this._noise({ duration: 0.32, gain: 0.16, filterFreq: 650 });
    this._tone({ type: 'sawtooth', freqStart: 190, freqEnd: 60, duration: 0.28, gain: 0.11 });
  }

  frostWall() {
    this._tone({ type: 'sine', freqStart: 980, freqEnd: 1460, duration: 0.24, gain: 0.1 });
    this._noise({ duration: 0.22, gain: 0.08, filterFreq: 2400 });
  }

  dragonstorm() {
    this._noise({ duration: 0.55, gain: 0.18, filterFreq: 520 });
    this._tone({ type: 'sawtooth', freqStart: 140, freqEnd: 48, duration: 0.55, gain: 0.14 });
  }

  levelUp() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, idx) => {
      setTimeout(() => {
        this._tone({ type: 'triangle', freqStart: n, freqEnd: n * 1.02, duration: 0.2, gain: 0.11 });
      }, idx * 75);
    });
  }

  villageHit() {
    this._tone({ type: 'sawtooth', freqStart: 150, freqEnd: 55, duration: 0.25, gain: 0.14 });
  }

  victory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
      setTimeout(() => {
        this._tone({ type: 'triangle', freqStart: n, freqEnd: n, duration: 0.32, gain: 0.12 });
      }, idx * 110);
    });
  }

  /* PHASE6_APPLIED */
  runeCast() {
    this._tone({ type: 'sine', freqStart: 520, freqEnd: 1040, duration: 0.22, gain: 0.11 });
  }

  towerBuild() {
    this._tone({ type: 'triangle', freqStart: 240, freqEnd: 360, duration: 0.14, gain: 0.11 });
  }

  barrage() {
    this._noise({ duration: 0.45, gain: 0.16, filterFreq: 1100 });
    this._tone({ type: 'triangle', freqStart: 620, freqEnd: 260, duration: 0.38, gain: 0.12 });
  }

  /* THRILL_POLISH_APPLIED */
  overdrive() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => {
        this._tone({ type: 'triangle', freqStart: f, freqEnd: f * 1.06, duration: 0.24, gain: 0.1 });
      }, i * 45);
    });
  }

  shieldBreak() {
    this._noise({ duration: 0.26, gain: 0.15, filterFreq: 2600 });
    this._tone({ type: 'sine', freqStart: 1280, freqEnd: 420, duration: 0.28, gain: 0.12 });
  }

  obeliskDrop() {
    this._noise({ duration: 0.42, gain: 0.17, filterFreq: 420 });
    this._tone({ type: 'sawtooth', freqStart: 165, freqEnd: 46, duration: 0.45, gain: 0.14 });
  }

  rescueChime() {
    [587.33, 880, 1174.66].forEach((f, i) => {
      setTimeout(() => {
        this._tone({ type: 'sine', freqStart: f, freqEnd: f * 1.02, duration: 0.22, gain: 0.1 });
      }, i * 60);
    });
  }

  /* POSSESSION_APPLIED */
  /* POSSESSION_POLISH_APPLIED */
  soulDepart() {
    this._noise({ duration: 0.48, gain: 0.09, filterFreq: 1600 });
    this._tone({ type: 'sine', freqStart: 293.66, freqEnd: 880, duration: 0.72, gain: 0.11 });
    this._tone({ type: 'triangle', freqStart: 440, freqEnd: 1174.66, duration: 0.65, gain: 0.06 });
  }

  soulAnchor() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => {
        this._tone({ type: 'sine', freqStart: f, freqEnd: f * 1.03, duration: 0.26, gain: 0.09 });
      }, idx * 45);
    });
    this._noise({ duration: 0.24, gain: 0.08, filterFreq: 2200 });
  }

  soulReturn() {
    this._noise({ duration: 0.35, gain: 0.08, filterFreq: 1300 });
    this._tone({ type: 'sine', freqStart: 880, freqEnd: 293.66, duration: 0.55, gain: 0.11 });
    this._tone({ type: 'triangle', freqStart: 659.25, freqEnd: 220, duration: 0.48, gain: 0.05 });
  }

  defeat() {
    [330, 293.66, 246.94, 196].forEach((n, idx) => {
      setTimeout(() => {
        this._tone({ type: 'sawtooth', freqStart: n, freqEnd: n * 0.92, duration: 0.3, gain: 0.09 });
      }, idx * 130);
    });
  }
}

export const sfx = new SfxEngine();
