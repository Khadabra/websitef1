import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { PARTNERS } from '../../data/hyundaiF1Data';
import { useReducedMotion } from '../../hooks/useKieranMotion';
import { PartnerWireframe } from '../../three/ThreeStages';
import { BlockRevealText, LogoBadge, SignatureStroke } from './SharedUI';

const PARTNER_CYCLE_MS = 5500;

export function PartnersSection() {
  const [selectedId, setSelectedId] = useState(PARTNERS[0]?.id ?? '');
  const [hovered, setHovered] = useState(false);
  const [tickKey, setTickKey] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (hovered || reduced || PARTNERS.length < 2) return;
    const t = window.setTimeout(() => {
      setSelectedId((prev) => {
        const idx = PARTNERS.findIndex((p) => p.id === prev);
        return PARTNERS[(idx + 1) % PARTNERS.length].id;
      });
      setTickKey((k) => k + 1);
    }, PARTNER_CYCLE_MS);
    return () => window.clearTimeout(t);
  }, [selectedId, hovered, tickKey, reduced]);

  const active = PARTNERS.find((p) => p.id === selectedId) ?? PARTNERS[0];
  const activeIndex = Math.max(
    0,
    PARTNERS.findIndex((p) => p.id === active?.id)
  );

  return (
    <section
      data-surface-polarity="light"
      data-testid="partners-section"
      className="relative overflow-hidden border-t border-[#081F48]/12 bg-[#F2F4F8] px-5 py-20 text-[#081F48] md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="relative">
            <SignatureStroke
              pathData="M 8 68 C 90 12, 210 18, 290 54 C 340 76, 400 20, 480 42"
              viewBox="0 0 490 88"
              strokeColor="#E73B24"
              strokeWidth={14}
              className="pointer-events-none absolute -top-2 -left-3 z-0 h-20 w-[320px] opacity-30 md:w-[440px]"
            />
            <h2 className="relative z-10 font-display text-5xl leading-[0.88] font-extrabold tracking-tight uppercase sm:text-7xl">
              <span className="block">
                <BlockRevealText blockColor="#081F48">Six Concept</BlockRevealText>
              </span>
              <span className="block font-editorial font-semibold italic lowercase text-[#4A5568]">
                <BlockRevealText blockColor="#081F48" delay={0.16}>
                  partner marks
                </BlockRevealText>
              </span>
            </h2>
          </div>

          <p
            data-reveal="up"
            data-reveal-delay="0.15"
            className="max-w-md text-sm leading-relaxed text-[#4A5568]"
          >
            Fictional industrial partner placements mapped cleanly onto front wings, sidepods, carbon floor edges, wearpack panels, and helmets.
          </p>
        </div>

        <div aria-hidden="true" className="partner-ticker mt-10 overflow-hidden border-y border-[#081F48]/12 py-3">
          <div className="partner-ticker-track flex w-max gap-10 whitespace-nowrap font-display text-3xl font-extrabold tracking-tight uppercase text-transparent [-webkit-text-stroke:1px_rgba(8,31,72,0.35)] md:text-5xl">
            {[...PARTNERS, ...PARTNERS, ...PARTNERS, ...PARTNERS].map((item, idx) => (
              <span key={`${item.id}-${idx}`} className="flex items-center gap-10">
                {item.name}
                <span className="inline-block h-2.5 w-2.5 rotate-45 bg-[#E73B24]" />
              </span>
            ))}
          </div>
        </div>

        <div
          data-reveal-group="up"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="mt-8 grid grid-cols-2 border-y border-[#081F48]/15 sm:grid-cols-3 lg:grid-cols-6"
          role="tablist"
          aria-label="Concept partner placements"
        >
          {PARTNERS.map((item, idx) => {
            const isSelected = item.id === active?.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                data-reveal-item="true"
                aria-selected={isSelected}
                onClick={() => {
                  setSelectedId(item.id);
                  setTickKey((k) => k + 1);
                }}
                className={`partner-tab group relative flex min-h-[104px] flex-col justify-between gap-3 overflow-hidden border-b border-[#081F48]/12 p-4 text-left transition-colors sm:border-r lg:border-b-0 ${
                  idx === PARTNERS.length - 1 ? 'sm:border-r-0' : ''
                } ${
                  isSelected
                    ? 'bg-[#081F48] text-[#F2F4F8]'
                    : 'bg-white text-[#081F48] hover:bg-[#F2F4F8]'
                }`}
              >
                {isSelected && !hovered && !reduced && (
                  <span
                    key={`${item.id}-${tickKey}`}
                    aria-hidden="true"
                    className="partner-progress absolute inset-x-0 bottom-0 h-[3px] bg-[#E73B24]"
                    style={{ animationDuration: `${PARTNER_CYCLE_MS}ms` }}
                  />
                )}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono-data text-xs font-semibold tabular-nums ${
                      isSelected ? 'text-[#F2F4F8]' : 'text-[#4A5568]'
                    }`}
                  >
                    {item.monogram}
                  </span>
                  <span className={`font-mono-data text-[10px] tracking-[0.1em] uppercase ${isSelected ? 'text-[#A8B2C1]' : 'text-[#4A5568]'}`}>
                    {item.discipline.replace(' Concept', '')}
                  </span>
                </div>
                <span className="font-display text-xl font-bold tracking-tight uppercase transition-transform duration-300 group-hover:translate-x-1">
                  {item.name}
                </span>
              </button>
            );
          })}
        </div>

        {active && (
          <div className="relative mt-6 flex flex-col items-start justify-between gap-6 overflow-hidden border border-[#081F48]/14 bg-white p-6 md:flex-row md:items-center">
            <span
              key={`mono-${active.id}`}
              aria-hidden="true"
              className="partner-mono pointer-events-none absolute -right-4 -bottom-10 font-display text-[11rem] leading-none font-extrabold text-[#081F48]/[0.05] select-none"
            >
              {active.monogram}
            </span>

            <div className="flex items-center gap-4">
              <div className="border border-[#081F48]/12 bg-[#F2F4F8] p-3">
                <LogoBadge
                  src={active.logo}
                  alt={active.name}
                  className="h-14 w-28"
                  imgClassName="max-h-9 w-auto"
                />
              </div>
              <PartnerWireframe
                index={activeIndex}
                color="#081F48"
                accent="#E73B24"
                className="relative h-24 w-24 shrink-0"
              />
            </div>

            <div key={active.id} className="partner-brief-in relative flex-1">
              <p className="font-mono-data text-xs tracking-[0.14em] uppercase text-[#4A5568]">
                {active.name} · {active.discipline}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#081F48] md:text-base">{active.description}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {active.placement.map((zone) => (
                  <span
                    key={zone}
                    className="border border-[#081F48]/15 bg-[#F2F4F8] px-2.5 py-1 font-mono-data text-[10px] uppercase tracking-[0.1em] text-[#081F48]"
                  >
                    {zone}
                  </span>
                ))}
              </div>
              <p className="mt-2 font-mono-data text-[11px] text-[#4A5568]">
                {active.integrationNote}
              </p>
            </div>

            <Link
              to="/garage"
              data-magnetic="true"
              className="relative inline-flex min-h-[44px] shrink-0 items-center gap-1.5 border border-[#081F48]/25 px-4 font-mono-data text-xs font-semibold uppercase tracking-[0.12em] text-[#081F48] hover:bg-[#081F48] hover:text-[#F2F4F8]"
            >
              <span>Inspect on Car</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
