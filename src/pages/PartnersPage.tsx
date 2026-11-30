import { CAR_ANGLES, HELMET_ASSETS, PARTNERS, RACEWEAR_ASSETS } from '../data/teamData';
import { PageHeader } from '../components/PageHeader';
import { PartnerShowcase } from '../components/PartnerShowcase';

export function PartnersPage() {
  return (
    <>
      <PageHeader
        index="07"
        eyebrow="Partners"
        title="Concept Partner Ecosystem"
        description="Presentation of the six fictional concept partners across livery placement, racewear lockups, and digital brand integration."
      />

      <PartnerShowcase />

      {/* Placement Evidence Strip */}
      <section className="border-t border-[#F2F4F8]/14 bg-[#081F48] text-[#F2F4F8]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 md:py-20">
          <p className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E73B24]">
            Surface Integration Study
          </p>
          <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
            Where Each Mark Appears
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              { title: 'Chassis Sidepod & Wing', src: CAR_ANGLES[1].image, desc: 'Samsung primary sidepod, Hyundai engine cover, S-Oil endplate, SK Hynix & KB Financial floor.' },
              { title: 'Driver Racewear', src: RACEWEAR_ASSETS[0].image, desc: 'Unified chest stack with N Line, Hyundai, Samsung, and sleeve partner stack.' },
              { title: 'Helmet Chin & Brow', src: HELMET_ASSETS[1].image, desc: 'High-legibility curved visor strip and chin-guard sponsor placements.' },
            ].map((surf) => (
              <div key={surf.title} className="border border-[#F2F4F8]/15 bg-[#000000]/45 p-6">
                <div className="flex h-48 items-center justify-center bg-[#F2F4F8] p-4">
                  <img src={surf.src} alt={surf.title} className="max-h-full w-auto object-contain" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold uppercase">{surf.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A8B2C1]">{surf.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 border border-[#F2F4F8]/15 bg-[#000000]/55 p-6">
            <p className="font-mono-data text-xs leading-relaxed text-[#A8B2C1]">
              DISCLAIMER: All six partner brands ({PARTNERS.map((p) => p.name).join(', ')}) are used strictly within an independent fictional portfolio concept. No real sponsorship, commercial endorsement, or official partnership exists.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
