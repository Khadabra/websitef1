import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowUpRight, Play } from 'lucide-react';
import { DRIVERS } from '../data/hyundaiF1Data';
import { ensureGsapScrollTrigger, useReducedMotion } from '../hooks/useKieranMotion';
import { PitButton, PitEditorialLink } from '../components/kieran/PitButton';
import { SignatureStroke, TopoBackground } from '../components/kieran/SharedUI';
import { TimelineSection } from '../components/kieran/TimelineSection';
import { useRouteCurtain } from '../context/RouteCurtainContext';

const DRIVER_FOLIO_IMAGES: Record<string, string> = {
  'lee-jeong-woo': '/assets/drivers/driver_lee_jeong_woo_27.webp',
  'kim-hyun-seok': '/assets/drivers/driver_kim_hyun_seok_28.webp',
};

export function RacingPage() {
  const mastheadRef = useRef<HTMLElement | null>(null);
  const driversRef = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();
  const { transitionTo } = useRouteCurtain();

  useEffect(() => {
    const mastEl = mastheadRef.current;
    const drvEl = driversRef.current;
    if (reduced) return;
    ensureGsapScrollTrigger();

    const ctx = gsap.context(() => {
      if (mastEl) {
        gsap.fromTo(
          '[data-racing-hero-copy]',
          { yPercent: 0, opacity: 1 },
          {
            yPercent: -24,
            opacity: 0.35,
            ease: 'none',
            force3D: true,
            scrollTrigger: { trigger: mastEl, start: 'top top', end: 'bottom top', scrub: true },
          }
        );
      }

      if (drvEl) {
        gsap.utils.toArray<HTMLElement>('[data-driver-entry-spread]').forEach((card, idx) => {
          gsap.fromTo(
            card,
            {
              y: 44,
              rotate: idx === 0 ? -1.8 : 1.8,
              opacity: 0.25,
            },
            {
              y: 0,
              rotate: 0,
              opacity: 1,
              ease: 'none',
              force3D: true,
              scrollTrigger: { trigger: card, start: 'top 92%', end: 'top 32%', scrub: true },
            }
          );
        });
      }
    });

    return () => ctx.revert();
  }, [reduced]);

  return (
    <div className="bg-[#F2F4F8] text-[#081F48]">
      {/* Organic Atelier Racing Masthead */}
      <section
        ref={mastheadRef}
        data-surface-polarity="dark"
        className="relative overflow-hidden bg-[#04112B] px-5 pt-32 pb-20 text-[#F2F4F8] md:px-10 md:pt-40 md:pb-24"
      >
        <TopoBackground strokeColor="rgba(242, 244, 248, 0.06)" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 60% at 75% 30%, rgba(231, 59, 36, 0.14) 0%, transparent 58%)',
          }}
        />

        <div
          data-racing-hero-copy
          className="relative z-10 mx-auto max-w-[1440px] will-change-transform"
        >
          <div className="inline-flex items-center gap-2 font-mono-data text-xs font-semibold tracking-[0.2em] text-[#A8B2C1] uppercase">
            <span aria-hidden="true" className="h-1.5 w-1.5 bg-[#E73B24]" />
            <span>04 · Racing &amp; Circuit Benchmarks</span>
          </div>

          <div className="relative mt-4 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="relative lg:col-span-8">
              <SignatureStroke
                pathData="M 10 66 C 120 12, 260 22, 340 54 C 410 78, 490 16, 560 44"
                viewBox="0 0 580 86"
                strokeColor="#E73B24"
                strokeWidth={12}
                className="pointer-events-none absolute -top-2 left-0 z-0 h-20 w-[300px] opacity-30 sm:w-[460px]"
              />
              <h1 className="relative z-10 font-display text-5xl leading-[0.86] font-extrabold tracking-tight uppercase sm:text-7xl lg:text-[5.5rem]">
                Four circuits,{' '}
                <span className="block font-editorial font-semibold italic lowercase text-[#A8B2C1]">
                  drawn for aero balance.
                </span>
              </h1>
            </div>

            <div className="space-y-5 lg:col-span-4 lg:pb-2">
              <p className="text-sm leading-relaxed text-[#A8B2C1] sm:text-base">
                An editorial benchmark folio pairing photographic studies, continuous circuit line art, and conceptual weekend schedules.
              </p>
              <PitEditorialLink href="#timeline">
                Follow the Benchmark Ribbon ↓
              </PitEditorialLink>
            </div>
          </div>
        </div>
      </section>

      {/* Hybrid Atelier Folio + Continuous Organic Spline */}
      <TimelineSection />

      {/* Organic Asymmetric Two-Car Driver Lockup (Replaces Generic HTML Pairing Table) */}
      <section
        ref={driversRef}
        data-surface-polarity="dark"
        className="relative overflow-hidden border-t border-[#F2F4F8]/14 bg-[#04112B] px-5 py-20 text-[#F2F4F8] md:px-10 md:py-28"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 55% at 50% 0%, rgba(8, 31, 72, 0.55) 0%, #020816 78%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1440px]">
          <div className="flex flex-col justify-between gap-6 border-b border-[#F2F4F8]/14 pb-8 md:flex-row md:items-end">
            <div>
              <div className="inline-flex items-center gap-2 font-mono-data text-xs tracking-[0.2em] text-[#A8B2C1] uppercase">
                <span aria-hidden="true" className="h-1.5 w-1.5 bg-[#E73B24]" />
                <span>Two-Car Concept Lineup · Seoul Lab</span>
              </div>
              <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight uppercase sm:text-6xl">
                Cars #27 &amp; #28{' '}
                <span className="font-editorial font-semibold italic lowercase text-[#A8B2C1]">
                  on grid
                </span>
              </h2>
            </div>

            <PitButton
              variant="primary"
              size="sm"
              onClick={() => transitionTo('/simulator', 'SEOUL NIGHT CIRCUIT')}
              iconBefore={<Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />}
            >
              Launch Simulator
            </PitButton>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-14 md:grid-cols-2 lg:gap-20">
            {DRIVERS.map((driver) => {
              const portrait = DRIVER_FOLIO_IMAGES[driver.slug] ?? driver.portrait;
              return (
                <article
                  key={driver.slug}
                  data-driver-entry-spread
                  className="group relative flex flex-col justify-between gap-6 border-b border-[#F2F4F8]/14 pb-10 will-change-transform"
                >
                  <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-6 right-0 select-none font-display text-[8.5rem] leading-none font-extrabold text-transparent [-webkit-text-stroke:1.5px_rgba(242,244,248,0.09)]"
                    >
                      #{driver.number}
                    </span>

                    <div className="relative z-10 flex h-56 w-52 shrink-0 items-end justify-center overflow-hidden bg-[#000000]/45 pt-4">
                      <img
                        src={portrait}
                        alt={`${driver.name} Car #${driver.number}`}
                        className="h-full w-auto object-contain drop-shadow-[0_18px_32px_rgba(0,0,0,0.9)] transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    <div className="relative z-10 flex-1 space-y-3">
                      <img
                        src={driver.numberBadge}
                        alt={`Car #${driver.number} badge`}
                        className="h-8 w-auto object-contain"
                      />
                      <h3 className="font-display text-3xl font-extrabold uppercase text-[#F2F4F8] sm:text-4xl">
                        {driver.name}
                      </h3>
                      <p className="font-mono-data text-[11px] tracking-[0.16em] text-[#E73B24] uppercase">
                        {driver.conceptMetrics[1]?.value ?? 'CONCEPT'} FOCUS · {driver.nationality}
                      </p>
                      <p className="font-editorial text-base leading-relaxed italic text-[#A8B2C1]">
                        “{driver.summary}”
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="font-mono-data text-[11px] tracking-[0.14em] text-[#A8B2C1]/75 uppercase">
                      Spec {driver.conceptMetrics[2]?.value ?? 'HN-01'}
                    </span>
                    <PitEditorialLink
                      to={`/team/${driver.slug}`}
                      icon={<ArrowUpRight className="h-4 w-4 text-[#E73B24]" aria-hidden="true" />}
                    >
                      Driver Dossier
                    </PitEditorialLink>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
