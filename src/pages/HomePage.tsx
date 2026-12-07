import { lazy, Suspense } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { HeroSection, MarqueeBanner } from '../components/kieran/HeroSection';
import { PitButton } from '../components/kieran/PitButton';
import { BRAND_META } from '../data/hyundaiF1Data';

// Lazy-load below-the-fold sections so initial landing + rolling wheel intro stay ultra-lightweight
const LazyAstonDriverSpotlight = lazy(() =>
  import('../components/kieran/AstonDriverSpotlightSection').then((m) => ({
    default: m.AstonDriverSpotlightSection,
  }))
);
const LazyYearMilestoneSlider = lazy(() =>
  import('../components/kieran/YearMilestoneSliderSection').then((m) => ({
    default: m.YearMilestoneSliderSection,
  }))
);
const LazyCarAnatomyHotspot = lazy(() =>
  import('../components/kieran/CarAnatomyHotspotSection').then((m) => ({
    default: m.CarAnatomyHotspotSection,
  }))
);
const LazyHorizontalTrack = lazy(() =>
  import('../components/kieran/HorizontalTrackSection').then((m) => ({
    default: m.HorizontalTrackSection,
  }))
);
const LazyTrackBlueprint3D = lazy(() =>
  import('../components/kieran/TrackBlueprint3DSection').then((m) => ({
    default: m.TrackBlueprint3DSection,
  }))
);
const LazyScrollExpand = lazy(() => import('../components/kieran/ScrollExpand'));
const LazySimulatorLaunchBand = lazy(() =>
  import('../components/kieran/SimulatorLaunchBand').then((m) => ({
    default: m.SimulatorLaunchBand,
  }))
);
const LazyPartnerAllianceBand = lazy(() =>
  import('../components/kieran/PartnerAllianceBand').then((m) => ({
    default: m.PartnerAllianceBand,
  }))
);

export function HomePage({
  introRolling = false,
  belowFoldReady = true,
  onThemeChange,
}: {
  introRolling?: boolean;
  belowFoldReady?: boolean;
  onThemeChange: (theme: 'dark' | 'light') => void;
}) {
  return (
    <div className="bg-[#000000]">
      {/* 1. Full-Screen Studio Car Reveal Video Hero */}
      <HeroSection deferPlayback={introRolling} />
      <MarqueeBanner terms={BRAND_META.marqueeTerms} />

      {/* Below-the-fold sections mount as soon as the intro curtain begins lifting (zero contention during wheel roll) */}
      {belowFoldReady && (
        <Suspense fallback={<div className="min-h-screen bg-[#020817]" aria-hidden="true" />}>
          {/* 2. Aston-Style Driver Spotlight (#27 Cutout + Particle Morph / #28) */}
          <LazyAstonDriverSpotlight />

          {/* 3. Year-to-Year Concept Milestone Slider (20|24..20|27) */}
          <LazyYearMilestoneSlider />

          {/* 4. In-Context Wind-Tunnel Aero Zoning + SVG Leader Line */}
          <LazyCarAnatomyHotspot />

          {/* 5. Pinned Horizontal Editorial Chronicle (Dark #081F48 -> Light #F2F4F8 Morph) */}
          <LazyHorizontalTrack onThemeChange={onThemeChange} />

          {/* 6. Full-Screen Photorealistic 3D World Tour Earth */}
          <LazyTrackBlueprint3D />

          {/* 7. Full-Bleed Scroll-Expand Benchmark Interlude (Spa Eau Rouge Uphill) */}
          <LazyScrollExpand
            src="/assets/circuits/spa.webp"
            alt="Uphill climb through Eau Rouge and Raidillon at Circuit de Spa-Francorchamps"
            mediaPosition="50% 68%"
            title="Eau Rouge Benchmark"
            scrollHint="Scroll to expand stage"
            startWidth={48}
            startHeight={60}
            startRadius={20}
            endRadius={0}
            mediaZoom={1.18}
            scrollDistance={1.05}
            holdDistance={0.28}
            smoothing={0}
            overlayScrim={1}
            useWindowScroll
          >
            <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-end gap-10 lg:grid-cols-12">
              <div className="flex items-stretch gap-4 lg:col-span-7">
                <span aria-hidden="true" className="w-[3px] shrink-0 bg-[#E73B24]" />
                <div>
                  <div className="inline-flex items-center gap-2 font-mono-data text-[11px] font-semibold tracking-[0.22em] text-[#F2F4F8] uppercase">
                    <span aria-hidden="true" className="h-1.5 w-1.5 bg-[#E73B24]" />
                    <span>AERO BENCHMARK · STAVELOT, BELGIUM</span>
                  </div>
                  <h2 className="mt-2 font-display text-4xl leading-[0.9] font-extrabold tracking-tight text-[#F2F4F8] uppercase sm:text-6xl">
                    Ardennes Compression Test
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#F2F4F8]/82 sm:text-base">
                    Calibrating floor stability uphill through Eau Rouge while trimming rear drag ahead of the Kemmel Straight.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <PitButton
                      to="/racing/spa"
                      variant="primary"
                      icon={<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
                    >
                      Circuit Dossier
                    </PitButton>
                  </div>
                </div>
              </div>

              <dl className="grid grid-cols-3 gap-6 border-t border-white/20 pt-5 lg:col-span-5">
                <div>
                  <dd className="font-display text-3xl leading-none font-extrabold tabular-nums text-[#F2F4F8] sm:text-4xl">
                    7.004
                  </dd>
                  <dt className="mt-1.5 font-mono-data text-[10px] tracking-[0.16em] text-[#A8B2C1] uppercase">
                    KM / LAP
                  </dt>
                </div>
                <div>
                  <dd className="font-display text-3xl leading-none font-extrabold tabular-nums text-[#F2F4F8] sm:text-4xl">
                    44
                  </dd>
                  <dt className="mt-1.5 font-mono-data text-[10px] tracking-[0.16em] text-[#A8B2C1] uppercase">
                    RACE LAPS
                  </dt>
                </div>
                <div>
                  <dd className="font-display text-3xl leading-none font-extrabold tabular-nums text-[#E73B24] sm:text-4xl">
                    50.44°N
                  </dd>
                  <dt className="mt-1.5 font-mono-data text-[10px] tracking-[0.16em] text-[#A8B2C1] uppercase">
                    STAVELOT
                  </dt>
                </div>
              </dl>
            </div>
          </LazyScrollExpand>

          {/* 8. Seoul Night Circuit Simulator Launcher Band */}
          <LazySimulatorLaunchBand />

          {/* 9. Unboxed Editorial Partner Index (Original Colors, Zero AI Logo Boxes) */}
          <LazyPartnerAllianceBand />
        </Suspense>
      )}
    </div>
  );
}
