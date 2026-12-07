import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import gsap from 'gsap';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Waves,
  Wind,
  ZoomIn,
} from 'lucide-react';
import {
  CircuitTelemetrySandbox,
  LiveVectorSectorCard,
  VelocityTrackStrip,
} from '../components/kieran/CircuitTelemetryLab';
import { HyundaiAeroBackdrop } from '../components/kieran/HyundaiAeroBackdrop';
import { PitButton, PitIconButton } from '../components/kieran/PitButton';
import { RipplePhotoCanvas } from '../components/kieran/RipplePhotoCanvas';
import { useRouteCurtain } from '../context/RouteCurtainContext';
import { CIRCUIT_POSTERS } from '../data/circuitPostersData';
import { RACE_CALENDAR } from '../data/hyundaiF1Data';
import { ensureGsapScrollTrigger, useReducedMotion } from '../hooks/useKieranMotion';

export function RaceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { transitionTo } = useRouteCurtain();
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);

  const [aeroOverlay, setAeroOverlay] = useState(true);
  const [zoomActive, setZoomActive] = useState(false);

  const calendarMatch = RACE_CALENDAR.find((r) => r.slug === slug);
  const posterIndex = CIRCUIT_POSTERS.findIndex((p) => p.slug === slug);
  const posterMatch = posterIndex >= 0 ? CIRCUIT_POSTERS[posterIndex] : undefined;

  useEffect(() => {
    const el = rootRef.current;
    if (!el || reduced) return;
    ensureGsapScrollTrigger();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-rd-hero-reveal]',
        { clipPath: 'inset(0% 0% 100% 0%)', y: 24, opacity: 0.2 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.08,
          ease: 'power3.out',
        }
      );

      gsap.fromTo(
        '[data-rd-photo-stage]',
        { clipPath: 'inset(8% 4% 8% 4%)', scale: 0.96, opacity: 0.35 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          opacity: 1,
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: '[data-rd-bento]',
            start: 'top 92%',
            end: 'top 38%',
            scrub: true,
          },
        }
      );

      gsap.utils.toArray<HTMLElement>('[data-rd-hinge]').forEach((node) => {
        gsap.set(node, { transformPerspective: 1000, transformOrigin: 'top center' });
        gsap.fromTo(
          node,
          { rotateX: -22, y: 26, opacity: 0.2 },
          {
            rotateX: 0,
            y: 0,
            opacity: 1,
            ease: 'none',
            force3D: true,
            scrollTrigger: { trigger: node, start: 'top 92%', end: 'top 48%', scrub: true },
          }
        );
      });
    }, el);

    return () => ctx.revert();
  }, [slug, reduced]);

  if (!calendarMatch && !posterMatch) {
    return (
      <div className="min-h-[70vh] bg-[#020817] px-5 pt-32 pb-24 text-[#F2F4F8] md:px-10">
        <div className="pit-chamfer mx-auto max-w-2xl border border-[#F2F4F8]/14 bg-[#04112B] p-8">
          <h1 className="font-display text-4xl font-extrabold uppercase text-[#F2F4F8]">
            Circuit not found
          </h1>
          <PitButton
            to="/racing"
            variant="primary"
            iconBefore={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
            className="mt-6"
          >
            Back to Racing Calendar
          </PitButton>
        </div>
      </div>
    );
  }

  const title = calendarMatch?.grandPrix ?? posterMatch!.title;
  const country = calendarMatch?.country ?? posterMatch!.country;
  const circuitName = calendarMatch?.circuit ?? posterMatch!.title;
  const summary = calendarMatch?.summary ?? posterMatch!.highlight;
  const distanceKm = calendarMatch?.circuitLengthKm ?? posterMatch!.lengthKm;
  const laps = calendarMatch?.laps ?? posterMatch!.laps;
  const coordinates = posterMatch?.coordinates ?? 'Concept Telemetry Coordinates';
  const posterImage = posterMatch?.src ?? '/assets/circuits/silverstone.webp';
  const posterAlt = posterMatch?.alt ?? title;
  const aeroFocus =
    posterMatch?.aeroFocus ??
    'High-efficiency aerodynamic package calibrated for clean sector transitions and sustained braking stability.';
  const raceNote =
    posterMatch?.raceNote ??
    'Race strategy revolves around track evolution, tire thermal management, and pit-wall undercut windows.';

  const prevPoster =
    CIRCUIT_POSTERS[
      (posterIndex >= 0 ? posterIndex - 1 + CIRCUIT_POSTERS.length : CIRCUIT_POSTERS.length - 1) %
        CIRCUIT_POSTERS.length
    ];
  const nextPoster =
    CIRCUIT_POSTERS[(posterIndex >= 0 ? posterIndex + 1 : 0) % CIRCUIT_POSTERS.length];

  return (
    <div ref={rootRef} className="min-h-screen bg-[#020817] text-[#F2F4F8]">
      {/* 1. Interactive WebGL Ambient Ripple Hero Stage */}
      <section
        data-surface-polarity="dark"
        className="relative overflow-hidden border-b border-[#F2F4F8]/12 pt-28 pb-14 md:pt-32 md:pb-16"
      >
        <HyundaiAeroBackdrop variant="full" />
        <img
          src={posterImage}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020817] via-[#020817]/75 to-[#020817]/40"
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 md:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <PitButton
              to="/racing"
              variant="outline"
              size="sm"
              iconBefore={<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Back to Calendar
            </PitButton>

            <div className="flex items-center gap-2">
              <PitIconButton
                ariaLabel={`Previous circuit: ${prevPoster.title}`}
                size="sm"
                onClick={() =>
                  transitionTo(`/racing/${prevPoster.slug}`, prevPoster.title.toUpperCase())
                }
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </PitIconButton>
              <PitIconButton
                ariaLabel={`Next circuit: ${nextPoster.title}`}
                size="sm"
                onClick={() =>
                  transitionTo(`/racing/${nextPoster.slug}`, nextPoster.title.toUpperCase())
                }
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </PitIconButton>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div data-rd-hero-reveal className="will-change-transform lg:col-span-8">
              <div className="flex items-center gap-2.5 font-mono-data text-[11px] font-semibold tracking-[0.2em] text-[#E73B24] uppercase">
                <span aria-hidden="true" className="h-1.5 w-1.5 bg-[#E73B24]" />
                <span>{country}</span>
                <span className="text-[#F2F4F8]/25">·</span>
                <span className="text-[#A8B2C1]">{coordinates}</span>
              </div>

              <h1 className="mt-2 font-display text-5xl leading-[0.88] font-extrabold tracking-tight text-[#F2F4F8] uppercase sm:text-7xl">
                {title}
              </h1>
              <p className="mt-3 max-w-2xl font-editorial text-lg italic text-[#A8B2C1] sm:text-xl">
                {circuitName} · {summary}
              </p>
            </div>

            {/* Unboxed Hairline Spec Strip (Zero Rounded Container Slop) */}
            <dl
              data-rd-hero-reveal
              className="grid grid-cols-3 gap-5 border-t border-[#F2F4F8]/18 pt-4 will-change-transform lg:col-span-4"
            >
              <div>
                <dt className="font-mono-data text-[9px] tracking-[0.16em] text-[#A8B2C1] uppercase">
                  Length
                </dt>
                <dd className="mt-1 font-display text-2xl leading-none font-extrabold tabular-nums text-[#F2F4F8] sm:text-3xl">
                  {distanceKm}
                </dd>
              </div>
              <div className="border-l border-[#F2F4F8]/14 pl-4">
                <dt className="font-mono-data text-[9px] tracking-[0.16em] text-[#A8B2C1] uppercase">
                  Distance
                </dt>
                <dd className="mt-1 font-display text-2xl leading-none font-extrabold tabular-nums text-[#F2F4F8] sm:text-3xl">
                  {laps} Laps
                </dd>
              </div>
              <div className="border-l border-[#F2F4F8]/14 pl-4">
                <dt className="font-mono-data text-[9px] tracking-[0.16em] text-[#A8B2C1] uppercase">
                  Benchmark
                </dt>
                <dd className="mt-1 font-display text-2xl leading-none font-extrabold text-[#E73B24] sm:text-3xl">
                  0{posterIndex >= 0 ? posterIndex + 1 : 1}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* 2. Interactive Asymmetric Photo & Telemetry Lab Grid (Zero ScrollStack) */}
      <section
        data-surface-polarity="dark"
        data-rd-bento
        className="mx-auto max-w-[1440px] px-5 py-14 md:px-10 md:py-16"
      >
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
          {/* LEFT 7-COL: Interactive GLSL Ripple Distortion Photo Stage */}
          <div className="flex flex-col gap-5 lg:col-span-7">
            <div
              data-rd-photo-stage
              className="pit-chamfer relative overflow-hidden border border-[#F2F4F8]/16 bg-[#030C20] will-change-transform"
            >
              {/* Top Telemetry Framing Bar over Photo */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2F4F8]/12 bg-[#020817]/90 px-4 py-3">
                <div className="flex items-center gap-2 font-mono-data text-[10px] font-semibold tracking-[0.16em] text-[#F2F4F8] uppercase">
                  <Waves className="h-3.5 w-3.5 text-[#E73B24]" aria-hidden="true" />
                  <span>WebGL Aero Ripple Surface</span>
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono-data text-[10px] tracking-[0.12em] text-[#A8B2C1] uppercase">
                  <Crosshair className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
                  Move cursor to distort · Click for shockwave
                </span>
              </div>

              <RipplePhotoCanvas
                src={posterImage}
                alt={posterAlt}
                zoom={zoomActive ? 1.55 : 1}
                aeroOverlay={aeroOverlay}
                className="aspect-[16/10] w-full cursor-crosshair lg:aspect-[16/11]"
              />

              {/* Bottom Interactive Photo Modes Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F2F4F8]/12 bg-[#020817]/92 px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAeroOverlay((v) => !v)}
                    aria-pressed={aeroOverlay}
                    className={`pit-chamfer-sm inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono-data text-[10px] font-semibold tracking-[0.12em] uppercase transition-colors ${
                      aeroOverlay
                        ? 'border-[#38BDF8]/70 bg-[#38BDF8]/15 text-[#F2F4F8]'
                        : 'border-[#F2F4F8]/14 bg-[#071530] text-[#A8B2C1] hover:text-[#F2F4F8]'
                    }`}
                  >
                    <Wind className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
                    <span>{aeroOverlay ? 'Aero Streamlines: On' : 'Clean Aerial View'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setZoomActive((v) => !v)}
                    aria-pressed={zoomActive}
                    className={`pit-chamfer-sm inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono-data text-[10px] font-semibold tracking-[0.12em] uppercase transition-colors ${
                      zoomActive
                        ? 'border-[#E73B24] bg-[#E73B24] text-[#000000]'
                        : 'border-[#F2F4F8]/14 bg-[#071530] text-[#A8B2C1] hover:text-[#F2F4F8]'
                    }`}
                  >
                    <ZoomIn className="h-3 w-3" aria-hidden="true" />
                    <span>{zoomActive ? '1.55x Inspect Active' : '1.55x Inspect Zoom'}</span>
                  </button>
                </div>

                <span className="font-mono-data text-[10px] tracking-[0.14em] text-[#A8B2C1] uppercase">
                  {circuitName}
                </span>
              </div>
            </div>

            {/* Weekend Sessions Timetable (Appears cleanly below Interactive Photo for Benchmark Rounds) */}
            {calendarMatch && (
              <div
                data-rd-hinge
                className="pit-chamfer border border-[#F2F4F8]/14 bg-[#030C20]/90 p-6 will-change-transform"
              >
                <div className="flex items-center justify-between border-b border-[#F2F4F8]/12 pb-3">
                  <span className="font-mono-data text-[10px] font-semibold tracking-[0.18em] text-[#E73B24] uppercase">
                    Sample Weekend Timetable · {calendarMatch.round}
                  </span>
                  <span className="font-mono-data text-[10px] tracking-[0.14em] text-[#A8B2C1] uppercase">
                    {calendarMatch.status}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {calendarMatch.schedule.map((slot) => (
                    <div
                      key={slot.session}
                      className="border border-[#F2F4F8]/12 bg-[#020817]/75 p-4 transition-colors hover:border-[#E73B24]/60"
                    >
                      <p className="font-mono-data text-[10px] tracking-[0.14em] text-[#38BDF8] uppercase">
                        {slot.day}
                      </p>
                      <p className="mt-1 font-display text-lg leading-tight font-bold text-[#F2F4F8] uppercase">
                        {slot.session}
                      </p>
                      <p className="mt-1.5 font-mono-data text-[11px] tabular-nums text-[#A8B2C1]">
                        {slot.timeLocal}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT 5-COL: Live Moving Sector Telemetry + Interactive Wing & Tyre Setup Sandbox */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <div data-rd-hinge className="will-change-transform">
              <LiveVectorSectorCard title={title} svgPath={calendarMatch?.svgPath} />
            </div>

            <div data-rd-hinge className="will-change-transform">
              <CircuitTelemetrySandbox
                slug={slug ?? 'silverstone-aero-test'}
                laps={laps}
                aeroFocus={aeroFocus}
                raceNote={raceNote}
              />
            </div>
          </div>
        </div>

        {/* 3. Drag-to-Explore 9-Circuit Photo Filmstrip + Bottom Pitwall CTAs */}
        <div className="mt-16 border-t border-[#F2F4F8]/12 pt-12">
          <VelocityTrackStrip
            currentSlug={slug ?? ''}
            onSelectCircuit={(targetSlug, targetLabel) =>
              transitionTo(`/racing/${targetSlug}`, targetLabel)
            }
          />

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#F2F4F8]/12 pt-6">
            <PitButton
              to="/simulator"
              variant="outline"
              icon={<ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
            >
              Drive Seoul Track Simulator
            </PitButton>

            <PitButton
              to="/garage"
              variant="primary"
              icon={<ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
            >
              Inspect 3D Chassis
            </PitButton>
          </div>
        </div>
      </section>
    </div>
  );
}
