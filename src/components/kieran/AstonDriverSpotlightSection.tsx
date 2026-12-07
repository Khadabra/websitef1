import { Component, lazy, ReactNode, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { DRIVERS } from '../../data/hyundaiF1Data';
import { ensureGsapScrollTrigger, useReducedMotion } from '../../hooks/useKieranMotion';
import { HyundaiAeroBackdrop } from './HyundaiAeroBackdrop';
import { DiagonalCurtainWipe, OdometerText, SlipstreamBlock } from './OdometerMotion';
import { PitEditorialLink } from './PitButton';

const CIPHER_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/-';

function TelemetryScramble({
  text,
  triggerKey,
  active,
  reduced,
}: {
  text: string;
  triggerKey: string;
  active: boolean;
  reduced: boolean;
}) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (reduced || !active) {
      setDisplay(text);
      return;
    }
    let raf = 0;
    const duration = 560;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const lockedCount = Math.floor(progress * text.length);
      let out = '';
      for (let i = 0; i < text.length; i += 1) {
        const ch = text[i];
        if (ch === ' ' || ch === '·' || i < lockedCount) {
          out += ch;
        } else {
          out += CIPHER_CHARS[Math.floor(Math.random() * CIPHER_CHARS.length)];
        }
      }
      setDisplay(out);
      if (progress < 1) {
        raf = requestAnimationFrame(step);
      } else {
        setDisplay(text);
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [text, triggerKey, active, reduced]);

  return <span>{display}</span>;
}

class PortraitBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

const LazyInteractiveDriverCanvas = lazy(() =>
  import('./InteractiveDriverCanvas').then((m) => ({ default: m.InteractiveDriverCanvas }))
);

export function AstonDriverSpotlightSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const scrollScatterRef = useRef<number>(1);
  const reduced = useReducedMotion();
  const [scrambleActive, setScrambleActive] = useState(false);
  const scrambleFiredRef = useRef(false);
  const [[activeIndex, direction], setDriverState] = useState<[number, number]>([0, 1]);
  const driver = DRIVERS[activeIndex] ?? DRIVERS[0];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reduced) {
      scrollScatterRef.current = 0;
      setScrambleActive(true);
      return;
    }
    ensureGsapScrollTrigger();

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 98%',
        end: 'top 22%',
        scrub: true,
        onUpdate: (self) => {
          scrollScatterRef.current = Math.pow(Math.max(0, 1 - self.progress), 1.35);
          if (self.progress >= 0.42 && !scrambleFiredRef.current) {
            scrambleFiredRef.current = true;
            setScrambleActive(true);
          }
        },
      });

      gsap.fromTo(
        '[data-spotlight-left]',
        { y: 40, opacity: 0.3, clipPath: 'inset(0% 0% 100% 0%)' },
        {
          y: 0,
          opacity: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          force3D: true,
          scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 25%', scrub: true },
        }
      );

      gsap.fromTo(
        '[data-spotlight-laser]',
        { scaleY: 0, transformOrigin: 'top center' },
        {
          scaleY: 1,
          ease: 'none',
          force3D: true,
          scrollTrigger: { trigger: el, start: 'top 88%', end: 'top 22%', scrub: true },
        }
      );

      gsap.fromTo(
        '[data-spotlight-portrait]',
        { scale: 1.08, y: 24 },
        {
          scale: 1,
          y: 0,
          ease: 'none',
          force3D: true,
          scrollTrigger: { trigger: el, start: 'top 94%', end: 'top 20%', scrub: true },
        }
      );

      gsap.fromTo(
        '[data-spotlight-numeral]',
        { yPercent: 32, rotate: 5 },
        {
          yPercent: -28,
          rotate: -4,
          ease: 'none',
          force3D: true,
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [reduced]);

  const selectDriver = (nextIdx: number) => {
    if (nextIdx === activeIndex) return;
    setDriverState([nextIdx, nextIdx > activeIndex ? 1 : -1]);
  };

  const rows = [
    { label: 'NATIONALITY', value: driver.nationality.toUpperCase() },
    { label: 'CAR ENTRY', value: `#${driver.number} · HGF1-27 CONCEPT` },
    { label: 'RACEWEAR SPEC', value: driver.conceptMetrics[2]?.value ?? 'HN-01' },
  ];

  return (
    <section
      ref={sectionRef}
      id="driver-spotlight"
      data-surface-polarity="dark"
      data-testid="aston-driver-spotlight"
      className="relative grid w-full grid-cols-1 overflow-hidden border-t border-[#F2F4F8]/14 bg-[#081F48] text-[#F2F4F8] lg:h-[680px] lg:grid-cols-12"
    >
      {/* Left Narrative, Specs Table & 2x2 Metrics Panel (#081F48 Hyundai Blue) */}
      <div
        data-spotlight-left
        className="relative flex flex-col justify-between overflow-hidden px-6 py-10 will-change-transform md:px-14 md:py-12 lg:col-span-6 lg:h-[680px] lg:px-16"
      >
        <HyundaiAeroBackdrop targetRef={sectionRef} variant="left-edge" />
        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="h-3.5 w-1 shrink-0 bg-[#E73B24]" aria-hidden="true" />
              <SlipstreamBlock
                slideKey={`head-${driver.slug}`}
                direction={direction}
                reduced={reduced}
              >
                <span className="inline-flex items-center gap-2 font-mono-data text-xs font-semibold tracking-[0.18em] uppercase text-[#F2F4F8]">
                  <span>{driver.name.toUpperCase()}</span>
                  <span aria-hidden="true">·</span>
                  <span>#{driver.number}</span>
                </span>
              </SlipstreamBlock>
            </div>

            {/* Sliding #27 / #28 Driver Switcher */}
            <div className="flex items-center gap-2" role="tablist" aria-label="Select concept driver">
              {DRIVERS.map((item, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => selectDriver(idx)}
                    className={`pit-chamfer-sm relative min-h-[44px] border px-4 font-mono-data text-xs font-semibold uppercase transition-colors ${
                      selected
                        ? 'border-[#E73B24] text-[#000000]'
                        : 'border-[#F2F4F8]/25 bg-[#000000]/30 text-[#F2F4F8] hover:border-[#F2F4F8]'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="driver-active-tab"
                        transition={
                          reduced
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 400, damping: 34 }
                        }
                        className="absolute inset-0 bg-[#E73B24]"
                      />
                    )}
                    <span className="relative z-10">
                      #{item.number} {item.lastName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Locked bio height prevents 4-line vs 5-line layout jumping on switch */}
          <div className="mt-6 min-h-[116px]">
            <SlipstreamBlock
              slideKey={`bio-${driver.slug}`}
              direction={direction}
              reduced={reduced}
            >
              <p className="max-w-lg text-sm leading-relaxed text-[#F2F4F8]/90 md:text-base">
                {driver.biography[0]} {driver.biography[1]}
              </p>
            </SlipstreamBlock>
          </div>

          <dl className="mt-6 max-w-lg divide-y divide-[#F2F4F8]/18 border-y border-[#F2F4F8]/18">
            {rows.map((row, idx) => (
              <div key={row.label} className="flex items-center justify-between gap-4 py-3">
                <dt className="font-mono-data text-[11px] font-semibold tracking-[0.14em] uppercase text-[#A8B2C1]">
                  {row.label}
                </dt>
                <dd className="text-right font-mono-data text-xs font-medium tracking-[0.06em] text-[#F2F4F8]">
                  <SlipstreamBlock
                    slideKey={`${row.label}-${driver.slug}`}
                    direction={direction}
                    reduced={reduced}
                    delay={idx * 0.04}
                  >
                    <TelemetryScramble
                      text={row.value}
                      triggerKey={`${row.label}-${driver.slug}`}
                      active={scrambleActive}
                      reduced={reduced}
                    />
                  </SlipstreamBlock>
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-6">
            <PitEditorialLink
              to={`/team/${driver.slug}`}
              magnetic
              icon={
                <Plus
                  className="h-4 w-4 text-[#E73B24] transition-transform duration-300 group-hover:rotate-90"
                  aria-hidden="true"
                />
              }
            >
              READ BIO
            </PitEditorialLink>
          </div>
        </div>

        {/* Lower 2x2 Architectural Metrics Grid with Synchronized F1 Slipstream Motion */}
        <div className="relative z-10 border-t border-[#F2F4F8]/14 pt-6">
          {/* Speed Streak Divider Accent on Switch */}
          {!reduced && (
            <motion.span
              key={`streak-${driver.slug}`}
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 0.9, originX: direction >= 0 ? 0 : 1 }}
              animate={{ scaleX: 1, opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute -top-px left-0 h-[2px] w-full max-w-lg bg-[#E73B24]"
            />
          )}

          <dl className="grid max-w-lg grid-cols-2 gap-x-8 gap-y-5">
            {driver.conceptMetrics.map((metric, idx) => (
              <div key={metric.label} className="min-h-[66px]">
                <dd className="font-display text-4xl leading-none font-extrabold uppercase tabular-nums text-[#F2F4F8] md:text-5xl">
                  <SlipstreamBlock
                    slideKey={`metric-val-${idx}-${driver.slug}`}
                    direction={direction}
                    reduced={reduced}
                    delay={idx * 0.045}
                  >
                    <TelemetryScramble
                      text={metric.value}
                      triggerKey={`metric-${idx}-${driver.slug}`}
                      active={scrambleActive}
                      reduced={reduced}
                    />
                  </SlipstreamBlock>
                </dd>
                <dt className="mt-1.5 font-mono-data text-[10px] font-semibold tracking-[0.14em] uppercase text-[#A8B2C1]">
                  <SlipstreamBlock
                    slideKey={`metric-note-${idx}-${driver.slug}`}
                    direction={direction}
                    reduced={reduced}
                    delay={idx * 0.045 + 0.02}
                  >
                    <span>
                      {metric.label} · {metric.note}
                    </span>
                  </SlipstreamBlock>
                </dt>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Right Locked-Height Dark Studio Canvas with Zero Height Shift + Smooth -22deg Wipe */}
      <div className="relative flex h-[540px] items-center justify-center overflow-hidden bg-[#000000] px-4 lg:col-span-6 lg:h-[680px]">
        <div
          data-spotlight-laser
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-30 hidden h-full w-[2px] will-change-transform lg:block"
          style={{
            background:
              'linear-gradient(180deg, rgba(231, 59, 36, 0) 0%, #E73B24 38%, rgba(231, 59, 36, 0.25) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 44%, rgba(8, 31, 72, 0.45) 0%, rgba(0, 0, 0, 1) 74%)',
          }}
        />
        <span
          aria-hidden="true"
          data-spotlight-numeral
          data-parallax="-0.16"
          className="pointer-events-none absolute top-10 right-8 z-0 select-none font-display text-[12rem] leading-none font-extrabold text-[#F2F4F8]/[0.05] will-change-transform md:text-[16rem]"
        >
          <OdometerText
            value={driver.number}
            direction={direction}
            reduced={reduced}
            splitChars
          />
        </span>

        <div data-spotlight-portrait className="relative z-10 h-[480px] w-full will-change-transform lg:h-[600px]">
          <DiagonalCurtainWipe
            slideKey={driver.slug}
            direction={direction}
            reduced={reduced}
            mode="popLayout"
            className="h-full w-full"
          >
          <PortraitBoundary
            fallback={
              <div className="flex h-full w-full items-center justify-center">
                <img
                  src={driver.portrait}
                  alt={`${driver.name} Car #${driver.number} concept portrait`}
                  className="h-[88%] w-[92%] object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.92)]"
                />
              </div>
            }
          >
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center">
                  <img
                    src={driver.portrait}
                    alt={`${driver.name} Car #${driver.number} concept portrait`}
                    className="h-[88%] w-[92%] object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.92)]"
                  />
                </div>
              }
            >
              <LazyInteractiveDriverCanvas
                src={driver.portrait}
                alt={`${driver.name} Car #${driver.number}`}
                scrollScatterRef={scrollScatterRef}
                className="h-full w-full"
              />
            </Suspense>
          </PortraitBoundary>
          </DiagonalCurtainWipe>
        </div>

        {/* Bottom-right wordmark plaque cleanly pinned inside locked container with slipstream motion */}
        <div data-parallax="-0.08" className="pointer-events-none absolute right-6 bottom-6 z-20 hidden will-change-transform sm:block">
          <SlipstreamBlock
            slideKey={`label-${driver.slug}`}
            direction={direction}
            reduced={reduced}
          >
            <div className="border border-[#F2F4F8]/14 bg-[#081F48]/88 px-4 py-2 backdrop-blur-sm">
              <img
                src={driver.labelGraphic}
                alt={`${driver.name} wordmark`}
                className="h-6 w-auto object-contain"
              />
            </div>
          </SlipstreamBlock>
        </div>
      </div>
    </section>
  );
}
