import { type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';

const SPRING_WHEEL = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 28,
  mass: 0.78,
};

/**
 * Mechanical vertical rolling slot readout (pitwall odometer / split-flap style).
 * Splits per character when `splitChars` is true so only changing digits spin.
 */
export function OdometerText({
  value,
  direction = 1,
  reduced = false,
  splitChars = false,
  className = '',
}: {
  value: string;
  direction?: number;
  reduced?: boolean;
  splitChars?: boolean;
  className?: string;
}) {
  if (reduced) {
    return <span className={className}>{value}</span>;
  }

  if (splitChars) {
    const chars = value.split('');
    return (
      <span className={`inline-flex items-baseline ${className}`}>
        {chars.map((char, idx) => (
          <span
            key={`slot-${idx}`}
            className="relative inline-flex overflow-hidden align-bottom"
            style={{ lineHeight: 'inherit' }}
          >
            <AnimatePresence mode="popLayout" initial={false} custom={direction}>
              <motion.span
                key={`${idx}-${char}`}
                custom={direction}
                variants={{
                  enter: (dir: number) => ({
                    y: dir >= 0 ? '105%' : '-105%',
                    opacity: 0,
                  }),
                  center: {
                    y: '0%',
                    opacity: 1,
                  },
                  exit: (dir: number) => ({
                    y: dir >= 0 ? '-105%' : '105%',
                    opacity: 0,
                  }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  ...SPRING_WHEEL,
                  delay: idx * 0.04,
                }}
                className="inline-block will-change-transform"
              >
                {char === ' ' ? '\u00A0' : char}
              </motion.span>
            </AnimatePresence>
          </span>
        ))}
      </span>
    );
  }

  return (
    <span className={`relative inline-flex overflow-hidden align-bottom ${className}`}>
      <AnimatePresence mode="popLayout" initial={false} custom={direction}>
        <motion.span
          key={value}
          custom={direction}
          variants={{
            enter: (dir: number) => ({
              y: dir >= 0 ? '105%' : '-105%',
              opacity: 0,
            }),
            center: {
              y: '0%',
              opacity: 1,
            },
            exit: (dir: number) => ({
              y: dir >= 0 ? '-105%' : '105%',
              opacity: 0,
            }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={SPRING_WHEEL}
          className="inline-block will-change-transform"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

const CLIP_FULL = 'polygon(-2% 0%, 118% 0%, 100% 100%, -20% 100%)';
const CLIP_RIGHT_SLIT = 'polygon(118% 0%, 118% 0%, 100% 100%, 100% 100%)';
const CLIP_LEFT_SLIT = 'polygon(0% 0%, 0% 0%, -18% 100%, -18% 100%)';

/**
 * Smooth aerodynamic F1 slipstream text transition: outgoing copy accelerates away with
 * subtle -22deg speed slant while incoming copy brakes smoothly onto its pitwall mark.
 */
export function SlipstreamBlock({
  slideKey,
  direction = 1,
  reduced = false,
  delay = 0,
  className = '',
  children,
}: {
  slideKey: string;
  direction?: number;
  reduced?: boolean;
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.div
          key={slideKey}
          custom={direction}
          variants={{
            enter: (dir: number) => ({
              x: dir >= 0 ? 52 : -52,
              skewX: dir >= 0 ? -9 : 9,
              opacity: 0,
              filter: 'blur(3px)',
            }),
            center: {
              x: 0,
              skewX: 0,
              opacity: 1,
              filter: 'blur(0px)',
              transition: {
                duration: 0.46,
                delay,
                ease: [0.16, 1, 0.3, 1],
              },
            },
            exit: (dir: number) => ({
              x: dir >= 0 ? -36 : 36,
              skewX: dir >= 0 ? 7 : -7,
              opacity: 0,
              filter: 'blur(2px)',
              transition: {
                duration: 0.2,
                ease: [0.4, 0, 1, 1],
              },
            }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          className="will-change-[transform,opacity,filter]"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/**
 * Directional -22deg aerodynamic diagonal curtain wipe synchronized with slide navigation.
 * Sweeps right-to-left when advancing (direction > 0) and left-to-right when reversing (direction < 0).
 */
export function DiagonalCurtainWipe({
  slideKey,
  direction = 1,
  reduced = false,
  mode = 'popLayout',
  className = '',
  children,
}: {
  slideKey: string;
  direction?: number;
  reduced?: boolean;
  mode?: 'wait' | 'popLayout';
  className?: string;
  children: ReactNode;
}) {
  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <AnimatePresence mode={mode} initial={false} custom={direction}>
        <motion.div
          key={slideKey}
          custom={direction}
          variants={{
            enter: (dir: number) => ({
              clipPath: dir >= 0 ? CLIP_RIGHT_SLIT : CLIP_LEFT_SLIT,
              x: dir >= 0 ? 18 : -18,
              opacity: 1,
            }),
            center: {
              clipPath: CLIP_FULL,
              x: 0,
              opacity: 1,
            },
            exit: (dir: number) => ({
              clipPath: dir >= 0 ? CLIP_LEFT_SLIT : CLIP_RIGHT_SLIT,
              x: dir >= 0 ? -18 : 18,
              opacity: 1,
            }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            duration: mode === 'wait' ? 0.34 : 0.54,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="relative h-full w-full will-change-[clip-path,transform,opacity]"
        >
          {children}
        </motion.div>
      </AnimatePresence>

      {/* Crisp -22deg Racing Red Optical Shutter Blade sweeping smoothly full-width */}
      <AnimatePresence initial={false}>
        <motion.div
          key={`shutter-${slideKey}`}
          aria-hidden="true"
          initial={{ x: direction >= 0 ? '65%' : '-65%', opacity: 0.95 }}
          animate={{ x: direction >= 0 ? '-65%' : '65%', opacity: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-0 z-30 will-change-transform"
        >
          <div
            className="h-full w-full"
            style={{
              background:
                'linear-gradient(90deg, rgba(231,59,36,0) 40%, rgba(231,59,36,0.34) 48%, rgba(255,152,132,0.88) 50%, rgba(231,59,36,0.34) 52%, rgba(231,59,36,0) 60%)',
              transform: 'skewX(-22deg)',
            }}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
