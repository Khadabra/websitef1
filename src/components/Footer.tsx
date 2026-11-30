import { Link } from 'react-router-dom';
import { BRAND_META, NAV_ROUTES, PARTNERS } from '../data/teamData';
import { LogoBadge } from './LogoBadge';

export function Footer() {
  return (
    <footer className="border-t border-[#F2F4F8]/15 bg-[#000000] text-[#F2F4F8]">
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 md:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <LogoBadge
              src={BRAND_META.logos.teamColor}
              alt="Hyundai Group Formula 1 Team Concept Lockup"
              imgClassName="h-24 w-auto"
            />
            <p className="mt-6 max-w-md text-sm leading-relaxed text-[#A8B2C1]">
              {BRAND_META.disclaimer}
            </p>
            <p className="mt-4 font-mono-data text-[11px] tracking-[0.16em] uppercase text-[#E73B24]">
              {BRAND_META.conceptBadge} · {BRAND_META.location}
            </p>
          </div>

          <div className="lg:col-span-4">
            <h3 className="font-mono-data text-[11px] tracking-[0.18em] uppercase text-[#A8B2C1]">
              Platform Routes
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-y-2.5 gap-x-6">
              {NAV_ROUTES.map((route) => (
                <li key={route.id}>
                  <Link
                    to={route.path}
                    className="inline-flex items-baseline gap-2 text-sm text-[#F2F4F8] transition-colors hover:text-[#E73B24]"
                  >
                    <span className="font-mono-data text-[10px] text-[#A8B2C1]">{route.index}</span>
                    <span>{route.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-mono-data text-[11px] tracking-[0.18em] uppercase text-[#A8B2C1]">
              Concept Partners
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {PARTNERS.map((partner) => (
                <Link
                  key={partner.id}
                  to="/partners"
                  className="flex h-12 items-center justify-center border border-[#F2F4F8]/12 bg-[#F2F4F8] px-3 py-2 transition-opacity hover:opacity-90"
                >
                  <img
                    src={partner.logo}
                    alt={`${partner.name} concept mark`}
                    className="max-h-7 w-auto object-contain"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-[#F2F4F8]/12 pt-6 sm:flex-row sm:items-center sm:justify-between font-mono-data text-[11px] text-[#A8B2C1]">
          <span>HYUNDAI GROUP FORMULA 1 TEAM — PORTFOLIO CONCEPT</span>
          <span>COLORS: #081F48 · #000000 · #E73B24 · #F2F4F8</span>
        </div>
      </div>
    </footer>
  );
}
