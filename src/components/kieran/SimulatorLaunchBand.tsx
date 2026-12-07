import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Play } from 'lucide-react';
import { useRouteCurtain } from '../../context/RouteCurtainContext';
import { RACE_CALENDAR } from '../../data/hyundaiF1Data';
import { ensureGsapScrollTrigger, useReducedMotion } from '../../hooks/useKieranMotion';
import { HyundaiAeroBackdrop } from './HyundaiAeroBackdrop';
import { PitButton } from './PitButton';

export function SimulatorLaunchBand() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();
  const { transitionTo } = useRouteCurtain();
  const loopPath = RACE_CALENDAR[0]?.svgPath;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reduced) return;
    ensureGsapScrollTrigger();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-sim-copy]',
        { y: 40, clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.25 },
        {
          y: 0,
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          ease: 'none',
          force3D: true,
          scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 28%', scrub: true },
        }
      );

      gsap.fromTo(
        '[data-sim-visual]',
        { scale: 0.92, y: 30, opacity: 0.2 },
        {
          scale: 1.02,
          y: -12,
          opacity: 1,
          ease: 'none',
          force3D: true,
          scrollTrigger: { trigger: el, start: 'top 94%', end: 'bottom 20%', scrub: true },
        }
      );

      const pathEl = el.querySelector<SVGPathElement>('[data-sim-svg-path]');
      if (pathEl) {
        const len = pathEl.getTotalLength();
        gsap.set(pathEl, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(pathEl, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 86%', end: 'top 22%', scrub: true },
        });
      }
    }, el);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      id="track-simulator"
      data-surface-polarity="dark"
      data-testid="simulator-launch-band"
      className="relative overflow-hidden border-t border-[#F2F4F8]/14 bg-[#04112B] px-5 py-20 text-[#F2F4F8] md:px-10 md:py-28"
    >
      <HyundaiAeroBackdrop targetRef={sectionRef} variant="left-edge" />

      <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* Left: Sharp Editorial Invitation (Zero Card Clutter) */}
        <div data-sim-copy className="flex items-stretch gap-4 will-change-transform lg:col-span-6">
          <span aria-hidden="true" className="w-[3px] shrink-0 bg-[#E73B24]" />
          <div>
            <div className="inline-flex items-center gap-2 font-mono-data text-xs font-semibold tracking-[0.2em] text-[#A8B2C1] uppercase">
              <span aria-hidden="true" className="h-1.5 w-1.5 bg-[#E73B24]" />
              <span>Track Simulator · Seoul Night Circuit</span>
            </div>

            <h2 className="mt-3 font-display text-4xl leading-[0.88] font-extrabold tracking-tight text-[#F2F4F8] uppercase sm:text-6xl">
              Drive HGF1-27 Under Floodlights.
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#F2F4F8]/82 md:text-base">
              Pilot #27 Lee Jeong-Woo against teammate #28 Kim Hyun-Seok and four rival entries with V6 hybrid audio, compound selection, slipstream tow, and ERS deployment.
            </p>

            <div className="mt-8">
              <PitButton
                variant="primary"
                onClick={() => transitionTo('/simulator', 'SEOUL NIGHT CIRCUIT')}
                iconBefore={<Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />}
              >
                Launch Track Simulator
              </PitButton>
            </div>
          </div>
        </div>

        {/* Right: Clean Unboxed Car + Circuit SVG Blueprint + 3 Hairline Readouts */}
        <div data-sim-visual className="relative will-change-transform lg:col-span-6">
          <div className="relative flex items-center justify-center py-6">
            {loopPath && (
              <svg
                aria-hidden="true"
                viewBox="0 0 360 260"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-28"
              >
                <path
                  data-sim-svg-path
                  d={loopPath}
                  fill="none"
                  stroke="#E73B24"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            <img
              src="/assets/car/06_f1_car_isometric_view.webp"
              alt="HGF1-27 Twilight Track Simulator Machine"
              width={656}
              height={289}
              loading="lazy"
              decoding="async"
              className="relative z-10 w-full max-w-[560px] object-contain drop-shadow-[0_32px_48px_rgba(0,0,0,0.92)]"
            />
          </div>

          <dl className="mt-4 grid grid-cols-3 divide-x divide-[#F2F4F8]/14 border-t border-[#F2F4F8]/14 pt-5">
            <div className="pr-4">
              <dd className="font-display text-3xl leading-none font-extrabold tabular-nums text-[#F2F4F8] sm:text-4xl">
                6 CARS
              </dd>
              <dt className="mt-1.5 font-mono-data text-[10px] tracking-[0.16em] text-[#A8B2C1] uppercase">
                Twilight Grid
              </dt>
            </div>
            <div className="px-4">
              <dd className="font-display text-3xl leading-none font-extrabold tabular-nums text-[#F2F4F8] sm:text-4xl">
                318 KM/H
              </dd>
              <dt className="mt-1.5 font-mono-data text-[10px] tracking-[0.16em] text-[#A8B2C1] uppercase">
                Peak Aero Spec
              </dt>
            </div>
            <div className="pl-4">
              <dd className="font-display text-3xl leading-none font-extrabold tabular-nums text-[#E73B24] sm:text-4xl">
                V6 HYBRID
              </dd>
              <dt className="mt-1.5 font-mono-data text-[10px] tracking-[0.16em] text-[#A8B2C1] uppercase">
                8-Speed + ERS
              </dt>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
