import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { DRIVERS, HELMET_ASSETS, RACEWEAR_ASSETS } from '../data/teamData';
import { PageHeader } from '../components/PageHeader';

export function TeamPage() {
  return (
    <>
      <PageHeader
        index="02"
        eyebrow="The Team"
        title="Drivers, Racewear & Helmet Unit"
        description="Meet the fictional two-car Korean concept lineup (#27 & #28) alongside the integrated racewear and helmet protection architecture."
      />

      {/* Paired Team Lockup */}
      <section className="border-b border-[#081F48]/14 bg-[#F2F4F8] text-[#081F48]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 md:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="border border-[#081F48]/15 bg-white p-8 pb-0 lg:col-span-5">
              <img
                src="/assets/drivers/02_driver_pair_lockup.webp"
                alt="Lee Jeong-Woo and Kim Hyun-Seok paired lockup"
                className="mx-auto h-80 w-auto object-contain"
              />
            </div>
            <div className="lg:col-span-7">
              <p className="font-mono-data text-[11px] font-semibold tracking-[0.18em] uppercase text-[#E73B24]">
                Fictional Concept Pairing
              </p>
              <h2 className="mt-2 font-display text-4xl font-extrabold uppercase sm:text-5xl">
                Unified Visual Discipline
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#4A5568] sm:text-base">
                Both driver identities are fictional portfolio concepts designed to showcase cohesive numeral typography (#27 and #28), racewear sponsor placement, and helmet symmetry. Team principal, race engineers, and pit crew structures remain placeholder concepts pending any future expansion.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {DRIVERS.map((driver) => (
                  <Link
                    key={driver.slug}
                    to={`/team/${driver.slug}`}
                    className="group flex flex-col justify-between border border-[#081F48]/15 bg-white p-5 transition-colors hover:border-[#E73B24]"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono-data text-xs font-semibold text-[#E73B24]">
                          CAR #{driver.number}
                        </span>
                        <img
                          src={driver.numberBadge}
                          alt={`Number ${driver.number}`}
                          className="h-6 w-auto object-contain"
                        />
                      </div>
                      <h3 className="mt-3 font-display text-3xl font-extrabold uppercase text-[#081F48] group-hover:text-[#E73B24]">
                        {driver.name}
                      </h3>
                      <p className="mt-1 font-mono-data text-[11px] text-[#4A5568]">
                        {driver.role}
                      </p>
                    </div>
                    <div className="mt-5 flex items-center gap-2 font-mono-data text-xs font-semibold uppercase tracking-wider text-[#081F48]">
                      <span>Open Driver Dossier</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#E73B24]" aria-hidden="true" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Racewear Showcase */}
      <section className="border-b border-[#F2F4F8]/14 bg-[#000000] text-[#F2F4F8]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 md:py-20">
          <div className="flex flex-col justify-between gap-4 border-b border-[#F2F4F8]/12 pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-data text-[11px] uppercase tracking-[0.18em] text-[#E73B24]">
                07 / Racewear System
              </p>
              <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
                Driver Wearpack Architecture
              </h2>
            </div>
            <span className="font-mono-data text-xs text-[#A8B2C1]">
              FRONT &amp; REAR ELEVATIONS
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
            {RACEWEAR_ASSETS.map((suit) => (
              <div key={suit.id} className="border border-[#F2F4F8]/14 bg-[#081F48]/35 p-6">
                <div className="flex h-72 items-center justify-center bg-[#F2F4F8] p-6">
                  <img
                    src={suit.image}
                    alt={suit.label}
                    className="max-h-full w-auto object-contain"
                  />
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold uppercase text-[#F2F4F8]">
                  {suit.label}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#A8B2C1]">{suit.notes}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Helmet Showcase */}
      <section className="bg-[#081F48] text-[#F2F4F8]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 md:py-20">
          <div className="border-b border-[#F2F4F8]/15 pb-6">
            <p className="font-mono-data text-[11px] uppercase tracking-[0.18em] text-[#E73B24]">
              08 / Helmet Protection
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
              360° Team Helmet System
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {HELMET_ASSETS.map((helmet) => (
              <div key={helmet.id} className="border border-[#F2F4F8]/15 bg-[#000000]/45 p-6">
                <div className="flex h-48 items-center justify-center bg-[#F2F4F8] p-6">
                  <img
                    src={helmet.image}
                    alt={helmet.label}
                    className="max-h-full w-auto object-contain"
                  />
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold uppercase text-[#F2F4F8]">
                  {helmet.label}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#A8B2C1]">{helmet.notes}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
