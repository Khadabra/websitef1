import { useRef, type RefObject } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useReducedMotion } from '../../hooks/useKieranMotion';

interface HyundaiAeroBackdropProps {
  /** 'full' spans both outer flanks; 'left-edge' anchors blades on the left flank only (for split panels). */
  variant?: 'full' | 'left-edge';
  /** Target section ref used for non-pinned scroll parallax. */
  targetRef?: RefObject<HTMLElement | null>;
  /** Optional external MotionValue (0..1) for GSAP-pinned sections so parallax never fights ScrollTrigger pin. */
  externalProgress?: MotionValue<number>;
  /** Controls smooth opacity transition (e.g. fading out when HorizontalTrackSection shifts to Light Ice White). */
  visible?: boolean;
}

/**
 * Architectural -22deg diagonal aero blades inspired by Hyundai F1 dark studio artwork.
 * Pure solid geometric planes (zero checkerboard, zero soft gradient mesh blur) with
 * dual-layer motivated diagonal parallax along the blade rail.
 */
export function HyundaiAeroBackdrop({
  variant = 'full',
  targetRef,
  externalProgress,
  visible = true,
}: HyundaiAeroBackdropProps) {
  const reduced = useReducedMotion();
  const fallbackRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: targetRef ?? fallbackRef,
    offset: ['start end', 'end start'],
  });

  const progress = externalProgress ?? scrollYProgress;

  // Axis ratio along skewX(-22deg): |dy| / |dx| = 1 / tan(22deg) ≈ 2.475
  // Calibrated for clear multi-depth glide on normal scroll without harsh speed
  const backX = useTransform(progress, [0, 1], [34, -34]);
  const backY = useTransform(progress, [0, 1], [-84, 84]);

  const frontX = useTransform(progress, [0, 1], [-58, 58]);
  const frontY = useTransform(progress, [0, 1], [144, -144]);

  const isFull = variant === 'full';

  return (
    <div
      ref={fallbackRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-500 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Deep Hyundai Blue -> Obsidian architectural studio vignette keeping center calm & sharp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 68% at 50% 50%, rgba(11, 41, 94, 0.38) 0%, rgba(5, 19, 46, 0.78) 58%, rgba(2, 8, 22, 0.94) 100%)',
        }}
      />

      {/* BACK LAYER: Deep structural navy & obsidian blades shifting (-x, +y) */}
      <motion.div
        style={reduced ? undefined : { x: backX, y: backY }}
        className="absolute -inset-y-44 -inset-x-20 will-change-transform"
      >
        {/* Left outer structural cobalt blade */}
        <div
          className="absolute -left-24 top-0 h-full w-44 md:w-64"
          style={{
            background: 'linear-gradient(180deg, rgba(16, 56, 128, 0.85) 0%, rgba(13, 44, 102, 0.45) 55%, rgba(4, 17, 43, 0.08) 100%)',
            transform: 'skewX(-22deg)',
          }}
        />
        {/* Left inner core obsidian blade */}
        <div
          className="absolute left-6 top-[16%] h-[88%] w-20 md:left-14 md:w-28"
          style={{
            background: 'linear-gradient(180deg, rgba(0, 0, 0, 0.08) 0%, rgba(0, 0, 0, 0.65) 50%, rgba(0, 0, 0, 0.88) 100%)',
            transform: 'skewX(-22deg)',
            borderRight: '1px solid rgba(64, 136, 255, 0.34)',
          }}
        />

        {isFull && (
          <>
            {/* Right upper deep midnight void blade */}
            <div
              className="absolute -right-24 -top-12 h-[86%] w-52 md:w-80"
              style={{
                background: 'linear-gradient(180deg, rgba(4, 17, 43, 0.96) 0%, rgba(4, 17, 43, 0.65) 70%, rgba(4, 17, 43, 0) 100%)',
                transform: 'skewX(-22deg)',
                borderLeft: '1px solid rgba(64, 136, 255, 0.28)',
              }}
            />
            {/* Right mid obsidian shadow slice */}
            <div
              className="absolute right-[9%] top-[10%] h-[96%] w-24 md:w-36"
              style={{
                background: 'linear-gradient(180deg, rgba(0, 0, 0, 0.15) 0%, rgba(0, 0, 0, 0.62) 55%, rgba(0, 0, 0, 0.9) 100%)',
                transform: 'skewX(-22deg)',
              }}
            />
            {/* Right outer cobalt secondary plane */}
            <div
              className="hidden md:block absolute right-[-4%] bottom-[-10%] h-[60%] w-32"
              style={{
                background: 'linear-gradient(0deg, rgba(16, 56, 128, 0.78) 0%, rgba(13, 44, 102, 0.35) 65%, rgba(13, 44, 102, 0) 100%)',
                transform: 'skewX(-22deg)',
              }}
            />
          </>
        )}
      </motion.div>

      {/* FRONT LAYER: Racing Red (#E73B24) & sharp specular rail highlights shifting (+x, -y) */}
      <motion.div
        style={reduced ? undefined : { x: frontX, y: frontY }}
        className="absolute -inset-y-44 -inset-x-20 will-change-transform"
      >
        {/* Left bottom outer edge subtle Racing Red aero fin (tucked clear of R01 UI controls) */}
        <div
          className="absolute -left-14 -bottom-12 h-[30%] w-10 md:-left-8 md:w-12"
          style={{
            background: 'linear-gradient(0deg, rgba(231, 59, 36, 0.92) 0%, rgba(231, 59, 36, 0.42) 68%, rgba(231, 59, 36, 0) 100%)',
            transform: 'skewX(-22deg)',
            borderRight: '1px solid rgba(255, 138, 120, 0.6)',
          }}
        />
        {/* Left sharp blue specular hairline */}
        <div
          className="absolute left-12 top-[6%] h-[80%] w-[2px] md:left-24"
          style={{
            background: 'linear-gradient(180deg, rgba(59, 130, 246, 0.75) 0%, rgba(59, 130, 246, 0.3) 65%, rgba(59, 130, 246, 0) 100%)',
            transform: 'skewX(-22deg)',
          }}
        />

        {isFull && (
          <>
            {/* Top-right hero Racing Red aero blade */}
            <div
              className="absolute right-[6%] -top-10 h-[58%] w-14 md:right-[8%] md:w-24"
              style={{
                background: 'linear-gradient(180deg, rgba(231, 59, 36, 0.96) 0%, rgba(231, 59, 36, 0.58) 65%, rgba(231, 59, 36, 0) 100%)',
                transform: 'skewX(-22deg)',
                borderLeft: '1px solid rgba(255, 150, 132, 0.72)',
              }}
            />
            {/* Adjacent crisp Racing Red thinner twin fin */}
            <div
              className="absolute right-[14%] -top-8 h-[46%] w-5 md:right-[16%] md:w-8"
              style={{
                background: 'linear-gradient(180deg, rgba(231, 59, 36, 0.8) 0%, rgba(231, 59, 36, 0.34) 68%, rgba(231, 59, 36, 0) 100%)',
                transform: 'skewX(-22deg)',
              }}
            />
            {/* Crisp red laser highlight edge between blades */}
            <div
              className="absolute right-[11.5%] top-[4%] h-[68%] w-[2px] md:right-[13%] md:w-[2px]"
              style={{
                background: 'linear-gradient(180deg, rgba(255, 106, 85, 0.9) 0%, rgba(255, 106, 85, 0.35) 65%, rgba(255, 106, 85, 0) 100%)',
                transform: 'skewX(-22deg)',
              }}
            />
            {/* Bottom-right trailing dark red anchor fin */}
            <div
              className="hidden sm:block absolute right-[-2%] -bottom-10 h-[34%] w-12 md:w-16"
              style={{
                background: 'linear-gradient(0deg, rgba(168, 36, 19, 0.9) 0%, rgba(168, 36, 19, 0.42) 68%, rgba(168, 36, 19, 0) 100%)',
                transform: 'skewX(-22deg)',
                borderLeft: '1px solid rgba(231, 59, 36, 0.68)',
              }}
            />
          </>
        )}
      </motion.div>
    </div>
  );
}
