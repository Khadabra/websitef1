import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { HELMET_ASSETS, RACEWEAR_ASSETS } from '../../data/hyundaiF1Data';
import { useReducedMotion } from '../../hooks/useKieranMotion';
import { TopoShaderCanvas } from '../../three/ThreeStages';
import { BlockRevealText } from './SharedUI';

export function OverlapSplashSection() {
  const reduced = useReducedMotion();
  const [wearIdx, setWearIdx] = useState(0);
  const [helmetIdx, setHelmetIdx] = useState(1);

  const activeWear = RACEWEAR_ASSETS[wearIdx] ?? RACEWEAR_ASSETS[0];
  const activeHelmet = HELMET_ASSETS[helmetIdx] ?? HELMET_ASSETS[0];

  return (
    <section
      data-surface-polarity="light"
      data-testid="overlap-splash-section"
      className="relative overflow-hidden bg-[#F2F4F8] text-[#081F48]"
    >
      {/* Seamless concave transition from #081F48 dark section above */}
      <div className="w-full bg-[#081F48]" aria-hidden="true">
        <svg viewBox="0 0 1440 88" preserveAspectRatio="none" className="block h-12 w-full md:h-20">
          <path d="M0,0 C420,92 1020,92 1440,0 L1440,88 L0,88 Z" fill="#F2F4F8" />
        </svg>
      </div>

      <TopoShaderCanvas color="#081F48" intensity={0.09} className="top-12 md:top-20" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
        {/* Top Editorial Intro Row */}
        <div className="grid grid-cols-1 gap-8 border-b border-[#081F48]/14 pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono-data text-xs font-semibold tracking-[0.18em] uppercase text-[#4A5568]">
              Racewear &amp; Helmet Architecture
            </p>
            <h2 className="mt-3 font-display text-5xl leading-[0.88] font-extrabold tracking-tight uppercase text-[#081F48] text-balance sm:text-6xl md:text-7xl">
              <BlockRevealText blockColor="#081F48">Tailored for Cockpit Contrast</BlockRevealText>
            </h2>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <p className="text-sm leading-relaxed text-[#4A5568] md:text-base">
              Both concept drivers share a unified Hyundai Blue suit chassis anchored by centered Samsung chest typography, Racing Red rib channels, and three-angle HN-01 helmet graphics.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/collection"
                data-magnetic="true"
                className="inline-flex min-h-[44px] items-center gap-2 bg-[#E73B24] px-6 font-display text-sm font-bold tracking-[0.1em] uppercase text-[#000000] transition-colors hover:bg-[#081F48] hover:text-[#F2F4F8]"
              >
                <span>Open Merch Shop</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/brand-identity"
                className="inline-flex min-h-[44px] items-center gap-2 border border-[#081F48]/25 bg-white px-5 font-mono-data text-xs font-semibold tracking-[0.12em] uppercase text-[#081F48] hover:bg-[#081F48] hover:text-[#F2F4F8]"
              >
                <span>Brand Book</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Clean Unboxed Interactive Stages (Zero Tilted Polaroids, Zero Text Overlap) */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
          {/* 1. Wearpack Front <-> Rear Interactive Flip Stage */}
          <div className="flex flex-col justify-between border-b border-[#081F48]/14 pb-12 lg:col-span-7 lg:border-r lg:border-b-0 lg:pr-12 lg:pb-0">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A5568]">
                  01 / Driver Suit System
                </span>
                <h3 className="mt-1 font-display text-3xl font-extrabold uppercase text-[#081F48]">
                  {activeWear.label}
                </h3>
              </div>

              <div
                className="inline-flex border border-[#081F48]/20 bg-white/80 p-1"
                role="tablist"
                aria-label="Wearpack elevation view"
              >
                {RACEWEAR_ASSETS.map((suit, idx) => {
                  const selected = idx === wearIdx;
                  return (
                    <button
                      key={suit.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setWearIdx(idx)}
                      className={`relative min-h-[40px] px-4 font-mono-data text-xs font-semibold uppercase transition-colors ${
                        selected ? 'text-[#F2F4F8]' : 'text-[#081F48] hover:text-[#E73B24]'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="wear-tab-pill"
                          transition={
                            reduced
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 360, damping: 32 }
                          }
                          className="absolute inset-0 bg-[#081F48]"
                        />
                      )}
                      <span className="relative z-10">
                        {idx === 0 ? 'Front' : 'Rear'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative my-8 flex min-h-[380px] items-center justify-center sm:min-h-[440px]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeWear.id}
                  src={activeWear.image}
                  alt={activeWear.label}
                  initial={reduced ? false : { opacity: 0, scale: 0.94, rotateY: -12 }}
                  animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, rotateY: 12 }}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 220, damping: 24 }
                  }
                  className="max-h-[430px] w-auto object-contain drop-shadow-[0_28px_36px_rgba(8,31,72,0.22)]"
                />
              </AnimatePresence>
            </div>

            <p className="border-t border-[#081F48]/14 pt-4 text-sm leading-relaxed text-[#4A5568]">
              {activeWear.notes}
            </p>
          </div>

          {/* 2. Three-Angle HN-01 Helmet Interactive Stage */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <span className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A5568]">
                02 / HN-01 Composite Shell
              </span>
              <h3 className="mt-1 font-display text-3xl font-extrabold uppercase text-[#081F48]">
                {activeHelmet.label}
              </h3>

              <div
                className="mt-4 grid grid-cols-3 gap-1.5 border border-[#081F48]/20 bg-white/80 p-1"
                role="tablist"
                aria-label="Helmet camera angle"
              >
                {HELMET_ASSETS.map((helmet, idx) => {
                  const selected = idx === helmetIdx;
                  const shortName = idx === 0 ? 'Front' : idx === 1 ? '3/4 Side' : 'Rear';
                  return (
                    <button
                      key={helmet.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setHelmetIdx(idx)}
                      className={`relative min-h-[40px] px-2 font-mono-data text-[11px] font-semibold uppercase transition-colors ${
                        selected ? 'text-[#000000]' : 'text-[#081F48] hover:text-[#E73B24]'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="helmet-tab-pill"
                          transition={
                            reduced
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 360, damping: 32 }
                          }
                          className="absolute inset-0 bg-[#E73B24]"
                        />
                      )}
                      <span className="relative z-10">{shortName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative my-8 flex min-h-[300px] items-center justify-center sm:min-h-[340px]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeHelmet.id}
                  src={activeHelmet.image}
                  alt={activeHelmet.label}
                  initial={reduced ? false : { opacity: 0, y: 12, scale: 0.93 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.93 }}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 250, damping: 24 }
                  }
                  className="max-h-[300px] w-auto object-contain drop-shadow-[0_24px_32px_rgba(8,31,72,0.22)]"
                />
              </AnimatePresence>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-center gap-4 border-t border-[#081F48]/14 pt-4">
                {HELMET_ASSETS.map((helmet, idx) => (
                  <button
                    key={helmet.id}
                    type="button"
                    aria-label={`Select ${helmet.label}`}
                    onClick={() => setHelmetIdx(idx)}
                    className={`flex h-16 w-16 items-center justify-center p-2 transition-all ${
                      idx === helmetIdx
                        ? 'border-b-2 border-[#E73B24] opacity-100 scale-105'
                        : 'opacity-50 hover:opacity-90'
                    }`}
                  >
                    <img
                      src={helmet.image}
                      alt=""
                      className="max-h-full w-auto object-contain"
                    />
                  </button>
                ))}
              </div>
              <p className="text-sm leading-relaxed text-[#4A5568]">{activeHelmet.notes}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
