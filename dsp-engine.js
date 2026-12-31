/*
 * Volume Booster Pro DSP Engine (Offline, zero external dependencies)
 * Inspired by Multiband Compressor + Soft-Clipper + Brickwall Limiter chains
 * (Tone.js / AudioKit style architecture using native Web Audio API).
 */
class LoudnessDSPEngine {
  constructor(audioCtx) {
    this.ctx = audioCtx;
    this.input = audioCtx.createGain();
    this.output = audioCtx.createGain();
    this.dryGain = audioCtx.createGain();
    this.wetGain = audioCtx.createGain();

    // Remove sub-bass rumble that wastes speaker headroom on iPad/iPhone
    this.highpass = audioCtx.createBiquadFilter();
    this.highpass.type = 'highpass';
    this.highpass.frequency.value = 90;

    // 3-band crossover filters (Low < 250Hz, Mid 250Hz-3.2kHz, High > 3.2kHz)
    this.lowSplit = audioCtx.createBiquadFilter();
    this.lowSplit.type = 'lowpass';
    this.lowSplit.frequency.value = 250;

    this.midLow = audioCtx.createBiquadFilter();
    this.midLow.type = 'highpass';
    this.midLow.frequency.value = 250;
    this.midHigh = audioCtx.createBiquadFilter();
    this.midHigh.type = 'lowpass';
    this.midHigh.frequency.value = 3200;

    this.highSplit = audioCtx.createBiquadFilter();
    this.highSplit.type = 'highpass';
    this.highSplit.frequency.value = 3200;

    // Independent compressors per band (raises quiet voices without muddying bass)
    this.lowComp = this._makeComp(-22, 12, 5, 0.01, 0.16);
    this.midComp = this._makeComp(-26, 14, 7, 0.004, 0.12);
    this.highComp = this._makeComp(-24, 12, 6, 0.003, 0.1);

    this.lowGain = audioCtx.createGain();
    this.midGain = audioCtx.createGain();
    this.highGain = audioCtx.createGain();

    // Voice clarity / presence boost
    this.presence = audioCtx.createBiquadFilter();
    this.presence.type = 'peaking';
    this.presence.frequency.value = 2200;
    this.presence.Q.value = 0.9;

    // Master drive + gentle soft clipper (4x oversample to eliminate aliasing distortion)
    this.drive = audioCtx.createGain();
    this.shaper = audioCtx.createWaveShaper();
    this.shaper.oversample = '4x';

    // Smooth safety limiter to prevent clipping/crackling
    this.limiter = this._makeComp(-1.5, 6, 12, 0.003, 0.14);
    this.limiterEnabled = true;

    // Wire graph
    this.input.connect(this.dryGain);
    this.dryGain.connect(this.output);

    this.input.connect(this.highpass);
    this.highpass.connect(this.lowSplit);
    this.highpass.connect(this.midLow);
    this.highpass.connect(this.highSplit);

    this.lowSplit.connect(this.lowComp);
    this.lowComp.connect(this.lowGain);

    this.midLow.connect(this.midHigh);
    this.midHigh.connect(this.midComp);
    this.midComp.connect(this.midGain);

    this.highSplit.connect(this.highComp);
    this.highComp.connect(this.highGain);

    this.lowGain.connect(this.presence);
    this.midGain.connect(this.presence);
    this.highGain.connect(this.presence);

    this.presence.connect(this.drive);
    this.drive.connect(this.shaper);
    this.shaper.connect(this.limiter);
    this.limiter.connect(this.wetGain);
    this.wetGain.connect(this.output);
  }

  _makeComp(threshold, knee, ratio, attack, release) {
    const c = this.ctx.createDynamicsCompressor();
    c.threshold.value = threshold;
    c.knee.value = knee;
    c.ratio.value = ratio;
    c.attack.value = attack;
    c.release.value = release;
    return c;
  }

  _makeSoftClipCurve(amount) {
    const k = Math.max(1, amount);
    const n = 2048;
    const curve = new Float32Array(n);
    const norm = Math.tanh(k);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = Math.tanh(k * x) / norm;
    }
    return curve;
  }

  update({ percent = 100, smartLoudness = true, limiter = true, bypass = false, bass = 0, mid = 0, treble = 0 }) {
    const now = this.ctx.currentTime;
    const ratio = percent / 100;
    const smart = smartLoudness ? 1.45 : 1.0;

    this.lowGain.gain.setTargetAtTime(Math.pow(10, bass / 20), now, 0.02);
    this.midGain.gain.setTargetAtTime(Math.pow(10, (mid + (smartLoudness ? 2 : 0)) / 20), now, 0.02);
    this.highGain.gain.setTargetAtTime(Math.pow(10, treble / 20), now, 0.02);
    this.presence.gain.setTargetAtTime(smartLoudness ? 2.5 : 0, now, 0.03);

    const cleanDrive = (1 + (ratio - 1) * 0.55) * smart;
    this.drive.gain.setTargetAtTime(cleanDrive, now, 0.02);
    const gentleCurve = Math.min(1.8, 1 + (ratio - 1) * 0.12);
    this.shaper.curve = this._makeSoftClipCurve(gentleCurve);

    if (this.limiterEnabled !== limiter) {
      this.limiterEnabled = limiter;
      try { this.shaper.disconnect(); } catch {}
      try { this.limiter.disconnect(); } catch {}
      if (limiter) {
        this.shaper.connect(this.limiter);
        this.limiter.connect(this.wetGain);
      } else {
        this.shaper.connect(this.wetGain);
      }
    }

    this.dryGain.gain.setTargetAtTime(bypass ? 1 : 0, now, 0.02);
    this.wetGain.gain.setTargetAtTime(bypass ? 0 : 1, now, 0.02);
  }
}

window.LoudnessDSPEngine = LoudnessDSPEngine;
