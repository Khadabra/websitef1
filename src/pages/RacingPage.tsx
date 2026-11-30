import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { RACE_CALENDAR, SAMPLE_STANDINGS } from '../data/teamData';
import { PageHeader } from '../components/PageHeader';

export function RacingPage() {
  const [activeSlug, setActiveSlug] = useState(RACE_CALENDAR[0].slug);
  const activeRace = RACE_CALENDAR.find((r) => r.slug === activeSlug) ?? RACE_CALENDAR[0];

  return (
    <>
      <PageHeader
        index="04"
        eyebrow="Racing"
        title="Concept Calendar & Circuits"
        description="Illustrative concept season schedule and track reference layouts. All dates, sessions, and baseline entries are fictional sample data."
      />

      {/* Interactive Calendar + Sticky Circuit Preview */}
      <section className="border-b border-[#081F48]/14 bg-[#F2F4F8] text-[#081F48]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 md:py-20">
          <div className="flex flex-col justify-between gap-4 border-b border-[#081F48]/15 pb-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E73B24]">
                Concept Schedule
              </p>
              <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
                Four Reference Rounds
              </h2>
            </div>
            <span className="font-mono-data text-xs text-[#4A5568]">
              HOVER OR SELECT ROUND TO INSPECT CIRCUIT
            </span>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Round List */}
            <div className="divide-y divide-[#081F48]/14 border-b border-[#081F48]/14 lg:col-span-7">
              {RACE_CALENDAR.map((round) => {
                const selected = round.slug === activeRace.slug;
                return (
                  <div
                    key={round.slug}
                    onMouseEnter={() => setActiveSlug(round.slug)}
                    className={`transition-colors ${
                      selected ? 'bg-white px-5' : 'px-2 hover:bg-white/60'
                    }`}
                  >
                    <div className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center">
                      <button
                        type="button"
                        onClick={() => setActiveSlug(round.slug)}
                        className="cursor-pointer text-left flex-1"
                      >
                        <div className="flex items-center gap-3 font-mono-data text-xs">
                          <span className="font-semibold text-[#E73B24]">{round.round}</span>
                          <span className="text-[#4A5568]">{round.country}</span>
                        </div>
                        <h3 className="mt-1.5 font-display text-3xl font-extrabold uppercase text-[#081F48]">
                          {round.grandPrix}
                        </h3>
                        <p className="mt-1 font-mono-data text-xs text-[#4A5568]">
                          {round.circuit} · {round.circuitLengthKm} · {round.laps} Laps
                        </p>
                      </button>

                      <Link
                        to={`/racing/${round.slug}`}
                        className="inline-flex shrink-0 items-center gap-2 border border-[#081F48]/20 px-4 py-2 font-mono-data text-[11px] font-semibold uppercase tracking-wider text-[#081F48] transition-colors hover:border-[#E73B24] hover:bg-[#E73B24] hover:text-[#F2F4F8]"
                      >
                        <span>Weekend Detail</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Sticky Circuit Preview Card */}
            <div className="lg:col-span-5">
              <div className="sticky top-24 border border-[#081F48]/15 bg-[#081F48] p-6 text-[#F2F4F8] sm:p-8">
                <div className="flex items-center justify-between border-b border-[#F2F4F8]/15 pb-3 font-mono-data text-[11px] uppercase tracking-[0.16em]">
                  <span className="text-[#E73B24]">{activeRace.round} · TRACK OUTLINE</span>
                  <span className="text-[#A8B2C1]">{activeRace.status}</span>
                </div>

                <div className="my-6 flex h-56 items-center justify-center border border-[#F2F4F8]/12 bg-[#000000]/55 p-4">
                  <svg
                    viewBox="0 0 400 240"
                    className="h-full w-full"
                    role="img"
                    aria-label={`${activeRace.circuit} schematic outline`}
                  >
                    <path
                      d={activeRace.svgPath}
                      fill="none"
                      stroke="#F2F4F8"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d={activeRace.svgPath}
                      fill="none"
                      stroke="#E73B24"
                      strokeWidth="2"
                      strokeDasharray="10 8"
                    />
                  </svg>
                </div>

                <h3 className="font-display text-3xl font-extrabold uppercase">
                  {activeRace.circuit}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A8B2C1]">
                  {activeRace.summary}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#F2F4F8]/15 pt-4 font-mono-data text-xs">
                  <div>
                    <span className="block text-[10px] text-[#A8B2C1]">DISTANCE</span>
                    <span>{activeRace.circuitLengthKm}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-[#A8B2C1]">RACE LAPS</span>
                    <span>{activeRace.laps} LAPS</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Concept Sample Standings */}
      <section className="bg-[#000000] text-[#F2F4F8]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 md:py-20">
          <div className="flex flex-col justify-between gap-3 border-b border-[#F2F4F8]/14 pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-data text-[11px] uppercase tracking-[0.18em] text-[#E73B24]">
                Concept Sample Table
              </p>
              <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
                Entry Classification Placeholder
              </h2>
            </div>
            <span className="font-mono-data text-[11px] text-[#A8B2C1]">
              NOT LIVE TELEMETRY · FICTIONAL SAMPLE DATA
            </span>
          </div>

          <div className="mt-6 divide-y divide-[#F2F4F8]/12 border-b border-[#F2F4F8]/12">
            {SAMPLE_STANDINGS.map((row) => (
              <div
                key={row.car}
                className="grid grid-cols-4 items-center gap-4 py-4 font-mono-data text-xs sm:text-sm"
              >
                <span className="text-[#E73B24] font-semibold">POS {row.pos}</span>
                <span className="text-[#F2F4F8]">{row.car}</span>
                <span className="font-display text-xl font-bold uppercase text-[#F2F4F8]">
                  {row.driver}
                </span>
                <span className="text-right text-[#A8B2C1]">{row.status}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
