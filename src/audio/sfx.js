/**
 * Procedural WebAudio synthesizer — zero external audio files required.
 */
class SfxEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
  }

  unlock() {
    if (!this.enabled) return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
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
    amp.connect(this.ctx.destination);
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
    amp.connect(this.ctx.destination);
    src.start(now);
  }

  wandBolt() {
    this._tone({ type: 'triangle', freqStart: 720, freqEnd: 310, duration: 0.1, gain: 0.08 });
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

  defeat() {
    [330, 293.66, 246.94, 196].forEach((n, idx) => {
      setTimeout(() => {
        this._tone({ type: 'sawtooth', freqStart: n, freqEnd: n * 0.92, duration: 0.3, gain: 0.09 });
      }, idx * 130);
    });
  }
}

export const sfx = new SfxEngine();
