import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { RACE_CALENDAR } from '../../data/hyundaiF1Data';
import { ensureGsapScrollTrigger, useReducedMotion } from '../../hooks/useKieranMotion';
import { PitButton } from './PitButton';

const CIRCUIT_PHOTOS: Record<string, { src: string; alt: string }> = {
  'korean-coastal-gp': {
    src: '/assets/circuits/yeongam.webp',
    alt: 'Korea International Circuit coastal asphalt in Yeongam',
  },
  'suzuka-heritage-round': {
    src: '/assets/circuits/suzuka.webp',
    alt: 'Suzuka International Racing Course figure-eight layout',
  },
  'silverstone-aero-test': {
    src: '/assets/circuits/silverstone.webp',
    alt: 'Silverstone Grand Prix airfield sweepers in Northamptonshire',
  },
  'monza-low-drag-run': {
    src: '/assets/circuits/monza.webp',
    alt: 'Autodromo Nazionale Monza inside Royal Villa Park',
  },
};

const ORGANIC_SPINE_PATH =
  'M 120 0 C 40 160, 210 340, 120 520 C 30 700, 210 880, 120 1060 C 30 1240, 210 1420, 120 1600';

export function TimelineSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const spinePathRef = useRef<SVGPathElement | null>(null);
  const tracerDotRef = useRef<SVGCircleElement | null>(null);
  const reduced = useReducedMotion();
  const [activeSlug, setActiveSlug] = useState(RACE_CALENDAR[0]?.slug ?? '');
  const activeSlugRef = useRef(activeSlug);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reduced) return;
    ensureGsapScrollTrigger();

    const ctx = gsap.context(() => {
      // Continuous organic spline path draw + traveling racing tracer dot across all 4 chapters
      const spine = spinePathRef.current;
      const dot = tracerDotRef.current;
      if (spine) {
        const totalLen = spine.getTotalLength();
        gsap.set(spine, { strokeDasharray: totalLen, strokeDashoffset: totalLen });
        if (dot) {
          const p0 = spine.getPointAtLength(0);
          dot.setAttribute('cx', p0.x.toFixed(1));
          dot.setAttribute('cy', p0.y.toFixed(1));
        }

        ScrollTrigger.create({
          trigger: '[data-folio-list]',
          start: 'top 72%',
          end: 'bottom 38%',
          scrub: true,
          onUpdate: (self) => {
            const p = Math.min(1, Math.max(0, self.progress));
            spine.style.strokeDashoffset = `${(totalLen * (1 - p)).toFixed(1)}`;
            if (dot) {
              const pt = spine.getPointAtLength(p * totalLen);
              dot.setAttribute('cx', pt.x.toFixed(1));
              dot.setAttribute('cy', pt.y.toFixed(1));
            }
          },
        });
      }

      // Asymmetric organic settle per circuit chapter (tactile print-plate tilt + ink stroke + photo depth)
      gsap.utils.toArray<HTMLElement>('[data-folio-chapter]').forEach((chapter, idx) => {
        const slug = chapter.dataset.slug || '';
        const isEven = idx % 2 === 0;

        ScrollTrigger.create({
          trigger: chapter,
          start: 'top 58%',
          end: 'bottom 42%',
          onEnter: () => {
            if (slug && activeSlugRef.current !== slug) {
              activeSlugRef.current = slug;
              setActiveSlug(slug);
            }
          },
          onEnterBack: () => {
            if (slug && activeSlugRef.current !== slug) {
              activeSlugRef.current = slug;
              setActiveSlug(slug);
            }
          },
        });

        const photoPlate = chapter.querySelector<HTMLElement>('[data-folio-plate]');
        if (photoPlate) {
          gsap.fromTo(
            photoPlate,
            {
              rotate: isEven ? -2.8 : 2.8,
              scale: 0.94,
              clipPath: isEven
                ? 'inset(8% 0% 8% 12% round 16px)'
                : 'inset(8% 12% 8% 0% round 16px)',
            },
            {
              rotate: 0,
              scale: 1,
              clipPath: 'inset(0% 0% 0% 0% round 2px)',
              ease: 'none',
              force3D: true,
              scrollTrigger: { trigger: chapter, start: 'top 90%', end: 'top 25%', scrub: true },
            }
          );
        }

        const innerImg = chapter.querySelector<HTMLElement>('[data-folio-img]');
        if (innerImg) {
          gsap.fromTo(
            innerImg,
            { scale: 1.16, yPercent: 6 },
            {
              scale: 1,
              yPercent: -6,
              ease: 'none',
              force3D: true,
              scrollTrigger: { trigger: chapter, start: 'top bottom', end: 'bottom top', scrub: true },
            }
          );
        }

        const copyBlock = chapter.querySelector<HTMLElement>('[data-folio-copy]');
        if (copyBlock) {
          gsap.fromTo(
            copyBlock,
            { y: 42, opacity: 0.25 },
            {
              y: 0,
              opacity: 1,
              ease: 'none',
              force3D: true,
              scrollTrigger: { trigger: chapter, start: 'top 88%', end: 'top 28%', scrub: true },
            }
          );
        }

        const numeral = chapter.querySelector<HTMLElement>('[data-folio-numeral]');
        if (numeral) {
          gsap.fromTo(
            numeral,
            { yPercent: 22 },
            {
              yPercent: -22,
              ease: 'none',
              force3D: true,
              scrollTrigger: { trigger: chapter, start: 'top bottom', end: 'bottom top', scrub: true },
            }
          );
        }

        const svgMap = chapter.querySelector<SVGPathElement>('[data-folio-track-draw]');
        if (svgMap) {
          const mapLen = svgMap.getTotalLength();
          gsap.set(svgMap, { strokeDasharray: mapLen, strokeDashoffset: mapLen });
          gsap.to(svgMap, {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: { trigger: chapter, start: 'top 82%', end: 'top 22%', scrub: true },
          });
        }
      });
    }, el);

    return () => ctx.revert();
  }, [reduced]);

  const scrollToRound = (slug: string) => {
    setActiveSlug(slug);
    const node = document.getElementById(`benchmark-${slug}`);
    node?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  };

  return (
    <section
      ref={sectionRef}
      id="timeline"
      data-surface-polarity="light"
      data-testid="timeline-section"
      className="relative overflow-hidden bg-[#F2F4F8] px-5 py-16 text-[#081F48] md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Quiet Unboxed Editorial Folio Index Navigation */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#081F48]/14 pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono-data text-xs font-semibold tracking-[0.2em] uppercase text-[#4A5568]">
              Atelier Telemetry Folio · Reference Order
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight uppercase md:text-6xl">
              Four Track{' '}
              <span className="font-editorial font-semibold italic lowercase text-[#4A5568]">
                studies
              </span>
            </h2>
          </div>

          <div
            className="flex flex-wrap items-center gap-2 sm:gap-5"
            role="navigation"
            aria-label="Jump to benchmark circuit"
          >
            {RACE_CALENDAR.map((round) => {
              const selected = round.slug === activeSlug;
              return (
                <button
                  key={round.slug}
                  type="button"
                  onClick={() => scrollToRound(round.slug)}
                  className={`group inline-flex min-h-[38px] items-center gap-2 border-b-2 pb-1 font-mono-data text-xs tracking-[0.14em] uppercase transition-colors ${
                    selected
                      ? 'border-[#E73B24] font-bold text-[#081F48]'
                      : 'border-transparent text-[#4A5568]/75 hover:border-[#081F48]/35 hover:text-[#081F48]'
                  }`}
                >
                  <span className={selected ? 'text-[#E73B24]' : 'text-[#4A5568]/60'}>
                    {round.round}
                  </span>
                  <span>{round.country}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Continuous Organic Spline + Asymmetric Printmaker Circuit Chapters */}
        <div data-folio-list className="relative mt-14 space-y-24 md:mt-20 md:space-y-36">
          {/* Center Continuous Hand-Drawn SVG Ribbon Connecting 01 -> 04 on Desktop */}
          <svg
            aria-hidden="true"
            viewBox="0 0 240 1600"
            preserveAspectRatio="none"
            className="pointer-events-none absolute top-0 left-1/2 hidden h-full w-48 -translate-x-1/2 lg:block"
          >
            <path
              d={ORGANIC_SPINE_PATH}
              fill="none"
              stroke="#081F48"
              strokeOpacity="0.1"
              strokeWidth="1.5"
              strokeDasharray="4 6"
            />
            <path
              ref={spinePathRef}
              d={ORGANIC_SPINE_PATH}
              fill="none"
              stroke="#E73B24"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle
              ref={tracerDotRef}
              cx="120"
              cy="0"
              r="5.5"
              fill="#E73B24"
              stroke="#F2F4F8"
              strokeWidth="2"
            />
          </svg>

          {RACE_CALENDAR.map((round, idx) => {
            const media = CIRCUIT_PHOTOS[round.slug];
            const visualFirst = idx % 2 === 0;
            return (
              <article
                key={round.slug}
                id={`benchmark-${round.slug}`}
                data-folio-chapter
                data-slug={round.slug}
                className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16"
              >
                {/* Monumental Ghost Chapter Number */}
                <span
                  aria-hidden="true"
                  data-folio-numeral
                  className={`pointer-events-none absolute -top-10 z-0 select-none font-display text-[8.5rem] leading-none font-extrabold text-transparent [-webkit-text-stroke:1.5px_rgba(8,31,72,0.12)] will-change-transform md:text-[13rem] ${
                    visualFirst ? 'right-2 md:right-8' : 'left-2 md:left-8'
                  }`}
                >
                  0{idx + 1}
                </span>

                {/* Organic Photo Plate + Floating Ink Track Overlay (Zero Bordered Cards) */}
                <div
                  className={`relative z-10 lg:col-span-6 ${
                    visualFirst ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <div className="relative">
                    <div
                      data-folio-plate
                      className="overflow-hidden bg-[#04112B] shadow-[0_32px_64px_rgba(8,31,72,0.16)] will-change-transform"
                    >
                      {media && (
                        <img
                          data-folio-img
                          src={media.src}
                          alt={media.alt}
                          className="aspect-[4/3] w-full object-cover will-change-transform"
                        />
                      )}
                    </div>

                    {/* Floating Ink Track Outline Overlapping Print Plate */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute -bottom-7 z-20 w-44 sm:w-56 ${
                        visualFirst ? '-right-2 sm:-right-6' : '-left-2 sm:-left-6'
                      }`}
                    >
                      <div className="bg-[#F2F4F8]/92 p-3 backdrop-blur-xs">
                        <svg viewBox="0 0 400 240" className="h-24 w-full sm:h-28">
                          <path
                            d={round.svgPath}
                            fill="none"
                            stroke="#081F48"
                            strokeOpacity="0.14"
                            strokeWidth="11"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            data-folio-track-draw
                            d={round.svgPath}
                            fill="none"
                            stroke="#E73B24"
                            strokeWidth="4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Editorial Spec & Human Typography Column */}
                <div
                  data-folio-copy
                  className={`relative z-10 will-change-transform lg:col-span-6 ${
                    visualFirst ? 'lg:order-2 lg:pl-6' : 'lg:order-1 lg:pr-6'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="h-[2px] w-7 bg-[#E73B24]" aria-hidden="true" />
                    <span className="font-mono-data text-xs font-semibold tracking-[0.18em] uppercase text-[#4A5568]">
                      {round.round} · {round.country} · {round.status}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-4xl leading-[0.9] font-extrabold tracking-tight uppercase text-[#081F48] sm:text-5xl">
                    {round.grandPrix}
                  </h3>

                  <p className="mt-4 max-w-lg font-editorial text-lg leading-relaxed italic text-[#4A5568] sm:text-xl">
                    “{round.summary}”
                  </p>

                  {/* Hairline Unboxed Spec Readout */}
                  <dl className="mt-7 grid grid-cols-3 divide-x divide-[#081F48]/14 border-y border-[#081F48]/14 py-4">
                    <div className="pr-3">
                      <dt className="font-mono-data text-[10px] tracking-[0.14em] uppercase text-[#4A5568]">
                        Circuit
                      </dt>
                      <dd className="mt-1 font-brand text-xs font-semibold text-[#081F48] sm:text-sm">
                        {round.circuit.replace(' Reference Layout', '').replace(' Reference', '')}
                      </dd>
                    </div>
                    <div className="px-3">
                      <dt className="font-mono-data text-[10px] tracking-[0.14em] uppercase text-[#4A5568]">
                        Distance
                      </dt>
                      <dd className="mt-1 font-mono-data text-xs font-bold tabular-nums text-[#081F48] sm:text-sm">
                        {round.circuitLengthKm}
                      </dd>
                    </div>
                    <div className="pl-3">
                      <dt className="font-mono-data text-[10px] tracking-[0.14em] uppercase text-[#4A5568]">
                        Race Laps
                      </dt>
                      <dd className="mt-1 font-mono-data text-xs font-bold tabular-nums text-[#E73B24] sm:text-sm">
                        {round.laps} Laps
                      </dd>
                    </div>
                  </dl>

                  {/* Minimal Editorial Weekend Run Times */}
                  <ul className="mt-5 m-0 list-none space-y-2 p-0">
                    {round.schedule.map((slot) => (
                      <li
                        key={slot.session}
                        className="flex items-baseline justify-between gap-4 font-mono-data text-[11px] text-[#4A5568]"
                      >
                        <span>
                          <span className="font-semibold text-[#081F48]">{slot.day}</span> ·{' '}
                          {slot.session.replace(' (Sample)', '')}
                        </span>
                        <span className="tabular-nums text-[#081F48]">{slot.timeLocal}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-7">
                    <PitButton
                      to={`/racing/${round.slug}`}
                      variant="outline"
                      surface="light"
                      size="sm"
                      icon={<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
                    >
                      Weekend Dossier
                    </PitButton>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
