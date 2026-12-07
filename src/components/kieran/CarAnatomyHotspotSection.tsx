import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, RotateCcw } from 'lucide-react';
import { CAR_ANGLES } from '../../data/hyundaiF1Data';
import { ensureGsapScrollTrigger, useReducedMotion } from '../../hooks/useKieranMotion';
import { PitButton, PitEditorialLink } from './PitButton';

interface AeroHotspot {
  id: string;
  code: string;
  label: string;
  xPct: number;
  yPct: number;
  angleId: string;
  partner: string;
  summary: string;
  leaderTarget: { x: number; y: number };
}

const AERO_HOTSPOTS: AeroHotspot[] = [
  {
    id: 'front-wing',
    code: '01',
    label: 'Front Wing & Endplate',
    xPct: 92,
    yPct: 74,
    angleId: 'nose',
    partner: 'S-Oil · Samsung · SK Hynix',
    summary:
      'Multi-element front wing camber carrying S-Oil on the outer endplate and Samsung/SK Hynix across upper flaps.',
    leaderTarget: { x: 38, y: 54 },
  },
  {
    id: 'floor-vane',
    code: '02',
    label: 'Floor Edge & Bargeboard',
    xPct: 62,
    yPct: 76,
    angleId: 'iso',
    partner: 'KB Financial Group · Shinsegae',
    summary:
      'Exposed Core Black (#000000) carbon ground-effect edge isolating institutional gold and crimson marks cleanly.',
    leaderTarget: { x: 46, y: 62 },
  },
  {
    id: 'sidepod',
    code: '03',
    label: 'Sculpted Sidepod Undercut',
    xPct: 50,
    yPct: 61,
    angleId: 'side',
    partner: 'Samsung Group',
    summary:
      'Primary white wordmark spanning the satin Hyundai Blue (#081F48) sidepod curvature beneath Racing Red aero boundary.',
    leaderTarget: { x: 44, y: 52 },
  },
  {
    id: 'engine-cover',
    code: '04',
    label: 'Airbox & Engine Cover',
    xPct: 41,
    yPct: 31,
    angleId: 'side',
    partner: 'Hyundai · N-Line',
    summary:
      'Stacked Hyundai emblem above the diagonal N-Line slash directly ahead of the #27 shark fin numeral.',
    leaderTarget: { x: 39, y: 40 },
  },
  {
    id: 'rear-drs',
    code: '05',
    label: 'Rear Wing & DRS Plane',
    xPct: 11,
    yPct: 39,
    angleId: 'rear',
    partner: 'Hyundai · Shinsegae',
    summary:
      'High-downforce twin endplate cutout and upper DRS flap balanced for head-on and chase camera legibility.',
    leaderTarget: { x: 36, y: 46 },
  },
];

export function CarAnatomyHotspotSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pointerShift, setPointerShift] = useState({ x: 0, y: 0 });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const dollyY = useTransform(scrollYProgress, [0, 1], [34, -34]);
  const dollyX = useTransform(scrollYProgress, [0, 1], [-22, 22]);
  const dollyScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.91, 1.03, 0.96]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reduced) return;
    ensureGsapScrollTrigger();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-anatomy-left]',
        { y: 36, clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.25 },
        {
          y: 0,
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          ease: 'none',
          force3D: true,
          scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 34%', scrub: true },
        }
      );

      gsap.fromTo(
        '[data-anatomy-right]',
        { y: 36, opacity: 0.2 },
        {
          y: 0,
          opacity: 1,
          ease: 'none',
          force3D: true,
          scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 34%', scrub: true },
        }
      );

      gsap.fromTo(
        '[data-anatomy-wipe]',
        { clipPath: 'inset(0% 50% 0% 50%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 86%', end: 'top 24%', scrub: true },
        }
      );

      gsap.fromTo(
        '[data-anatomy-reticle]',
        { scale: 0, rotate: -45, opacity: 0 },
        {
          scale: 1,
          rotate: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.08,
          ease: 'back.out(2.2)',
          scrollTrigger: { trigger: '[data-anatomy-wipe]', start: 'top 72%', once: true },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [reduced]);

  const activeIdx = AERO_HOTSPOTS.findIndex((s) => s.id === selectedId);
  const activeSpot = activeIdx >= 0 ? AERO_HOTSPOTS[activeIdx] : null;
  const matchedAngle = activeSpot
    ? CAR_ANGLES.find((a) => a.id === activeSpot.angleId) ?? CAR_ANGLES[0]
    : null;
  const hoveredSpot = AERO_HOTSPOTS.find((s) => s.id === hoveredId) ?? null;

  useEffect(() => {
    if (!activeSpot) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedId(null);
      } else if (e.key === 'ArrowRight') {
        setSelectedId(AERO_HOTSPOTS[(activeIdx + 1) % AERO_HOTSPOTS.length].id);
      } else if (e.key === 'ArrowLeft') {
        setSelectedId(
          AERO_HOTSPOTS[(activeIdx - 1 + AERO_HOTSPOTS.length) % AERO_HOTSPOTS.length].id
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIdx, activeSpot]);

  const handleStep = (delta: number) => {
    if (activeIdx < 0) return;
    const next = (activeIdx + delta + AERO_HOTSPOTS.length) % AERO_HOTSPOTS.length;
    setSelectedId(AERO_HOTSPOTS[next].id);
  };

  return (
    <section
      ref={sectionRef}
      id="aero-anatomy"
      data-surface-polarity="dark"
      data-testid="car-anatomy-section"
      onPointerMove={(e) => {
        if (reduced || !activeSpot || e.pointerType === 'touch') return;
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - (rect.left + rect.width / 2)) / rect.width;
        const ny = (e.clientY - (rect.top + rect.height / 2)) / rect.height;
        setPointerShift({ x: nx * 16, y: ny * 10 });
      }}
      onPointerLeave={() => setPointerShift({ x: 0, y: 0 })}
      className="relative min-h-[82vh] overflow-hidden border-t border-[#F2F4F8]/12 bg-[#000000] px-5 py-20 text-[#F2F4F8] md:px-10 md:py-24"
    >
      {/* Dynamic Atmospheric Floor Light reacting between Overview & Focus */}
      <div
        aria-hidden="true"
        data-parallax="0.12"
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          background: activeSpot
            ? 'radial-gradient(ellipse 52% 56% at 32% 54%, rgba(8, 31, 72, 0.58) 0%, rgba(231, 59, 36, 0.08) 42%, rgba(0, 0, 0, 0) 74%)'
            : 'radial-gradient(ellipse 68% 48% at 50% 60%, rgba(8, 31, 72, 0.48) 0%, rgba(0, 0, 0, 0) 74%)',
        }}
      />

      <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col justify-between">
        {/* Top Architectural Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#F2F4F8]/14 pb-7 md:flex-row md:items-end">
          <div data-anatomy-left className="will-change-transform">
            <p className="font-mono-data text-xs font-semibold tracking-[0.2em] uppercase text-[#A8B2C1]">
              {activeSpot
                ? `WIND-TUNNEL INSPECTION · ZONE ${activeSpot.code} / 05`
                : 'HGF1-27 CHASSIS ANATOMY · SELECT ANY RETICLE TO FOCUS'}
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight uppercase text-[#F2F4F8] sm:text-6xl">
              Aero &amp; Partner Zoning
            </h2>
          </div>

          <div data-anatomy-right className="flex items-center gap-4 will-change-transform">
            {activeSpot && (
              <PitButton
                variant="outline"
                size="sm"
                onClick={() => setSelectedId(null)}
                iconBefore={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Full Chassis
              </PitButton>
            )}
            <PitEditorialLink
              to={matchedAngle ? `/garage?angle=${matchedAngle.id}` : '/garage'}
              icon={<ArrowUpRight className="h-4 w-4 text-[#E73B24]" aria-hidden="true" />}
            >
              3D Garage
            </PitEditorialLink>
          </div>
        </div>

        {/* Main Spatial Stage (Toggles Seamlessly Between Full Profile & In-Context Cutaway Focus) */}
        <div className="relative mt-10 flex min-h-[460px] items-center justify-center lg:min-h-[520px]">
          {/* Base Chassis Silhouette (Recedes smoothly into ambient depth when Focus Mode activates) */}
          <motion.div
            animate={
              activeSpot
                ? {
                    opacity: 0.12,
                    scale: reduced ? 1 : 0.94,
                    filter: reduced ? 'blur(0px)' : 'blur(6px)',
                  }
                : { opacity: 1, scale: 1, filter: 'blur(0px)' }
            }
            transition={
              reduced ? { duration: 0 } : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
            }
            className={`relative w-full max-w-[1140px] ${
              activeSpot ? 'pointer-events-none hidden select-none lg:block' : 'z-20'
            }`}
          >
            {/* Hover Micro-Telemetry Line */}
            <div className="mb-4 h-6 text-center font-mono-data text-xs uppercase tracking-[0.18em]">
              {hoveredSpot && !activeSpot ? (
                <span className="text-[#E73B24]">
                  {hoveredSpot.code} · {hoveredSpot.label} · {hoveredSpot.partner}
                </span>
              ) : (
                <span className="text-[#A8B2C1]/70">
                  Interactive Wind-Tunnel Surface Map
                </span>
              )}
            </div>

            <motion.div
              data-anatomy-wipe
              style={
                reduced || activeSpot
                  ? undefined
                  : { y: dollyY, x: dollyX, scale: dollyScale }
              }
              className="relative inline-block w-full will-change-transform"
            >
              <img
                src="/assets/car/06_f1_car_side_view.webp"
                alt="HGF1-27 Concept Car Side Profile"
                width={633}
                height={158}
                loading="lazy"
                decoding="async"
                className="w-full object-contain drop-shadow-[0_38px_52px_rgba(0,0,0,0.95)]"
              />

              {/* 5 Architectural Reticle Markers */}
              {!activeSpot &&
                AERO_HOTSPOTS.map((spot) => {
                  const isHover = spot.id === hoveredId;
                  return (
                    <button
                      key={spot.id}
                      data-anatomy-reticle
                      type="button"
                      aria-label={`Inspect ${spot.label}`}
                      onClick={() => setSelectedId(spot.id)}
                      onMouseEnter={() => setHoveredId(spot.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onFocus={() => setHoveredId(spot.id)}
                      onBlur={() => setHoveredId(null)}
                      style={{ left: `${spot.xPct}%`, top: `${spot.yPct}%` }}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center focus:outline-none"
                    >
                      {!reduced && (
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-1 rounded-full border transition-transform duration-300 ${
                            isHover
                              ? 'scale-125 border-[#E73B24]'
                              : 'animate-ping border-[#F2F4F8]/35'
                          }`}
                        />
                      )}
                      <span
                        className={`relative flex h-7 w-7 items-center justify-center rounded-full border font-mono-data text-[10px] font-bold tabular-nums transition-all duration-200 ${
                          isHover
                            ? 'scale-115 border-[#F2F4F8] bg-[#E73B24] text-[#000000]'
                            : 'border-[#F2F4F8]/60 bg-[#081F48]/90 text-[#F2F4F8]'
                        }`}
                      >
                        {spot.code}
                      </span>
                    </button>
                  );
                })}
            </motion.div>
          </motion.div>

          {/* In-Context Cutaway Morph + Animated SVG Elbow Leader Line + Floating Unboxed HUD */}
          <AnimatePresence mode="wait">
            {activeSpot && matchedAngle && (
              <motion.div
                key={activeSpot.id}
                initial={reduced ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.25 }}
                className="relative z-30 grid w-full grid-cols-1 items-center gap-10 lg:absolute lg:inset-0 lg:grid-cols-12"
              >
                {/* SVG Architectural Elbow Leader Line connecting Cutaway Focal Node to Floating HUD */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 z-20 hidden h-full w-full lg:block"
                >
                  <motion.path
                    d={`M ${activeSpot.leaderTarget.x} ${activeSpot.leaderTarget.y} L ${
                      activeSpot.leaderTarget.x + 11
                    } 36 L 62 36`}
                    fill="none"
                    stroke="#E73B24"
                    strokeWidth="0.22"
                    initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }
                    }
                  />
                  <motion.circle
                    cx={activeSpot.leaderTarget.x}
                    cy={activeSpot.leaderTarget.y}
                    r="0.7"
                    fill="#E73B24"
                    initial={reduced ? { scale: 1 } : { scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={reduced ? { duration: 0 } : { delay: 0.08, duration: 0.3 }}
                  />
                  <motion.circle
                    cx={activeSpot.leaderTarget.x}
                    cy={activeSpot.leaderTarget.y}
                    r="1.8"
                    fill="none"
                    stroke="#F2F4F8"
                    strokeOpacity="0.45"
                    strokeWidth="0.16"
                    initial={reduced ? { scale: 1 } : { scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={reduced ? { duration: 0 } : { delay: 0.12, duration: 0.35 }}
                  />
                </svg>

                {/* Left Unboxed Floating Cutaway Hero with Subtle Pointer Parallax */}
                <motion.div
                  initial={reduced ? false : { opacity: 0, scale: 0.88, x: -36 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    x: pointerShift.x,
                    y: pointerShift.y,
                  }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, x: -24 }}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 170, damping: 24 }
                  }
                  className="relative flex items-center justify-center py-6 lg:col-span-7"
                >
                  <img
                    src={matchedAngle.image}
                    alt={matchedAngle.title}
                    loading="lazy"
                    decoding="async"
                    className="max-h-[360px] w-full max-w-[680px] object-contain drop-shadow-[0_38px_54px_rgba(8,31,72,0.75)]"
                  />
                </motion.div>

                {/* Right Unboxed Floating Staggered HUD Typography (No Bordered Card Boxes!) */}
                <motion.div
                  initial={reduced ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { duration: 0.45, delay: 0.16, ease: [0.22, 1, 0.36, 1] }
                  }
                  className="relative z-30 space-y-6 lg:col-span-5 lg:pl-6"
                >
                  <div>
                    <div className="flex items-center gap-3 font-mono-data text-xs uppercase tracking-[0.18em]">
                      <span className="text-[#E73B24] font-bold">ZONE {activeSpot.code}</span>
                      <span aria-hidden="true" className="text-[#F2F4F8]/30">
                        /
                      </span>
                      <span className="text-[#A8B2C1]">{activeSpot.partner}</span>
                    </div>

                    <h3 className="mt-2 font-display text-4xl leading-[0.9] font-extrabold uppercase text-[#F2F4F8] sm:text-5xl">
                      {activeSpot.label}
                    </h3>

                    <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A8B2C1] md:text-base">
                      {activeSpot.summary}
                    </p>
                  </div>

                  {/* Clean Hairline Spec Breakdown */}
                  <dl className="divide-y divide-[#F2F4F8]/14 border-y border-[#F2F4F8]/14">
                    {matchedAngle.highlights.map((hl, idx) => (
                      <motion.div
                        key={hl.zone}
                        initial={reduced ? false : { opacity: 0, x: 14 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={
                          reduced
                            ? { duration: 0 }
                            : { duration: 0.35, delay: 0.22 + idx * 0.08 }
                        }
                        className="py-3"
                      >
                        <dt className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F2F4F8]">
                          {hl.zone}
                        </dt>
                        <dd className="mt-1 text-xs leading-relaxed text-[#A8B2C1]">
                          {hl.detail}
                        </dd>
                      </motion.div>
                    ))}
                  </dl>

                  {/* Minimalist In-Stage Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        aria-label="Previous zone"
                        onClick={() => handleStep(-1)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 font-mono-data text-xs uppercase tracking-[0.14em] text-[#A8B2C1] transition-colors hover:text-[#F2F4F8]"
                      >
                        <ArrowLeft className="h-4 w-4 text-[#E73B24]" aria-hidden="true" />
                        <span>Prev</span>
                      </button>
                      <button
                        type="button"
                        aria-label="Next zone"
                        onClick={() => handleStep(1)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 font-mono-data text-xs uppercase tracking-[0.14em] text-[#A8B2C1] transition-colors hover:text-[#F2F4F8]"
                      >
                        <span>Next</span>
                        <ArrowRight className="h-4 w-4 text-[#E73B24]" aria-hidden="true" />
                      </button>
                    </div>

                    <PitEditorialLink
                      to={`/garage?angle=${matchedAngle.id}`}
                      icon={<ArrowUpRight className="h-4 w-4 text-[#E73B24]" aria-hidden="true" />}
                    >
                      Inspect Cutaway in Garage
                    </PitEditorialLink>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Hairline Zone Index Strip */}
        <div
          className="mt-8 grid grid-cols-2 divide-y divide-[#F2F4F8]/10 border-t border-[#F2F4F8]/14 pt-2 sm:grid-cols-5 sm:divide-y-0"
          role="tablist"
          aria-label="Chassis aero zones"
        >
          {AERO_HOTSPOTS.map((spot) => {
            const selected = spot.id === selectedId;
            return (
              <button
                key={spot.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setSelectedId(selected ? null : spot.id)}
                onMouseEnter={() => setHoveredId(spot.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`relative flex min-h-[52px] flex-col justify-center px-3 py-2 text-left transition-colors ${
                  selected ? 'text-[#F2F4F8]' : 'text-[#A8B2C1] hover:text-[#F2F4F8]'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="aero-zone-underline"
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 360, damping: 32 }
                    }
                    className="absolute inset-x-0 top-0 h-[2px] bg-[#E73B24]"
                  />
                )}
                <span
                  className={`font-mono-data text-[10px] tabular-nums ${
                    selected ? 'text-[#E73B24] font-bold' : 'text-[#A8B2C1]/70'
                  }`}
                >
                  {spot.code}
                </span>
                <span className="mt-0.5 truncate font-display text-base font-bold uppercase tracking-wide">
                  {spot.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
