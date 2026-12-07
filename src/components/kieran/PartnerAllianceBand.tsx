import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { PARTNERS } from '../../data/hyundaiF1Data';
import { ensureGsapScrollTrigger, useReducedMotion } from '../../hooks/useKieranMotion';
import { PitEditorialLink } from './PitButton';

export function PartnerAllianceBand() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const activePartner = PARTNERS[activeIdx] ?? PARTNERS[0];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reduced) return;
    ensureGsapScrollTrigger();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-partner-header]',
        { y: 38, scale: 1.06, opacity: 0.25 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          ease: 'none',
          force3D: true,
          scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 38%', scrub: true },
        }
      );

      gsap.utils.toArray<HTMLElement>('[data-partner-row]').forEach((row) => {
        gsap.fromTo(
          row,
          { y: 44, skewY: 3, scale: 0.96, opacity: 0.15 },
          {
            y: 0,
            skewY: 0,
            scale: 1,
            opacity: 1,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: row,
              start: 'top 96%',
              end: 'top 54%',
              scrub: true,
            },
          }
        );
      });

      gsap.fromTo(
        '[data-partner-shutter]',
        {
          clipPath: 'polygon(0% 0%, 100% 0%, 0% 0%, 0% 100%)',
          rotate: -3,
          scale: 1.07,
        },
        {
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
          rotate: 0,
          scale: 1,
          ease: 'none',
          force3D: true,
          scrollTrigger: { trigger: el, start: 'top 86%', end: 'top 25%', scrub: true },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      data-surface-polarity="dark"
      data-testid="partner-alliance-band"
      className="relative overflow-hidden border-t border-[#F2F4F8]/14 bg-[#000000] px-5 py-20 text-[#F2F4F8] md:px-10 md:py-28"
    >
      <div className="mx-auto max-w-[1440px]">
        <div
          data-partner-header
          className="flex flex-col justify-between gap-6 border-b border-[#F2F4F8]/14 pb-8 will-change-transform md:flex-row md:items-end"
        >
          <div>
            <p className="font-mono-data text-xs font-semibold tracking-[0.2em] uppercase text-[#A8B2C1]">
              07 / INDUSTRIAL CONCEPT ALLIANCE
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight uppercase text-[#F2F4F8] sm:text-6xl">
              Six Concept Partners
            </h2>
          </div>

          <PitEditorialLink
            to="/partners"
            icon={<ArrowUpRight className="h-4 w-4 text-[#E73B24]" aria-hidden="true" />}
          >
            Full Placement Study
          </PitEditorialLink>
        </div>

        {/* Unboxed Editorial Row Index + Single Full-Color Logo Spotlight (Fixes broken inverted N-Line & drops 6-box AI grid) */}
        <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="divide-y divide-[#F2F4F8]/14 border-b border-[#F2F4F8]/14 lg:col-span-7">
            {PARTNERS.map((partner, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={partner.id}
                  data-partner-row
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => setActiveIdx(idx)}
                  className="group relative flex min-h-[64px] w-full items-center justify-between gap-4 py-4 text-left transition-colors will-change-transform"
                >
                  {selected && (
                    <motion.span
                      layoutId="partner-row-bar"
                      transition={
                        reduced
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 380, damping: 32 }
                      }
                      className="absolute top-0 left-0 h-[2px] w-full bg-[#E73B24]"
                    />
                  )}

                  <div className="flex items-baseline gap-5">
                    <span
                      className={`font-mono-data text-xs tabular-nums ${
                        selected ? 'font-bold text-[#E73B24]' : 'text-[#A8B2C1]/65'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span
                      className={`font-display text-2xl font-extrabold uppercase tracking-tight transition-colors sm:text-3xl ${
                        selected
                          ? 'text-[#F2F4F8]'
                          : 'text-[#A8B2C1]/70 group-hover:text-[#F2F4F8]'
                      }`}
                    >
                      {partner.name}
                    </span>
                  </div>

                  <span className="hidden font-mono-data text-[11px] uppercase tracking-[0.14em] text-[#A8B2C1] sm:inline">
                    {partner.discipline.replace(' Concept', '')}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Unboxed Floating Partner Readout + Original Full-Color Mark (Intact N-Line red slash) */}
          <div data-partner-shutter className="will-change-transform lg:col-span-5 lg:pl-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePartner.id}
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={reduced ? { duration: 0 } : { duration: 0.25 }}
                className="space-y-6"
              >
                <div className="inline-flex h-24 min-w-[220px] items-center justify-center bg-[#F2F4F8] px-8 py-4">
                  <img
                    src={activePartner.logo}
                    alt={`${activePartner.name} official concept mark`}
                    loading="lazy"
                    decoding="async"
                    className="max-h-14 w-auto object-contain"
                  />
                </div>

                <div>
                  <p className="font-mono-data text-xs uppercase tracking-[0.16em] text-[#A8B2C1]">
                    {activePartner.discipline} · {activePartner.placement.join(' · ')}
                  </p>
                  <p className="mt-3 text-base leading-relaxed text-[#F2F4F8]/90">
                    {activePartner.description}
                  </p>
                  <p className="mt-3 font-mono-data text-[11px] text-[#A8B2C1]">
                    {activePartner.integrationNote}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
