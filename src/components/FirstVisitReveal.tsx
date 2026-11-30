import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';

const STORAGE_KEY = 'hf1_intro_revealed_v1';

interface FirstVisitRevealProps {
  onComplete?: () => void;
}

export function FirstVisitReveal({ onComplete }: FirstVisitRevealProps) {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return sessionStorage.getItem(STORAGE_KEY) !== '1';
  });
  const [step, setStep] = useState(0);

  const dismiss = () => {
    sessionStorage.setItem(STORAGE_KEY, '1');
    setVisible(false);
    onComplete?.();
  };

  useEffect(() => {
    if (!visible) return;
    if (reducedMotion) {
      dismiss();
      return;
    }

    const t1 = window.setTimeout(() => setStep(1), 900);
    const t2 = window.setTimeout(() => setStep(2), 2300);
    const t3 = window.setTimeout(() => setStep(3), 3900);
    const tEnd = window.setTimeout(() => dismiss(), 5400);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(tEnd);
      window.removeEventListener('keydown', onKey);
    };
  }, [visible, reducedMotion]);

  if (!visible) return null;

  const beatLabels = [
    '01 / SYSTEM CALIBRATION',
    '02 / CHASSIS SILHOUETTE',
    '03 / HYUNDAI BLUE & RACING RED',
    '04 / HYUNDAI GROUP FORMULA 1 CONCEPT',
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Concept car reveal introduction"
      className="fixed inset-0 z-[80] flex flex-col justify-between bg-[#000000] text-[#F2F4F8] px-6 py-6 md:px-12 md:py-10"
    >
      {/* Top telemetry bar */}
      <div className="flex items-center justify-between border-b border-[#F2F4F8]/15 pb-4">
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 bg-[#E73B24]" />
          <span className="font-mono-data text-[11px] tracking-[0.2em] uppercase text-[#A8B2C1]">
            {beatLabels[step]}
          </span>
        </div>
        <button
          type="button"
          onClick={dismiss}
          className="inline-flex cursor-pointer items-center gap-2 border border-[#F2F4F8]/25 bg-[#081F48]/40 px-3.5 py-1.5 font-mono-data text-[11px] tracking-[0.16em] uppercase text-[#F2F4F8] transition-colors hover:border-[#E73B24] hover:bg-[#E73B24]"
        >
          <span>Skip Reveal</span>
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Center Car Reveal Stage */}
      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center overflow-hidden">
        {/* Subtle navy spotlight behind car */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
          style={{
            opacity: step >= 1 ? 1 : 0.15,
            background:
              'radial-gradient(ellipse 65% 45% at 50% 52%, rgba(8, 31, 72, 0.85) 0%, rgba(0, 0, 0, 0) 72%)',
          }}
        />

        {/* Racing Red horizon line */}
        <div
          className="pointer-events-none absolute left-0 right-0 top-1/2 h-[1px] bg-[#E73B24]/60 transition-transform duration-1000 ease-out"
          style={{ transform: step >= 1 ? 'scaleX(1)' : 'scaleX(0.08)' }}
        />

        <div className="relative z-10 w-full max-w-4xl px-4">
          <img
            src="/assets/car/06_f1_car_side_view.webp"
            alt="Hyundai Group Formula 1 concept car side silhouette"
            className="mx-auto w-full object-contain transition-all duration-1000 ease-out"
            style={{
              filter:
                step === 0
                  ? 'brightness(0.04) contrast(1.4)'
                  : step === 1
                    ? 'brightness(0.35) contrast(1.25)'
                    : 'brightness(1) contrast(1.04)',
              transform: step >= 2 ? 'scale(1)' : 'scale(0.96)',
            }}
          />
        </div>

        <div
          className="relative z-10 mt-8 text-center transition-all duration-700"
          style={{
            opacity: step >= 2 ? 1 : 0,
            transform: step >= 2 ? 'translateY(0)' : 'translateY(12px)',
          }}
        >
          <p className="font-mono-data text-[11px] tracking-[0.28em] uppercase text-[#E73B24]">
            Fictional Motorsport Concept
          </p>
          <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight uppercase text-[#F2F4F8] sm:text-6xl">
            Hyundai Group Formula 1 Team
          </h2>
        </div>
      </div>

      {/* Bottom progress strip */}
      <div className="border-t border-[#F2F4F8]/15 pt-4">
        <div className="flex items-center justify-between font-mono-data text-[11px] text-[#A8B2C1]">
          <span>CAR #27 / #28 · CONCEPT LAUNCH</span>
          <span>ESC TO SKIP</span>
        </div>
        <div className="mt-2.5 h-[2px] w-full bg-[#F2F4F8]/15 overflow-hidden">
          <div
            className="h-full bg-[#E73B24] transition-all duration-1000 ease-linear"
            style={{ width: `${((step + 1) / 4) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
