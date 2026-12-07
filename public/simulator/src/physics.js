import * as THREE from '../vendor/three.module.min.js';
import { TRACK_DIMENSIONS, TYRE_COMPOUNDS, TRACK_CONDITIONS } from './config.js';

const GEAR_MAX_KMH = [0, 96, 138, 178, 214, 248, 280, 308, 332];

export class FormulaPhysics {
  constructor(circuit, tuning, spawnOffset = 14, spawnLateral = 2.8) {
    this.circuit = circuit;
    this.tuning = tuning;
    this.spawnOffset = spawnOffset;
    this.spawnLateral = spawnLateral;
    this.tyreCompound = 'medium';
    this.trackCondition = 'dry';
    this.manualMode = false;
    this.manualGear = 1;
    this._probeBefore = { sampleIndex: 0, s: 0, sample: null, lateralOffset: 0, onCurb: false, offTrack: false };
    this._probeAfter = { sampleIndex: 0, s: 0, sample: null, lateralOffset: 0, onCurb: false, offTrack: false };
    this._stepResult = { probe: this._probeAfter, forwardDot: 1 };
    this.resetToGrid();
  }

  setTyreCompound(compoundId) {
    if (TYRE_COMPOUNDS[compoundId]) this.tyreCompound = compoundId;
  }

  setTrackCondition(conditionId) {
    if (TRACK_CONDITIONS[conditionId]) this.trackCondition = conditionId;
  }

  toggleGearMode() {
    this.manualMode = !this.manualMode;
    if (this.manualMode) {
      this.manualGear = typeof this.gear === 'number' ? this.gear : 1;
    }
    return this.manualMode;
  }

  shiftUp() {
    if (!this.manualMode) {
      this.manualMode = true;
      this.manualGear = typeof this.gear === 'number' ? this.gear : 1;
    }
    if (this.manualGear < 8) {
      this.manualGear += 1;
      if (this.rpm >= 10200) this.flameTimer = 0.06;
    }
  }

  shiftDown() {
    if (!this.manualMode) {
      this.manualMode = true;
      this.manualGear = typeof this.gear === 'number' ? this.gear : 1;
    }
    if (this.manualGear > 1) {
      this.manualGear -= 1;
      this.blipTimer = 0.11;
      this.flameTimer = 0.045;
    }
  }

  resetToGrid() {
    const spawn = this.circuit.getSpawnTransform(this.spawnOffset, this.spawnLateral);
    this.x = spawn.x;
    this.y = spawn.y;
    this.z = spawn.z;
    this.yaw = spawn.yaw;
    this.slopePitch = spawn.pitch || 0;
    this.vx = 0;
    this.vz = 0;
    this.speed = 0;
    this.speedKmh = 0;
    this.steerAngle = 0;
    this.wheelSpin = 0;
    this.gear = 1;
    this.manualGear = 1;
    this.rpm = 3800;
    this.lateralSlip = 0;
    this.bodyPitch = 0;
    this.bodyRoll = 0;
    this.hitBarrier = false;
    this.onCurb = false;
    this.offTrack = false;
    this.sampleHint = spawn.sampleIndex;
    this.limiterClock = 0;
    this.blipTimer = 0;
    this.tyreCondition = 1;
    this.ers = 0.85;
    this.ersActive = false;
    this.inSlipstream = false;
    this.gLat = 0;
    this.gLong = 0;
    this.flameTimer = 0;
    this._lastNumericGear = 1;
  }

  resetToNearestTrack() {
    const probe = this.circuit.getClosestPoint(this.x, this.z, this.sampleHint, this._probeBefore);
    const s = probe.sample;
    this.x = s.point.x;
    this.y = s.point.y;
    this.z = s.point.z;
    this.yaw = s.yaw;
    this.slopePitch = s.slopePitch || 0;
    this.vx = 0;
    this.vz = 0;
    this.speed = 0;
    this.speedKmh = 0;
    this.steerAngle = 0;
    this.lateralSlip = 0;
    this.bodyPitch = 0;
    this.bodyRoll = 0;
    this.hitBarrier = false;
    this.onCurb = false;
    this.offTrack = false;
    this.ersActive = false;
    this.inSlipstream = false;
    this.gLat = 0;
    this.gLong = 0;
    this.flameTimer = 0;
    this.blipTimer = 0;
    this.manualGear = 1;
    this.sampleHint = probe.sampleIndex;
  }

  step(dt, input, active, inSlipstream = false) {
    const safeDt = Math.min(dt, 1 / 60);
    const compoundCfg = TYRE_COMPOUNDS[this.tyreCompound] || TYRE_COMPOUNDS.medium;
    const condCfg = TRACK_CONDITIONS[this.trackCondition] || TRACK_CONDITIONS.dry;
    this.inSlipstream = active && inSlipstream && this.speedKmh > 160;
    if (this.flameTimer > 0) this.flameTimer = Math.max(0, this.flameTimer - safeDt);
    if (this.blipTimer > 0) this.blipTimer = Math.max(0, this.blipTimer - safeDt);

    const throttle = active ? Math.max(0, Math.min(1, input.throttle || 0)) : 0;
    const brake = active ? Math.max(0, Math.min(1, input.brake || 0)) : 0;
    const wantErs = active && !!input.ers;
    const steerInput = active ? Math.max(-1, Math.min(1, input.steer || 0)) : 0;

    if (active) {
      if (brake > 0.1 && this.speed > 14) {
        this.ers = Math.min(1, this.ers + 0.19 * brake * safeDt);
      } else if (throttle === 0 && this.speed > 20) {
        this.ers = Math.min(1, this.ers + 0.03 * safeDt);
      }
      if (wantErs && throttle > 0.25 && this.ers > 0.015) {
        this.ersActive = true;
        this.ers = Math.max(0, this.ers - 0.24 * safeDt);
      } else {
        this.ersActive = false;
      }
    } else {
      this.ersActive = false;
    }

    if (active && this.speed > 8) {
      const heatMul = 1 + this.lateralSlip * 1.45 + (condCfg.wetSpray ? 0.15 : 0);
      this.tyreCondition = Math.max(0.55, this.tyreCondition - compoundCfg.wearPerSec * heatMul * safeDt);
    }

    const wearRatio = Math.max(0, Math.min(1, (this.tyreCondition - 0.55) / 0.45));
    const tyreGripMul = THREE.MathUtils.lerp(compoundCfg.minGripMul, compoundCfg.peakGripMul, wearRatio);
    const slipBonusKmh = this.inSlipstream ? 10 : 0;
    const ersBonusKmh = this.ersActive ? 12 : 0;

    const topCapKmh = (this.tuning.topSpeedKmh || 328) + slipBonusKmh + ersBonusKmh;
    const gearCeilKmh = this.manualMode ? Math.min(topCapKmh, (GEAR_MAX_KMH[this.manualGear] || 332) + slipBonusKmh * 0.5 + ersBonusKmh * 0.5) : topCapKmh;
    const maxSpeedMs = topCapKmh / 3.6;
    const gearCeilMs = gearCeilKmh / 3.6;

    const accelForce = (this.tuning.acceleration || 23.5) * (this.ersActive ? 1.18 : 1);
    const brakeForce = (this.tuning.brakePower || 64) * (condCfg.wetSpray ? 0.9 : 1);
    const baseSteerRate = this.tuning.steerRate || 2.35;
    const baseGrip = (this.tuning.grip || 11.8) * tyreGripMul * condCfg.gripMul;

    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);
    const rightX = Math.cos(this.yaw);
    const rightZ = -Math.sin(this.yaw);

    let forwardVel = this.vx * fwdX + this.vz * fwdZ;
    let lateralVel = this.vx * rightX + this.vz * rightZ;
    const prevFwdVel = forwardVel;
    const prevLatVel = lateralVel;

    const speedNorm = Math.min(1, Math.abs(forwardVel) / maxSpeedMs);
    const steerSensitivity = THREE.MathUtils.lerp(1, 0.36, Math.pow(speedNorm, 0.85));
    const targetSteer = steerInput * 0.56 * steerSensitivity;
    this.steerAngle = THREE.MathUtils.lerp(this.steerAngle, targetSteer, 1 - Math.exp(-13 * safeDt));

    const probeBefore = this.circuit.getClosestPoint(this.x, this.z, this.sampleHint, this._probeBefore);
    this.sampleHint = probeBefore.sampleIndex;

    const surfaceGripFactor = probeBefore.offTrack ? 0.58 : probeBefore.onCurb ? 0.92 : 1;
    const surfaceDrag = (probeBefore.offTrack ? 1.45 : 0.14) * condCfg.dragMul * (this.inSlipstream ? 0.72 : 1);

    if (throttle > 0) {
      // Natural per-gear pull: manual mode respects current gear ceiling & low-gear lugging
      const gearIdx = typeof this.gear === 'number' ? this.gear : 1;
      const ratioMul = Math.max(0.45, 1.15 - gearIdx * 0.075);
      const powerCurve = Math.max(0.22, 1 - Math.pow(Math.max(0, forwardVel) / maxSpeedMs, 1.45));
      const canAcceleratePastGear = !this.manualMode || forwardVel < gearCeilMs;
      if (canAcceleratePastGear) {
        forwardVel += throttle * accelForce * ratioMul * powerCurve * surfaceGripFactor * safeDt;
      }
    }

    if (brake > 0) {
      if (forwardVel > 1.2) forwardVel -= brake * brakeForce * safeDt;
      else forwardVel = Math.max(-16.5, forwardVel - brake * 18 * safeDt);
    }

    if (throttle === 0 && brake === 0) {
      forwardVel *= Math.exp(-0.55 * safeDt);
    }
    forwardVel -= forwardVel * Math.abs(forwardVel) * 42e-5 * surfaceDrag * 7 * safeDt;
    forwardVel = THREE.MathUtils.clamp(forwardVel, -17, maxSpeedMs);

    const turnSpeedFactor = Math.min(1, Math.abs(forwardVel) / 6.5);
    const reverseSign = forwardVel >= -0.2 ? 1 : -1;
    const yawDelta = this.steerAngle * baseSteerRate * turnSpeedFactor * reverseSign * safeDt;
    this.yaw += yawDelta;

    const nFwdX = -Math.sin(this.yaw);
    const nFwdZ = -Math.cos(this.yaw);
    const nRightX = Math.cos(this.yaw);
    const nRightZ = -Math.sin(this.yaw);

    const downforceBoost = 1 + speedNorm * 0.68;
    const effectiveGrip = baseGrip * surfaceGripFactor * downforceBoost;
    lateralVel *= Math.exp(-effectiveGrip * safeDt);

    this.vx = nFwdX * forwardVel + nRightX * lateralVel;
    this.vz = nFwdZ * forwardVel + nRightZ * lateralVel;
    this.x += this.vx * safeDt;
    this.z += this.vz * safeDt;

    const probeAfter = this.circuit.getClosestPoint(this.x, this.z, this.sampleHint, this._probeAfter);
    this.sampleHint = probeAfter.sampleIndex;
    this.onCurb = probeAfter.onCurb;
    this.offTrack = probeAfter.offTrack;

    const curbLift = probeAfter.onCurb ? 0.025 : 0;
    this.y = THREE.MathUtils.lerp(this.y, probeAfter.sample.point.y + curbLift, 1 - Math.exp(-26 * safeDt));

    const targetSlopePitch = probeAfter.sample.slopePitch * (nFwdX * probeAfter.sample.tangent.x + nFwdZ * probeAfter.sample.tangent.z);
    this.slopePitch = THREE.MathUtils.lerp(this.slopePitch, targetSlopePitch, 1 - Math.exp(-16 * safeDt));

    const maxLateral = TRACK_DIMENSIONS.barrierOffset - 1.45;
    this.hitBarrier = false;
    if (Math.abs(probeAfter.lateralOffset) > maxLateral) {
      this.hitBarrier = true;
      const sign = Math.sign(probeAfter.lateralOffset);
      const s = probeAfter.sample;
      this.x = s.point.x + s.normal.x * (sign * maxLateral);
      this.z = s.point.z + s.normal.z * (sign * maxLateral);
      const vDotN = this.vx * s.normal.x + this.vz * s.normal.z;
      if (vDotN * sign > 0) {
        this.vx -= s.normal.x * vDotN * 1.15;
        this.vz -= s.normal.z * vDotN * 1.15;
      }
      this.vx *= 0.8;
      this.vz *= 0.8;
    }

    const finalFwdVel = this.vx * nFwdX + this.vz * nFwdZ;
    this.speed = finalFwdVel;
    this.speedKmh = Math.round(Math.abs(finalFwdVel) * 3.6);
    this.lateralSlip = Math.min(1, Math.abs(lateralVel) / 9.5);
    this.wheelSpin += (finalFwdVel * safeDt) / 0.34;

    const rawLongG = THREE.MathUtils.clamp((finalFwdVel - prevFwdVel) / Math.max(0.001, safeDt) / 9.81, -4.5, 3);
    const rawLatG = THREE.MathUtils.clamp((finalFwdVel * (yawDelta / Math.max(0.001, safeDt)) + (lateralVel - prevLatVel)) / 9.81, -4.2, 4.2);
    const gBlend = 1 - Math.exp(-14 * safeDt);
    this.gLong = THREE.MathUtils.lerp(this.gLong, rawLongG, gBlend);
    this.gLat = THREE.MathUtils.lerp(this.gLat, rawLatG, gBlend);

    const targetPitch = (brake > 0 && finalFwdVel > 2 ? 0.03 : 0) - (throttle > 0 ? 0.02 * throttle : 0);
    const targetRoll = -steerInput * speedNorm * 0.042;
    this.bodyPitch = THREE.MathUtils.lerp(this.bodyPitch, targetPitch, 1 - Math.exp(-10 * safeDt));
    this.bodyRoll = THREE.MathUtils.lerp(this.bodyRoll, targetRoll, 1 - Math.exp(-10 * safeDt));

    this.#updateDrivetrain(safeDt, Math.abs(finalFwdVel), throttle);
    this._stepResult.probe = probeAfter;
    this._stepResult.forwardDot = nFwdX * probeAfter.sample.tangent.x + nFwdZ * probeAfter.sample.tangent.z;
    return this._stepResult;
  }

  #updateDrivetrain(dt, absSpeed, throttle) {
    this.limiterClock += dt;
    if (this.speed < -0.5) {
      this.gear = 'R';
      this.rpm = Math.round(THREE.MathUtils.lerp(this.rpm, 4200 + absSpeed * 320, 1 - Math.exp(-12 * dt)));
      return;
    }

    const kmh = absSpeed * 3.6;
    if (!this.manualMode && kmh < 4 && throttle === 0) {
      this.gear = 'N';
      this.rpm = Math.round(THREE.MathUtils.lerp(this.rpm, 3650, 1 - Math.exp(-8 * dt)));
      this._lastNumericGear = 1;
      return;
    }

    let gear = 1;
    if (this.manualMode) {
      gear = this.manualGear;
    } else {
      for (let g = 1; g <= 8; g++) {
        if (kmh >= GEAR_MAX_KMH[g] && g < 8) gear = g + 1;
        else {
          gear = g;
          break;
        }
      }
    }

    if (gear > this._lastNumericGear && this.rpm >= 10200) {
      this.flameTimer = 0.055;
    }
    this._lastNumericGear = gear;
    this.gear = gear;

    const lowKmh = gear === 1 ? 0 : GEAR_MAX_KMH[gear - 1] * 0.7;
    const highKmh = GEAR_MAX_KMH[gear];
    const ratio = Math.max(0, Math.min(1.06, (kmh - lowKmh) / Math.max(20, highKmh - lowKmh)));

    let targetRpm = gear === 1 ? 3900 + (kmh / Math.max(1, highKmh)) * 8600 : 8700 + ratio * 3800;
    if (throttle > 0.2) targetRpm += throttle * 350;
    if (this.blipTimer > 0) targetRpm = Math.min(12450, targetRpm + 2100);
    if (targetRpm >= 12450) {
      targetRpm = 12320 + Math.sin(this.limiterClock * 72) * 180;
    }
    targetRpm = Math.max(3650, Math.min(12500, targetRpm));

    this.rpm = Math.round(THREE.MathUtils.lerp(this.rpm, targetRpm, 1 - Math.exp(-16 * dt)));
  }
}
