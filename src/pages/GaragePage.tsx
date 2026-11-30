import { lazy, Suspense, useState } from 'react';
import { CAR_ANGLES, CAR_TECH_SPECS } from '../data/teamData';
import { PageHeader } from '../components/PageHeader';

const Car3DExplorer = lazy(() =>
  import('../components/Car3DExplorer').then((m) => ({ default: m.Car3DExplorer }))
);

export function GaragePage() {
  const [selectedId, setSelectedId] = useState(CAR_ANGLES[0].id);
  const activeAngle = CAR_ANGLES.find((a) => a.id === selectedId) ?? CAR_ANGLES[0];

  return (
    <>
      <PageHeader
        index="03"
        eyebrow="The Garage"
        title="Chassis, Livery & 3D Explorer"
        description="Interactive F1-inspired concept chassis study pairing real-time Three.js camera exploration with orthographic 2D livery cutaways."
      />

      {/* Interactive 3D + 2D Fallback Explorer */}
      <section className="border-b border-[#F2F4F8]/14 bg-[#000000] text-[#F2F4F8]">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 md:py-16">
          <Suspense
            fallback={
              <div className="flex h-[420px] items-center justify-center border border-[#F2F4F8]/15 bg-[#081F48]/25 font-mono-data text-xs uppercase tracking-widest text-[#A8B2C1]">
                Initializing 3D Concept Explorer...
              </div>
            }
          >
            <Car3DExplorer
              activeAngle={activeAngle}
              onSelectAngle={setSelectedId}
              angles={CAR_ANGLES}
            />
          </Suspense>

          {/* Contextual Angle Breakdown */}
          <div className="mt-8 grid grid-cols-1 gap-8 border border-[#F2F4F8]/14 bg-[#081F48]/35 p-6 lg:grid-cols-12 md:p-8">
            <div className="lg:col-span-5">
              <p className="font-mono-data text-[11px] uppercase tracking-[0.18em] text-[#E73B24]">
                Active Inspection · {activeAngle.label}
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold uppercase text-[#F2F4F8]">
                {activeAngle.title}
              </h2>
              <div className="mt-5 flex h-44 items-center justify-center bg-[#F2F4F8] p-4">
                <img
                  src={activeAngle.image}
                  alt={activeAngle.title}
                  className="max-h-full w-auto object-contain"
                />
              </div>
            </div>

            <div className="divide-y divide-[#F2F4F8]/12 lg:col-span-7">
              {activeAngle.highlights.map((item) => (
                <div key={item.zone} className="py-4 first:pt-0 last:pb-0">
                  <p className="font-mono-data text-xs font-semibold uppercase tracking-wider text-[#E73B24]">
                    {item.zone}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#F2F4F8]/90">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Complete Livery Reference Gallery */}
      <section className="border-b border-[#081F48]/14 bg-[#F2F4F8] text-[#081F48]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 md:py-20">
          <h2 className="font-display text-4xl font-extrabold uppercase">
            Five-Angle Livery Reference
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {CAR_ANGLES.map((angle) => (
              <button
                key={angle.id}
                type="button"
                onClick={() => {
                  setSelectedId(angle.id);
                  window.scrollTo({ top: 180, behavior: 'smooth' });
                }}
                className={`group cursor-pointer border p-5 text-left transition-colors ${
                  angle.id === activeAngle.id
                    ? 'border-[#E73B24] bg-white'
                    : 'border-[#081F48]/15 bg-white hover:border-[#081F48]'
                }`}
              >
                <div className="flex h-40 items-center justify-center bg-[#F2F4F8] p-4">
                  <img
                    src={angle.image}
                    alt={angle.title}
                    className="max-h-full w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-4 font-mono-data text-[10px] uppercase tracking-[0.16em] text-[#E73B24]">
                  {angle.label}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold uppercase text-[#081F48]">
                  {angle.title}
                </h3>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Technical Concept Matrix */}
      <section className="bg-[#000000] text-[#F2F4F8]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 md:py-20">
          <div className="border-b border-[#F2F4F8]/14 pb-6">
            <p className="font-mono-data text-[11px] uppercase tracking-[0.18em] text-[#E73B24]">
              Engineering Concept Sheet
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
              Architecture Specifications
            </h2>
          </div>

          <div className="mt-6 divide-y divide-[#F2F4F8]/12 border-b border-[#F2F4F8]/12">
            {CAR_TECH_SPECS.map((spec) => (
              <div
                key={spec.group}
                className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-center"
              >
                <span className="font-mono-data text-xs font-semibold uppercase tracking-wider text-[#A8B2C1] sm:col-span-3">
                  {spec.group}
                </span>
                <span className="text-sm text-[#F2F4F8] sm:col-span-6">{spec.item}</span>
                <span className="font-mono-data text-xs font-semibold text-[#E73B24] sm:col-span-3 sm:text-right">
                  {spec.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
