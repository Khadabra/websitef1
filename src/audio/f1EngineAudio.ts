/**
 * Pure Web Audio API Formula 1 1.6L V6 Turbo-Hybrid & Straight-Cut Gearbox Synthesizer.
 * Twin asymmetric PeriodicWave combustion banks, pink-noise exhaust turbulence,
 * 3-band airbox/tailpipe resonance, straight-cut transmission whine, MGU-H turbine,
 * wastegate flutter, ignition-cut upshift thump, and overrun exhaust crackle.
 */

function createSoftClipCurve(amount = 3.2): Float32Array<ArrayBuffer> {
  const n = 512;
  const buf = new ArrayBuffer(n * 4);
  const curve = new Float32Array(buf);
  const norm = Math.tanh(amount);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / (n - 1) - 1;
    // Slight even-harmonic asymmetry for authentic internal-combustion bark
    const biased = x + 0.09 * x * x;
    curve[i] = Math.tanh(biased * amount) / norm;
  }
  return curve;
}

function createCombustionWave(ctx: AudioContext, bankBias = 1): PeriodicWave {
  const real = new Float32Array(24);
  const imag = new Float32Array(24);
  const weights = [
    0,
    0.88,
    1.0,
    0.78 * bankBias,
    0.64,
    0.5,
    0.54 * bankBias,
    0.38,
    0.32,
    0.26,
    0.22,
    0.18,
    0.16,
    0.13,
    0.11,
    0.09,
    0.075,
    0.06,
    0.05,
    0.04,
    0.032,
    0.025,
    0.018,
    0.012,
  ];
  for (let n = 1; n < weights.length; n++) {
    const angle = n * 0.44;
    real[n] = weights[n] * Math.cos(angle);
    imag[n] = weights[n] * Math.sin(angle);
  }
  return ctx.createPeriodicWave(real, imag, { disableNormalization: false });
}

function createExhaustNoiseBuffer(ctx: AudioContext, seconds = 2): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.996 * b0 + white * 0.032;
    b1 = 0.982 * b1 + white * 0.036;
    b2 = 0.945 * b2 + white * 0.052;
    data[i] = (b0 + b1 + b2 + white * 0.16) * 1.4;
  }
  return buffer;
}

export class F1EngineAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private engineMaster: GainNode | null = null;

  private subOsc: OscillatorNode | null = null;
  private bankAOsc: OscillatorNode | null = null;
  private bankBOsc: OscillatorNode | null = null;
  private screamOsc: OscillatorNode | null = null;
  private flutterLfo: OscillatorNode | null = null;
  private flutterGain: GainNode | null = null;

  private bodyFilter: BiquadFilterNode | null = null;
  private intakeFilter: BiquadFilterNode | null = null;
  private intakeGain: GainNode | null = null;
  private presenceFilter: BiquadFilterNode | null = null;
  private exhaustNoiseFilter: BiquadFilterNode | null = null;
  private exhaustNoiseGain: GainNode | null = null;

  private turboOsc: OscillatorNode | null = null;
  private turboFilter: BiquadFilterNode | null = null;
  private turboGain: GainNode | null = null;

  private gearWhineOsc: OscillatorNode | null = null;
  private gearWhineFilter: BiquadFilterNode | null = null;
  private gearWhineGain: GainNode | null = null;

  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private active = false;
  private smoothRpm = 4000;
  private prevThrottle = 0;
  private crackleCooldown = 0;
  private wastegateCooldown = 0;

  private ensureGraph(): boolean {
    if (typeof window === 'undefined') return false;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0.0001;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -9;
      compressor.knee.value = 7;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.0025;
      compressor.release.value = 0.075;
      master.connect(compressor);
      compressor.connect(ctx.destination);

      const engineMaster = ctx.createGain();
      engineMaster.gain.value = 0.0001;
      engineMaster.connect(master);

      this.noiseBuffer = createExhaustNoiseBuffer(ctx, 2);
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = this.noiseBuffer;
      noiseSrc.loop = true;

      const shaper = ctx.createWaveShaper();
      shaper.curve = createSoftClipCurve(3.05);
      shaper.oversample = '2x';

      // 3-chamber exhaust + carbon airbox resonance
      const bodyFilter = ctx.createBiquadFilter();
      bodyFilter.type = 'lowpass';
      bodyFilter.frequency.value = 460;
      bodyFilter.Q.value = 1.7;
      const bodyGain = ctx.createGain();
      bodyGain.gain.value = 0.68;

      const intakeFilter = ctx.createBiquadFilter();
      intakeFilter.type = 'bandpass';
      intakeFilter.frequency.value = 840;
      intakeFilter.Q.value = 2.3;
      const intakeGain = ctx.createGain();
      intakeGain.gain.value = 0.28;

      const presenceFilter = ctx.createBiquadFilter();
      presenceFilter.type = 'bandpass';
      presenceFilter.frequency.value = 1950;
      presenceFilter.Q.value = 1.05;
      const presenceGain = ctx.createGain();
      presenceGain.gain.value = 0.48;

      shaper.connect(bodyFilter);
      bodyFilter.connect(bodyGain);
      bodyGain.connect(engineMaster);

      shaper.connect(intakeFilter);
      intakeFilter.connect(intakeGain);
      intakeGain.connect(engineMaster);

      shaper.connect(presenceFilter);
      presenceFilter.connect(presenceGain);
      presenceGain.connect(engineMaster);

      // Twin-bank V6 combustion oscillators + sub crank + upper firing scream
      const waveA = createCombustionWave(ctx, 1.0);
      const waveB = createCombustionWave(ctx, 0.87);

      const subOsc = ctx.createOscillator();
      subOsc.type = 'triangle';
      subOsc.frequency.value = 60;
      const subGain = ctx.createGain();
      subGain.gain.value = 0.56;

      const bankAOsc = ctx.createOscillator();
      bankAOsc.setPeriodicWave(waveA);
      bankAOsc.frequency.value = 100;
      const bankAGain = ctx.createGain();
      bankAGain.gain.value = 0.54;

      const bankBOsc = ctx.createOscillator();
      bankBOsc.setPeriodicWave(waveB);
      bankBOsc.frequency.value = 100;
      bankBOsc.detune.value = 10;
      const bankBGain = ctx.createGain();
      bankBGain.gain.value = 0.46;

      const screamOsc = ctx.createOscillator();
      screamOsc.type = 'sawtooth';
      screamOsc.frequency.value = 200;
      const screamGain = ctx.createGain();
      screamGain.gain.value = 0.26;

      // Idle/combustion cycle wobble LFO
      const flutterLfo = ctx.createOscillator();
      flutterLfo.type = 'sine';
      flutterLfo.frequency.value = 21;
      const flutterGain = ctx.createGain();
      flutterGain.gain.value = 3.5;
      flutterLfo.connect(flutterGain);
      flutterGain.connect(bankAOsc.frequency);
      flutterGain.connect(bankBOsc.frequency);

      // Fiery exhaust air turbulence routed through saturation
      const exhaustNoiseFilter = ctx.createBiquadFilter();
      exhaustNoiseFilter.type = 'bandpass';
      exhaustNoiseFilter.frequency.value = 520;
      exhaustNoiseFilter.Q.value = 2.1;
      const exhaustNoiseGain = ctx.createGain();
      exhaustNoiseGain.gain.value = 0.22;

      subOsc.connect(subGain);
      subGain.connect(shaper);
      bankAOsc.connect(bankAGain);
      bankAGain.connect(shaper);
      bankBOsc.connect(bankBGain);
      bankBGain.connect(shaper);
      screamOsc.connect(screamGain);
      screamGain.connect(shaper);

      noiseSrc.connect(exhaustNoiseFilter);
      exhaustNoiseFilter.connect(exhaustNoiseGain);
      exhaustNoiseGain.connect(shaper);

      // MGU-H Turbocharger turbine whine
      const turboOsc = ctx.createOscillator();
      turboOsc.type = 'triangle';
      turboOsc.frequency.value = 1850;
      const turboFilter = ctx.createBiquadFilter();
      turboFilter.type = 'bandpass';
      turboFilter.frequency.value = 2400;
      turboFilter.Q.value = 4.6;
      const turboGain = ctx.createGain();
      turboGain.gain.value = 0.0001;
      turboOsc.connect(turboFilter);
      turboFilter.connect(turboGain);
      turboGain.connect(master);

      // Straight-cut sequential transmission whine
      const gearWhineOsc = ctx.createOscillator();
      gearWhineOsc.type = 'sawtooth';
      gearWhineOsc.frequency.value = 340;
      const gearWhineFilter = ctx.createBiquadFilter();
      gearWhineFilter.type = 'bandpass';
      gearWhineFilter.frequency.value = 1050;
      gearWhineFilter.Q.value = 5.4;
      const gearWhineGain = ctx.createGain();
      gearWhineGain.gain.value = 0.0001;
      gearWhineOsc.connect(gearWhineFilter);
      gearWhineFilter.connect(gearWhineGain);
      gearWhineGain.connect(master);

      noiseSrc.start();
      subOsc.start();
      bankAOsc.start();
      bankBOsc.start();
      screamOsc.start();
      flutterLfo.start();
      turboOsc.start();
      gearWhineOsc.start();

      this.ctx = ctx;
      this.masterGain = master;
      this.engineMaster = engineMaster;
      this.subOsc = subOsc;
      this.bankAOsc = bankAOsc;
      this.bankBOsc = bankBOsc;
      this.screamOsc = screamOsc;
      this.flutterLfo = flutterLfo;
      this.flutterGain = flutterGain;
      this.bodyFilter = bodyFilter;
      this.intakeFilter = intakeFilter;
      this.intakeGain = intakeGain;
      this.presenceFilter = presenceFilter;
      this.exhaustNoiseFilter = exhaustNoiseFilter;
      this.exhaustNoiseGain = exhaustNoiseGain;
      this.turboOsc = turboOsc;
      this.turboFilter = turboFilter;
      this.turboGain = turboGain;
      this.gearWhineOsc = gearWhineOsc;
      this.gearWhineFilter = gearWhineFilter;
      this.gearWhineGain = gearWhineGain;
    }

    return true;
  }

  public start() {
    if (!this.ensureGraph() || !this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.active = true;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.muted ? 0.0001 : 0.72, now, 0.04);
  }

  public stop() {
    this.active = false;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.0001, now, 0.05);
    window.setTimeout(() => {
      if (!this.active && this.ctx && this.ctx.state === 'running') {
        void this.ctx.suspend();
      }
    }, 180);
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(
      mute || !this.active ? 0.0001 : 0.72,
      now,
      0.035
    );
  }

  public isMuted() {
    return this.muted;
  }

  public update(
    rpm: number,
    throttle: number,
    boostBar: number,
    speedKmh: number,
    ignitionCut: boolean
  ) {
    if (!this.ctx || !this.active || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    // Trigger wastegate flutter + overrun crackle on abrupt throttle lift at high load
    if (this.prevThrottle > 0.55 && throttle < 0.14) {
      if (boostBar > 1.8 && now > this.wastegateCooldown) {
        this.triggerWastegateFlutter(now);
        this.wastegateCooldown = now + 0.55;
      }
      if (rpm > 8500 && now > this.crackleCooldown) {
        this.triggerOverrunCrackle(3);
        this.crackleCooldown = now + 0.48;
      }
    }
    this.prevThrottle = throttle;

    this.smoothRpm += (rpm - this.smoothRpm) * 0.42;
    const rpmNorm = Math.max(0, Math.min(1, (this.smoothRpm - 3800) / (15000 - 3800)));

    // 4-stroke V6 firing frequency: 3 combustion strokes per revolution
    const firingFreq = (this.smoothRpm / 60) * 3;
    const bankPitch = firingFreq * 0.5;

    this.subOsc?.frequency.setTargetAtTime(bankPitch * 0.5, now, 0.016);
    this.bankAOsc?.frequency.setTargetAtTime(bankPitch, now, 0.016);
    this.bankBOsc?.frequency.setTargetAtTime(bankPitch * 1.0045, now, 0.016);
    this.screamOsc?.frequency.setTargetAtTime(firingFreq, now, 0.016);

    const flutterDepth = (1 - rpmNorm * 0.8) * (throttle > 0.4 ? 1.8 : 4.2);
    this.flutterGain?.gain.setTargetAtTime(flutterDepth, now, 0.04);

    // Dynamic 3-chamber intake & exhaust sweep
    this.bodyFilter?.frequency.setTargetAtTime(300 + throttle * 520 + rpmNorm * 620, now, 0.024);
    this.intakeFilter?.frequency.setTargetAtTime(680 + throttle * 1050 + rpmNorm * 820, now, 0.022);
    this.intakeGain?.gain.setTargetAtTime(0.16 + throttle * 0.44, now, 0.022);
    this.presenceFilter?.frequency.setTargetAtTime(1450 + rpmNorm * 2550, now, 0.026);
    this.exhaustNoiseFilter?.frequency.setTargetAtTime(260 + firingFreq * 1.55, now, 0.026);
    this.exhaustNoiseGain?.gain.setTargetAtTime(0.14 + throttle * 0.24 + rpmNorm * 0.16, now, 0.026);

    const onLimiter = rpm >= 14650 ? (Math.sin(now * 165) > 0 ? 1 : 0.4) : 1;
    const cutMul = ignitionCut ? 0.18 : 1;
    const engineVol = (0.15 + throttle * 0.16 + rpmNorm * 0.1) * cutMul * onLimiter;
    this.engineMaster?.gain.setTargetAtTime(engineVol, now, 0.012);

    // MGU-H & Turbocharger turbine whine
    const boostNorm = Math.max(0, Math.min(1, boostBar / 4.6));
    const turboFreq = 1800 + (boostNorm * 0.65 + rpmNorm * 0.35) * 3800;
    this.turboOsc?.frequency.setTargetAtTime(turboFreq, now, 0.035);
    this.turboFilter?.frequency.setTargetAtTime(turboFreq, now, 0.035);
    this.turboGain?.gain.setTargetAtTime(
      Math.max(0.0001, (0.006 + boostNorm * 0.034) * cutMul),
      now,
      0.035
    );

    // Straight-cut sequential gearbox whine
    const speedNorm = Math.max(0, Math.min(1, speedKmh / 348));
    const gearFreq = 240 + speedNorm * 2250;
    this.gearWhineOsc?.frequency.setTargetAtTime(gearFreq, now, 0.028);
    this.gearWhineFilter?.frequency.setTargetAtTime(gearFreq * 1.16, now, 0.028);
    const whineVol =
      speedKmh > 18 ? (0.014 + speedNorm * 0.046) * (0.45 + throttle * 0.55) : 0.0001;
    this.gearWhineGain?.gain.setTargetAtTime(whineVol, now, 0.035);
  }

  /** Crisp ignition-cut boom + exhaust gunshot pop on upshift. */
  public triggerUpshift() {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || !this.active || this.muted) return;
    const now = this.ctx.currentTime;
    try {
      const nSrc = this.ctx.createBufferSource();
      nSrc.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(520, now);
      bp.Q.value = 1.8;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.28, now + 0.015);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.105);
      nSrc.connect(bp);
      bp.connect(ng);
      ng.connect(this.masterGain);
      nSrc.start(now, Math.random() * 0.5, 0.12);

      const thump = this.ctx.createOscillator();
      const tg = this.ctx.createGain();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(132, now);
      thump.frequency.exponentialRampToValueAtTime(46, now + 0.075);
      tg.gain.setValueAtTime(0.2, now);
      tg.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      thump.connect(tg);
      tg.connect(this.masterGain);
      thump.start(now);
      thump.stop(now + 0.09);
    } catch {
      // Ignore transient WebAudio errors
    }
  }

  /** Overrun exhaust crackle pops on downshift or high-RPM throttle lift. */
  public triggerOverrunCrackle(pops = 2) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || !this.active || this.muted) return;
    const now = this.ctx.currentTime;
    try {
      for (let i = 0; i < pops; i++) {
        const t = now + i * (0.038 + Math.random() * 0.035);
        const nSrc = this.ctx.createBufferSource();
        nSrc.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(260 + Math.random() * 340, t);
        bp.Q.value = 1.6;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.16 + Math.random() * 0.08, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
        nSrc.connect(bp);
        bp.connect(g);
        g.connect(this.masterGain);
        nSrc.start(t, Math.random() * 0.85, 0.07);
      }
    } catch {
      // Ignore
    }
  }

  private triggerWastegateFlutter(now: number) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || !this.active || this.muted) return;
    try {
      for (let i = 0; i < 3; i++) {
        const t = now + i * 0.048;
        const nSrc = this.ctx.createBufferSource();
        nSrc.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(2400 - i * 320, t);
        bp.Q.value = 6.5;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.07 * (1 - i * 0.25), t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
        nSrc.connect(bp);
        bp.connect(g);
        g.connect(this.masterGain);
        nSrc.start(t, Math.random() * 0.8, 0.055);
      }
    } catch {
      // Ignore
    }
  }

  public dispose() {
    this.active = false;
    this.flutterLfo?.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
