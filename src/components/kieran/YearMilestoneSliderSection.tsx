import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { CONCEPT_MILESTONES } from '../../data/hyundaiF1Data';
import { ensureGsapScrollTrigger, useReducedMotion } from '../../hooks/useKieranMotion';
import { DiagonalCurtainWipe, OdometerText, SlipstreamBlock } from './OdometerMotion';
import { PitIconButton } from './PitButton';

export function YearMilestoneSliderSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();
  const [[activeIndex, direction], setSlideState] = useState<[number, number]>([0, 1]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reduced) return;
    ensureGsapScrollTrigger();

    const ctx = gsap.context(() => {
      gsap.set('[data-milestone-copy]', { transformPerspective: 1200, transformOrigin: 'bottom center' });
      gsap.fromTo(
        '[data-milestone-copy]',
        { rotateX: 15, y: 64, opacity: 0.25 },
        {
          rotateX: 0,
          y: 0,
          opacity: 1,
          ease: 'none',
          force3D: true,
          scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 25%', scrub: true },
        }
      );

      gsap.fromTo(
        '[data-year-left]',
        { yPercent: -52, scale: 1.45, opacity: 0.2 },
        {
          yPercent: 0,
          scale: 1,
          opacity: 1,
          ease: 'none',
          force3D: true,
          scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 28%', scrub: true },
        }
      );

      gsap.fromTo(
        '[data-year-right]',
        { yPercent: 52, scale: 1.45, opacity: 0.2 },
        {
          yPercent: 0,
          scale: 1,
          opacity: 1,
          ease: 'none',
          force3D: true,
          scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 28%', scrub: true },
        }
      );

      gsap.fromTo(
        '[data-milestone-car]',
        { xPercent: 46, scale: 0.9 },
        {
          xPercent: -4,
          scale: 1.04,
          ease: 'none',
          force3D: true,
          scrollTrigger: { trigger: el, start: 'top 95%', end: 'bottom 20%', scrub: true },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [reduced]);
  const current = CONCEPT_MILESTONES[activeIndex] ?? CONCEPT_MILESTONES[0];
  const prevItem =
    CONCEPT_MILESTONES[(activeIndex - 1 + CONCEPT_MILESTONES.length) % CONCEPT_MILESTONES.length];
  const nextItem = CONCEPT_MILESTONES[(activeIndex + 1) % CONCEPT_MILESTONES.length];

  const handlePrev = () =>
    setSlideState(([i]) => [
      (i - 1 + CONCEPT_MILESTONES.length) % CONCEPT_MILESTONES.length,
      -1,
    ]);
  const handleNext = () =>
    setSlideState(([i]) => [(i + 1) % CONCEPT_MILESTONES.length, 1]);

  return (
    <section
      ref={sectionRef}
      id="concept-timeline"
      data-surface-polarity="light"
      data-testid="year-milestone-slider"
      className="relative grid w-full grid-cols-1 overflow-hidden bg-[#F2F4F8] text-[#081F48] lg:min-h-[640px] lg:grid-cols-12"
    >
      {/* Top Progress Hairline */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[2px] bg-[#081F48]/10">
        <div
          className="h-full bg-[#E73B24] transition-all duration-500 ease-out"
          style={{ width: `${((activeIndex + 1) / CONCEPT_MILESTONES.length) * 100}%` }}
        />
      </div>

      {/* Left Clean Editorial Copy Column (#F2F4F8 Ice White) */}
      <div
        data-milestone-copy
        className="relative z-10 flex flex-col justify-between px-6 py-14 will-change-transform md:px-14 md:py-16 lg:col-span-6 lg:pr-24 lg:pl-16"
      >
        <div>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="h-0.5 w-6 bg-[#E73B24]" aria-hidden="true" />
              <span className="font-mono-data text-xs font-semibold tracking-[0.18em] uppercase text-[#4A5568]">
                {current.kicker}
              </span>
            </div>
            <span className="inline-flex items-baseline gap-1 font-mono-data text-[11px] font-semibold text-[#4A5568] tabular-nums">
              <span>0</span>
              <OdometerText
                value={String(activeIndex + 1)}
                direction={direction}
                reduced={reduced}
              />
              <span>/ 0{CONCEPT_MILESTONES.length}</span>
            </span>
          </div>

          <div className="mt-2 min-h-[210px]">
            <SlipstreamBlock
              slideKey={`copy-${current.year}`}
              direction={direction}
              reduced={reduced}
            >
              <h2 className="mt-4 font-display text-4xl leading-[0.95] font-extrabold uppercase text-[#081F48] sm:text-5xl md:text-6xl">
                {current.title}
              </h2>

              <p className="mt-6 max-w-md text-sm leading-relaxed text-[#4A5568] md:text-base">
                {current.description}
              </p>
            </SlipstreamBlock>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-[#081F48]/14 pt-6 lg:border-t-0 lg:pt-0">
          <div className="flex flex-col gap-2">
            <span className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#081F48]">
              <OdometerText
                value={current.chapterLabel}
                direction={direction}
                reduced={reduced}
              />
            </span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {CONCEPT_MILESTONES.map((m, idx) => (
                <span
                  key={m.year}
                  className={`h-1 transition-all duration-300 ${
                    idx === activeIndex ? 'w-6 bg-[#E73B24]' : 'w-2 bg-[#081F48]/20'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Year-to-Year Slider Controls */}
          <div className="flex items-center gap-3" role="group" aria-label="Switch concept year">
            <span className="font-mono-data text-xs font-semibold text-[#4A5568] tabular-nums">
              <OdometerText
                value={prevItem.year}
                direction={direction}
                reduced={reduced}
                splitChars
              />
            </span>

            <PitIconButton
              ariaLabel={`Previous milestone year ${prevItem.year}`}
              onClick={handlePrev}
              tone="outline"
              surface="light"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </PitIconButton>

            <PitIconButton
              ariaLabel={`Next milestone year ${nextItem.year}`}
              onClick={handleNext}
              tone="primary"
              surface="light"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </PitIconButton>

            <span className="font-mono-data text-xs font-semibold text-[#081F48] tabular-nums">
              <OdometerText
                value={nextItem.year}
                direction={direction}
                reduced={reduced}
                splitChars
              />
            </span>
          </div>
        </div>
      </div>

      {/* Giant Centered Split Year Numeral Crossing 50/50 Seam with Split Gate Meeting Motion */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-20 -my-8 flex items-center justify-center lg:absolute lg:inset-0 lg:my-0"
      >
        <div className="flex select-none items-baseline font-display text-[5.25rem] leading-none font-extrabold tracking-tight tabular-nums md:text-[7rem]">
          <span
            data-year-left
            className="inline-block bg-[#F2F4F8]/90 px-2 text-[#081F48] will-change-transform lg:bg-transparent lg:pr-1"
          >
            {current.yearPrefix}
          </span>
          <span
            data-year-right
            className="inline-block bg-[#000000]/90 px-2 text-[#E73B24] will-change-transform lg:bg-transparent lg:pl-1"
          >
            <OdometerText
              value={current.yearSuffix}
              direction={direction}
              reduced={reduced}
              splitChars
            />
          </span>
        </div>
      </div>

      {/* Right Visual Showcase Column (#000000 Core Black Studio) with Directional -22deg Curtain Wipe */}
      <div className="relative flex min-h-[380px] items-center justify-center overflow-hidden bg-[#000000] p-8 md:p-14 lg:col-span-6 lg:min-h-[640px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 55% 48%, rgba(8, 31, 72, 0.55) 0%, rgba(0, 0, 0, 1) 76%)',
          }}
        />
        <div data-milestone-car className="relative z-10 w-full will-change-transform">
          <DiagonalCurtainWipe
            slideKey={current.year}
            direction={direction}
            reduced={reduced}
            mode="popLayout"
            className="flex h-[320px] w-full items-center justify-center md:h-[420px]"
          >
            <div className="flex h-full w-full items-center justify-center">
              <img
                src={current.image}
                alt={current.imageAlt}
                loading="lazy"
                decoding="async"
                className="max-h-[420px] w-full max-w-[540px] object-contain drop-shadow-[0_32px_44px_rgba(0,0,0,0.85)]"
              />
            </div>
          </DiagonalCurtainWipe>
        </div>
      </div>
    </section>
  );
}
