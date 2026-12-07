import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { KIERAN_EASE, useReducedMotion } from '../../hooks/useKieranMotion';

export function IntroLoader({
  forceOpen = false,
  onExitStart,
  onComplete,
}: {
  forceOpen?: boolean;
  onExitStart?: () => void;
  onComplete?: () => void;
}) {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState<boolean>(() => {
    if (reduced && !forceOpen) return false;
    return true;
  });

  const onExitStartRef = useRef(onExitStart);
  onExitStartRef.current = onExitStart;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const wheelGroupRef = useRef<HTMLDivElement | null>(null);
  const wheelSpinRef = useRef<HTMLImageElement | null>(null);
  const trailsRef = useRef<HTMLDivElement | null>(null);
  const roadTrackRef = useRef<HTMLDivElement | null>(null);
  const revealMaskRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const backBladesRef = useRef<HTMLDivElement | null>(null);
  const frontBladesRef = useRef<HTMLDivElement | null>(null);
  const masterTlRef = useRef<gsap.core.Timeline | null>(null);
  const dismissedRef = useRef(false);

  const dismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    masterTlRef.current?.kill();
    onExitStartRef.current?.();

    const finish = () => {
      document.body.style.overflow = '';
      setVisible(false);
      onCompleteRef.current?.();
    };

    const el = wrapRef.current;
    if (reduced || !el) {
      finish();
      return;
    }

    gsap.to(el, {
      yPercent: -100,
      duration: 0.68,
      ease: KIERAN_EASE,
      force3D: true,
      onComplete: finish,
    });
  }, [reduced]);

  useEffect(() => {
    if (!visible) return;
    dismissedRef.current = false;

    if (reduced) {
      onExitStartRef.current?.();
      setVisible(false);
      onCompleteRef.current?.();
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Failsafe guarantee so intro can never lock screen black
    const failsafeTimer = window.setTimeout(() => {
      dismiss();
    }, 4400);

    let cancelled = false;
    let rafA = 0;
    let rafB = 0;
    let ctx: gsap.Context | null = null;

    const startRoll = () => {
      if (cancelled || dismissedRef.current) return;

      // Enable gentle lag smoothing during intro so any browser hiccup glides instead of jumping
      gsap.ticker.lagSmoothing(500, 33);

      ctx = gsap.context(() => {
        const vw = window.innerWidth;
        const wheelSize = vw >= 640 ? 192 : 144;
        const wheelRadius = wheelSize / 2;
        const startX = -(vw * 0.5 + wheelSize);
        const endX = vw * 0.5 + wheelSize;
        const distance = endX - startX;
        const totalRotDeg = (distance / wheelRadius) * (180 / Math.PI);

        if (roadTrackRef.current) {
          gsap.to(roadTrackRef.current, {
            xPercent: -50,
            duration: 0.65,
            ease: 'none',
            repeat: -1,
            force3D: true,
          });
        }

        const tl = gsap.timeline({
          onComplete: () => {
            dismiss();
          },
        });
        masterTlRef.current = tl;

        const dur = 2.65;

        // Pure GPU-composited transforms (zero per-frame JS string formatting or rotating drop-shadow blur)
        if (wheelGroupRef.current) {
          tl.fromTo(
            wheelGroupRef.current,
            { x: startX },
            { x: endX, duration: dur, ease: 'power2.inOut', force3D: true },
            0
          );
        }

        if (wheelSpinRef.current) {
          tl.fromTo(
            wheelSpinRef.current,
            { rotation: 0 },
            { rotation: totalRotDeg, duration: dur, ease: 'power2.inOut', force3D: true },
            0
          );
        }

        if (trailsRef.current) {
          tl.fromTo(
            trailsRef.current,
            { x: startX, xPercent: -100, yPercent: -50, scaleX: 0.35, opacity: 0 },
            { x: endX, xPercent: -100, yPercent: -50, duration: dur, ease: 'power2.inOut', force3D: true },
            0
          );
          tl.to(
            trailsRef.current,
            {
              keyframes: [
                { scaleX: 1.25, opacity: 0.9, duration: dur * 0.5, ease: 'sine.out' },
                { scaleX: 0.35, opacity: 0, duration: dur * 0.5, ease: 'sine.in' },
              ],
            },
            0
          );
        }

        if (revealMaskRef.current) {
          tl.fromTo(
            revealMaskRef.current,
            { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.25 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              opacity: 1,
              duration: dur * 0.56,
              ease: 'power2.out',
            },
            dur * 0.14
          );
        }

        if (progressBarRef.current) {
          tl.fromTo(
            progressBarRef.current,
            { scaleX: 0 },
            { scaleX: 1, duration: dur, ease: 'power2.inOut', force3D: true },
            0
          );
        }

        // Single-engine GSAP parallax on aero blades (no Framer Motion contention)
        if (backBladesRef.current) {
          tl.fromTo(
            backBladesRef.current,
            { x: 26, y: -64 },
            { x: -26, y: 64, duration: dur, ease: 'power2.inOut', force3D: true },
            0
          );
        }
        if (frontBladesRef.current) {
          tl.fromTo(
            frontBladesRef.current,
            { x: -42, y: 104 },
            { x: 42, y: -104, duration: dur, ease: 'power2.inOut', force3D: true },
            0
          );
        }
      }, wrapRef);
    };

    // Wait for wheel texture decode (capped at 180ms) + 2 clean frames so initial hydration never chops frame 1
    const imgEl = wheelSpinRef.current;
    const decodeWait =
      imgEl && typeof imgEl.decode === 'function'
        ? Promise.race([
            imgEl.decode().catch(() => {}),
            new Promise<void>((res) => window.setTimeout(res, 180)),
          ])
        : Promise.resolve();

    decodeWait.then(() => {
      if (cancelled) return;
      rafA = window.requestAnimationFrame(() => {
        rafB = window.requestAnimationFrame(() => {
          startRoll();
        });
      });
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafA);
      window.cancelAnimationFrame(rafB);
      window.clearTimeout(failsafeTimer);
      ctx?.revert();
      masterTlRef.current = null;
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [visible, reduced, dismiss]);

  if (!visible) return null;

  const laneDashes = Array.from({ length: 28 });

  return (
    <div
      ref={wrapRef}
      role="dialog"
      aria-modal="true"
      aria-label="Hyundai Formula 1 rolling tire introduction"
      data-testid="intro-loader"
      className="fixed inset-0 z-[80] flex flex-col justify-between overflow-hidden bg-[#04112B] text-[#F2F4F8] will-change-transform"
    >
      {/* Pure GPU Aero Blades Backdrop (Same visual design, zero dual-engine Motion overhead) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 68% at 50% 50%, rgba(11, 41, 94, 0.38) 0%, rgba(5, 19, 46, 0.78) 58%, rgba(2, 8, 22, 0.94) 100%)',
          }}
        />
        <div ref={backBladesRef} className="absolute -inset-x-20 -inset-y-44 will-change-transform">
          <div
            className="absolute top-0 -left-24 h-full w-44 md:w-64"
            style={{
              background:
                'linear-gradient(180deg, rgba(16, 56, 128, 0.85) 0%, rgba(13, 44, 102, 0.45) 55%, rgba(4, 17, 43, 0.08) 100%)',
              transform: 'skewX(-22deg)',
            }}
          />
          <div
            className="absolute top-[16%] left-6 h-[88%] w-20 md:left-14 md:w-28"
            style={{
              background:
                'linear-gradient(180deg, rgba(0, 0, 0, 0.08) 0%, rgba(0, 0, 0, 0.65) 50%, rgba(0, 0, 0, 0.88) 100%)',
              transform: 'skewX(-22deg)',
              borderRight: '1px solid rgba(64, 136, 255, 0.34)',
            }}
          />
          <div
            className="absolute -top-12 -right-24 h-[86%] w-52 md:w-80"
            style={{
              background:
                'linear-gradient(180deg, rgba(4, 17, 43, 0.96) 0%, rgba(4, 17, 43, 0.65) 70%, rgba(4, 17, 43, 0) 100%)',
              transform: 'skewX(-22deg)',
              borderLeft: '1px solid rgba(64, 136, 255, 0.28)',
            }}
          />
          <div
            className="absolute top-[10%] right-[9%] h-[96%] w-24 md:w-36"
            style={{
              background:
                'linear-gradient(180deg, rgba(0, 0, 0, 0.15) 0%, rgba(0, 0, 0, 0.62) 55%, rgba(0, 0, 0, 0.9) 100%)',
              transform: 'skewX(-22deg)',
            }}
          />
        </div>
        <div ref={frontBladesRef} className="absolute -inset-x-20 -inset-y-44 will-change-transform">
          <div
            className="absolute -bottom-12 -left-14 h-[30%] w-10 md:-left-8 md:w-12"
            style={{
              background:
                'linear-gradient(0deg, rgba(231, 59, 36, 0.92) 0%, rgba(231, 59, 36, 0.42) 68%, rgba(231, 59, 36, 0) 100%)',
              transform: 'skewX(-22deg)',
              borderRight: '1px solid rgba(255, 138, 120, 0.6)',
            }}
          />
          <div
            className="absolute -top-10 right-[6%] h-[58%] w-14 md:right-[8%] md:w-24"
            style={{
              background:
                'linear-gradient(180deg, rgba(231, 59, 36, 0.96) 0%, rgba(231, 59, 36, 0.58) 65%, rgba(231, 59, 36, 0) 100%)',
              transform: 'skewX(-22deg)',
              borderLeft: '1px solid rgba(255, 150, 132, 0.72)',
            }}
          />
          <div
            className="absolute -top-8 right-[14%] h-[46%] w-5 md:right-[16%] md:w-8"
            style={{
              background:
                'linear-gradient(180deg, rgba(231, 59, 36, 0.8) 0%, rgba(231, 59, 36, 0.34) 68%, rgba(231, 59, 36, 0) 100%)',
              transform: 'skewX(-22deg)',
            }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={dismiss}
        className="sr-only focus:not-sr-only focus:fixed focus:top-5 focus:right-5 focus:z-50 focus:bg-[#E73B24] focus:px-4 focus:py-2 focus:font-mono-data focus:text-xs focus:font-bold focus:uppercase focus:text-[#000000]"
      >
        Skip Reveal
      </button>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center overflow-hidden px-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 64% 48% at 50% 52%, rgba(8, 31, 72, 0.62) 0%, rgba(0, 0, 0, 0) 76%)',
          }}
        />

        <div
          ref={revealMaskRef}
          className="relative z-10 mb-12 text-center will-change-[clip-path,opacity]"
          style={{ clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.25 }}
        >
          <p className="font-mono-data text-xs tracking-[0.26em] uppercase text-[#A8B2C1]">
            HYUNDAI GROUP · #27 &amp; #28
          </p>
          <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight uppercase text-[#F2F4F8] sm:text-6xl md:text-7xl">
            HYUNDAI FORMULA 1<span className="text-[#E73B24]">.</span>
          </h2>
        </div>

        <div className="relative w-full max-w-5xl">
          <div className="relative flex h-44 items-center justify-center sm:h-52">
            <div
              ref={trailsRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 w-[320px] origin-right space-y-3 opacity-0 will-change-transform sm:w-[440px]"
            >
              <div className="h-[2px] w-full bg-gradient-to-l from-[#E73B24] via-[#E73B24]/45 to-transparent" />
              <div className="ml-auto h-[1px] w-4/5 bg-gradient-to-l from-[#F2F4F8]/70 to-transparent" />
              <div className="ml-auto h-[2px] w-3/4 bg-gradient-to-l from-[#081F48] via-[#A8B2C1]/45 to-transparent" />
            </div>

            <div
              ref={wheelGroupRef}
              className="relative z-20 will-change-transform"
              style={{ transform: 'translate3d(-120vw, 0, 0)' }}
            >
              {/* Pure radial-gradient ground shadow (zero GPU filter blur per frame) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 left-1/2 h-6 w-36 -translate-x-1/2 sm:w-48"
                style={{
                  background:
                    'radial-gradient(ellipse 50% 45% at 50% 50%, rgba(0, 0, 0, 0.92) 0%, rgba(0, 0, 0, 0.45) 55%, rgba(0, 0, 0, 0) 100%)',
                }}
              />
              <img
                ref={wheelSpinRef}
                src="/assets/car/09_f1_wheel_real.webp"
                alt="Hyundai Group Formula 1 racing wheel"
                width={512}
                height={512}
                decoding="async"
                fetchPriority="high"
                className="h-36 w-36 origin-center object-contain will-change-transform sm:h-48 sm:w-48"
              />
            </div>
          </div>

          <div className="relative h-3 w-full overflow-hidden border-t border-[#F2F4F8]/20">
            <div ref={roadTrackRef} className="flex w-[200%] items-center gap-8 pt-1 will-change-transform">
              {laneDashes.map((_, i) => (
                <span
                  key={i}
                  className={`h-[1.5px] w-12 shrink-0 ${
                    i % 4 === 0 ? 'bg-[#E73B24]' : 'bg-[#F2F4F8]/30'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-20 h-[2px] w-full bg-[#F2F4F8]/10">
        <div
          ref={progressBarRef}
          className="h-full origin-left bg-[#E73B24] will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
    </div>
  );
}
