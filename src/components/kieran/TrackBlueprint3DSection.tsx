import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { AnimatePresence, motion } from 'motion/react';
import {
  CalendarClock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  MapPin,
  Navigation,
  RotateCcw,
  X,
} from 'lucide-react';
import { CIRCUIT_POSTERS, type CircuitPosterItem } from '../../data/circuitPostersData';
import { CIRCUIT_TRACKS_3D } from '../../data/circuitTracks3D';
import { useLiveF1Data, type LiveSessionSlot } from '../../hooks/useLiveF1Data';
import { ensureGsapScrollTrigger, useReducedMotion } from '../../hooks/useKieranMotion';
import { HyundaiAeroBackdrop } from './HyundaiAeroBackdrop';
import { OdometerText } from './OdometerMotion';
import { WorldTourGlobe, haversineKm, type GlobeStop } from './WorldTourGlobe';

const SEOUL_HQ = { lat: 37.5665, lng: 126.978 };

function CompactOdometerCountdown({
  targetIso,
  reduced,
  active,
}: {
  targetIso: string;
  reduced: boolean;
  active: boolean;
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!active) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [active]);

  const targetMs = Date.parse(targetIso);
  const diffSec = Number.isFinite(targetMs)
    ? Math.max(0, Math.floor((targetMs - nowMs) / 1000))
    : 0;

  const days = String(Math.floor(diffSec / 86400)).padStart(2, '0');
  const hrs = String(Math.floor((diffSec % 86400) / 3600)).padStart(2, '0');
  const mins = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const secs = String(diffSec % 60).padStart(2, '0');

  const units = [
    { label: 'd', value: days },
    { label: 'h', value: hrs },
    { label: 'm', value: mins },
    { label: 's', value: secs },
  ];

  return (
    <div
      className="flex items-baseline gap-2 sm:gap-3"
      aria-label={`Countdown: ${days} days ${hrs} hours ${mins} minutes ${secs} seconds`}
    >
      {units.map((unit, idx) => (
        <div key={unit.label} className="flex items-baseline gap-0.5">
          {idx > 0 && (
            <span className="mr-1 font-brand text-lg font-semibold text-[#F2F4F8]/30 sm:text-2xl">
              :
            </span>
          )}
          <span className="font-brand text-xl leading-none font-bold tracking-tight tabular-nums text-[#F2F4F8] sm:text-3xl">
            <OdometerText
              value={unit.value}
              direction={-1}
              reduced={reduced}
              splitChars
            />
          </span>
          <span className="text-[11px] font-medium text-[#A8B2C1]">{unit.label}</span>
        </div>
      ))}
    </div>
  );
}

function formatCompactSession(isoUtc: string) {
  const d = new Date(isoUtc);
  const day = new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(d);
  const time = new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d);
  return `${day}, ${time}`;
}

function getNextSession(sessions: LiveSessionSlot[]): LiveSessionSlot | null {
  const now = Date.now();
  for (const s of sessions) {
    if (Date.parse(s.isoUtc) > now - 3600_000) return s;
  }
  return sessions[sessions.length - 1] ?? null;
}

function parseCoordinates(coord: string): { lat: number; lng: number } {
  const m = coord.match(/([\d.]+)\s*°?\s*([NS])\s*,\s*([\d.]+)\s*°?\s*([EW])/i);
  if (!m) return { lat: 24.4672, lng: 54.6031 };
  const lat = parseFloat(m[1]) * (m[2].toUpperCase() === 'S' ? -1 : 1);
  const lng = parseFloat(m[3]) * (m[4].toUpperCase() === 'W' ? -1 : 1);
  return { lat, lng };
}

function getShortCircuitName(title: string): string {
  return title
    .replace('Circuit de ', '')
    .replace(' International Circuit', '')
    .replace(' International Course', '')
    .replace('Autodromo Nazionale ', '')
    .replace('Autódromo José Carlos Pace', 'Interlagos')
    .replace(' Strip Circuit', '')
    .replace(' Circuit', '');
}

function findPosterIndexForRace(raceName: string, circuitName: string, country: string): number {
  const hay = `${raceName} ${circuitName} ${country}`.toLowerCase();
  const matchRules: Array<[RegExp, string]> = [
    [/abu dhabi|yas marina|uae|emirates/, 'abu-dhabi'],
    [/qatar|lusail/, 'qatar'],
    [/vegas|nevada/, 'las-vegas'],
    [/brazil|paulo|interlagos/, 'interlagos'],
    [/korea|yeongam/, 'korean-coastal-gp'],
    [/japan|suzuka/, 'suzuka-heritage-round'],
    [/british|silverstone|uk/, 'silverstone-aero-test'],
    [/italy|monza/, 'monza-low-drag-run'],
    [/belg|spa|stavelot/, 'spa'],
  ];
  for (const [pattern, slug] of matchRules) {
    if (pattern.test(hay)) {
      const idx = CIRCUIT_POSTERS.findIndex((p) => p.slug === slug);
      if (idx >= 0) return idx;
    }
  }
  return 0;
}

const SLUG_TO_TRACK_KEY: Record<string, string> = {
  'korean-coastal-gp': 'korea-coastal-opener',
  'suzuka-heritage-round': 'suzuka-heritage-round',
  'silverstone-aero-test': 'silverstone-aero-test',
  'monza-low-drag-run': 'monza-low-drag-run',
};

function verifiedTrackPathFor(poster: CircuitPosterItem): string | null {
  const key = SLUG_TO_TRACK_KEY[poster.slug];
  const track = key ? CIRCUIT_TRACKS_3D[key] : undefined;
  if (!track || track.points.length < 10) return null;

  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const [x, , z] of track.points) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  const spanX = Math.max(0.01, maxX - minX);
  const spanZ = Math.max(0.01, maxZ - minZ);
  const pad = 16;
  const w = 360 - pad * 2;
  const h = 200 - pad * 2;
  const scale = Math.min(w / spanX, h / spanZ);
  const ox = (360 - spanX * scale) / 2;
  const oy = (200 - spanZ * scale) / 2;

  const points = track.points.map(([x, , z]) => [
    (ox + (x - minX) * scale).toFixed(1),
    (oy + (z - minZ) * scale).toFixed(1),
  ]);
  const first = points[0];
  const last = points[points.length - 1];
  const closed =
    Math.hypot(Number(first[0]) - Number(last[0]), Number(first[1]) - Number(last[1])) < 8;
  return `M ${points.map(([x, y]) => `${x} ${y}`).join(' L ')}${closed ? ' Z' : ''}`;
}

export function TrackBlueprint3DSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();
  const { races } = useLiveF1Data();

  const [selectedRoundIdx, setSelectedRoundIdx] = useState(0);
  const [posterIdx, setPosterIdx] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [briefTab, setBriefTab] = useState<'overview' | 'aero' | 'strategy'>('overview');
  const [recenterSignal, setRecenterSignal] = useState(0);
  const [sectionInView, setSectionInView] = useState(false);
  const [clockNow, setClockNow] = useState(() => Date.now());

  // Only tick countdown & live clock when the World Tour section is actually visible
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setSectionInView(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => setSectionInView(entry.isIntersecting),
      { rootMargin: '200px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const globeStops = useMemo<GlobeStop[]>(
    () =>
      CIRCUIT_POSTERS.map((p) => {
        const { lat, lng } = parseCoordinates(p.coordinates);
        return {
          slug: p.slug,
          title: p.title,
          shortName: getShortCircuitName(p.title),
          country: p.country,
          lat,
          lng,
        };
      }),
    []
  );

  useEffect(() => {
    const timer = window.setInterval(() => setClockNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!drawerOpen && !scheduleOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setScheduleOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, scheduleOpen]);

  // Scroll-driven orbital entrance choreography
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reduced) return;
    ensureGsapScrollTrigger();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-orbital-canvas]',
        { scale: 0.82, opacity: 0.25 },
        {
          scale: 1,
          opacity: 1,
          ease: 'none',
          force3D: true,
          scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 15%', scrub: true },
        }
      );

      gsap.fromTo(
        '[data-orbital-top]',
        { y: -28, opacity: 0.15 },
        {
          y: 0,
          opacity: 1,
          ease: 'none',
          force3D: true,
          scrollTrigger: { trigger: el, start: 'top 88%', end: 'top 30%', scrub: true },
        }
      );

      gsap.fromTo(
        '[data-orbital-rail]',
        { y: 34, opacity: 0.15 },
        {
          y: 0,
          opacity: 1,
          ease: 'none',
          force3D: true,
          scrollTrigger: { trigger: el, start: 'top 76%', end: 'top 18%', scrub: true },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [reduced]);

  const safeRoundIdx = Math.min(selectedRoundIdx, Math.max(0, races.length - 1));
  const activeRace = races[safeRoundIdx] ?? races[0];
  const nextSession = useMemo(
    () => (activeRace ? getNextSession(activeRace.sessions) : null),
    [activeRace, clockNow]
  );

  const focusedPoster = CIRCUIT_POSTERS[posterIdx] ?? CIRCUIT_POSTERS[0];
  const focusedCoords = useMemo(
    () => parseCoordinates(focusedPoster.coordinates),
    [focusedPoster.coordinates]
  );
  const distanceFromSeoulKm = useMemo(
    () => haversineKm(SEOUL_HQ.lat, SEOUL_HQ.lng, focusedCoords.lat, focusedCoords.lng),
    [focusedCoords]
  );
  const verifiedTrackPath = useMemo(() => verifiedTrackPathFor(focusedPoster), [focusedPoster]);

  const selectRound = (idx: number) => {
    setSelectedRoundIdx(idx);
    const race = races[idx];
    if (race) {
      const matchedIdx = findPosterIndexForRace(race.raceName, race.circuitName, race.country);
      setPosterIdx(matchedIdx);
    }
  };

  const openCircuitByIndex = useCallback((idx: number) => {
    setPosterIdx(idx);
    setScheduleOpen(false);
    setDrawerOpen(true);
  }, []);

  const openCircuitBySlug = useCallback((slug: string) => {
    const idx = CIRCUIT_POSTERS.findIndex((p) => p.slug === slug);
    if (idx >= 0) {
      setPosterIdx(idx);
      setScheduleOpen(false);
      setDrawerOpen(true);
    }
  }, []);

  const stepPoster = (delta: number) => {
    setPosterIdx((prev) => (prev + delta + CIRCUIT_POSTERS.length) % CIRCUIT_POSTERS.length);
  };

  if (!activeRace) return null;

  const briefContent =
    briefTab === 'overview'
      ? focusedPoster.highlight
      : briefTab === 'aero'
        ? focusedPoster.aeroFocus
        : focusedPoster.raceNote;

  return (
    <section
      ref={sectionRef}
      data-surface-polarity="dark"
      data-testid="track-blueprint-section"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden border-t border-[#F2F4F8]/12 bg-[#020817] text-[#F2F4F8]"
    >
      {/* Subtle Cosmic & Aero Atmospheric Depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(16,58,138,0.22)_0%,rgba(4,12,32,0.75)_48%,#020817_100%)]"
      />
      <HyundaiAeroBackdrop targetRef={sectionRef} variant="full" />

      {/* FULL-BLEED 100% EDGE-TO-EDGE UNCLIPPED 3D EARTH CANVAS */}
      <div
        data-orbital-canvas
        className="absolute inset-0 z-10 h-full w-full will-change-transform"
      >
        <WorldTourGlobe
          stops={globeStops}
          activeSlug={focusedPoster.slug}
          drawerOpen={drawerOpen}
          recenterSignal={recenterSignal}
          onSelectStop={openCircuitBySlug}
        />
      </div>

      {/* Subtle Top & Bottom Vignettes for Crisp HUD Readability Without Boxing the Earth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-44 bg-gradient-to-b from-[#020817]/90 via-[#020817]/40 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-44 bg-gradient-to-t from-[#020817]/95 via-[#020817]/55 to-transparent"
      />

      {/* TOP FLOATING PERIMETER HUD (Pointer-events pass through empty space to drag Earth) */}
      <div
        data-orbital-top
        className="pointer-events-none relative z-20 mx-auto flex w-full max-w-[1520px] flex-col justify-between gap-4 px-5 pt-20 will-change-transform md:flex-row md:items-start md:px-10 md:pt-24"
      >
        {/* Top-Left: Editorial GP Lockup & Round Selector */}
        <div className="pointer-events-auto max-w-xl">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Grand Prix weekend selector"
          >
            {races.map((race, idx) => {
              const selected = idx === safeRoundIdx;
              return (
                <button
                  key={`${race.season}-${race.round}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => selectRound(idx)}
                  className={`pit-chamfer-sm relative px-3 py-1 font-mono-data text-[10px] font-semibold tracking-[0.16em] uppercase transition-colors ${
                    selected
                      ? 'bg-[#E73B24] text-[#000000]'
                      : 'bg-[#071530]/75 text-[#A8B2C1] backdrop-blur-md hover:bg-[#F2F4F8]/14 hover:text-[#F2F4F8]'
                  }`}
                >
                  {race.round}
                </button>
              );
            })}
            <span className="ml-2 font-mono-data text-[10px] tracking-[0.22em] text-[#A8B2C1]/85 uppercase">
              Orbital Telemetry · 09 Stops
            </span>
          </div>

          <h2 className="mt-2.5 font-display text-4xl leading-[0.88] font-extrabold tracking-tight text-[#F2F4F8] uppercase drop-shadow-[0_6px_24px_rgba(2,8,23,0.9)] sm:text-5xl lg:text-6xl">
            {activeRace.raceName}
          </h2>
          <p className="mt-1.5 font-mono-data text-[11px] tracking-[0.16em] text-[#A8B2C1] uppercase">
            {activeRace.circuitName} · {activeRace.country || activeRace.locality}
          </p>
        </div>

        {/* Top-Right: Floating Countdown + Expandable Weekend Schedule HUD Pill */}
        <div className="pointer-events-auto flex flex-col items-start gap-2.5 md:items-end">
          <div className="flex flex-col items-start md:items-end">
            <span className="font-mono-data text-[10px] font-semibold tracking-[0.22em] text-[#A8B2C1] uppercase">
              Race Start Countdown
            </span>
            <div className="mt-1">
              <CompactOdometerCountdown
                targetIso={activeRace.raceIsoUtc}
                reduced={reduced}
                active={sectionInView}
              />
            </div>
          </div>

          {/* Sleek Expandable Schedule Trigger (No permanent boxy left column!) */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={scheduleOpen}
              onClick={() => setScheduleOpen((v) => !v)}
              className="pit-chamfer-sm flex items-center gap-2.5 border border-[#F2F4F8]/18 bg-[#040E24]/82 px-3.5 py-2 text-left backdrop-blur-xl transition-colors hover:border-[#E73B24]/70"
            >
              <CalendarClock className="h-3.5 w-3.5 text-[#E73B24]" aria-hidden="true" />
              <span className="font-mono-data text-[10px] font-semibold tracking-[0.14em] text-[#F2F4F8] uppercase">
                {nextSession ? `Next · ${nextSession.label}` : 'Weekend Schedule'}
              </span>
              {nextSession && (
                <span className="font-mono-data text-[10px] tabular-nums text-[#A8B2C1]">
                  {formatCompactSession(nextSession.isoUtc)}
                </span>
              )}
              <ChevronDown
                className={`h-3.5 w-3.5 text-[#A8B2C1] transition-transform duration-300 ${
                  scheduleOpen ? 'rotate-180 text-[#E73B24]' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {scheduleOpen && (
                <motion.div
                  initial={reduced ? { opacity: 1 } : { opacity: 0, y: -10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }}
                  transition={{ duration: reduced ? 0 : 0.26, ease: [0.16, 1, 0.3, 1] }}
                  className="pit-chamfer-sm absolute right-0 z-40 mt-2 w-72 border border-[#F2F4F8]/16 bg-[#030B1E]/94 p-3.5 shadow-[0_24px_60px_rgba(0,0,0,0.72)] backdrop-blur-2xl"
                >
                  <div className="mb-2 flex items-center justify-between border-b border-[#F2F4F8]/10 pb-2">
                    <span className="font-mono-data text-[10px] font-semibold tracking-[0.18em] text-[#A8B2C1] uppercase">
                      Weekend Timetable
                    </span>
                    <span className="font-mono-data text-[10px] text-[#E73B24] uppercase">
                      {activeRace.round}
                    </span>
                  </div>
                  <div className="divide-y divide-[#F2F4F8]/8">
                    {activeRace.sessions.map((session) => {
                      const isNext = nextSession?.key === session.key;
                      const isPast = Date.parse(session.isoUtc) < clockNow - 3600_000;
                      return (
                        <div
                          key={`${activeRace.round}-${session.key}`}
                          className={`flex items-center justify-between py-2 ${
                            isPast ? 'opacity-40' : 'opacity-100'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 rounded-full ${
                                isNext ? 'bg-[#E73B24]' : 'bg-[#F2F4F8]/25'
                              }`}
                            />
                            <span
                              className={`text-xs font-semibold ${
                                isNext ? 'text-[#F2F4F8]' : 'text-[#F2F4F8]/75'
                              }`}
                            >
                              {session.label}
                            </span>
                          </div>
                          <span className="font-mono-data text-[11px] tabular-nums text-[#A8B2C1]">
                            {formatCompactSession(session.isoUtc)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* FLOATING SHUTTER-REVEAL CIRCUIT TELEMETRY SHEET (Zero Scrollbar, Frameless Editorial Glass) */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            {/* Mobile Backdrop */}
            <motion.div
              key="orbital-sheet-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.25 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-30 bg-[#020817]/70 backdrop-blur-sm lg:hidden"
              aria-hidden="true"
            />

            <motion.aside
              key="orbital-telemetry-sheet"
              role="dialog"
              aria-modal="false"
              aria-label={`${focusedPoster.title} telemetry dossier`}
              initial={
                reduced
                  ? { opacity: 1 }
                  : { opacity: 0, x: 72, filter: 'blur(6px)' }
              }
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, x: 56, filter: 'blur(4px)' }
              }
              transition={{ duration: reduced ? 0 : 0.44, ease: [0.16, 1, 0.3, 1] }}
              className="no-scrollbar pit-chamfer fixed inset-x-4 top-1/2 z-40 max-h-[86vh] -translate-y-1/2 overflow-y-auto border border-[#F2F4F8]/16 bg-[#030A1C]/88 shadow-[0_32px_90px_rgba(0,0,0,0.75)] backdrop-blur-2xl lg:absolute lg:inset-x-auto lg:top-1/2 lg:right-10 lg:z-30 lg:max-h-[calc(100svh-180px)] lg:w-[410px] xl:w-[445px]"
            >
              {/* Animated Laser Scanline Sweeping Left Edge on Entrance */}
              <motion.span
                aria-hidden="true"
                initial={reduced ? { scaleY: 1 } : { scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: reduced ? 0 : 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute top-0 bottom-0 left-0 w-[2px] origin-top bg-gradient-to-b from-[#E73B24] via-[#E73B24]/70 to-transparent"
              />

              {/* Compact Top Telemetry Control Bar */}
              <div className="flex items-center justify-between gap-2 border-b border-[#F2F4F8]/10 px-5 py-3">
                <div className="flex items-center gap-2 font-mono-data text-[10px] font-semibold tracking-[0.16em] uppercase">
                  <span className="text-[#E73B24]">
                    0{posterIdx + 1} / 0{CIRCUIT_POSTERS.length}
                  </span>
                  <span className="text-[#F2F4F8]/25">·</span>
                  <span className="inline-flex items-center gap-1 text-[#A8B2C1] tabular-nums">
                    <Navigation className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
                    {distanceFromSeoulKm.toLocaleString()} KM
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepPoster(-1)}
                    aria-label="Previous circuit"
                    className="pit-chamfer-sm flex h-7 w-7 items-center justify-center border border-[#F2F4F8]/14 bg-[#071530]/80 text-[#F2F4F8] transition-colors hover:border-[#E73B24] hover:text-[#E73B24]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepPoster(1)}
                    aria-label="Next circuit"
                    className="pit-chamfer-sm flex h-7 w-7 items-center justify-center border border-[#F2F4F8]/14 bg-[#071530]/80 text-[#F2F4F8] transition-colors hover:border-[#E73B24] hover:text-[#E73B24]"
                  >
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close circuit telemetry"
                    className="pit-chamfer-sm ml-1 flex h-7 w-7 items-center justify-center bg-[#E73B24] text-[#000000] transition-colors hover:bg-[#F2F4F8]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Staggered Shutter-Wipe Content Body */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={focusedPoster.slug}
                  initial={reduced ? { opacity: 1 } : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduced ? undefined : { opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.2 }}
                  className="p-5"
                >
                  {/* Aperture Shutter-Wipe Venue Photo */}
                  <motion.div
                    initial={
                      reduced
                        ? { clipPath: 'inset(0% 0% 0% 0%)' }
                        : { clipPath: 'inset(0% 100% 0% 0%)' }
                    }
                    animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                    transition={{ duration: reduced ? 0 : 0.56, ease: [0.16, 1, 0.3, 1] }}
                    className="relative overflow-hidden border border-[#F2F4F8]/14 bg-[#020816]"
                  >
                    <motion.img
                      src={focusedPoster.src}
                      alt={focusedPoster.alt}
                      loading="lazy"
                      decoding="async"
                      initial={reduced ? { scale: 1 } : { scale: 1.1 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: reduced ? 0 : 0.72, ease: [0.16, 1, 0.3, 1] }}
                      className="aspect-[16/8.6] w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030A1C] via-[#030A1C]/35 to-transparent"
                    />

                    {/* Subtle Editorial Watermark Numeral */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-2 right-3 font-display text-5xl leading-none font-extrabold text-[#F2F4F8]/14 select-none"
                    >
                      0{posterIdx + 1}
                    </span>

                    <div className="absolute right-3.5 bottom-3 left-3.5">
                      <motion.p
                        initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: reduced ? 0 : 0.35, delay: 0.12 }}
                        className="font-mono-data text-[10px] font-semibold tracking-[0.2em] text-[#E73B24] uppercase"
                      >
                        {focusedPoster.country}
                      </motion.p>
                      <motion.h3
                        initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: reduced ? 0 : 0.38, delay: 0.16 }}
                        className="mt-0.5 font-display text-2xl leading-none font-extrabold text-[#F2F4F8] uppercase"
                      >
                        {focusedPoster.title}
                      </motion.h3>
                      <p className="mt-1 flex items-center gap-1.5 font-mono-data text-[10px] tracking-[0.12em] text-[#A8B2C1]">
                        <MapPin className="h-3 w-3 text-[#E73B24]" aria-hidden="true" />
                        {focusedPoster.coordinates}
                      </p>
                    </div>
                  </motion.div>

                  {/* Crisp Hairline Spec Strip + Self-Drawing Track SVG */}
                  <motion.div
                    initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduced ? 0 : 0.36, delay: 0.2 }}
                    className="mt-4 flex items-center justify-between gap-4 border-y border-[#F2F4F8]/12 py-3"
                  >
                    <div className="flex items-center gap-5">
                      <div>
                        <p className="font-mono-data text-[9px] tracking-[0.16em] text-[#A8B2C1] uppercase">
                          Length
                        </p>
                        <p className="mt-0.5 font-display text-xl font-extrabold tabular-nums text-[#F2F4F8]">
                          {focusedPoster.lengthKm}
                        </p>
                      </div>
                      <div className="border-l border-[#F2F4F8]/12 pl-5">
                        <p className="font-mono-data text-[9px] tracking-[0.16em] text-[#A8B2C1] uppercase">
                          Distance
                        </p>
                        <p className="mt-0.5 font-display text-xl font-extrabold tabular-nums text-[#F2F4F8]">
                          {focusedPoster.laps} Laps
                        </p>
                      </div>
                    </div>

                    {verifiedTrackPath && (
                      <svg
                        viewBox="0 0 360 200"
                        aria-hidden="true"
                        className="h-11 w-24 shrink-0"
                      >
                        <path
                          d={verifiedTrackPath}
                          fill="none"
                          stroke="#F2F4F8"
                          strokeOpacity="0.16"
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <motion.path
                          key={`svg-draw-${focusedPoster.slug}`}
                          d={verifiedTrackPath}
                          fill="none"
                          stroke="#E73B24"
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{
                            duration: reduced ? 0 : 0.9,
                            delay: 0.15,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                        />
                      </svg>
                    )}
                  </motion.div>

                  {/* Compact 3-Tab Morphing Brief (Fits 100% cleanly without scrolling) */}
                  <div className="mt-4">
                    <div className="flex items-center gap-4 border-b border-[#F2F4F8]/10 pb-2">
                      {(
                        [
                          { id: 'overview', label: 'Overview' },
                          { id: 'aero', label: 'Aero Setup' },
                          { id: 'strategy', label: 'Race Strategy' },
                        ] as const
                      ).map((tab) => {
                        const active = briefTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setBriefTab(tab.id)}
                            className={`relative pb-1 font-mono-data text-[10px] font-semibold tracking-[0.16em] uppercase transition-colors ${
                              active
                                ? 'text-[#F2F4F8]'
                                : 'text-[#A8B2C1]/65 hover:text-[#F2F4F8]'
                            }`}
                          >
                            {tab.label}
                            {active && (
                              <motion.span
                                layoutId="orbital-brief-tab-bar"
                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                className="absolute right-0 -bottom-[9px] left-0 h-[2px] bg-[#E73B24]"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <AnimatePresence mode="wait" initial={false}>
                      <motion.p
                        key={`${focusedPoster.slug}-${briefTab}`}
                        initial={reduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduced ? undefined : { opacity: 0, y: -4 }}
                        transition={{ duration: reduced ? 0 : 0.22 }}
                        className="mt-3 min-h-[76px] text-xs leading-relaxed text-[#F2F4F8]/84 sm:text-[13px]"
                      >
                        {briefContent}
                      </motion.p>
                    </AnimatePresence>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* BOTTOM FLOATING ORBITAL DESTINATION RAIL (Replaces Sloppy 3x3 Box Grid) */}
      <div
        data-orbital-rail
        className="pointer-events-none relative z-20 mx-auto w-full max-w-[1520px] px-5 pb-6 will-change-transform md:px-10 md:pb-8"
      >
        {/* Micro Flight Telemetry Strip */}
        <div className="pointer-events-auto mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-data text-[11px] tracking-[0.12em]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#E73B24] uppercase">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Seoul HQ &rarr; {focusedPoster.country}
            </span>
            <span className="tabular-nums text-[#F2F4F8]/85">
              {distanceFromSeoulKm.toLocaleString()} KM
            </span>
            <span className="hidden text-[#A8B2C1] sm:inline">{focusedPoster.coordinates}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden font-mono-data text-[10px] tracking-[0.16em] text-[#A8B2C1]/85 uppercase md:inline">
              Drag Earth to orbit · Click any 3D pin
            </span>
            <button
              type="button"
              onClick={() => setRecenterSignal((n) => n + 1)}
              className="pit-chamfer-sm inline-flex items-center gap-1.5 border border-[#F2F4F8]/16 bg-[#040E24]/80 px-2.5 py-1.5 font-mono-data text-[10px] font-semibold tracking-[0.14em] text-[#A8B2C1] uppercase backdrop-blur-md transition-colors hover:border-[#F2F4F8]/45 hover:text-[#F2F4F8]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Recenter
            </button>
          </div>
        </div>

        {/* Full-Width Magnetic Sliding 9-Stop Orbital Rail */}
        <div className="pointer-events-auto flex items-center gap-2 border-t border-[#F2F4F8]/14 pt-3">
          <button
            type="button"
            aria-label="Previous circuit"
            onClick={() => {
              stepPoster(-1);
            }}
            className="pit-chamfer-sm hidden h-9 w-9 shrink-0 items-center justify-center border border-[#F2F4F8]/14 bg-[#040E24]/75 text-[#A8B2C1] backdrop-blur-md transition-colors hover:border-[#E73B24] hover:text-[#F2F4F8] sm:flex"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="no-scrollbar flex flex-1 items-center gap-1 overflow-x-auto">
            {CIRCUIT_POSTERS.map((item, idx) => {
              const selected = idx === posterIdx;
              const shortName = getShortCircuitName(item.title);
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => openCircuitByIndex(idx)}
                  className={`relative flex min-w-[108px] flex-1 items-center justify-center gap-1.5 px-2.5 py-2.5 font-mono-data text-[10px] font-semibold tracking-[0.1em] uppercase transition-colors ${
                    selected
                      ? 'text-[#000000]'
                      : 'text-[#A8B2C1] hover:text-[#F2F4F8]'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="orbital-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="pit-chamfer-sm absolute inset-0 bg-[#E73B24]"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`relative z-10 text-[9px] ${
                      selected ? 'text-[#000000]/75' : 'text-[#A8B2C1]/50'
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <span className="relative z-10 truncate">{shortName}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-label="Next circuit"
            onClick={() => {
              stepPoster(1);
            }}
            className="pit-chamfer-sm hidden h-9 w-9 shrink-0 items-center justify-center border border-[#F2F4F8]/14 bg-[#040E24]/75 text-[#A8B2C1] backdrop-blur-md transition-colors hover:border-[#E73B24] hover:text-[#F2F4F8] sm:flex"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
