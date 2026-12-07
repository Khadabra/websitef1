import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ensureGsapScrollTrigger, useReducedMotion } from '../../hooks/useKieranMotion';
import { PitEditorialLink } from './PitButton';

export function HeroSection({
  videoPaused = false,
  deferPlayback = false,
}: {
  videoPaused?: boolean;
  deferPlayback?: boolean;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [inView, setInView] = useState(true);
  const reduced = useReducedMotion();

  // Pause hero video automatically when scrolled out of view so it never wastes GPU decode
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '120px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.readyState >= 2) setVideoReady(true);
    if (reduced || videoPaused || deferPlayback || !inView) {
      video.pause();
    } else {
      video.play().catch(() => {
        // Fallback silently if browser blocks playback
      });
    }
  }, [videoPaused, deferPlayback, inView, reduced]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reduced) return;
    ensureGsapScrollTrigger();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      if (videoRef.current) {
        tl.fromTo(
          videoRef.current,
          { yPercent: 0, scale: 1.02 },
          { yPercent: 14, scale: 1.15, ease: 'none', force3D: true },
          0
        );
      }

      if (copyRef.current) {
        tl.fromTo(
          copyRef.current,
          { yPercent: 0, opacity: 1 },
          { yPercent: -32, opacity: 0, ease: 'none', force3D: true },
          0
        );
      }

      if (frameRef.current) {
        tl.fromTo(
          frameRef.current,
          { scale: 1, opacity: 1 },
          { scale: 1.04, opacity: 0.15, ease: 'none', force3D: true },
          0
        );
      }
    }, el);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      data-surface-polarity="dark"
      className="relative isolate flex h-[100dvh] min-h-[640px] w-full flex-col justify-between overflow-hidden bg-[#000000] text-[#F2F4F8]"
    >
      {/* Subtle dark ambient bed while video frame 1 decodes cleanly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 54% 46%, rgba(8, 31, 72, 0.34) 0%, #000000 74%)',
        }}
      />

      {/* Full-Screen Loop Video Background with Seamless Fade-In & Scroll Parallax (No Flashing Poster) */}
      <video
        ref={videoRef}
        src="/assets/video/hero-studio-reveal.mp4"
        autoPlay={!reduced && !videoPaused && !deferPlayback}
        muted
        loop
        playsInline
        preload="metadata"
        onLoadedData={() => setVideoReady(true)}
        onCanPlay={() => setVideoReady(true)}
        className={`pointer-events-none absolute inset-0 h-full w-full origin-center object-cover object-center transition-opacity duration-500 ease-out will-change-transform ${
          videoReady ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Restrained Edge Vignette keeping top stadium & wet corner car clear */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(0, 0, 0, 0.42) 0%, rgba(0, 0, 0, 0) 26%, rgba(0, 0, 0, 0.08) 62%, rgba(0, 0, 0, 0.82) 100%)',
        }}
      />

      {/* Architectural Lens Framing Micro-Brackets */}
      <div
        ref={frameRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-5 z-10 hidden will-change-transform md:inset-10 md:block"
      >
        <span className="absolute top-16 left-0 h-3 w-3 border-t border-l border-[#F2F4F8]/22" />
        <span className="absolute top-16 right-0 h-3 w-3 border-t border-r border-[#F2F4F8]/22" />
        <span className="absolute bottom-0 left-0 h-3 w-3 border-b border-l border-[#E73B24]/65" />
        <span className="absolute right-0 bottom-0 h-3 w-3 border-r border-b border-[#F2F4F8]/22" />
      </div>

      {/* Top Spacer */}
      <div className="h-16 shrink-0" aria-hidden="true" />

      {/* Clean Editorial Pitwall Lower Lockup + Animated Scroll Line */}
      <div
        ref={copyRef}
        className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-9 will-change-transform md:px-10 md:pb-12"
      >
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="flex items-stretch gap-4">
            <span aria-hidden="true" className="mt-1 w-[3px] shrink-0 bg-[#E73B24]" />
            <div>
              <div className="flex items-center gap-2 font-mono-data text-[11px] font-semibold tracking-[0.22em] uppercase text-[#A8B2C1]">
                <span aria-hidden="true" className="h-1.5 w-1.5 bg-[#E73B24]" />
                <span>HGF1-27 · SEOUL</span>
              </div>

              <h1 className="mt-1.5 font-display text-[clamp(2.85rem,6.8vw,5.6rem)] leading-[0.86] font-extrabold tracking-[-0.02em] uppercase text-[#F2F4F8]">
                HYUNDAI FORMULA 1
                <span className="text-[#E73B24]" aria-hidden="true">
                  .
                </span>
              </h1>
            </div>
          </div>

          <div className="flex items-end gap-6 self-end">
            <PitEditorialLink href="#driver-spotlight" magnetic>
              LINEUP #27 &amp; #28
            </PitEditorialLink>

            <div className="hidden items-center gap-2.5 pb-1 sm:flex" aria-hidden="true">
              <span className="font-mono-data text-[10px] tracking-[0.2em] uppercase text-[#A8B2C1]">
                SCROLL
              </span>
              <span className="relative h-7 w-[1.5px] overflow-hidden bg-[#F2F4F8]/25">
                <span className="hero-scroll-drop absolute top-0 left-0 h-3 w-full bg-[#E73B24]" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function MarqueeBanner({ terms }: { terms: string[] }) {
  const repeated = [...terms, ...terms, ...terms, ...terms];
  const trackWrapRef = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = trackWrapRef.current;
    if (!el || reduced) return;
    ensureGsapScrollTrigger();

    const qSkew = gsap.quickTo(el, 'skewX', { duration: 0.45, ease: 'power3.out' });
    const trigger = ScrollTrigger.create({
      onUpdate: (self) => {
        const vel = self.getVelocity();
        const clamped = Math.max(-7, Math.min(7, vel * -0.0022));
        qSkew(clamped);
      },
    });

    return () => {
      trigger.kill();
      gsap.set(el, { skewX: 0 });
    };
  }, [reduced]);

  return (
    <div
      data-surface-polarity="dark"
      className="group relative w-full overflow-hidden border-y border-[#F2F4F8]/14 bg-[#000000] py-3.5 text-[#F2F4F8] select-none"
      aria-label="Concept identity terms"
    >
      <div ref={trackWrapRef} className="will-change-transform">
        <div className="animate-marquee-slow group-hover:[animation-play-state:paused] flex w-max items-center gap-8 whitespace-nowrap">
          {repeated.map((term, idx) => (
            <span
              key={`${term}-${idx}`}
              className="inline-flex items-center gap-8 font-mono-data text-xs font-medium tracking-[0.18em] uppercase"
            >
              <span>{term}</span>
              <span aria-hidden="true" className="text-[#E73B24]">
                ·
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
