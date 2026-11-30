import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import {
  BRAND_META,
  CAR_ANGLES,
  DRIVERS,
  MERCH_ITEMS,
  NEWS_ARTICLES,
} from '../data/teamData';
import { FirstVisitReveal } from '../components/FirstVisitReveal';
import { LogoBadge } from '../components/LogoBadge';
import { PartnerShowcase } from '../components/PartnerShowcase';

export function HomePage() {
  const [replayKey, setReplayKey] = useState(0);
  const heroCar = CAR_ANGLES[0];
  const sideCar = CAR_ANGLES[1];
  const leadStory = NEWS_ARTICLES[0];
  const secondaryStories = NEWS_ARTICLES.slice(1, 3);

  const handleReplayIntro = () => {
    sessionStorage.removeItem('hf1_intro_revealed_v1');
    setReplayKey((k) => k + 1);
  };

  return (
    <>
      <FirstVisitReveal key={replayKey} />

      {/* 01 / Full-Screen Cinematic Hero */}
      <section className="relative overflow-hidden border-b border-[#F2F4F8]/14 bg-[#000000] text-[#F2F4F8] bg-tech-grid-dark">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 55% at 72% 45%, rgba(8, 31, 72, 0.72) 0%, rgba(0, 0, 0, 0) 70%)',
          }}
        />

        <div className="relative mx-auto flex min-h-[calc(100svh-68px)] max-w-[1440px] flex-col justify-between px-4 py-10 sm:px-8 md:py-14">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F2F4F8]/12 pb-5">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 bg-[#E73B24]" />
              <span className="font-mono-data text-[11px] tracking-[0.2em] uppercase text-[#A8B2C1]">
                {BRAND_META.conceptBadge}
              </span>
            </div>
            <button
              type="button"
              onClick={handleReplayIntro}
              className="inline-flex cursor-pointer items-center gap-2 border border-[#F2F4F8]/20 px-3 py-1.5 font-mono-data text-[10px] tracking-[0.16em] uppercase text-[#A8B2C1] transition-colors hover:border-[#E73B24] hover:text-[#F2F4F8]"
            >
              <Play className="h-3 w-3 text-[#E73B24]" aria-hidden="true" />
              <span>Replay Car Reveal</span>
            </button>
          </div>

          <div className="my-auto grid grid-cols-1 items-center gap-10 py-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono-data text-xs font-semibold tracking-[0.22em] uppercase text-[#E73B24]">
                Hyundai Blue · Core Black · Racing Red
              </p>
              <h1 className="mt-4 font-display text-6xl font-extrabold leading-[0.86] tracking-tight uppercase sm:text-8xl">
                Precision Built <br />
                For The <span className="text-[#E73B24]">Grid</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#A8B2C1]">
                An independent fictional motorsport identity uniting Korean industrial engineering, contemporary livery architecture, and a dedicated multi-page digital experience.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/garage"
                  className="inline-flex h-12 items-center gap-3 bg-[#E73B24] px-6 font-display text-base font-bold tracking-[0.12em] uppercase text-[#F2F4F8] transition-colors hover:bg-[#F2F4F8] hover:text-[#081F48]"
                >
                  <span>Explore The Garage</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/brand-identity"
                  className="inline-flex h-12 items-center gap-2 border border-[#F2F4F8]/25 bg-[#081F48]/40 px-6 font-mono-data text-xs tracking-[0.14em] uppercase text-[#F2F4F8] transition-colors hover:border-[#F2F4F8]"
                >
                  <span>Brand Book</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Studio Car Frame */}
            <div className="lg:col-span-6">
              <div className="border border-[#F2F4F8]/15 bg-[#081F48]/35 p-4 sm:p-6">
                <div className="flex items-center justify-between border-b border-[#F2F4F8]/12 pb-3 font-mono-data text-[10px] tracking-[0.16em] uppercase text-[#A8B2C1]">
                  <span>CHASSIS CONCEPT / 01</span>
                  <span className="text-[#E73B24]">CAR #27 LIVERY</span>
                </div>
                <div className="mt-4 flex items-center justify-center bg-[#F2F4F8] p-6 sm:p-8">
                  <img
                    src={heroCar.image}
                    alt={heroCar.title}
                    className="max-h-[290px] w-auto object-contain"
                  />
                </div>
                <div className="mt-4 flex items-center justify-between gap-4">
                  <span className="text-xs text-[#A8B2C1]">{heroCar.caption}</span>
                  <LogoBadge
                    src={BRAND_META.logos.teamColor}
                    alt="Team lockup"
                    imgClassName="h-12 w-auto"
                    className="shrink-0"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Telemetry Index Bar */}
          <div className="grid grid-cols-2 gap-4 border-t border-[#F2F4F8]/12 pt-5 sm:grid-cols-4">
            <div>
              <p className="font-mono-data text-[10px] tracking-[0.16em] uppercase text-[#A8B2C1]">
                Concept Cars
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-[#F2F4F8]">#27 & #28</p>
            </div>
            <div>
              <p className="font-mono-data text-[10px] tracking-[0.16em] uppercase text-[#A8B2C1]">
                Primary Ground
              </p>
              <p className="mt-1 font-mono-data text-sm font-semibold text-[#F2F4F8]">#081F48</p>
            </div>
            <div>
              <p className="font-mono-data text-[10px] tracking-[0.16em] uppercase text-[#A8B2C1]">
                Concept Partners
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-[#F2F4F8]">06 Marks</p>
            </div>
            <div>
              <p className="font-mono-data text-[10px] tracking-[0.16em] uppercase text-[#A8B2C1]">
                Project Status
              </p>
              <p className="mt-1 font-mono-data text-xs font-semibold text-[#E73B24]">
                FICTIONAL PORTFOLIO
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / Driver Highlights (Light Editorial Surface) */}
      <section className="border-b border-[#081F48]/14 bg-[#F2F4F8] text-[#081F48]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 md:py-24">
          <div className="flex flex-col justify-between gap-6 border-b border-[#081F48]/14 pb-8 md:flex-row md:items-end">
            <div>
              <p className="font-mono-data text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E73B24]">
                02 / Driver Lineup
              </p>
              <h2 className="mt-2 font-display text-4xl font-extrabold leading-[0.9] tracking-tight uppercase sm:text-6xl">
                Two-Car Korean Entry
              </h2>
            </div>
            <Link
              to="/team"
              className="inline-flex items-center gap-2 font-mono-data text-xs font-semibold uppercase tracking-[0.14em] text-[#081F48] underline underline-offset-4 hover:text-[#E73B24]"
            >
              <span>Full Team & Gear</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
            {DRIVERS.map((driver) => (
              <Link
                key={driver.slug}
                to={`/team/${driver.slug}`}
                className="group grid grid-cols-1 border border-[#081F48]/15 bg-white transition-colors hover:border-[#E73B24] sm:grid-cols-12"
              >
                <div className="flex items-end justify-center bg-[#F2F4F8] p-6 pb-0 sm:col-span-5">
                  <img
                    src={driver.portrait}
                    alt={`${driver.name} concept portrait`}
                    className="h-64 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-col justify-between p-6 sm:col-span-7">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono-data text-[11px] tracking-[0.16em] uppercase text-[#4A5568]">
                        {driver.nationality}
                      </span>
                      <img
                        src={driver.numberBadge}
                        alt={`Car number ${driver.number}`}
                        className="h-7 w-auto object-contain"
                      />
                    </div>
                    <h3 className="mt-4 font-display text-3xl font-extrabold uppercase text-[#081F48] group-hover:text-[#E73B24] transition-colors">
                      {driver.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4A5568]">
                      {driver.summary}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#081F48]/12 pt-4 font-mono-data text-[11px] font-semibold uppercase tracking-[0.14em] text-[#081F48]">
                    <span>View Driver Profile</span>
                    <ArrowRight
                      className="h-4 w-4 text-[#E73B24] transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 03 / Garage & Livery Spotlight */}
      <section className="border-b border-[#F2F4F8]/14 bg-[#081F48] text-[#F2F4F8] bg-tech-grid-dark">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 md:py-24">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono-data text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E73B24]">
                03 / The Garage
              </p>
              <h2 className="mt-2 font-display text-4xl font-extrabold leading-[0.9] tracking-tight uppercase sm:text-6xl">
                Aerodynamics &amp; Livery Architecture
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#A8B2C1] sm:text-base">
                Inspect all five livery reference angles alongside an interactive 3D concept hull in The Garage. Every stripe traces structural airflow from front flap to DRS plane.
              </p>
              <Link
                to="/garage"
                className="mt-7 inline-flex h-11 items-center gap-2.5 bg-[#E73B24] px-5 font-display text-sm font-bold tracking-[0.14em] uppercase text-[#F2F4F8] transition-colors hover:bg-[#F2F4F8] hover:text-[#081F48]"
              >
                <span>Open 3D Car Explorer</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="lg:col-span-7">
              <div className="border border-[#F2F4F8]/20 bg-[#F2F4F8] p-6 sm:p-10">
                <img
                  src={sideCar.image}
                  alt={sideCar.title}
                  className="mx-auto w-full max-w-[633px] object-contain"
                />
              </div>
              <div className="mt-3 flex items-center justify-between font-mono-data text-[11px] text-[#A8B2C1]">
                <span>SIDE ELEVATION REFERENCE · CAR #27</span>
                <span>F1-INSPIRED CONCEPT</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04 / Editorial Newsroom Highlights */}
      <section className="border-b border-[#F2F4F8]/14 bg-[#000000] text-[#F2F4F8]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 md:py-24">
          <div className="flex flex-col justify-between gap-4 border-b border-[#F2F4F8]/14 pb-8 md:flex-row md:items-end">
            <div>
              <p className="font-mono-data text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E73B24]">
                05 / Newsroom
              </p>
              <h2 className="mt-2 font-display text-4xl font-extrabold leading-[0.9] tracking-tight uppercase sm:text-6xl">
                Concept Dispatches
              </h2>
            </div>
            <Link
              to="/newsroom"
              className="inline-flex items-center gap-2 font-mono-data text-xs font-semibold uppercase tracking-[0.14em] text-[#F2F4F8] underline underline-offset-4 hover:text-[#E73B24]"
            >
              <span>All Dispatches</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Lead Story */}
            <Link
              to={`/newsroom/${leadStory.slug}`}
              className="group border border-[#F2F4F8]/14 bg-[#081F48]/30 p-6 transition-colors hover:border-[#E73B24] lg:col-span-7"
            >
              <div className="flex h-60 items-center justify-center bg-[#F2F4F8] p-6">
                <img
                  src={leadStory.image}
                  alt={leadStory.title}
                  className="max-h-full w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-6 flex items-center gap-3 font-mono-data text-[11px] uppercase tracking-[0.16em] text-[#A8B2C1]">
                <span className="text-[#E73B24]">{leadStory.category}</span>
                <span>·</span>
                <span>{leadStory.date}</span>
              </div>
              <h3 className="mt-3 font-display text-3xl font-extrabold uppercase leading-tight text-[#F2F4F8] group-hover:text-[#E73B24] transition-colors sm:text-4xl">
                {leadStory.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#A8B2C1]">{leadStory.deck}</p>
            </Link>

            {/* Secondary Dispatches */}
            <div className="flex flex-col divide-y divide-[#F2F4F8]/14 border border-[#F2F4F8]/14 lg:col-span-5">
              {secondaryStories.map((story) => (
                <Link
                  key={story.slug}
                  to={`/newsroom/${story.slug}`}
                  className="group flex flex-1 flex-col justify-between p-6 transition-colors hover:bg-[#081F48]/35"
                >
                  <div>
                    <div className="flex items-center gap-3 font-mono-data text-[10px] uppercase tracking-[0.16em] text-[#A8B2C1]">
                      <span className="text-[#E73B24]">{story.category}</span>
                      <span>·</span>
                      <span>{story.readTime}</span>
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-bold uppercase text-[#F2F4F8] group-hover:text-[#E73B24] transition-colors">
                      {story.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A8B2C1]">{story.deck}</p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 font-mono-data text-[11px] uppercase tracking-[0.14em] text-[#F2F4F8]">
                    <span>Read Story</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#E73B24]" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 05 / Partner Showcase */}
      <PartnerShowcase compact />

      {/* 06 / Collection Teaser */}
      <section className="bg-[#081F48] text-[#F2F4F8]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 md:py-20">
          <div className="flex flex-col justify-between gap-6 border-b border-[#F2F4F8]/15 pb-8 md:flex-row md:items-end">
            <div>
              <p className="font-mono-data text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E73B24]">
                08 / Collection
              </p>
              <h2 className="mt-2 font-display text-4xl font-extrabold leading-[0.9] tracking-tight uppercase sm:text-5xl">
                Paddock Brand Applications
              </h2>
            </div>
            <Link
              to="/collection"
              className="inline-flex items-center gap-2 font-mono-data text-xs font-semibold uppercase tracking-[0.14em] text-[#F2F4F8] underline underline-offset-4 hover:text-[#E73B24]"
            >
              <span>View 7 Concept Items</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {MERCH_ITEMS.slice(0, 4).map((item) => (
              <Link
                key={item.slug}
                to={`/collection/${item.slug}`}
                className="group border border-[#F2F4F8]/15 bg-[#000000]/45 p-4 transition-colors hover:border-[#E73B24]"
              >
                <div className="flex h-40 items-center justify-center bg-[#F2F4F8] p-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="max-h-full w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <p className="mt-3 font-mono-data text-[10px] uppercase tracking-[0.14em] text-[#A8B2C1]">
                  {item.category}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold uppercase text-[#F2F4F8] group-hover:text-[#E73B24]">
                  {item.name}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
