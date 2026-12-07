import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Maximize2, X } from 'lucide-react';
import { DRIVERS, HELMET_ASSETS, RACEWEAR_ASSETS } from '../data/hyundaiF1Data';
import { HelmetPose, HelmetStage } from '../three/ThreeStages';
import { BlockRevealText, MediaFrame, TopoBackground } from '../components/kieran/SharedUI';

export function DriverDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const driver = DRIVERS.find((d) => d.slug === slug);
  const teammate = DRIVERS.find((d) => d.slug !== slug) ?? DRIVERS[0];

  const [activeHelmetIdx, setActiveHelmetIdx] = useState(0);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string } | null>(null);
  const helmetPoseRef = useRef<HelmetPose>({ yaw: 0.4, pitch: 0.08, scale: 1.0, lift: 0 });

  if (!driver) {
    return (
      <div className="min-h-[70vh] bg-[#000000] px-5 pt-32 pb-24 text-[#F2F4F8] md:px-10">
        <div className="mx-auto max-w-2xl border border-[#F2F4F8]/18 bg-[#081F48] p-8">
          <p className="font-mono-data text-xs uppercase tracking-[0.16em] text-[#A8B2C1]">
            Driver Entry Not Found
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold uppercase">
            No Concept Profile Matching Route
          </h1>
          <p className="mt-3 text-sm text-[#A8B2C1]">
            Return to The Team directory to inspect Cars #27 and #28.
          </p>
          <Link
            to="/team"
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 bg-[#E73B24] px-5 font-display text-sm font-bold uppercase text-[#000000]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to The Team</span>
          </Link>
        </div>
      </div>
    );
  }

  const activeHelmet = HELMET_ASSETS[activeHelmetIdx] ?? HELMET_ASSETS[0];

  return (
    <div className="bg-[#000000] text-[#F2F4F8]">
      {/* 1. Aston Martin-style Full-Width Split Driver Hero (Hyundai Blue + Core Black) */}
      <section
        data-surface-polarity="dark"
        className="relative overflow-hidden border-b border-[#F2F4F8]/14 bg-[#081F48] pt-24 md:pt-28"
      >
        <TopoBackground strokeColor="rgba(242, 244, 248, 0.06)" />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-16 right-4 z-0 select-none font-display text-[28vw] leading-none font-extrabold text-[#F2F4F8]/[0.05] lg:text-[22rem]"
        >
          {driver.number}
        </span>

        <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 items-end gap-10 px-5 py-10 md:px-10 lg:grid-cols-12 lg:py-16">
          <div className="space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <img
                src={driver.numberBadge}
                alt={`Car ${driver.number}`}
                className="h-8 w-auto object-contain"
              />
              <span className="font-mono-data text-xs uppercase tracking-[0.18em] text-[#A8B2C1]">
                {driver.role} · {driver.nationality}
              </span>
            </div>

            <h1 className="font-display text-6xl leading-[0.86] font-extrabold uppercase sm:text-8xl">
              <span className="block font-editorial font-semibold italic lowercase text-[#A8B2C1]">
                <BlockRevealText blockColor="#E73B24" immediate>
                  {driver.firstName}
                </BlockRevealText>
              </span>
              <span className="block text-[#F2F4F8]">
                <BlockRevealText blockColor="#F2F4F8" delay={0.12} immediate>
                  {driver.lastName}
                </BlockRevealText>
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#A8B2C1]">{driver.summary}</p>

            {/* Quick Section Anchor Jump Bar */}
            <div className="flex flex-wrap gap-2 pt-2">
              {[
                { label: '01 Stats', href: '#driver-stats' },
                { label: '02 Biography', href: '#driver-bio' },
                { label: '03 Helmet', href: '#driver-helmet' },
                { label: '04 Gear', href: '#driver-gallery' },
              ].map((anchor) => (
                <a
                  key={anchor.href}
                  href={anchor.href}
                  className="inline-flex min-h-[44px] items-center border border-[#F2F4F8]/25 bg-[#000000]/40 px-4 font-mono-data text-xs uppercase tracking-[0.12em] text-[#F2F4F8] transition-colors hover:border-[#E73B24] hover:text-[#E73B24]"
                >
                  {anchor.label}
                </a>
              ))}
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <div
              data-parallax="0.1"
              className="mx-auto flex aspect-[4/5] max-w-[420px] items-end justify-center overflow-hidden border border-[#F2F4F8]/20 bg-[#F2F4F8] p-6 pb-0"
            >
              <img
                src={driver.portrait}
                alt={driver.name}
                fetchPriority="high"
                className="max-h-full w-auto object-contain"
              />
            </div>
            <div className="mt-4 flex items-center justify-between border border-[#F2F4F8]/14 bg-[#000000]/65 px-4 py-3">
              <img
                src={driver.labelGraphic}
                alt={`${driver.name} typographic lockup`}
                className="h-7 w-auto object-contain"
              />
              <span className="bg-[#E73B24] px-2 py-0.5 font-mono-data text-[10px] font-bold uppercase text-[#000000]">
                CONCEPT ENTRY
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Aston-style Tabular Career/Concept Stats Strip */}
      <section
        id="driver-stats"
        data-surface-polarity="dark"
        className="border-b border-[#F2F4F8]/14 bg-[#000000] px-5 py-12 md:px-10"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono-data text-xs uppercase tracking-[0.18em] text-[#A8B2C1]">
              Concept Profile Telemetry
            </p>
            <span className="font-mono-data text-[11px] uppercase tracking-[0.12em] text-[#E73B24]">
              Fictional Portfolio Placeholders Only
            </span>
          </div>
          <dl
            data-reveal-group="up"
            className="grid grid-cols-2 divide-y divide-[#F2F4F8]/14 border border-[#F2F4F8]/14 sm:grid-cols-4 sm:divide-x sm:divide-y-0"
          >
            {driver.conceptMetrics.map((metric) => (
              <div key={metric.label} data-reveal-item="true" className="p-6">
                <dt className="font-mono-data text-[11px] uppercase tracking-[0.14em] text-[#A8B2C1]">
                  {metric.label}
                </dt>
                <dd className="mt-2 font-display text-4xl font-extrabold uppercase tabular-nums text-[#F2F4F8] md:text-5xl">
                  {metric.value}
                </dd>
                <dd className="mt-1 font-mono-data text-xs text-[#A8B2C1]">{metric.note}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 3. Editorial Biography & Racewear Fit (Light Paper Polarity #F2F4F8) */}
      <section
        id="driver-bio"
        data-surface-polarity="light"
        className="bg-[#F2F4F8] px-5 py-20 text-[#081F48] md:px-10 md:py-24"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div data-reveal="up" className="space-y-6 lg:col-span-7">
            <p className="font-mono-data text-xs font-semibold uppercase tracking-[0.18em] text-[#4A5568]">
              02 / Driver Narrative
            </p>
            <h2 className="font-display text-4xl font-extrabold leading-none uppercase md:text-6xl">
              Discipline Across Qualifying &amp; Stint Balance
            </h2>
            <blockquote className="border-l-4 border-[#E73B24] pl-5 font-editorial text-2xl italic leading-snug text-[#081F48]">
              "{driver.helmetNotes}"
            </blockquote>
            <div className="space-y-4 text-base leading-relaxed text-[#4A5568]">
              {driver.biography.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-5">
            {RACEWEAR_ASSETS.map((suit, idx) => (
              <div
                key={suit.id}
                data-clip-reveal="true"
                data-reveal-delay={idx === 1 ? '0.15' : '0'}
                className="border border-[#081F48]/14 bg-white p-4"
              >
                <div className="aspect-[3/4] bg-[#F2F4F8] p-2">
                  <MediaFrame src={suit.image} alt={suit.label} contain className="h-full w-full" />
                </div>
                <p className="mt-3 font-mono-data text-[11px] font-semibold uppercase text-[#081F48]">
                  {suit.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Interactive Helmet Stage + 3-Angle Selector */}
      <section
        id="driver-helmet"
        data-surface-polarity="dark"
        className="border-t border-[#F2F4F8]/14 bg-[#081F48] px-5 py-20 text-[#F2F4F8] md:px-10 md:py-24"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-col justify-between gap-4 border-b border-[#F2F4F8]/14 pb-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono-data text-xs uppercase tracking-[0.18em] text-[#A8B2C1]">
                03 / Helmet Architecture
              </p>
              <h2 className="mt-2 font-display text-4xl font-extrabold uppercase md:text-5xl">
                HN-01 Concept Shell &amp; Angles
              </h2>
            </div>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Select helmet view">
              {HELMET_ASSETS.map((helmet, idx) => (
                <button
                  key={helmet.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeHelmetIdx}
                  onClick={() => setActiveHelmetIdx(idx)}
                  className={`min-h-[44px] px-4 font-mono-data text-xs uppercase transition-colors ${
                    idx === activeHelmetIdx
                      ? 'bg-[#E73B24] font-bold text-[#000000]'
                      : 'border border-[#F2F4F8]/25 bg-[#000000]/40 text-[#F2F4F8] hover:border-[#F2F4F8]'
                  }`}
                >
                  {helmet.label.replace('Helmet ', '')}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="relative h-[360px] border border-[#F2F4F8]/16 bg-[#000000]/45 lg:col-span-5">
              <HelmetStage
                poseRef={helmetPoseRef}
                finish="hyundai-blue"
                idleSpin={0.45}
                cameraZ={3.8}
              />
              <span className="absolute bottom-3 left-3 bg-[#081F48] px-2.5 py-1 font-mono-data text-[10px] uppercase tracking-[0.12em] text-[#F2F4F8]">
                3D Rotating Composite Concept
              </span>
            </div>

            <div className="border border-[#F2F4F8]/16 bg-[#000000]/40 p-6 lg:col-span-7">
              <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
                <div className="aspect-square bg-white p-4 sm:col-span-6">
                  <MediaFrame
                    src={activeHelmet.image}
                    alt={activeHelmet.label}
                    contain
                    className="h-full w-full"
                  />
                </div>
                <div className="space-y-4 sm:col-span-6">
                  <span className="font-mono-data text-xs uppercase tracking-[0.14em] text-[#E73B24]">
                    Angle 0{activeHelmetIdx + 1} / 03
                  </span>
                  <h3 className="font-display text-3xl font-extrabold uppercase text-[#F2F4F8]">
                    {activeHelmet.label}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#A8B2C1]">{activeHelmet.notes}</p>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxImage({ src: activeHelmet.image, alt: activeHelmet.label })
                    }
                    className="inline-flex min-h-[44px] items-center gap-2 border border-[#F2F4F8]/25 px-4 font-mono-data text-xs uppercase text-[#F2F4F8] hover:border-[#E73B24]"
                  >
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Expand View</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Gallery & Teammate Switcher Footer */}
      <section
        id="driver-gallery"
        data-surface-polarity="light"
        className="bg-[#F2F4F8] px-5 py-16 text-[#081F48] md:px-10"
      >
        <div className="mx-auto max-w-[1440px]">
          <p className="font-mono-data text-xs font-semibold uppercase tracking-[0.18em] text-[#4A5568]">
            04 / Paddock Gallery &amp; Navigation
          </p>
          <div data-reveal-group="up" className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {[...HELMET_ASSETS, RACEWEAR_ASSETS[0]].map((asset) => (
              <button
                key={asset.id}
                type="button"
                data-reveal-item="true"
                onClick={() => setLightboxImage({ src: asset.image, alt: asset.label })}
                className="group border border-[#081F48]/14 bg-white p-4 text-left transition-colors hover:border-[#081F48]"
              >
                <div className="aspect-square bg-[#F2F4F8] p-3">
                  <MediaFrame
                    src={asset.image}
                    alt={asset.label}
                    contain
                    className="h-full w-full"
                    imgClassName="transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <p className="mt-3 font-mono-data text-[11px] font-semibold uppercase text-[#081F48]">
                  {asset.label}
                </p>
              </button>
            ))}
          </div>

          <div className="mt-12 flex flex-col justify-between gap-4 border-t border-[#081F48]/14 pt-8 sm:flex-row sm:items-center">
            <Link
              to={`/team/${teammate.slug}`}
              className="inline-flex min-h-[44px] items-center gap-3 border border-[#081F48]/25 bg-white px-5 font-mono-data text-xs font-semibold uppercase text-[#081F48] hover:bg-[#081F48] hover:text-[#F2F4F8]"
            >
              <span>Switch to Teammate #{teammate.number}: {teammate.name}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              to="/garage"
              className="inline-flex min-h-[44px] items-center gap-2 bg-[#E73B24] px-6 font-display text-sm font-bold uppercase text-[#000000] hover:bg-[#081F48] hover:text-[#F2F4F8]"
            >
              <span>Inspect Car #{driver.number} in 3D Garage</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImage.alt}
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#000000]/90 p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl border border-[#F2F4F8]/20 bg-white p-6 text-[#081F48]"
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <p className="font-mono-data text-xs font-semibold uppercase tracking-[0.14em]">
                {lightboxImage.alt}
              </p>
              <button
                type="button"
                aria-label="Close expanded preview"
                onClick={() => setLightboxImage(null)}
                className="inline-flex h-11 w-11 items-center justify-center bg-[#081F48] text-[#F2F4F8]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="aspect-[4/3] bg-[#F2F4F8] p-4">
              <MediaFrame src={lightboxImage.src} alt={lightboxImage.alt} contain className="h-full w-full" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
