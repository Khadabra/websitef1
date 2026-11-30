import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { DRIVERS, HELMET_ASSETS, RACEWEAR_ASSETS } from '../data/teamData';

export function DriverDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const driver = DRIVERS.find((d) => d.slug === slug) ?? DRIVERS[0];

  return (
    <>
      <section className="border-b border-[#F2F4F8]/14 bg-[#081F48] text-[#F2F4F8] bg-tech-grid-dark">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 md:py-16">
          <Link
            to="/team"
            className="inline-flex items-center gap-2 font-mono-data text-xs uppercase tracking-[0.14em] text-[#A8B2C1] hover:text-[#E73B24]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to The Team</span>
          </Link>

          <div className="mt-8 grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
            <div className="flex justify-center border border-[#F2F4F8]/20 bg-[#F2F4F8] p-6 pb-0 lg:col-span-5">
              <img
                src={driver.portrait}
                alt={driver.name}
                className="h-80 w-auto object-contain"
              />
            </div>

            <div className="lg:col-span-7">
              <div className="flex items-center gap-4">
                <span className="border border-[#E73B24] bg-[#E73B24] px-3 py-1 font-mono-data text-xs font-semibold uppercase tracking-widest text-[#F2F4F8]">
                  CAR #{driver.number}
                </span>
                <span className="font-mono-data text-xs uppercase tracking-[0.16em] text-[#A8B2C1]">
                  {driver.nationality} · Fictional Concept Profile
                </span>
              </div>

              <h1 className="mt-4 font-display text-6xl font-extrabold leading-[0.88] uppercase sm:text-8xl">
                {driver.name}
              </h1>

              {/* Authentic dark-surface driver label graphic */}
              <div className="mt-6 inline-block border border-[#F2F4F8]/15 bg-[#000000]/75 px-4 py-2">
                <img
                  src={driver.labelGraphic}
                  alt={`${driver.name} driver graphic`}
                  className="h-12 w-auto object-contain"
                />
              </div>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#A8B2C1]">
                {driver.summary}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F2F4F8] text-[#081F48]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 md:py-20">
          {/* Concept Metrics */}
          <div className="grid grid-cols-2 gap-6 border-y border-[#081F48]/15 py-8 sm:grid-cols-4">
            {driver.conceptMetrics.map((metric) => (
              <div key={metric.label}>
                <p className="font-mono-data text-[11px] uppercase tracking-[0.14em] text-[#4A5568]">
                  {metric.label}
                </p>
                <p className="mt-2 font-display text-4xl font-extrabold text-[#081F48]">
                  {metric.value}
                </p>
                <p className="mt-1 font-mono-data text-[10px] text-[#4A5568]">{metric.note}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h2 className="font-display text-3xl font-extrabold uppercase">
                Concept Dossier &amp; Role
              </h2>
              {driver.biography.map((para, idx) => (
                <p key={idx} className="text-base leading-relaxed text-[#4A5568]">
                  {para}
                </p>
              ))}
              <div className="mt-6 border-l-2 border-[#E73B24] bg-white p-5">
                <p className="font-mono-data text-[11px] uppercase tracking-[0.14em] text-[#E73B24]">
                  Helmet Integration Note
                </p>
                <p className="mt-1 text-sm text-[#081F48]">{driver.helmetNotes}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:col-span-5">
              <div className="border border-[#081F48]/15 bg-white p-4">
                <img
                  src={RACEWEAR_ASSETS[0].image}
                  alt="Driver racewear"
                  className="mx-auto h-48 w-auto object-contain"
                />
                <p className="mt-3 text-center font-mono-data text-[11px] uppercase text-[#4A5568]">
                  Team Wearpack
                </p>
              </div>
              <div className="border border-[#081F48]/15 bg-white p-4">
                <img
                  src={HELMET_ASSETS[1].image}
                  alt="Driver helmet"
                  className="mx-auto h-48 w-auto object-contain"
                />
                <p className="mt-3 text-center font-mono-data text-[11px] uppercase text-[#4A5568]">
                  Helmet Spec
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
