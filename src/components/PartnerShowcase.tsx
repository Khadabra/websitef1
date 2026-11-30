import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { PARTNERS } from '../data/teamData';
import { useReducedMotion } from '../hooks/useReducedMotion';

const CYCLE_MS = 5000;

interface PartnerShowcaseProps {
  compact?: boolean;
}

export function PartnerShowcase({ compact = false }: PartnerShowcaseProps) {
  const [activeId, setActiveId] = useState(PARTNERS[0].id);
  const [paused, setPaused] = useState(false);
  const [cycleKey, setCycleKey] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (paused || reducedMotion) return;
    const timer = window.setTimeout(() => {
      setActiveId((prev) => {
        const idx = PARTNERS.findIndex((p) => p.id === prev);
        return PARTNERS[(idx + 1) % PARTNERS.length].id;
      });
      setCycleKey((k) => k + 1);
    }, CYCLE_MS);
    return () => window.clearTimeout(timer);
  }, [activeId, paused, reducedMotion]);

  const active = PARTNERS.find((p) => p.id === activeId) ?? PARTNERS[0];

  return (
    <section className="border-t border-[#081F48]/14 bg-[#F2F4F8] text-[#081F48]">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 md:py-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono-data text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E73B24]">
              Concept Partner Ecosystem
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold leading-[0.9] tracking-tight uppercase sm:text-6xl">
              Six Industrial Lockups
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#4A5568]">
            Fictional concept partner placements explored across bodywork, racewear, and digital surfaces without claiming official agreements.
          </p>
        </div>

        {/* Continuous horizontal marquee */}
        <div
          aria-hidden="true"
          className="ticker-wrap mt-10 overflow-hidden border-y border-[#081F48]/15 py-3"
        >
          <div className="ticker-track flex w-max gap-10 whitespace-nowrap font-display text-2xl font-extrabold tracking-tight uppercase text-[#081F48]/30 sm:text-4xl">
            {[...PARTNERS, ...PARTNERS, ...PARTNERS].map((item, idx) => (
              <span key={`${item.id}-${idx}`} className="flex items-center gap-10">
                <span>{item.name}</span>
                <span className="inline-block h-2 w-2 rotate-45 bg-[#E73B24]" />
              </span>
            ))}
          </div>
        </div>

        {/* Interactive partner selector tabs */}
        <div
          role="tablist"
          aria-label="Concept partners"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="mt-8 grid grid-cols-2 border-y border-[#081F48]/15 sm:grid-cols-3 lg:grid-cols-6"
        >
          {PARTNERS.map((partner, idx) => {
            const selected = partner.id === active.id;
            return (
              <button
                key={partner.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setActiveId(partner.id);
                  setCycleKey((k) => k + 1);
                }}
                className={`group relative flex cursor-pointer flex-col justify-between gap-3 border-b border-[#081F48]/12 p-4 text-left transition-colors sm:border-r lg:border-b-0 ${
                  idx === PARTNERS.length - 1 ? 'lg:border-r-0' : ''
                } ${
                  selected
                    ? 'bg-[#081F48] text-[#F2F4F8]'
                    : 'bg-transparent text-[#081F48] hover:bg-[#081F48]/5'
                }`}
              >
                {selected && !paused && !reducedMotion && (
                  <span
                    key={`${partner.id}-${cycleKey}`}
                    aria-hidden="true"
                    className="partner-progress-bar absolute inset-x-0 bottom-0 h-[3px] bg-[#E73B24]"
                    style={{ animationDuration: `${CYCLE_MS}ms` }}
                  />
                )}
                <div className="flex items-center justify-between font-mono-data text-[10px] tracking-[0.14em] uppercase">
                  <span className={selected ? 'text-[#E73B24]' : 'text-[#4A5568]'}>
                    {partner.monogram}
                  </span>
                  <span className="opacity-75">0{idx + 1}</span>
                </div>
                <span className="font-display text-xl font-bold uppercase tracking-tight transition-transform duration-200 group-hover:translate-x-1">
                  {partner.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active partner detail panel */}
        <div className="mt-6 grid grid-cols-1 items-center gap-6 border border-[#081F48]/15 bg-white p-6 md:grid-cols-12 md:p-8">
          <div className="flex h-28 items-center justify-center border border-[#081F48]/10 bg-[#F2F4F8] p-5 md:col-span-3">
            <img
              src={active.logo}
              alt={`${active.name} concept logo`}
              className="max-h-16 w-auto object-contain"
            />
          </div>
          <div className="md:col-span-6">
            <p className="font-mono-data text-[11px] font-semibold tracking-[0.16em] uppercase text-[#E73B24]">
              {active.category}
            </p>
            <h3 className="mt-1 font-display text-3xl font-extrabold uppercase text-[#081F48]">
              {active.name}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4A5568]">{active.summary}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {active.placement.map((zone) => (
                <span
                  key={zone}
                  className="border border-[#081F48]/15 bg-[#F2F4F8] px-2.5 py-1 font-mono-data text-[10px] uppercase tracking-wider text-[#081F48]"
                >
                  {zone}
                </span>
              ))}
            </div>
          </div>
          <div className="flex flex-col items-start gap-3 md:col-span-3 md:items-end md:text-right">
            <p className="font-mono-data text-[11px] leading-relaxed text-[#4A5568]">
              {active.integrationNote}
            </p>
            {compact && (
              <Link
                to="/partners"
                className="inline-flex items-center gap-1.5 font-mono-data text-xs font-semibold uppercase tracking-[0.14em] text-[#081F48] underline underline-offset-4 hover:text-[#E73B24]"
              >
                <span>All Partners</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
