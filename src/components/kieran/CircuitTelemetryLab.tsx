import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Sliders, Timer, Wind } from 'lucide-react';
import { CIRCUIT_POSTERS } from '../../data/circuitPostersData';
import { useReducedMotion } from '../../hooks/useKieranMotion';

type WingPreset = 'low' | 'balanced' | 'high';
type TyreSpec = 'soft' | 'medium' | 'hard';

const WING_PRESETS: Record<
  WingPreset,
  { label: string; topKmhDelta: number; gDelta: number; dfBias: string; note: string }
> = {
  low: {
    label: 'Low Drag',
    topKmhDelta: 14,
    gDelta: -0.45,
    dfBias: '38 / 62',
    note: 'Trimmed upper rear flap for maximum DRS efficiency and slipstream speed along main straights.',
  },
  balanced: {
    label: 'Balanced',
    topKmhDelta: 0,
    gDelta: 0,
    dfBias: '44 / 56',
    note: 'Baseline aero map balancing high-speed directional rotation with predictable trail-braking bite.',
  },
  high: {
    label: 'Max Downforce',
    topKmhDelta: -11,
    gDelta: 0.52,
    dfBias: '49 / 51',
    note: 'Maximum floor & rear-wing camber loading for sustained lateral G through sweeping chicanes.',
  },
};

const TYRE_SPECS: Record<
  TyreSpec,
  { label: string; color: string; gripDelta: number; stintPct: number; paceNote: string }
> = {
  soft: {
    label: 'C4 Soft',
    color: '#E73B24',
    gripDelta: 0.28,
    stintPct: 32,
    paceNote: 'Peak one-lap bite with rapid thermal peak-in; ideal for qualifying runs and aggressive undercuts.',
  },
  medium: {
    label: 'C3 Medium',
    color: '#F5C418',
    gripDelta: 0.08,
    stintPct: 56,
    paceNote: 'Primary race-stint compound balancing sustained lateral load against progressive rear degradation.',
  },
  hard: {
    label: 'C2 Hard',
    color: '#F2F4F8',
    gripDelta: -0.14,
    stintPct: 82,
    paceNote: 'Low-wear endurance carcass holding structural stability across high-energy corner sequences.',
  },
};

const SECTOR_BRIEFS = [
  { id: 0, tag: 'S1', title: 'Opening Traction & Brake Reference', load: '5.1 G Peak', gearRange: '3rd - 8th' },
  { id: 1, tag: 'S2', title: 'Aero Flow & High-Speed Transition', load: '4.8 G Sustained', gearRange: '5th - 7th' },
  { id: 2, tag: 'S3', title: 'Rear Stability & Exit Acceleration', load: '4.2 G Exit', gearRange: '2nd - 8th' },
];

export function CircuitTelemetrySandbox({
  slug,
  laps,
  aeroFocus,
  raceNote,
}: {
  slug: string;
  laps: number;
  aeroFocus: string;
  raceNote: string;
}) {
  // Choose smart default wing preset based on circuit slug
  const defaultWing: WingPreset =
    slug.includes('monza') || slug.includes('vegas')
      ? 'low'
      : slug.includes('silverstone') || slug.includes('suzuka') || slug.includes('qatar')
        ? 'high'
        : 'balanced';

  const [wing, setWing] = useState<WingPreset>(defaultWing);
  const [tyre, setTyre] = useState<TyreSpec>('medium');

  useEffect(() => {
    setWing(defaultWing);
  }, [defaultWing]);

  const baseSpeed = slug.includes('monza') || slug.includes('vegas') ? 344 : 326;
  const basePeakG = slug.includes('silverstone') || slug.includes('suzuka') ? 4.8 : 4.2;

  const simTopSpeed = baseSpeed + WING_PRESETS[wing].topKmhDelta;
  const simPeakG = (basePeakG + WING_PRESETS[wing].gDelta + TYRE_SPECS[tyre].gripDelta).toFixed(1);
  const simStintLaps = Math.max(8, Math.round((laps * TYRE_SPECS[tyre].stintPct) / 100));

  return (
    <div className="pit-chamfer relative border border-[#F2F4F8]/16 bg-[#030C20]/92 p-6 md:p-7">
      <div className="flex items-center justify-between border-b border-[#F2F4F8]/12 pb-3.5">
        <div className="flex items-center gap-2 font-mono-data text-[10px] font-semibold tracking-[0.18em] text-[#E73B24] uppercase">
          <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Interactive Setup &amp; Strategy Lab</span>
        </div>
        <span className="font-mono-data text-[10px] tracking-[0.14em] text-[#A8B2C1] uppercase">
          Balance {WING_PRESETS[wing].dfBias}
        </span>
      </div>

      {/* Interactive Wing Trim Selector */}
      <div className="mt-4">
        <p className="font-mono-data text-[10px] tracking-[0.16em] text-[#A8B2C1] uppercase">
          Rear Wing Aero Package
        </p>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {(['low', 'balanced', 'high'] as const).map((presetKey) => {
            const active = wing === presetKey;
            return (
              <button
                key={presetKey}
                type="button"
                onClick={() => setWing(presetKey)}
                className={`pit-chamfer-sm relative px-2.5 py-2 font-mono-data text-[10px] font-semibold tracking-[0.1em] uppercase transition-colors ${
                  active
                    ? 'bg-[#E73B24] text-[#000000]'
                    : 'border border-[#F2F4F8]/14 bg-[#071530] text-[#A8B2C1] hover:border-[#F2F4F8]/40 hover:text-[#F2F4F8]'
                }`}
              >
                {WING_PRESETS[presetKey].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Tyre Compound Selector */}
      <div className="mt-4">
        <p className="font-mono-data text-[10px] tracking-[0.16em] text-[#A8B2C1] uppercase">
          Pirelli Compound Simulation
        </p>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {(['soft', 'medium', 'hard'] as const).map((specKey) => {
            const active = tyre === specKey;
            const cfg = TYRE_SPECS[specKey];
            return (
              <button
                key={specKey}
                type="button"
                onClick={() => setTyre(specKey)}
                className={`pit-chamfer-sm flex items-center justify-center gap-2 border px-2.5 py-2 font-mono-data text-[10px] font-semibold tracking-[0.1em] uppercase transition-colors ${
                  active
                    ? 'border-[#F2F4F8] bg-[#0B224D] text-[#F2F4F8]'
                    : 'border-[#F2F4F8]/12 bg-[#061228] text-[#A8B2C1] hover:border-[#F2F4F8]/35'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: cfg.color }}
                />
                <span>{cfg.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Simulated Output Strip */}
      <dl className="mt-5 grid grid-cols-3 gap-3 border-y border-[#F2F4F8]/12 py-4">
        <div>
          <dt className="font-mono-data text-[9px] tracking-[0.14em] text-[#A8B2C1] uppercase">
            Est. Top Speed
          </dt>
          <dd className="mt-1 font-display text-2xl leading-none font-extrabold tabular-nums text-[#F2F4F8] sm:text-3xl">
            {simTopSpeed}
            <span className="ml-1 font-mono-data text-[9px] text-[#38BDF8]">KM/H</span>
          </dd>
        </div>
        <div className="border-l border-[#F2F4F8]/12 pl-3">
          <dt className="font-mono-data text-[9px] tracking-[0.14em] text-[#A8B2C1] uppercase">
            Corner Peak
          </dt>
          <dd className="mt-1 font-display text-2xl leading-none font-extrabold tabular-nums text-[#E73B24] sm:text-3xl">
            {simPeakG}
            <span className="ml-0.5 font-mono-data text-[10px]">G</span>
          </dd>
        </div>
        <div className="border-l border-[#F2F4F8]/12 pl-3">
          <dt className="font-mono-data text-[9px] tracking-[0.14em] text-[#A8B2C1] uppercase">
            Target Stint
          </dt>
          <dd className="mt-1 font-display text-2xl leading-none font-extrabold tabular-nums text-[#F2F4F8] sm:text-3xl">
            {simStintLaps}
            <span className="ml-1 font-mono-data text-[9px] text-[#A8B2C1]">LAPS</span>
          </dd>
        </div>
      </dl>

      {/* Dynamic Engineering Context */}
      <div className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#A8B2C1]">
        <p className="text-[#F2F4F8]/88">{aeroFocus}</p>
        <p className="border-l-2 border-[#E73B24] pl-3 text-[#A8B2C1]">
          {WING_PRESETS[wing].note} {TYRE_SPECS[tyre].paceNote}
        </p>
        <p className="text-[11px] text-[#A8B2C1]/85">{raceNote}</p>
      </div>
    </div>
  );
}

export function LiveVectorSectorCard({
  title,
  svgPath,
}: {
  title: string;
  svgPath?: string;
}) {
  const reduced = useReducedMotion();
  const pathRef = useRef<SVGPathElement | null>(null);
  const dotRef = useRef<SVGCircleElement | null>(null);
  const haloRef = useRef<SVGCircleElement | null>(null);
  const [activeSector, setActiveSector] = useState(0);
  const [speedReadout, setSpeedReadout] = useState(298);

  const sectorRef = useRef(activeSector);
  sectorRef.current = activeSector;

  // Animate glowing telemetry tracer around the true SVG circuit path
  useEffect(() => {
    const pathEl = pathRef.current;
    const dotEl = dotRef.current;
    const haloEl = haloRef.current;
    if (!pathEl || !dotEl || !haloEl || !svgPath) return;

    const totalLen = pathEl.getTotalLength();
    if (!Number.isFinite(totalLen) || totalLen <= 1) return;

    if (reduced) {
      const pt = pathEl.getPointAtLength(totalLen * ((activeSector + 0.5) / 3));
      dotEl.setAttribute('cx', pt.x.toFixed(1));
      dotEl.setAttribute('cy', pt.y.toFixed(1));
      haloEl.setAttribute('cx', pt.x.toFixed(1));
      haloEl.setAttribute('cy', pt.y.toFixed(1));
      return;
    }

    let rafId = 0;
    let progress = activeSector / 3;
    let lastMs = performance.now();
    let lastSpeedSync = 0;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastMs) / 1000);
      lastMs = now;

      // Orbit within whole circuit, slightly biased smoothly
      progress = (progress + dt * 0.085) % 1;
      const pt = pathEl.getPointAtLength(progress * totalLen);
      const x = pt.x.toFixed(1);
      const y = pt.y.toFixed(1);
      dotEl.setAttribute('cx', x);
      dotEl.setAttribute('cy', y);
      haloEl.setAttribute('cx', x);
      haloEl.setAttribute('cy', y);

      if (now - lastSpeedSync > 120) {
        lastSpeedSync = now;
        const speedWave = Math.round(248 + Math.sin(progress * Math.PI * 6) * 78);
        setSpeedReadout(speedWave);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [svgPath, reduced, activeSector]);

  const activeBrief = SECTOR_BRIEFS[activeSector] ?? SECTOR_BRIEFS[0];

  return (
    <div className="pit-chamfer border border-[#F2F4F8]/16 bg-[#020A1B]/95 p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-mono-data text-[10px] font-semibold tracking-[0.18em] text-[#38BDF8] uppercase">
          <Wind className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{svgPath ? 'Live Sector Telemetry Loop' : 'Aerodynamic Load Telemetry'}</span>
        </div>
        <span className="font-mono-data text-xs font-bold tabular-nums text-[#F2F4F8]">
          {speedReadout} <span className="text-[10px] text-[#A8B2C1]">KM/H</span>
        </span>
      </div>

      {/* Clickable S1 / S2 / S3 Sector Tabs */}
      <div className="mt-3.5 grid grid-cols-3 gap-1.5">
        {SECTOR_BRIEFS.map((sec, idx) => {
          const active = idx === activeSector;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveSector(idx)}
              className={`pit-chamfer-sm relative py-1.5 font-mono-data text-[10px] font-semibold tracking-[0.16em] uppercase transition-colors ${
                active
                  ? 'bg-[#E73B24] text-[#000000]'
                  : 'bg-[#071530] text-[#A8B2C1] hover:text-[#F2F4F8]'
              }`}
            >
              Sector {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Vector Circuit Map with Live Moving Dot OR Wind-Tunnel Envelope */}
      <div className="mt-4 overflow-hidden border border-[#F2F4F8]/10 bg-[#040E24] p-4">
        {svgPath ? (
          <svg
            viewBox="0 0 400 240"
            className="h-44 w-full"
            role="img"
            aria-label={`${title} live sector vector trace`}
          >
            <path
              d={svgPath}
              fill="none"
              stroke="#F2F4F8"
              strokeOpacity="0.16"
              strokeWidth="11"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              ref={pathRef}
              d={svgPath}
              fill="none"
              stroke="#E73B24"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle ref={haloRef} r="10" fill="rgba(231,59,36,0.28)" />
            <circle ref={dotRef} r="4.5" fill="#38BDF8" stroke="#F2F4F8" strokeWidth="1.5" />
          </svg>
        ) : (
          <svg viewBox="0 0 360 120" className="h-32 w-full" aria-hidden="true">
            {[0, 1, 2].map((i) => {
              const active = i === activeSector;
              return (
                <path
                  key={i}
                  d={`M 10 ${35 + i * 26} Q 110 ${15 + i * 22}, 180 ${65 - i * 10} T 350 ${42 + i * 18}`}
                  fill="none"
                  stroke={active ? '#E73B24' : 'rgba(56,189,248,0.32)'}
                  strokeWidth={active ? '3' : '1.5'}
                />
              );
            })}
          </svg>
        )}
      </div>

      {/* Selected Sector Details */}
      <div className="mt-3.5 flex items-center justify-between border-t border-[#F2F4F8]/10 pt-3">
        <div>
          <p className="font-mono-data text-[10px] tracking-[0.14em] text-[#E73B24] uppercase">
            {activeBrief.tag} · {activeBrief.gearRange}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-[#F2F4F8]">{activeBrief.title}</p>
        </div>
        <span className="inline-flex items-center gap-1 font-mono-data text-[10px] text-[#A8B2C1]">
          <Timer className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
          {activeBrief.load}
        </span>
      </div>
    </div>
  );
}

export function VelocityTrackStrip({
  currentSlug,
  onSelectCircuit,
}: {
  currentSlug: string;
  onSelectCircuit: (slug: string, title: string) => void;
}) {
  const reduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [skewDeg, setSkewDeg] = useState(0);

  const dragState = useRef({ down: false, startX: 0, scrollLeft: 0, moved: false, lastX: 0 });

  const ordered = useMemo(() => CIRCUIT_POSTERS, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    dragState.current = {
      down: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      moved: false,
      lastX: e.clientX,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    const st = dragState.current;
    if (!el || !st.down) return;
    const dx = e.clientX - st.startX;
    if (Math.abs(dx) > 6) st.moved = true;
    el.scrollLeft = st.scrollLeft - dx;

    const vel = e.clientX - st.lastX;
    st.lastX = e.clientX;
    if (!reduced) {
      setSkewDeg(Math.max(-6, Math.min(6, vel * 0.28)));
    }
  };

  const endDrag = () => {
    dragState.current.down = false;
    setSkewDeg(0);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono-data text-[10px] font-semibold tracking-[0.2em] text-[#E73B24] uppercase">
            World Tour Filmstrip · Drag to Explore
          </p>
          <h2 className="mt-1 font-display text-3xl leading-none font-extrabold tracking-tight text-[#F2F4F8] uppercase sm:text-4xl">
            Switch Circuit Blueprint
          </h2>
        </div>
        <span className="font-mono-data text-[10px] tracking-[0.16em] text-[#A8B2C1] uppercase">
          09 Venues · Click Any Plate
        </span>
      </div>

      <div
        ref={trackRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onPointerCancel={endDrag}
        className="no-scrollbar flex cursor-grab gap-4 overflow-x-auto pb-2 active:cursor-grabbing"
      >
        {ordered.map((item, idx) => {
          const isCurrent = item.slug === currentSlug;
          return (
            <motion.button
              key={item.slug}
              type="button"
              onClick={() => {
                if (!dragState.current.moved) {
                  onSelectCircuit(item.slug, item.title.toUpperCase());
                }
              }}
              animate={reduced ? undefined : { skewX: skewDeg }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              className={`pit-chamfer group relative w-[260px] shrink-0 overflow-hidden border text-left transition-colors sm:w-[300px] ${
                isCurrent
                  ? 'border-[#E73B24] bg-[#0B224D]'
                  : 'border-[#F2F4F8]/14 bg-[#030C20] hover:border-[#F2F4F8]/45'
              }`}
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-[#020816]">
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030C20] via-[#030C20]/25 to-transparent"
                />
                <span className="absolute top-2.5 left-3 font-mono-data text-[10px] font-bold tracking-[0.16em] text-[#F2F4F8]/80">
                  0{idx + 1}
                </span>
                {isCurrent && (
                  <span className="pit-chamfer-sm absolute top-2.5 right-2.5 bg-[#E73B24] px-2 py-0.5 font-mono-data text-[9px] font-bold tracking-[0.14em] text-[#000000] uppercase">
                    Active
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 p-3.5">
                <div className="min-w-0">
                  <p className="font-mono-data text-[9px] tracking-[0.14em] text-[#E73B24] uppercase">
                    {item.country}
                  </p>
                  <p className="mt-0.5 truncate font-display text-xl leading-none font-bold text-[#F2F4F8] uppercase">
                    {item.title}
                  </p>
                </div>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-[#A8B2C1] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#E73B24]"
                  aria-hidden="true"
                />
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
