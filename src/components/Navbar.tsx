import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, Volume2, VolumeX, X } from 'lucide-react';
import { BRAND_META, NAV_ROUTES } from '../data/teamData';
import { LogoBadge } from './LogoBadge';
import { useAmbientAudio } from '../hooks/useAmbientAudio';

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string>(NAV_ROUTES[0].id);
  const location = useLocation();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const { enabled: audioEnabled, toggleAudio } = useAmbientAudio();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    const currentRoute = NAV_ROUTES.find(
      (r) => r.path === location.pathname || (r.path !== '/' && location.pathname.startsWith(r.path))
    );
    if (currentRoute) setHoveredId(currentRoute.id);

    closeBtnRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen, location.pathname]);

  const activePreview = NAV_ROUTES.find((r) => r.id === hoveredId) ?? NAV_ROUTES[0];

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#F2F4F8]/12 bg-[#000000]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 sm:px-8">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              aria-label="Hyundai Group Formula 1 Team Home"
              className="inline-flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-[#E73B24]"
            >
              <LogoBadge
                src={BRAND_META.logos.hyundaiEmblem}
                alt="Hyundai concept emblem"
                imgClassName="h-5 w-auto"
              />
              <div className="hidden sm:block">
                <p className="font-display text-lg font-extrabold tracking-wide uppercase leading-none text-[#F2F4F8]">
                  Hyundai Group <span className="text-[#E73B24]">F1</span>
                </p>
                <p className="mt-0.5 font-mono-data text-[10px] tracking-[0.16em] uppercase text-[#A8B2C1]">
                  Concept Platform
                </p>
              </div>
            </Link>
          </div>

          {/* Quick desktop route strip for direct orientation */}
          <nav aria-label="Primary sections" className="hidden lg:flex items-center gap-6">
            {NAV_ROUTES.slice(1, 7).map((item) => {
              const isActive =
                location.pathname === item.path ||
                (item.path !== '/' && location.pathname.startsWith(item.path));
              return (
                <Link
                  key={item.id}
                  to={item.path}
                  className={`font-mono-data text-[11px] tracking-[0.14em] uppercase transition-colors ${
                    isActive
                      ? 'text-[#E73B24] font-semibold'
                      : 'text-[#A8B2C1] hover:text-[#F2F4F8]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleAudio}
              aria-pressed={audioEnabled}
              aria-label={audioEnabled ? 'Mute ambient soundscape' : 'Enable optional ambient soundscape'}
              className={`inline-flex h-10 cursor-pointer items-center gap-2 border px-3 font-mono-data text-[11px] tracking-[0.14em] uppercase transition-colors ${
                audioEnabled
                  ? 'border-[#E73B24] bg-[#E73B24] text-[#F2F4F8]'
                  : 'border-[#F2F4F8]/20 bg-transparent text-[#A8B2C1] hover:border-[#F2F4F8]/50 hover:text-[#F2F4F8]'
              }`}
            >
              {audioEnabled ? (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden md:inline">{audioEnabled ? 'Audio On' : 'Audio Off'}</span>
            </button>

            <button
              ref={triggerRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="immersive-nav-drawer"
              className="inline-flex h-10 cursor-pointer items-center gap-2.5 border border-[#F2F4F8]/25 bg-[#081F48] px-4 font-display text-sm font-bold tracking-[0.14em] uppercase text-[#F2F4F8] transition-colors hover:border-[#E73B24] hover:bg-[#E73B24]"
            >
              <span>Menu</span>
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Immersive Full-Screen Navigation Overlay */}
      {menuOpen && (
        <div
          id="immersive-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Full-screen site navigation"
          className="fixed inset-0 z-[70] flex flex-col bg-[#000000] text-[#F2F4F8]"
        >
          <div className="border-b border-[#F2F4F8]/14 px-4 py-3 sm:px-8">
            <div className="mx-auto flex max-w-[1440px] items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 bg-[#E73B24]" />
                <span className="font-mono-data text-[11px] tracking-[0.18em] uppercase text-[#A8B2C1]">
                  {BRAND_META.teamName} — NAVIGATION
                </span>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  triggerRef.current?.focus();
                }}
                className="inline-flex h-10 cursor-pointer items-center gap-2 border border-[#F2F4F8]/25 px-4 font-mono-data text-xs tracking-[0.14em] uppercase text-[#F2F4F8] transition-colors hover:border-[#E73B24] hover:bg-[#E73B24]"
              >
                <span>Close</span>
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 overflow-y-auto px-4 py-8 sm:px-8 lg:grid-cols-12 lg:gap-12">
            {/* Route Index */}
            <nav aria-label="Full menu routes" className="lg:col-span-7 flex flex-col justify-center">
              <ul className="divide-y divide-[#F2F4F8]/12 border-y border-[#F2F4F8]/12">
                {NAV_ROUTES.map((item) => {
                  const isActive =
                    location.pathname === item.path ||
                    (item.path !== '/' && location.pathname.startsWith(item.path));
                  return (
                    <li key={item.id}>
                      <Link
                        to={item.path}
                        onMouseEnter={() => setHoveredId(item.id)}
                        onFocus={() => setHoveredId(item.id)}
                        className="group flex items-center justify-between py-3.5 sm:py-4 transition-colors"
                      >
                        <div className="flex items-baseline gap-4 sm:gap-6">
                          <span
                            className={`font-mono-data text-xs ${
                              isActive ? 'text-[#E73B24]' : 'text-[#A8B2C1]'
                            }`}
                          >
                            {item.index}
                          </span>
                          <span
                            className={`font-display text-3xl font-extrabold tracking-tight uppercase sm:text-5xl transition-transform duration-200 group-hover:translate-x-2 ${
                              isActive
                                ? 'text-[#E73B24]'
                                : 'text-[#F2F4F8] group-hover:text-[#E73B24]'
                            }`}
                          >
                            {item.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="hidden md:inline font-mono-data text-[11px] text-[#A8B2C1]">
                            {item.subtitle}
                          </span>
                          <ArrowUpRight
                            className="h-5 w-5 text-[#A8B2C1] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#E73B24]"
                            aria-hidden="true"
                          />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Right Visual Preview Panel */}
            <div className="hidden lg:col-span-5 lg:flex flex-col justify-center">
              <div className="border border-[#F2F4F8]/15 bg-[#081F48]/45 p-8">
                <div className="flex items-center justify-between border-b border-[#F2F4F8]/12 pb-3 font-mono-data text-[11px] uppercase tracking-[0.16em] text-[#A8B2C1]">
                  <span>Route Preview · {activePreview.index}</span>
                  <span className="text-[#E73B24]">{activePreview.path}</span>
                </div>
                <div className="mt-6 flex h-72 items-center justify-center bg-[#F2F4F8] p-6">
                  <img
                    src={activePreview.previewImage}
                    alt={activePreview.label}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <h3 className="mt-6 font-display text-3xl font-bold uppercase text-[#F2F4F8]">
                  {activePreview.label}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#A8B2C1]">
                  {activePreview.subtitle}
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-[#F2F4F8]/12 px-4 py-4 sm:px-8">
            <div className="mx-auto flex max-w-[1440px] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between font-mono-data text-[11px] text-[#A8B2C1]">
              <span>{BRAND_META.conceptBadge}</span>
              <span>{BRAND_META.location}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
