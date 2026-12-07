import { useEffect } from 'react';
import { motion } from 'motion/react';
import { BRAND_META } from '../../data/hyundaiF1Data';
import { useRouteCurtain } from '../../context/RouteCurtainContext';

/**
 * Full-screen Hyundai Motorsport gradient curtain transition.
 * Pure solid #04112B canvas flanked by opposing -22deg diagonal streams:
 * left cobalt-blue bars & lasers glide continuously downward while
 * right racing-orange bars & lasers climb continuously upward to the top edge.
 */
export function SponsorCurtainTransition() {
  const { curtain, dismissNow } = useRouteCurtain();

  useEffect(() => {
    if (!curtain.active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismissNow();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [curtain.active, dismissNow]);

  if (!curtain.active) return null;

  const isLeaving = curtain.phase === 'out';

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label={`Loading ${curtain.label}`}
      initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
      animate={
        isLeaving
          ? { clipPath: 'inset(0% 0% 100% 0%)' }
          : { clipPath: 'inset(0% 0% 0% 0%)' }
      }
      transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center overflow-hidden bg-[#04112B] text-[#F2F4F8] will-change-[clip-path]"
    >
      {/* LEFT FLANK TRACK (-22deg): Cobalt & Electric Blue Streaming CONTINUOUSLY DOWNWARD */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-y-[12vh] -left-[22vw] w-[48vw] min-w-[340px] overflow-hidden"
        style={{ transform: 'skewX(-22deg)' }}
      >
        {/* Solid Cobalt Ambient Anchor Strip (reaches top & bottom cleanly) */}
        <div
          className="absolute inset-y-0 left-0 w-[68%]"
          style={{
            background:
              'linear-gradient(90deg, rgba(23, 72, 166, 0.58) 0%, rgba(29, 99, 216, 0.28) 65%, rgba(4, 17, 43, 0) 100%)',
          }}
        />

        {/* Layer 1: Primary Blue Bars Gliding Downward (Seamless Loop) */}
        <motion.div
          initial={{ y: '-50%' }}
          animate={{ y: '0%' }}
          transition={{ duration: 1.7, ease: 'linear', repeat: Infinity }}
          className="relative h-[200%] w-full will-change-transform"
        >
          {[0, 1].map((copy) => (
            <div key={copy} className="relative h-1/2 w-full">
              <div
                className="absolute left-[22%] top-[4%] h-[40%] w-[36%]"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(29, 78, 216, 0) 0%, rgba(37, 99, 235, 0.78) 60%, #60A5FA 100%)',
                  borderBottom: '1px solid rgba(191, 219, 254, 0.65)',
                }}
              />
              <div
                className="absolute left-[22%] top-[54%] h-[36%] w-[36%]"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(29, 78, 216, 0) 0%, rgba(29, 99, 216, 0.72) 65%, #3B82F6 100%)',
                  borderBottom: '1px solid rgba(147, 197, 253, 0.55)',
                }}
              />
              <div
                className="absolute left-[56%] top-[16%] h-[34%] w-[16%]"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(59, 130, 246, 0) 0%, rgba(59, 130, 246, 0.52) 65%, rgba(147, 197, 253, 0.9) 100%)',
                  borderRight: '1px solid rgba(191, 219, 254, 0.5)',
                }}
              />
              <div
                className="absolute left-[56%] top-[66%] h-[24%] w-[16%]"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(59, 130, 246, 0) 0%, rgba(37, 99, 235, 0.58) 70%, #60A5FA 100%)',
                }}
              />
            </div>
          ))}
        </motion.div>

        {/* Layer 2: Fast Electric-Blue Pulse & Laser Hairlines Shooting Downward */}
        <motion.div
          initial={{ y: '-50%' }}
          animate={{ y: '0%' }}
          transition={{ duration: 1.05, ease: 'linear', repeat: Infinity }}
          className="absolute inset-0 h-[200%] w-full will-change-transform"
        >
          {[0, 1].map((copy) => (
            <div key={copy} className="relative h-1/2 w-full">
              <div
                className="absolute left-[46%] top-[8%] h-[32%] w-[20%]"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(96, 165, 250, 0) 0%, rgba(96, 165, 250, 0.42) 60%, rgba(191, 219, 254, 0.72) 100%)',
                }}
              />
              <div
                className="absolute left-[68%] top-[12%] h-[30%] w-[2.5px]"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(59, 130, 246, 0) 0%, rgba(147, 197, 253, 0.9) 65%, #FFFFFF 100%)',
                  boxShadow: '0 0 16px rgba(96, 165, 250, 0.95)',
                }}
              />
              <div
                className="absolute left-[68%] top-[62%] h-[28%] w-[2.5px]"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(59, 130, 246, 0) 0%, rgba(96, 165, 250, 0.85) 65%, #BFDBFE 100%)',
                  boxShadow: '0 0 16px rgba(59, 130, 246, 0.9)',
                }}
              />
            </div>
          ))}
        </motion.div>
      </div>

      {/* RIGHT FLANK TRACK (-22deg): Racing Orange-Red Climbing CONTINUOUSLY UPWARD */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-y-[12vh] -right-[22vw] w-[48vw] min-w-[340px] overflow-hidden"
        style={{ transform: 'skewX(-22deg)' }}
      >
        {/* Solid Orange-Red Ambient Anchor Strip (reaches top & bottom cleanly) */}
        <div
          className="absolute inset-y-0 right-0 w-[68%]"
          style={{
            background:
              'linear-gradient(270deg, rgba(231, 59, 36, 0.56) 0%, rgba(194, 42, 22, 0.28) 65%, rgba(4, 17, 43, 0) 100%)',
          }}
        />

        {/* Layer 1: Primary Orange-Red Bars Climbing Upward (Seamless Loop) */}
        <motion.div
          initial={{ y: '0%' }}
          animate={{ y: '-50%' }}
          transition={{ duration: 1.7, ease: 'linear', repeat: Infinity }}
          className="relative h-[200%] w-full will-change-transform"
        >
          {[0, 1].map((copy) => (
            <div key={copy} className="relative h-1/2 w-full">
              <div
                className="absolute right-[22%] top-[6%] h-[40%] w-[36%]"
                style={{
                  background:
                    'linear-gradient(0deg, rgba(185, 38, 19, 0) 0%, rgba(231, 59, 36, 0.82) 60%, #FF6B3D 100%)',
                  borderTop: '1px solid rgba(255, 196, 168, 0.65)',
                }}
              />
              <div
                className="absolute right-[22%] top-[56%] h-[36%] w-[36%]"
                style={{
                  background:
                    'linear-gradient(0deg, rgba(154, 30, 15, 0) 0%, rgba(231, 59, 36, 0.74) 65%, #FF5722 100%)',
                  borderTop: '1px solid rgba(255, 164, 132, 0.55)',
                }}
              />
              <div
                className="absolute right-[56%] top-[18%] h-[34%] w-[16%]"
                style={{
                  background:
                    'linear-gradient(0deg, rgba(231, 59, 36, 0) 0%, rgba(255, 92, 43, 0.56) 65%, rgba(255, 168, 130, 0.92) 100%)',
                  borderLeft: '1px solid rgba(255, 196, 168, 0.5)',
                }}
              />
              <div
                className="absolute right-[56%] top-[68%] h-[24%] w-[16%]"
                style={{
                  background:
                    'linear-gradient(0deg, rgba(231, 59, 36, 0) 0%, rgba(249, 86, 34, 0.6) 70%, #FF7847 100%)',
                }}
              />
            </div>
          ))}
        </motion.div>

        {/* Layer 2: Fast Coral-Orange Pulse & Laser Hairlines Climbing Upward */}
        <motion.div
          initial={{ y: '0%' }}
          animate={{ y: '-50%' }}
          transition={{ duration: 1.05, ease: 'linear', repeat: Infinity }}
          className="absolute inset-0 h-[200%] w-full will-change-transform"
        >
          {[0, 1].map((copy) => (
            <div key={copy} className="relative h-1/2 w-full">
              <div
                className="absolute right-[46%] top-[10%] h-[32%] w-[20%]"
                style={{
                  background:
                    'linear-gradient(0deg, rgba(255, 92, 43, 0) 0%, rgba(255, 118, 56, 0.45) 60%, rgba(255, 206, 180, 0.75) 100%)',
                }}
              />
              <div
                className="absolute right-[68%] top-[10%] h-[30%] w-[2.5px]"
                style={{
                  background:
                    'linear-gradient(0deg, rgba(231, 59, 36, 0) 0%, rgba(255, 118, 56, 0.92) 65%, #FFFFFF 100%)',
                  boxShadow: '0 0 18px rgba(255, 92, 43, 0.95)',
                }}
              />
              <div
                className="absolute right-[68%] top-[60%] h-[28%] w-[2.5px]"
                style={{
                  background:
                    'linear-gradient(0deg, rgba(231, 59, 36, 0) 0%, rgba(255, 92, 43, 0.85) 65%, #FFD6C2 100%)',
                  boxShadow: '0 0 18px rgba(231, 59, 36, 0.9)',
                }}
              />
            </div>
          ))}
        </motion.div>
      </div>

      {/* Center Clean Hyundai Logo Lockup */}
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={
          isLeaving
            ? { opacity: 0, y: -18, scale: 0.98 }
            : { opacity: 1, y: 0, scale: 1 }
        }
        transition={{ duration: 0.4, delay: isLeaving ? 0 : 0.14, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center px-6 text-center"
      >
        <img
          src={BRAND_META.logos.hyundaiEmblem}
          alt="Hyundai"
          className="h-12 w-auto object-contain brightness-0 invert sm:h-16"
        />

        <span className="mt-4 font-brand text-lg font-bold tracking-[0.44em] uppercase text-[#F2F4F8] sm:text-xl">
          HYUNDAI
        </span>

        {/* Minimal Loading Progress Rail + Destination Tag */}
        <div className="mt-6 flex flex-col items-center gap-2.5">
          <span className="font-mono-data text-[10px] font-semibold tracking-[0.26em] uppercase text-[#A8B2C1]">
            {curtain.label}
          </span>
          <span className="relative h-[2px] w-40 overflow-hidden bg-[#F2F4F8]/14 sm:w-48">
            <motion.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.0, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 origin-left"
              style={{
                background: 'linear-gradient(90deg, #3B82F6 0%, #E73B24 100%)',
              }}
            />
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}
