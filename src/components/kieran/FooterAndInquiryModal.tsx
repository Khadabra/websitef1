import { Link, useLocation } from 'react-router-dom';
import { BRAND_META } from '../../data/hyundaiF1Data';
import { useReducedMotion } from '../../hooks/useKieranMotion';

const PRIMARY_LINKS = [
  { label: 'Overview', to: '/' },
  { label: 'The Team', to: '/team' },
  { label: 'Racing', to: '/racing' },
  { label: 'Simulator', to: '/simulator' },
];

const STUDIO_LINKS = [
  { label: '3D Garage', to: '/garage' },
  { label: 'Newsroom', to: '/newsroom' },
  { label: 'Brand Identity', to: '/brand-identity' },
  { label: 'Collection', to: '/collection' },
];

export function FooterAndInquiryModal() {
  const location = useLocation();
  const reduced = useReducedMotion();

  const isRouteActive = (to: string) =>
    to === '/'
      ? location.pathname === '/'
      : location.pathname === to || location.pathname.startsWith(`${to}/`);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <footer
      data-testid="site-footer"
      data-surface-polarity="dark"
      className="border-t border-white/10 bg-[#02060F] text-[#F2F4F8]"
      style={{
        background: 'linear-gradient(180deg, #000000 0%, #030A18 100%)',
      }}
    >
      <div className="mx-auto max-w-[1440px] px-6 pt-16 pb-10 md:px-12 md:pt-24 md:pb-12">
        {/* Top Row: Calm Identity + Unboxed Editorial Navigation */}
        <div className="flex flex-col justify-between gap-12 md:flex-row md:items-start">
          <div className="space-y-3">
            <Link
              to="/"
              aria-label="Hyundai Group Formula 1 Team Home"
              className="inline-flex items-center gap-3 text-[#F2F4F8] transition-opacity hover:opacity-80"
            >
              <img
                src={BRAND_META.logos.hyundaiEmblem}
                alt="Hyundai emblem"
                className="h-4 w-auto object-contain brightness-0 invert"
              />
              <span aria-hidden="true" className="h-3.5 w-px bg-white/25" />
              <span className="font-brand text-xs font-bold tracking-[0.28em] uppercase">
                HYUNDAI F1
              </span>
            </Link>
            <p className="max-w-xs text-xs leading-relaxed text-[#A8B2C1]/80">
              Formula 1 Portfolio Concept · {BRAND_META.location}
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex gap-14 sm:gap-20">
            {[PRIMARY_LINKS, STUDIO_LINKS].map((group, idx) => (
              <ul key={idx} className="m-0 list-none space-y-2.5 p-0">
                {group.map((item) => {
                  const active = isRouteActive(item.to);
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className={`inline-flex items-center gap-2 text-sm transition-colors ${
                          active
                            ? 'font-medium text-[#F2F4F8]'
                            : 'text-[#A8B2C1]/85 hover:text-[#F2F4F8]'
                        }`}
                      >
                        {active && (
                          <span
                            aria-hidden="true"
                            className="h-1 w-1 rounded-full bg-[#E73B24]"
                          />
                        )}
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ))}
          </nav>
        </div>

        {/* Centerpiece Wordmark: Clean, Generous Breathing Room */}
        <div
          aria-hidden="true"
          className="mt-16 select-none overflow-hidden text-center font-display text-[clamp(4.2rem,17.5vw,16.5rem)] leading-[0.82] font-extrabold tracking-[-0.03em] whitespace-nowrap text-[#F2F4F8]/90 uppercase md:mt-20"
        >
          HYUNDAI F1
        </div>

        {/* Bottom Legal Baseline */}
        <div className="mt-10 flex flex-col gap-3 border-t border-white/[0.08] pt-6 md:mt-12 md:flex-row md:items-center md:justify-between">
          <p className="max-w-2xl text-[11px] leading-relaxed text-[#A8B2C1]/60">
            {BRAND_META.disclaimer}
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="self-start font-mono-data text-[11px] tracking-[0.16em] text-[#A8B2C1]/85 uppercase transition-colors hover:text-[#F2F4F8] md:self-auto"
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
