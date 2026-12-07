import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { F1EngineAudio } from '../../audio/f1EngineAudio';
import { useReducedMotion } from '../../hooks/useKieranMotion';

const IDLE_RPM = 4000;
const MAX_RPM = 15000;
const SHIFT_UP_RPM = 14350;
const SHIFT_DOWN_RPM = 7800;

const GEAR_MAX_SPEED = [0, 108, 152, 194, 234, 270, 302, 326, 348];
const GEAR_PULL_RATE = [0, 48, 37, 30, 24, 19, 15, 11.5, 8.2];
const LED_COUNT = 15;

// Dial geometry constants (250deg racing tachometer sweep: -125deg to +125deg around 12 o'clock)
const DIAL_CX = 120;
const DIAL_CY = 120;
const DIAL_START_DEG = -125;
const DIAL_SWEEP_DEG = 250;
const TACH_RADIUS = 95;
const TACH_CIRC = 2 * Math.PI * TACH_RADIUS;
const TACH_ARC_LEN = TACH_CIRC * (DIAL_SWEEP_DEG / 360);
const SPEED_RADIUS = 77;
const SPEED_ARC_LEN = 2 * Math.PI * SPEED_RADIUS * (DIAL_SWEEP_DEG / 360);

function polarPoint(cx: number, cy: number, r: number, degFromTop: number) {
  const rad = ((degFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSweepArc(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const p0 = polarPoint(cx, cy, r, startDeg);
  const p1 = polarPoint(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${p0.x.toFixed(2)} ${p0.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
}

export function ThrottleDynoDeck({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const audioRef = useRef<F1EngineAudio | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const pedalPlateRef = useRef<HTMLButtonElement | null>(null);
  const pistonRef = useRef<HTMLDivElement | null>(null);
  const needleRef = useRef<SVGGElement | null>(null);
  const tachArcRef = useRef<SVGPathElement | null>(null);
  const speedArcRef = useRef<SVGPathElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);

  const [muted, setMuted] = useState(false);
  const [ignited, setIgnited] = useState(false);
  const [pressing, setPressing] = useState(false);
  const [autoShift, setAutoShift] = useState(true);
  const [telemetry, setTelemetry] = useState({
    rpm: IDLE_RPM,
    speed: 0,
    gear: 0,
    boost: 0.2,
    throttlePct: 0,
    limiterFlash: false,
  });

  const physRef = useRef({
    rpm: IDLE_RPM,
    speed: 0,
    gear: 1,
    throttle: 0,
    targetThrottle: 0,
    boost: 0.2,
    cutUntil: 0,
    flareUntil: 0,
    lastShiftAt: 0,
    wasPressing: false,
    engagedOnce: false,
    autoShift: true,
    ignited: false,
  });

  physRef.current.autoShift = autoShift;

  // Precompute static tachometer dial ticks & SVG arc paths once
  const dialGeometry = useMemo(() => {
    const outerBgPath = describeSweepArc(
      DIAL_CX,
      DIAL_CY,
      TACH_RADIUS,
      DIAL_START_DEG,
      DIAL_START_DEG + DIAL_SWEEP_DEG
    );
    const redlineStartDeg =
      DIAL_START_DEG + ((13000 - IDLE_RPM) / (MAX_RPM - IDLE_RPM)) * DIAL_SWEEP_DEG;
    const redlinePath = describeSweepArc(
      DIAL_CX,
      DIAL_CY,
      TACH_RADIUS,
      redlineStartDeg,
      DIAL_START_DEG + DIAL_SWEEP_DEG
    );
    const speedTrackPath = describeSweepArc(
      DIAL_CX,
      DIAL_CY,
      SPEED_RADIUS,
      DIAL_START_DEG,
      DIAL_START_DEG + DIAL_SWEEP_DEG
    );

    const majorTicks: Array<{
      num: number;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      lx: number;
      ly: number;
      isRed: boolean;
    }> = [];
    const minorTicks: Array<{ x1: number; y1: number; x2: number; y2: number; isRed: boolean }> = [];

    // Major ticks 4..15 (x1000 RPM) + minor half-steps
    for (let k = 4; k <= 15; k++) {
      const frac = (k * 1000 - IDLE_RPM) / (MAX_RPM - IDLE_RPM);
      const deg = DIAL_START_DEG + frac * DIAL_SWEEP_DEG;
      const isRed = k >= 13;
      const pOuter = polarPoint(DIAL_CX, DIAL_CY, TACH_RADIUS + 4, deg);
      const pInner = polarPoint(DIAL_CX, DIAL_CY, TACH_RADIUS - 8, deg);
      const pLbl = polarPoint(DIAL_CX, DIAL_CY, TACH_RADIUS - 19, deg);
      majorTicks.push({
        num: k,
        x1: pOuter.x,
        y1: pOuter.y,
        x2: pInner.x,
        y2: pInner.y,
        lx: pLbl.x,
        ly: pLbl.y,
        isRed,
      });

      if (k < 15) {
        const midFrac = ((k + 0.5) * 1000 - IDLE_RPM) / (MAX_RPM - IDLE_RPM);
        const midDeg = DIAL_START_DEG + midFrac * DIAL_SWEEP_DEG;
        const mOut = polarPoint(DIAL_CX, DIAL_CY, TACH_RADIUS + 2, midDeg);
        const mIn = polarPoint(DIAL_CX, DIAL_CY, TACH_RADIUS - 4, midDeg);
        minorTicks.push({
          x1: mOut.x,
          y1: mOut.y,
          x2: mIn.x,
          y2: mIn.y,
          isRed: k + 0.5 >= 13,
        });
      }
    }

    return { outerBgPath, redlinePath, speedTrackPath, majorTicks, minorTicks };
  }, []);

  useEffect(() => {
    const audio = new F1EngineAudio();
    audioRef.current = audio;
    return () => {
      audio.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!active) {
      physRef.current.targetThrottle = 0;
      physRef.current.throttle = 0;
      physRef.current.ignited = false;
      physRef.current.rpm = IDLE_RPM;
      physRef.current.speed = 0;
      physRef.current.gear = 1;
      physRef.current.boost = 0.2;
      physRef.current.engagedOnce = false;
      setPressing(false);
      setIgnited(false);
      setTelemetry({
        rpm: IDLE_RPM,
        speed: 0,
        gear: 0,
        boost: 0.2,
        throttlePct: 0,
        limiterFlash: false,
      });
      if (needleRef.current) {
        needleRef.current.style.transform = `rotate(${DIAL_START_DEG}deg)`;
      }
      if (tachArcRef.current) {
        tachArcRef.current.style.strokeDashoffset = `${TACH_ARC_LEN}`;
      }
      if (speedArcRef.current) {
        speedArcRef.current.style.strokeDashoffset = `${SPEED_ARC_LEN}`;
      }
      audioRef.current?.stop();
    }
  }, [active]);

  const engageGas = useCallback((down: boolean) => {
    const p = physRef.current;
    if (down) {
      if (!p.ignited) {
        p.ignited = true;
        setIgnited(true);
        audioRef.current?.start();
      }
      if (!p.engagedOnce) {
        p.engagedOnce = true;
        if (p.autoShift) p.gear = 1;
      }
      p.targetThrottle = 1;
      setPressing(true);
    } else {
      if (p.wasPressing && p.rpm > 9800) {
        audioRef.current?.triggerOverrunCrackle(2);
      }
      p.targetThrottle = 0;
      setPressing(false);
    }
    p.wasPressing = down;
  }, []);

  const shiftGear = useCallback((delta: 1 | -1, switchManual = true) => {
    const p = physRef.current;
    if (!p.ignited) {
      p.ignited = true;
      setIgnited(true);
      audioRef.current?.start();
    }
    if (switchManual && p.autoShift) {
      p.autoShift = false;
      setAutoShift(false);
    }
    p.engagedOnce = true;

    const nextGear = Math.max(0, Math.min(8, p.gear + delta));
    if (nextGear === p.gear) return;

    const now = performance.now();
    if (nextGear > p.gear && p.gear > 0) {
      p.cutUntil = now + 75;
      p.rpm = Math.max(IDLE_RPM + 1600, p.rpm * 0.72);
      audioRef.current?.triggerUpshift();
    } else if (nextGear < p.gear && nextGear > 0) {
      p.flareUntil = now + 95;
      p.rpm = Math.min(MAX_RPM - 500, Math.max(IDLE_RPM + 2400, p.rpm * 1.32));
      audioRef.current?.triggerOverrunCrackle(2);
    }
    p.gear = nextGear;
    p.lastShiftAt = now;
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      audioRef.current?.setMuted(next);
      return next;
    });
  }, []);

  useEffect(() => {
    if (!active) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.code === 'KeyW') {
        e.preventDefault();
        if (!e.repeat) engageGas(true);
      } else if (e.code === 'Space' && document.activeElement === pedalPlateRef.current) {
        e.preventDefault();
        if (!e.repeat) engageGas(true);
      } else if (e.code === 'KeyE' && !e.repeat) {
        e.preventDefault();
        shiftGear(1, true);
      } else if (e.code === 'KeyQ' && !e.repeat) {
        e.preventDefault();
        shiftGear(-1, true);
      } else if (e.code === 'KeyM' && !e.repeat) {
        e.preventDefault();
        setAutoShift((v) => !v);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'KeyW') {
        engageGas(false);
      } else if (e.code === 'Space' && physRef.current.targetThrottle > 0) {
        engageGas(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [active, engageGas, shiftGear]);

  // 60fps Physics + Direct DOM Gauge Needle/Arc Engine
  useEffect(() => {
    if (!active) return;

    let rafId = 0;
    let lastMs = performance.now();
    let lastUiSync = 0;

    const step = (now: number) => {
      rafId = window.requestAnimationFrame(step);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastMs) / 1000));
      lastMs = now;

      const p = physRef.current;

      const thRate = p.targetThrottle > p.throttle ? 12 : 9.5;
      p.throttle += (p.targetThrottle - p.throttle) * Math.min(1, dt * thRate);

      const inCut = now < p.cutUntil;
      const inFlare = now < p.flareUntil;

      if (p.ignited) {
        if (p.gear === 0) {
          p.speed = Math.max(0, p.speed - 28 * dt);
          if (p.throttle > 0.08 && !inCut) {
            p.rpm += (18500 * p.throttle - 2000) * dt;
          } else {
            p.rpm -= 12500 * (1 - p.throttle * 0.4) * dt;
          }
        } else {
          const gearCap = GEAR_MAX_SPEED[p.gear];
          const gearPrevFloor = p.gear === 1 ? 0 : GEAR_MAX_SPEED[p.gear - 1] * 0.68;

          if (p.throttle > 0.08 && !inCut) {
            const rpmRatio = Math.max(
              0.28,
              Math.min(1.05, (p.rpm - IDLE_RPM) / (MAX_RPM - IDLE_RPM))
            );
            const lugMul = p.speed < gearPrevFloor * 0.7 ? 0.48 : 0.72 + rpmRatio * 0.45;
            const accel = GEAR_PULL_RATE[p.gear] * p.throttle * lugMul;
            p.speed = Math.min(gearCap, p.speed + accel * dt);

            if (
              p.autoShift &&
              p.rpm >= SHIFT_UP_RPM &&
              p.gear < 8 &&
              now - p.lastShiftAt > 360
            ) {
              p.gear += 1;
              p.lastShiftAt = now;
              p.cutUntil = now + 75;
              audioRef.current?.triggerUpshift();
            }
          } else if (!inCut) {
            const decel = 14 + p.speed * 0.22 + (9 - p.gear) * 1.4;
            p.speed = Math.max(0, p.speed - decel * dt);

            if (
              p.autoShift &&
              p.rpm < SHIFT_DOWN_RPM &&
              p.gear > 1 &&
              now - p.lastShiftAt > 380
            ) {
              p.gear -= 1;
              p.lastShiftAt = now;
              p.flareUntil = now + 90;
              audioRef.current?.triggerOverrunCrackle(2);
            }
          }

          const span = Math.max(30, gearCap - gearPrevFloor);
          const ratio = Math.max(0, Math.min(1.04, (p.speed - gearPrevFloor) / span));
          let targetRpm =
            p.gear === 1
              ? IDLE_RPM + (p.speed / Math.max(1, gearCap)) * (MAX_RPM - IDLE_RPM)
              : 9400 + ratio * (MAX_RPM - 9400);

          if (p.gear === 1 && p.throttle > 0.15) {
            targetRpm += p.throttle * 1950 * Math.max(0, 1 - p.speed / 65);
          }
          if (inFlare) {
            targetRpm = Math.min(MAX_RPM - 350, targetRpm + 2300);
          }
          targetRpm = Math.max(IDLE_RPM, Math.min(MAX_RPM, targetRpm));

          p.rpm +=
            (targetRpm - p.rpm) * Math.min(1, dt * (inFlare ? 22 : p.throttle > 0.1 ? 13 : 8));
        }

        let limiterHit = false;
        if (p.rpm >= MAX_RPM - 140) {
          p.rpm = MAX_RPM - 280 - Math.random() * 240;
          limiterHit = Math.sin(now * 0.068) > 0;
          if (Math.random() < dt * 7) {
            audioRef.current?.triggerOverrunCrackle(1);
          }
        }
        p.rpm = Math.max(IDLE_RPM, Math.min(MAX_RPM, p.rpm));

        const targetBoost =
          0.2 + p.throttle * ((p.rpm - IDLE_RPM) / (MAX_RPM - IDLE_RPM)) * 4.4;
        p.boost += (targetBoost - p.boost) * Math.min(1, dt * 8.5);

        audioRef.current?.update(
          p.rpm,
          inFlare ? Math.max(p.throttle, 0.72) : p.throttle,
          p.boost,
          p.speed,
          inCut || limiterHit
        );
      }

      const rpmNorm = Math.max(0, Math.min(1, (p.rpm - IDLE_RPM) / (MAX_RPM - IDLE_RPM)));
      const speedNorm = Math.max(0, Math.min(1, p.speed / 348));

      // Rotate physical F1 tachometer needle & fill arcs smoothly at 60fps
      if (needleRef.current) {
        const needleDeg = DIAL_START_DEG + rpmNorm * DIAL_SWEEP_DEG;
        needleRef.current.style.transform = `rotate(${needleDeg.toFixed(2)}deg)`;
      }
      if (tachArcRef.current) {
        tachArcRef.current.style.strokeDashoffset = `${(TACH_ARC_LEN * (1 - rpmNorm)).toFixed(2)}`;
      }
      if (speedArcRef.current) {
        speedArcRef.current.style.strokeDashoffset = `${(SPEED_ARC_LEN * (1 - speedNorm)).toFixed(2)}`;
      }

      if (pedalPlateRef.current) {
        const tilt = (p.throttle * 21).toFixed(2);
        const drop = (p.throttle * 5).toFixed(2);
        const sc = (1 - p.throttle * 0.045).toFixed(4);
        pedalPlateRef.current.style.transform = `perspective(420px) rotateX(${tilt}deg) translateY(${drop}px) scale(${sc})`;
      }

      if (pistonRef.current) {
        pistonRef.current.style.transform = `scaleY(${(1 - p.throttle * 0.62).toFixed(3)})`;
      }

      if (glowRef.current) {
        glowRef.current.style.opacity = (0.08 + rpmNorm * 0.68 * (0.4 + p.throttle * 0.6)).toFixed(3);
      }

      if (cardRef.current) {
        if (!reduced && p.ignited && rpmNorm > 0.35 && p.throttle > 0.15) {
          const amp = (rpmNorm - 0.35) * 2.1 * p.throttle;
          const sx = ((Math.random() - 0.5) * amp).toFixed(2);
          const sy = ((Math.random() - 0.5) * amp).toFixed(2);
          cardRef.current.style.transform = `translate3d(${sx}px, ${sy}px, 0)`;
        } else {
          cardRef.current.style.transform = 'translate3d(0, 0, 0)';
        }
      }

      if (now - lastUiSync > 36) {
        lastUiSync = now;
        setTelemetry({
          rpm: Math.round(p.rpm),
          speed: Math.round(p.speed),
          gear: p.ignited ? p.gear : 0,
          boost: Number(p.boost.toFixed(1)),
          throttlePct: Math.round(p.throttle * 100),
          limiterFlash: p.rpm > SHIFT_UP_RPM && Math.floor(now / 70) % 2 === 0,
        });
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, reduced]);

  const litLeds =
    telemetry.rpm > 8200
      ? Math.round(((telemetry.rpm - 8200) / (MAX_RPM - 8200)) * LED_COUNT)
      : 0;

  return (
    <div
      ref={cardRef}
      className="pit-chamfer relative overflow-hidden border border-[#F2F4F8]/18 bg-[#020A1B]/95 p-4 will-change-transform sm:p-5"
    >
      {/* Subtle Radial Redline Ambient Aura */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 -left-6 h-56 w-56 rounded-full opacity-10 blur-2xl"
        style={{
          background:
            'radial-gradient(circle, rgba(231,59,36,0.85) 0%, rgba(56,189,248,0.28) 48%, transparent 74%)',
        }}
      />

      {/* Top Cockpit Bezel Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${
              pressing
                ? 'bg-[#E73B24] shadow-[0_0_10px_#E73B24]'
                : ignited
                  ? 'bg-[#22C55E]'
                  : 'bg-[#A8B2C1]/45'
            }`}
          />
          <span className="font-mono-data text-[10px] font-semibold tracking-[0.18em] text-[#A8B2C1] uppercase">
            Cockpit Speedometer · V6 Turbo
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoShift((v) => !v)}
            className={`pit-chamfer-sm border px-2.5 py-1 font-mono-data text-[9px] font-semibold tracking-[0.14em] uppercase transition-colors ${
              autoShift
                ? 'border-[#F2F4F8]/20 bg-[#071633] text-[#F2F4F8]'
                : 'border-[#E73B24] bg-[#E73B24] text-[#000000]'
            }`}
            title="Switch between Auto Shift and Manual [Q/E] Gearbox [M]"
          >
            {autoShift ? 'Auto Shift' : 'Manual [Q/E]'}
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={!muted}
            aria-label={muted ? 'Unmute engine audio' : 'Mute engine audio'}
            className={`pit-chamfer-sm inline-flex items-center gap-1 border px-2.5 py-1 font-mono-data text-[9px] font-semibold tracking-[0.14em] uppercase transition-colors ${
              muted
                ? 'border-[#F2F4F8]/16 bg-[#071633] text-[#A8B2C1]'
                : 'border-[#E73B24]/60 bg-[#E73B24]/15 text-[#F2F4F8]'
            }`}
          >
            {muted ? (
              <VolumeX className="h-3 w-3 text-[#A8B2C1]" aria-hidden="true" />
            ) : (
              <Volume2 className="h-3 w-3 text-[#E73B24]" aria-hidden="true" />
            )}
            <span>{muted ? 'Muted' : 'Sound'}</span>
          </button>
        </div>
      </div>

      {/* 15-LED Steering-Wheel Brow Shift Light Strip */}
      <div
        aria-hidden="true"
        className="relative z-10 mt-3 grid grid-cols-[repeat(15,minmax(0,1fr))] gap-1 rounded-sm bg-[#040D22] px-2 py-1.5"
      >
        {Array.from({ length: LED_COUNT }).map((_, i) => {
          const isGreen = i < 5;
          const isRed = i >= 5 && i < 10;
          const on = telemetry.limiterFlash || i < litLeds;
          const color = isGreen ? '#22C55E' : isRed ? '#E73B24' : '#38BDF8';
          return (
            <span
              key={i}
              className="h-2 rounded-full transition-opacity duration-75"
              style={{
                backgroundColor: on ? color : 'rgba(242,244,248,0.1)',
                boxShadow: on ? `0 0 8px ${color}` : 'none',
                opacity: on ? 1 : 0.35,
              }}
            />
          );
        })}
      </div>

      {/* Cockpit Instrument Layout: Left Radial F1 Speedometer Dial | Right Floor Carbon Pedal */}
      <div className="relative z-10 mt-3 grid grid-cols-12 items-center gap-3">
        {/* LEFT: Authentic Circular 250deg Racing Tachometer & Digital F1 Cluster */}
        <div className="col-span-8 flex flex-col items-center">
          <div className="relative h-[228px] w-[228px] select-none sm:h-[246px] sm:w-[246px]">
            <svg viewBox="0 0 240 240" className="h-full w-full overflow-visible">
              <defs>
                <radialGradient id="f1-bezel-bg" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#07132B" />
                  <stop offset="78%" stopColor="#030A1A" />
                  <stop offset="100%" stopColor="#01050E" />
                </radialGradient>
                <linearGradient id="f1-tach-grad" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#22C55E" />
                  <stop offset="58%" stopColor="#F59E0B" />
                  <stop offset="86%" stopColor="#E73B24" />
                  <stop offset="100%" stopColor="#FF5238" />
                </linearGradient>
              </defs>

              {/* Carbon Machined Outer Bezel */}
              <circle
                cx={DIAL_CX}
                cy={DIAL_CY}
                r="112"
                fill="url(#f1-bezel-bg)"
                stroke="rgba(242,244,248,0.14)"
                strokeWidth="2"
              />
              <circle
                cx={DIAL_CX}
                cy={DIAL_CY}
                r="107"
                fill="none"
                stroke="rgba(231,59,36,0.22)"
                strokeWidth="1"
                strokeDasharray="3 5"
              />

              {/* Background Tachometer Track */}
              <path
                d={dialGeometry.outerBgPath}
                fill="none"
                stroke="rgba(242,244,248,0.1)"
                strokeWidth="10"
                strokeLinecap="butt"
              />

              {/* Permanent Redline Sector Highlight (13-15k RPM) */}
              <path
                d={dialGeometry.redlinePath}
                fill="none"
                stroke="rgba(231,59,36,0.34)"
                strokeWidth="10"
                strokeLinecap="butt"
              />

              {/* Active Illuminated RPM Sweep Arc */}
              <path
                ref={tachArcRef}
                d={dialGeometry.outerBgPath}
                fill="none"
                stroke="url(#f1-tach-grad)"
                strokeWidth="10"
                strokeLinecap="butt"
                strokeDasharray={TACH_ARC_LEN}
                strokeDashoffset={TACH_ARC_LEN}
              />

              {/* Inner Speed Track & Live Blue Sweep Arc */}
              <path
                d={dialGeometry.speedTrackPath}
                fill="none"
                stroke="rgba(56,189,248,0.14)"
                strokeWidth="3"
              />
              <path
                ref={speedArcRef}
                d={dialGeometry.speedTrackPath}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="3"
                strokeDasharray={SPEED_ARC_LEN}
                strokeDashoffset={SPEED_ARC_LEN}
              />

              {/* Minor Half-Step Ticks */}
              {dialGeometry.minorTicks.map((t, idx) => (
                <line
                  key={`m-${idx}`}
                  x1={t.x1}
                  y1={t.y1}
                  x2={t.x2}
                  y2={t.y2}
                  stroke={t.isRed ? 'rgba(231,59,36,0.65)' : 'rgba(168,178,193,0.4)'}
                  strokeWidth="1.2"
                />
              ))}

              {/* Major RPM Ticks & Numerals (4 .. 15) */}
              {dialGeometry.majorTicks.map((t) => (
                <g key={t.num}>
                  <line
                    x1={t.x1}
                    y1={t.y1}
                    x2={t.x2}
                    y2={t.y2}
                    stroke={t.isRed ? '#E73B24' : '#F2F4F8'}
                    strokeWidth="2"
                  />
                  <text
                    x={t.lx}
                    y={t.ly}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={t.isRed ? '#E73B24' : '#A8B2C1'}
                    fontSize="9"
                    fontWeight="700"
                    className="font-mono-data"
                  >
                    {t.num}
                  </text>
                </g>
              ))}

              {/* Physical Rotating F1 Tachometer Needle */}
              <g
                ref={needleRef}
                style={{
                  transformOrigin: `${DIAL_CX}px ${DIAL_CY}px`,
                  transform: `rotate(${DIAL_START_DEG}deg)`,
                }}
              >
                <polygon
                  points={`${DIAL_CX - 2.6},${DIAL_CY + 14} ${DIAL_CX + 2.6},${DIAL_CY + 14} ${DIAL_CX + 0.9},${DIAL_CY - 86} ${DIAL_CX - 0.9},${DIAL_CY - 86}`}
                  fill="#E73B24"
                />
                <circle cx={DIAL_CX} cy={DIAL_CY} r="7" fill="#1E293B" stroke="#F2F4F8" strokeWidth="1.5" />
                <circle cx={DIAL_CX} cy={DIAL_CY} r="2.5" fill="#E73B24" />
              </g>
            </svg>

            {/* Centered Racing PCU Digital Speed & Framed Gear Display inside Dial */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between py-9">
              {/* Top Inside Dial: Digital Speed */}
              <div className="mt-2 flex flex-col items-center">
                <span className="font-mono-data text-[8px] tracking-[0.2em] text-[#38BDF8] uppercase">
                  KM/H
                </span>
                <span className="font-display text-4xl leading-none font-extrabold tracking-tight tabular-nums text-[#F2F4F8] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                  {telemetry.speed}
                </span>
              </div>

              {/* Bottom Open Mouth of Gauge: Framed Gear + Q/E Paddles + Boost */}
              <div className="pointer-events-auto flex flex-col items-center gap-1">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Shift down gear (Q)"
                    onClick={() => shiftGear(-1, true)}
                    className="flex h-9 w-6 flex-col items-center justify-center border border-[#F2F4F8]/18 bg-[#071530]/90 font-mono-data leading-none text-[#A8B2C1] transition-colors hover:border-[#E73B24] hover:text-[#F2F4F8]"
                  >
                    <span className="text-[11px] font-bold">-</span>
                    <span className="text-[7px] opacity-70">Q</span>
                  </button>

                  <div className="pit-chamfer-sm flex h-10 w-10 flex-col items-center justify-center border border-[#E73B24]/70 bg-[#05122C]">
                    <span className="font-mono-data text-[7px] tracking-[0.14em] text-[#A8B2C1] uppercase">
                      Gear
                    </span>
                    <span className="font-display text-xl leading-none font-extrabold text-[#E73B24]">
                      {telemetry.gear === 0 ? 'N' : telemetry.gear}
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label="Shift up gear (E)"
                    onClick={() => shiftGear(1, true)}
                    className="flex h-9 w-6 flex-col items-center justify-center border border-[#F2F4F8]/18 bg-[#071530]/90 font-mono-data leading-none text-[#A8B2C1] transition-colors hover:border-[#E73B24] hover:text-[#F2F4F8]"
                  >
                    <span className="text-[11px] font-bold">+</span>
                    <span className="text-[7px] opacity-70">E</span>
                  </button>
                </div>

                <div className="flex items-center gap-2 font-mono-data text-[9px] tabular-nums">
                  <span className="text-[#F2F4F8]/85">{telemetry.rpm.toLocaleString()}</span>
                  <span className="text-[#F2F4F8]/25">·</span>
                  <span className="text-[#38BDF8]">{telemetry.boost.toFixed(1)}B</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Floor-Mounted Carbon & Titanium F1 Accelerator Pedal */}
        <div className="col-span-4 flex flex-col items-center gap-2">
          <div className="relative flex h-44 w-full max-w-[126px] items-end justify-center rounded-sm border border-[#F2F4F8]/14 bg-[#030B1D] p-2.5 shadow-inner">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-3 left-1/2 h-20 w-3 -translate-x-1/2 rounded-full bg-[#091836]"
            >
              <div
                ref={pistonRef}
                className="h-full w-full origin-bottom rounded-full bg-gradient-to-t from-[#E73B24] via-[#FF7A63] to-[#F2F4F8] will-change-transform"
                style={{ transform: 'scaleY(1)' }}
              />
            </div>

            <button
              ref={pedalPlateRef}
              type="button"
              aria-label="Hold to accelerate Formula 1 throttle pedal"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                engageGas(true);
              }}
              onPointerUp={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
                engageGas(false);
              }}
              onPointerCancel={() => engageGas(false)}
              onLostPointerCapture={() => engageGas(false)}
              style={{ transformOrigin: 'bottom center' }}
              className={`pit-chamfer-sm relative z-10 flex h-36 w-[76px] cursor-pointer flex-col items-center justify-between border py-3 select-none will-change-transform touch-none transition-colors ${
                pressing
                  ? 'border-[#E73B24] bg-gradient-to-b from-[#291316] via-[#170C12] to-[#0B0D14] shadow-[0_0_24px_rgba(231,59,36,0.45)]'
                  : 'border-[#F2F4F8]/28 bg-gradient-to-b from-[#23324D] via-[#131E34] to-[#081022] hover:border-[#E73B24]/70'
              }`}
            >
              <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 w-1.5 rounded-full ${
                      pressing ? 'bg-[#E73B24]' : 'bg-[#F2F4F8]/35'
                    }`}
                  />
                ))}
              </div>

              <div className="flex flex-col items-center gap-1">
                <span className="h-5 w-[2px] bg-[#E73B24]" aria-hidden="true" />
                <span className="font-mono-data text-[9px] font-bold tracking-[0.14em] text-[#F2F4F8] uppercase">
                  {pressing ? 'FULL GAS' : 'HOLD GAS'}
                </span>
                <span className="font-mono-data text-[10px] font-semibold tabular-nums text-[#E73B24]">
                  {telemetry.throttlePct}%
                </span>
              </div>

              <div
                aria-hidden="true"
                className="h-1.5 w-11 rounded-full border border-[#F2F4F8]/25 bg-[#02060F]"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Keybind Telemetry Strip */}
      <div className="relative z-10 mt-2 flex items-center justify-between border-t border-[#F2F4F8]/10 pt-2 font-mono-data text-[9px] tracking-[0.14em] text-[#A8B2C1]/85 uppercase">
        <span>
          <span className="text-[#F2F4F8]">[W]</span> Throttle ·{' '}
          <span className="text-[#F2F4F8]">[Q / E]</span> Gear
        </span>
        <span>
          <span className="text-[#F2F4F8]">[M]</span> Auto / Manual
        </span>
      </div>
    </div>
  );
}
