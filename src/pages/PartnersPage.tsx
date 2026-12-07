import { PARTNERS } from '../data/hyundaiF1Data';
import { PartnersSection } from '../components/kieran/PartnersSection';
import { LogoBadge, PageHeader } from '../components/kieran/SharedUI';

export function PartnersPage() {
  return (
    <div className="bg-[#F2F4F8] text-[#081F48]">
      <PageHeader
        index="07"
        eyebrow="Partners"
        title="Six Industrial Concept Marks"
        description="Fictional Korean corporate and performance partner ecosystem demonstrating structured typographic zoning across sidepods, front wings, carbon floors, wearpacks, and helmets."
      />

      <PartnersSection />

      <section
        data-surface-polarity="dark"
        className="border-t border-[#F2F4F8]/14 bg-[#081F48] px-5 py-16 text-[#F2F4F8] md:px-10"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-col justify-between gap-4 border-b border-[#F2F4F8]/14 pb-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono-data text-xs uppercase tracking-[0.18em] text-[#A8B2C1]">
                Surface Mapping Matrix
              </p>
              <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
                Chassis, Racewear &amp; Helmet Placements
              </h2>
            </div>
            <span className="bg-[#000000] px-3 py-1 font-mono-data text-[11px] uppercase tracking-[0.12em] text-[#E73B24]">
              No Real Sponsorship Endorsement
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {PARTNERS.map((partner) => (
              <div key={partner.id} className="border border-[#F2F4F8]/16 bg-[#000000]/40 p-6">
                <div className="flex items-center justify-between gap-3">
                  <LogoBadge src={partner.logo} alt={partner.name} imgClassName="h-8 w-auto" />
                  <span className="font-mono-data text-[10px] uppercase tracking-[0.12em] text-[#A8B2C1]">
                    {partner.discipline}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold uppercase text-[#F2F4F8]">
                  {partner.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A8B2C1]">{partner.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {partner.placement.map((zone) => (
                    <span
                      key={zone}
                      className="border border-[#F2F4F8]/20 bg-[#081F48] px-2.5 py-1 font-mono-data text-[10px] uppercase tracking-[0.1em] text-[#F2F4F8]"
                    >
                      {zone}
                    </span>
                  ))}
                </div>
                <p className="mt-3 font-mono-data text-[11px] text-[#A8B2C1]">
                  {partner.integrationNote}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
