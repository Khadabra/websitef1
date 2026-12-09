import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, RotateCcw, X } from 'lucide-react';
import {
  CAR_ANGLES,
  type ChassisComponentId,
  THREE_MODELS,
} from '../../data/hyundaiF1Data';
import { ensureGsapScrollTrigger, useReducedMotion } from '../../hooks/useKieranMotion';
import { PitButton, PitEditorialLink } from './PitButton';
import { MediaFrame } from './SharedUI';

const LazySceneViewport = lazy(() =>
  import('../../three/ThreeStages').then((m) => ({ default: m.SceneViewport }))
);

interface AeroHotspot {
  id: string;
  code: string;
  label: string;
  componentId: ChassisComponentId;
  angleId: string;
  partner: string;
  summary: string;
  anchorWorld: [number, number, number];
  camera: { position: [number, number, number]; target: [number, number, number] };
}

const OVERVIEW_CAMERA: { position: [number, number, number]; target: [number, number, number] } = {
  position: [1.68, 0.54, 2.36],
  target: [0.0, -0.1, -0.04],
};

const AERO_HOTSPOTS: AeroHotspot[] = [
  {
    id: 'front-wing',
    code: '01',
    label: 'Front Wing & Endplate',
    componentId: 'front-wing',
    angleId: 'nose',
    partner: 'S-Oil · Samsung · SK Hynix',
    summary:
      'Multi-element gull-wing front wing carrying S-Oil on the outer endplate and Samsung/SK Hynix across upper flaps ahead of the drop nosecone.',
    anchorWorld: [0.35, -0.22, 1.11],
    camera: { position: [1.34, 0.36, 2.12], target: [0.4, -0.18, 0.84] },
  },
  {
    id: 'floor-vane',
    code: '02',
    label: 'Floor Edge & Bargeboard',
    componentId: 'floor-venturi',
    angleId: 'iso',
    partner: 'KB Financial Group · Shinsegae · SK Hynix',
    summary:
      'Exposed 3K twill carbon ground-effect bargeboard and Venturi skirt isolating institutional gold and crimson marks cleanly.',
    anchorWorld: [0.46, -0.24, 0.04],
    camera: { position: [1.74, 0.24, 1.32], target: [0.22, -0.2, -0.22] },
  },
  {
    id: 'sidepod',
    code: '03',
    label: 'Sculpted Sidepod Undercut',
    componentId: 'sidepod',
    angleId: 'side',
    partner: 'Samsung Group',
    summary:
      'Primary white wordmark spanning the satin Hyundai Blue (#081F48) sidepod curvature beneath the Racing Red aerodynamic boundary.',
    anchorWorld: [0.42, -0.09, -0.18],
    camera: { position: [1.96, 0.32, 0.88], target: [0.18, -0.12, -0.4] },
  },
  {
    id: 'engine-cover',
    code: '04',
    label: 'Airbox & Engine Cover',
    componentId: 'engine-cover',
    angleId: 'side',
    partner: 'Hyundai · N-Line',
    summary:
      'Stacked Hyundai oval above the diagonal N-Line slash directly ahead of the trailing shark-fin #27 racing numeral.',
    anchorWorld: [0.14, 0.04, -0.52],
    camera: { position: [1.84, 0.48, 0.4], target: [0.12, 0.0, -0.68] },
  },
  {
    id: 'rear-drs',
    code: '05',
    label: 'Rear Wing & DRS Plane',
    componentId: 'rear-wing',
    angleId: 'rear',
    partner: 'Hyundai · Samsung · Shinsegae',
    summary:
      'Curved transition rear wing featuring a center V-notch DRS flap (HYUNDAI) over a SAMSUNG mainplane and swan-neck pylon.',
    anchorWorld: [0.04, 0.2, -1.24],
    camera: { position: [1.52, 0.62, 0.32], target: [0.34, 0.1, -1.18] },
  },
];

function mapPartToZoneId(cid: ChassisComponentId | null): string | null {
  if (!cid) return null;
  if (cid === 'front-wing' || cid === 'wheel-assembly' || cid === 'suspension') return 'front-wing';
  if (cid === 'floor-venturi') return 'floor-vane';
  if (cid === 'sidepod') return 'sidepod';
  if (cid === 'engine-cover' || cid === 'halo-cockpit') return 'engine-cover';
  if (cid === 'rear-wing') return 'rear-drs';
  return null;
}

export function CarAnatomyHotspotSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinElementsRef = useRef<Record<string, HTMLElement | null>>({});
  const reduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const chassisModel = THREE_MODELS[0];
  const pinAnchors = useMemo(
    () => AERO_HOTSPOTS.map((h) => ({ id: h.id, world: h.anchorWorld })),
    []
  );

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reduced) return;
    ensureGsapScrollTrigger();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-anatomy-left]',
        { y: 32, opacity: 0.25 },
        {
          y: 0,
          opacity: 1,
          ease: 'none',
          force3D: true,
          scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 38%', scrub: true },
        }
      );

      gsap.fromTo(
        '[data-anatomy-right]',
        { y: 32, opacity: 0.25 },
        {
          y: 0,
          opacity: 1,
          ease: 'none',
          force3D: true,
          scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 38%', scrub: true },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [reduced]);

  const activeIdx = AERO_HOTSPOTS.findIndex((s) => s.id === selectedId);
  const activeSpot = activeIdx >= 0 ? AERO_HOTSPOTS[activeIdx] : null;
  const hoveredSpot = AERO_HOTSPOTS.find((s) => s.id === hoveredId) ?? null;
  const matchedAngle = activeSpot
    ? CAR_ANGLES.find((a) => a.id === activeSpot.angleId) ?? CAR_ANGLES[0]
    : null;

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
      className="relative min-h-[82vh] overflow-hidden border-t border-[#F2F4F8]/12 bg-[#000000] px-5 py-20 text-[#F2F4F8] md:px-10 md:py-24"
    >
      <div
        aria-hidden="true"
        data-parallax="0.12"
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          background: activeSpot
            ? 'radial-gradient(ellipse 58% 58% at 34% 58%, rgba(22, 56, 118, 0.56) 0%, rgba(12, 34, 78, 0.28) 46%, rgba(0, 0, 0, 0) 76%)'
            : 'radial-gradient(ellipse 72% 52% at 50% 62%, rgba(20, 52, 112, 0.52) 0%, rgba(10, 28, 66, 0.24) 48%, rgba(0, 0, 0, 0) 78%)',
        }}
      />

      <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col justify-between">
        {/* Top Architectural Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#F2F4F8]/14 pb-7 md:flex-row md:items-end">
          <div data-anatomy-left className="will-change-transform">
            <p className="font-mono-data text-xs font-semibold tracking-[0.2em] uppercase text-[#A8B2C1]">
              {activeSpot
                ? `COMPONENT DETAIL · ZONE ${activeSpot.code} / 05`
                : 'HGF1-27 CHASSIS ANATOMY · CLICK ANY PIN OR PART FOR DETAILS'}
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

        {/* Constant-Width Steady 3D Studio Stage + Overlaid Component Notification */}
        <div className="relative mt-6">
          {/* Hover Status Strip */}
          <div className="mb-2 h-5 font-mono-data text-xs uppercase tracking-[0.16em]">
            {hoveredSpot ? (
              <span className="text-[#E73B24]">
                {hoveredSpot.code} · {hoveredSpot.label} · {hoveredSpot.partner}
              </span>
            ) : activeSpot ? (
              <span className="text-[#A8B2C1]">
                Inspecting Zone {activeSpot.code} · Press Esc or Full Chassis to reset view
              </span>
            ) : (
              <span className="text-[#A8B2C1]/75">
                Interactive Component Map · Click markers 01 to 05 on chassis
              </span>
            )}
          </div>

          <div className="relative h-[440px] w-full sm:h-[490px] lg:h-[540px]">
            <div className="absolute inset-0">
              <Suspense
                fallback={
                  <div className="flex h-full w-full items-center justify-center p-6">
                    <MediaFrame
                      src="/assets/car/06_f1_car_isometric_view.webp"
                      alt="HGF1-27 3D stage loading preview"
                      contain
                      className="max-h-[420px] w-full"
                    />
                  </div>
                }
              >
                <LazySceneViewport
                  model={chassisModel}
                  finish="hyundai-blue"
                  lightingPreset="studio"
                  explodeAmount={0}
                  wireframe={false}
                  autoRotate={false}
                  interactiveOrbit={false}
                  showTurntable={false}
                  cameraPreset={activeSpot ? activeSpot.camera : OVERVIEW_CAMERA}
                  selectedComponentId={activeSpot ? activeSpot.componentId : null}
                  onSelectComponent={(cid) => {
                    const mapped = mapPartToZoneId(cid);
                    setSelectedId((prev) => (mapped === null ? null : mapped === prev ? null : mapped));
                  }}
                  pinAnchors={pinAnchors}
                  pinElementsRef={pinElementsRef}
                  backgroundHex="#000000"
                  fallbackImage="/assets/car/06_f1_car_isometric_view.webp"
                  fallbackAlt="HGF1-27 3D Aero Chassis"
                />
              </Suspense>
            </div>

            {/* 5 Projected 3D Reticle Markers Locked Smoothly Onto Chassis Zones */}
            <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
              {AERO_HOTSPOTS.map((spot) => {
                const isSelected = spot.id === selectedId;
                const isHover = spot.id === hoveredId;
                return (
                  <button
                    key={spot.id}
                    ref={(node) => {
                      pinElementsRef.current[spot.id] = node;
                    }}
                    type="button"
                    aria-label={`Inspect ${spot.code} ${spot.label}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedId(isSelected ? null : spot.id)}
                    onMouseEnter={() => setHoveredId(spot.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(spot.id)}
                    onBlur={() => setHoveredId(null)}
                    style={{ left: '50%', top: '50%', opacity: 0 }}
                    className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center transition-opacity duration-200 focus:outline-none"
                  >
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full border font-mono-data text-[10px] font-bold tabular-nums transition-transform duration-200 ${
                        isSelected
                          ? 'scale-115 border-[#F2F4F8] bg-[#E73B24] text-[#000000]'
                          : isHover
                            ? 'scale-110 border-[#E73B24] bg-[#081F48] text-[#F2F4F8]'
                            : 'border-[#F2F4F8]/70 bg-[#081F48]/90 text-[#F2F4F8]'
                      }`}
                    >
                      {spot.code}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Smooth Floating Notification / Detail Drawer (Over Empty Stage Space, Zero Canvas Reflow!) */}
          <AnimatePresence mode="wait">
            {activeSpot && matchedAngle && (
              <motion.aside
                key={activeSpot.id}
                data-testid="anatomy-component-notification"
                aria-label={`Component detail notification for ${activeSpot.label}`}
                initial={reduced ? { opacity: 1 } : { opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, x: 20 }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
                }
                className="pointer-events-auto relative z-30 mt-4 border border-[#F2F4F8]/20 bg-[#081F48]/92 p-5 text-[#F2F4F8] shadow-2xl backdrop-blur-md lg:absolute lg:top-1/2 lg:right-2 lg:mt-0 lg:w-[420px] lg:-translate-y-1/2 lg:p-6"
              >
                <div className="flex items-start justify-between gap-3 border-b border-[#F2F4F8]/14 pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono-data text-[11px] uppercase tracking-[0.16em]">
                      <span className="font-bold text-[#E73B24]">ZONE {activeSpot.code}</span>
                      <span aria-hidden="true" className="text-[#F2F4F8]/35">
                        /
                      </span>
                      <span className="text-[#A8B2C1]">{activeSpot.partner}</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-2xl leading-tight font-extrabold uppercase text-[#F2F4F8] sm:text-3xl">
                      {activeSpot.label}
                    </h3>
                  </div>

                  <button
                    type="button"
                    aria-label="Close component detail"
                    onClick={() => setSelectedId(null)}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[#F2F4F8]/20 bg-[#000000]/45 text-[#F2F4F8] transition-colors hover:border-[#E73B24] hover:text-[#E73B24]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#E2E8F0]">{activeSpot.summary}</p>

                <dl className="mt-4 divide-y divide-[#F2F4F8]/14 border-y border-[#F2F4F8]/14">
                  {matchedAngle.highlights.map((hl) => (
                    <div key={hl.zone} className="py-2.5">
                      <dt className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F2F4F8]">
                        {hl.zone}
                      </dt>
                      <dd className="mt-0.5 text-xs leading-relaxed text-[#A8B2C1]">{hl.detail}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Previous zone"
                      onClick={() => handleStep(-1)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 border border-[#F2F4F8]/20 bg-[#000000]/40 px-3 font-mono-data text-xs uppercase tracking-[0.12em] text-[#F2F4F8] transition-colors hover:border-[#E73B24]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5 text-[#E73B24]" aria-hidden="true" />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      aria-label="Next zone"
                      onClick={() => handleStep(1)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 border border-[#F2F4F8]/20 bg-[#000000]/40 px-3 font-mono-data text-xs uppercase tracking-[0.12em] text-[#F2F4F8] transition-colors hover:border-[#E73B24]"
                    >
                      <span>Next</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#E73B24]" aria-hidden="true" />
                    </button>
                  </div>

                  <PitEditorialLink
                    to={`/garage?angle=${matchedAngle.id}`}
                    icon={<ArrowUpRight className="h-4 w-4 text-[#E73B24]" aria-hidden="true" />}
                  >
                    Open in 3D Garage
                  </PitEditorialLink>
                </div>
              </motion.aside>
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
                    selected ? 'font-bold text-[#E73B24]' : 'text-[#A8B2C1]/70'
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
