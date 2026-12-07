import { Fragment, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionValue } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { NEWS_ARTICLES } from '../../data/hyundaiF1Data';
import { ensureGsapScrollTrigger, useReducedMotion } from '../../hooks/useKieranMotion';
import { HyundaiAeroBackdrop } from './HyundaiAeroBackdrop';
import { PitIconButton } from './PitButton';
import { BlockRevealText, MediaFrame } from './SharedUI';

export function HorizontalTrackSection({
  onThemeChange,
}: {
  onThemeChange: (theme: 'dark' | 'light') => void;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const [isLight, setIsLight] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const themeRef = useRef<'dark' | 'light'>('dark');
  const activeIdxRef = useRef<number>(0);
  const progressVal = useMotionValue(0);

  useEffect(() => {
    ensureGsapScrollTrigger();
    const section = sectionRef.current;
    const rail = railRef.current;
    if (!section || !rail) return;

    if (reduced) {
      setIsLight(true);
      onThemeChange('light');
      return;
    }

    const mm = gsap.matchMedia(section);
    mm.add('(min-width: 768px)', () => {
      gsap.fromTo(
        '[data-track-aperture]',
        { clipPath: 'inset(10% 10% 10% 10% round 28px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top 95%', end: 'top 15%', scrub: true },
        }
      );

      const dist = () => Math.max(240, rail.scrollWidth - window.innerWidth + 120);
      const horizontalTween = gsap.to(rail, {
        x: () => -dist(),
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${dist()}`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            progressVal.set(p);
            const light = p >= 0.45;
            const nextTheme = light ? 'light' : 'dark';
            if (themeRef.current !== nextTheme) {
              themeRef.current = nextTheme;
              setIsLight(light);
              onThemeChange(nextTheme);
            }
            const idx = Math.min(NEWS_ARTICLES.length - 1, Math.floor(p * NEWS_ARTICLES.length));
            if (activeIdxRef.current !== idx) {
              activeIdxRef.current = idx;
              setActiveIdx(idx);
            }
          },
        },
      });

      gsap.utils.toArray<HTMLElement>('[data-track-card-inner]').forEach((cardInner, idx) => {
        const wave = idx % 2 === 0 ? 1 : -1;
        gsap.set(cardInner, { transformPerspective: 1200 });
        gsap.fromTo(
          cardInner,
          { rotateY: 11, y: wave * 28, scale: 0.92 },
          {
            rotateY: -11,
            y: -wave * 24,
            scale: 0.94,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: cardInner.closest('[data-track-card]') ?? cardInner,
              containerAnimation: horizontalTween,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('[data-track-quote]').forEach((quote) => {
        gsap.fromTo(
          quote,
          { y: 36, scale: 0.9, opacity: 0.35 },
          {
            y: -24,
            scale: 1.04,
            opacity: 1,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: quote,
              containerAnimation: horizontalTween,
              start: 'left 92%',
              end: 'right 20%',
              scrub: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('[data-track-media]').forEach((media) => {
        gsap.fromTo(
          media,
          { xPercent: -9, scale: 1.08 },
          {
            xPercent: 9,
            scale: 1.0,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: media.closest('[data-track-card]') ?? media,
              containerAnimation: horizontalTween,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          }
        );
      });
    });

    mm.add('(max-width: 767px)', () => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => {
          setIsLight(true);
          onThemeChange('light');
        },
        onLeaveBack: () => {
          setIsLight(false);
          onThemeChange('dark');
        },
      });
    });

    return () => mm.revert();
  }, [onThemeChange, progressVal, reduced]);

  const stepCard = (delta: number) => {
    const section = sectionRef.current;
    const rail = railRef.current;
    if (!section || !rail) return;
    const nextIdx = Math.max(0, Math.min(NEWS_ARTICLES.length - 1, activeIdx + delta));
    setActiveIdx(nextIdx);
    if (window.innerWidth >= 768 && !reduced) {
      const dist = Math.max(240, rail.scrollWidth - window.innerWidth + 120);
      const top =
        section.getBoundingClientRect().top +
        window.scrollY +
        (nextIdx / Math.max(1, NEWS_ARTICLES.length - 1)) * dist;
      window.scrollTo({ top, behavior: 'smooth' });
    } else {
      rail.querySelectorAll('[data-track-card]')[nextIdx]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  };

  return (
    <section
      ref={sectionRef}
      data-testid="horizontal-track-section"
      className={`relative transition-colors duration-700 ease-out ${
        isLight ? 'bg-[#F2F4F8] text-[#081F48]' : 'bg-[#081F48] text-[#F2F4F8]'
      }`}
    >
      <HyundaiAeroBackdrop externalProgress={progressVal} visible={!isLight} variant="full" />
      <div
        data-track-aperture
        className="relative z-10 flex min-h-screen flex-col justify-between overflow-hidden py-16 md:h-screen md:py-24"
      >
        <div className="mx-auto flex w-full max-w-[1440px] items-end justify-between gap-6 px-5 md:px-10">
          <div>
            <p
              className={`font-mono-data text-xs tracking-[0.18em] uppercase ${
                isLight ? 'text-[#4A5568]' : 'text-[#A8B2C1]'
              }`}
            >
              Editorial Chronicle Rail
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight uppercase md:text-5xl">
              Livery &amp; Engineering Notes
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="mr-2 font-mono-data text-xs tabular-nums opacity-85">
              0{activeIdx + 1} / 0{NEWS_ARTICLES.length}
            </span>
            <PitIconButton
              ariaLabel="Previous editorial story"
              onClick={() => stepCard(-1)}
              tone="outline"
              surface={isLight ? 'light' : 'dark'}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </PitIconButton>
            <PitIconButton
              ariaLabel="Next editorial story"
              onClick={() => stepCard(1)}
              tone="outline"
              surface={isLight ? 'light' : 'dark'}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </PitIconButton>
          </div>
        </div>

        <div
          ref={railRef}
          data-testid="horizontal-rail"
          className="mt-10 flex flex-col gap-10 px-5 md:mt-0 md:w-max md:flex-row md:items-center md:gap-16 md:px-14"
        >
          {NEWS_ARTICLES.map((article, idx) => {
            const placement = idx % 2 === 0 ? 'md:-translate-y-6' : 'md:translate-y-6';
            return (
              <Fragment key={article.slug}>
                <Link
                  to={`/newsroom/${article.slug}`}
                  data-track-card="true"
                  className={`group flex shrink-0 flex-col transition-transform ${placement}`}
                >
                  <div data-track-card-inner className="will-change-transform">
                  <div className="relative flex h-[260px] w-full items-center justify-center overflow-hidden border border-current/15 bg-[#000000] p-6 md:h-[320px] md:w-[440px]">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 48%, rgba(8, 31, 72, 0.55) 0%, rgba(0, 0, 0, 0.96) 76%)',
                      }}
                    />
                    <div data-track-media className="relative z-10 h-full w-full will-change-transform">
                      <MediaFrame
                        src={article.image}
                        alt={article.title}
                        contain
                        className="h-full w-full"
                        imgClassName="transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-4">
                    <span className="font-mono-data text-xs font-semibold tracking-[0.12em] uppercase">
                      <BlockRevealText blockColor="#E73B24">{article.category}</BlockRevealText>
                    </span>
                    <span className="font-mono-data text-xs tabular-nums opacity-75">
                      {article.readTime}
                    </span>
                  </div>
                  <h3 className="mt-1.5 max-w-md font-display text-2xl font-bold uppercase group-hover:underline">
                    {article.title}
                  </h3>
                  <p className="mt-1 max-w-md text-sm opacity-80">{article.deck}</p>
                  </div>
                </Link>

                {idx === 1 && (
                  <blockquote
                    data-track-quote
                    className="my-4 w-full shrink-0 will-change-transform md:my-0 md:w-[420px]"
                  >
                    <p className="font-editorial text-2xl leading-tight font-semibold italic text-balance md:text-3xl">
                      “{article.pullQuote}”
                    </p>
                  </blockquote>
                )}
              </Fragment>
            );
          })}
        </div>

        <div className="mx-auto hidden w-full max-w-[1440px] px-10 md:block">
          <div className="h-[1px] w-full bg-current/15">
            <div
              className="h-[2px] bg-[#E73B24] transition-all duration-200"
              style={{ width: `${((activeIdx + 1) / NEWS_ARTICLES.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
