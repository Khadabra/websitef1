import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { RACE_CALENDAR } from '../data/teamData';

export function RaceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const race = RACE_CALENDAR.find((r) => r.slug === slug) ?? RACE_CALENDAR[0];

  return (
    <>
      <section className="border-b border-[#F2F4F8]/14 bg-[#081F48] text-[#F2F4F8] bg-tech-grid-dark">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 md:py-16">
          <Link
            to="/racing"
            className="inline-flex items-center gap-2 font-mono-data text-xs uppercase tracking-[0.14em] text-[#A8B2C1] hover:text-[#E73B24]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Season Calendar</span>
          </Link>

          <div className="mt-8 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-mono-data text-xs font-semibold uppercase tracking-[0.2em] text-[#E73B24]">
                {race.round} · {race.country} · {race.dateWindow}
              </p>
              <h1 className="mt-3 font-display text-5xl font-extrabold leading-[0.88] uppercase sm:text-7xl">
                {race.grandPrix}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#A8B2C1]">
                {race.summary}
              </p>
            </div>

            <div className="border border-[#F2F4F8]/15 bg-[#000000]/65 p-6 lg:col-span-5">
              <svg
                viewBox="0 0 400 240"
                className="h-52 w-full"
                role="img"
                aria-label={`${race.circuit} schematic`}
              >
                <path
                  d={race.svgPath}
                  fill="none"
                  stroke="#F2F4F8"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={race.svgPath}
                  fill="none"
                  stroke="#E73B24"
                  strokeWidth="2"
                  strokeDasharray="10 8"
                />
              </svg>
              <p className="mt-3 text-center font-mono-data text-xs uppercase tracking-wider text-[#A8B2C1]">
                {race.circuit} · Concept Schematic
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F2F4F8] text-[#081F48]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 md:py-20">
          <h2 className="font-display text-3xl font-extrabold uppercase">
            Sample Weekend Schedule
          </h2>
          <p className="mt-2 font-mono-data text-xs text-[#4A5568]">
            Fictional concept timetable for layout demonstration only.
          </p>

          <div className="mt-8 divide-y divide-[#081F48]/14 border-y border-[#081F48]/14 bg-white">
            {race.schedule.map((slot) => (
              <div
                key={slot.session}
                className="grid grid-cols-1 gap-2 px-6 py-5 sm:grid-cols-3 sm:items-center"
              >
                <span className="font-mono-data text-xs font-semibold uppercase text-[#E73B24]">
                  {slot.day}
                </span>
                <span className="font-display text-2xl font-bold uppercase text-[#081F48]">
                  {slot.session}
                </span>
                <span className="font-mono-data text-xs text-[#4A5568] sm:text-right">
                  {slot.timeLocal}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
