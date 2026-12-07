import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Slant as Hamburger } from 'hamburger-react';
import { motion } from 'motion/react';
import { ArrowRight, Shirt, X } from 'lucide-react';
import { BRAND_META } from '../../data/hyundaiF1Data';
import { useReducedMotion } from '../../hooks/useKieranMotion';
import { ThrottleDynoDeck } from './ThrottleDynoDeck';

const PRIMARY_MENU = [
  { id: 'home', index: '01', label: 'Overview', path: '/' },
  { id: 'team', index: '02', label: 'The Team', path: '/team' },
  { id: 'garage', index: '03', label: '3D Garage', path: '/garage' },
  { id: 'racing', index: '04', label: 'Racing', path: '/racing' },
  { id: 'collection', index: '05', label: 'Collection', path: '/collection' },
];

const SECONDARY_LINKS = [
  { id: 'newsroom', label: 'Newsroom', path: '/newsroom' },
  { id: 'identity', label: 'Brand Identity', path: '/brand-identity' },
  { id: 'partners', label: 'Partners', path: '/partners' },
];

export function HeaderAndDrawer({
  navTheme,
  onPauseSmoothScroll,
}: {
  navTheme: 'dark' | 'light';
  onPauseSmoothScroll: (paused: boolean) => void;
}) {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  const isLight = navTheme === 'light';
  const transparentTop = !scrolled && !isLight;

  const isPathMatch = (path: string) =>
    path === '/'
      ? location.pathname === '/'
      : location.pathname === path || location.pathname.startsWith(`${path}/`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    onPauseSmoothScroll(open);
    if (!open) return;

    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        const btn = triggerRef.current?.querySelector<HTMLElement>('[role="button"]');
        btn?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onPauseSmoothScroll]);

  const pillClasses = isLight
    ? 'border-[#081F48]/16 bg-[#081F48]/8 text-[#081F48] hover:border-[#E73B24] hover:bg-[#E73B24] hover:text-[#000000]'
    : 'border-[#F2F4F8]/14 bg-[#0D1E3A]/70 text-[#F2F4F8] backdrop-blur-md hover:border-[#E73B24] hover:bg-[#E73B24] hover:text-[#000000]';

  return (
    <>
      <header
        data-testid="site-header"
        data-nav-theme={navTheme}
        className={`fixed top-0 right-0 left-0 z-40 transition-all duration-300 ${
          isLight
            ? 'border-b border-[#081F48]/12 bg-[#F2F4F8]/92 text-[#081F48] backdrop-blur-md'
            : transparentTop
              ? 'border-b border-transparent bg-gradient-to-b from-[#000000]/75 via-[#000000]/30 to-transparent text-[#F2F4F8]'
              : 'border-b border-[#F2F4F8]/10 bg-[#020A1A]/86 text-[#F2F4F8] backdrop-blur-md'
        }`}
      >
        <div className="relative mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 md:px-10">
          {/* Left: Minimal Unboxed Hamburger Trigger */}
          <div ref={triggerRef} data-testid="menu-toggle" className="relative z-10 flex items-center">
            <Hamburger
              toggled={open}
              toggle={setOpen}
              size={20}
              distance="sm"
              direction="right"
              hideOutline={false}
              rounded={false}
              color={isLight ? '#081F48' : '#F2F4F8'}
              label={open ? 'Close navigation menu' : 'Open navigation menu'}
            />
          </div>

          {/* Center: Balanced Crest Lockup (Aston-Inspired Centered Brand Stack) */}
          <Link
            to="/"
            aria-label="Hyundai Formula 1 Team Home"
            className="group absolute left-1/2 flex -translate-x-1/2 flex-col items-center justify-center text-center whitespace-nowrap"
          >
            <div className="flex items-center gap-3">
              <img
                src={BRAND_META.logos.hyundaiEmblem}
                alt="Hyundai emblem"
                className={`h-[17px] w-auto object-contain transition-transform duration-300 group-hover:scale-105 sm:h-5 ${
                  isLight ? '' : 'brightness-0 invert'
                }`}
              />
              <span
                aria-hidden="true"
                className={`h-4 w-px transition-colors ${
                  isLight ? 'bg-[#081F48]/30' : 'bg-[#F2F4F8]/35'
                }`}
              />
              <span className="font-brand text-[14px] font-bold tracking-[0.28em] uppercase sm:text-[16px]">
                HYUNDAI
              </span>
            </div>
            <span
              className={`mt-0.5 font-tech text-[9px] font-semibold tracking-[0.34em] uppercase transition-colors ${
                isLight ? 'text-[#4A5568]' : 'text-[#A8B2C1] group-hover:text-[#F2F4F8]'
              }`}
            >
              FORMULA ONE CONCEPT
            </span>
          </Link>

          {/* Right: Two Sleek Frosted Action Pills */}
          <div className="relative z-10 flex items-center gap-2.5">
            <Link
              to="/garage"
              className={`hidden min-h-[40px] items-center gap-2 rounded-full border px-4 font-mono-data text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors sm:inline-flex ${pillClasses}`}
            >
              <span>3D GARAGE</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <Link
              to="/collection"
              aria-label="Shop Kit, open the collection"
              title="Shop Kit"
              className={`group relative inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border font-mono-data text-[11px] font-semibold tracking-[0.14em] uppercase transition-[width,background-color,border-color,color,padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:w-[132px] hover:justify-start hover:gap-2 hover:pl-3.5 focus-visible:w-[132px] focus-visible:justify-start focus-visible:gap-2 focus-visible:pl-3.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E73B24] ${pillClasses}`}
            >
              <motion.span
                aria-hidden="true"
                animate={reduced ? undefined : { y: [0, -1.5, 0] }}
                transition={reduced ? undefined : { duration: 2.8, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
                whileHover={reduced ? undefined : { rotateY: 18, rotateX: -10, scale: 1.12 }}
                className="relative z-10 inline-flex shrink-0 [transform-style:preserve-3d]"
              >
                <Shirt className="h-[18px] w-[18px] stroke-[1.7]" />
              </motion.span>
              <span
                aria-hidden="true"
                className="relative z-10 max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-[max-width,opacity] duration-300 group-hover:max-w-[76px] group-hover:opacity-100 group-focus-visible:max-w-[76px] group-focus-visible:opacity-100"
              >
                SHOP KIT
              </span>
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={reduced ? { opacity: 0 } : { opacity: [0, 0.75, 0], x: ['-160%', '180%'] }}
                transition={reduced ? undefined : { duration: 1.1, delay: 0.8, repeat: Infinity, repeatDelay: 4.5, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-y-0 left-0 z-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
              />
            </Link>
          </div>
        </div>
      </header>

      {/* Full-Screen Clean Drawer (Triggered by Left Hamburger on All Devices) */}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Full-screen site navigation"
        data-testid="nav-drawer"
        aria-hidden={!open}
        initial={false}
        animate={
          open
            ? {
                opacity: 1,
                clipPath: 'inset(0% 0% 0% 0%)',
                pointerEvents: 'auto' as const,
              }
            : {
                opacity: 0,
                clipPath: reduced ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)',
                pointerEvents: 'none' as const,
              }
        }
        transition={
          reduced ? { duration: 0 } : { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
        }
        className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#030D21] text-[#F2F4F8]"
      >
        {/* Drawer Top Bar Matching Outer Symmetry */}
        <div className="relative mx-auto flex h-[72px] w-full max-w-[1440px] shrink-0 items-center justify-between border-b border-[#F2F4F8]/12 px-5 md:px-10">
          <button
            ref={closeRef}
            type="button"
            data-testid="drawer-close"
            aria-label="Close navigation drawer"
            onClick={() => {
              setOpen(false);
              const btn = triggerRef.current?.querySelector<HTMLElement>('[role="button"]');
              btn?.focus();
            }}
            className="inline-flex h-11 min-w-[44px] items-center gap-2 font-mono-data text-xs font-semibold tracking-[0.16em] uppercase text-[#F2F4F8] transition-colors hover:text-[#E73B24]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Close</span>
          </button>

          <div className="flex items-center gap-3">
            <img
              src={BRAND_META.logos.hyundaiEmblem}
              alt=""
              aria-hidden="true"
              className="h-4 w-auto object-contain brightness-0 invert"
            />
            <span className="h-3.5 w-px bg-[#F2F4F8]/30" aria-hidden="true" />
            <span className="font-brand text-xs font-bold tracking-[0.24em] uppercase">
              HYUNDAI <span className="text-[#E73B24]">/</span> F1
            </span>
          </div>

          <span className="hidden font-mono-data text-[10px] tracking-[0.2em] uppercase text-[#A8B2C1] sm:inline">
            ESC TO EXIT
          </span>
        </div>

        {/* Clean Two-Column Index (Zero Mismatched Photos) */}
        <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center gap-12 px-6 py-10 md:px-10 lg:grid-cols-12">
          {/* Primary Routes */}
          <nav aria-label="Primary site directory" className="space-y-2 lg:col-span-7">
            {PRIMARY_MENU.map((item, idx) => {
              const active = isPathMatch(item.path);
              return (
                <motion.div
                  key={item.id}
                  initial={false}
                  animate={
                    open
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: reduced ? 0 : 16 }
                  }
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { duration: 0.32, delay: open ? 0.05 + idx * 0.035 : 0 }
                  }
                >
                  <Link
                    to={item.path}
                    onClick={() => setOpen(false)}
                    className="group flex min-h-[58px] items-center justify-between border-b border-[#F2F4F8]/10 py-3"
                  >
                    <div className="flex items-baseline gap-5">
                      <span className="font-mono-data text-xs text-[#A8B2C1] tabular-nums">
                        {item.index}
                      </span>
                      <span
                        className={`font-display text-4xl font-extrabold tracking-tight uppercase transition-transform duration-300 group-hover:translate-x-2 sm:text-5xl md:text-6xl ${
                          active
                            ? 'text-[#F2F4F8]'
                            : 'text-[#A8B2C1] group-hover:text-[#F2F4F8]'
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>

                    <span
                      className={`h-[2px] transition-all duration-300 ${
                        active
                          ? 'w-8 bg-[#E73B24]'
                          : 'w-0 bg-[#E73B24] group-hover:w-8'
                      }`}
                      aria-hidden="true"
                    />
                  </Link>
                </motion.div>
              );
            })}
          </nav>

          {/* Secondary Archive & Lab Controls */}
          <div className="flex flex-col justify-between space-y-10 border-t border-[#F2F4F8]/12 pt-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
            <div>
              <p className="font-mono-data text-[11px] font-semibold tracking-[0.2em] uppercase text-[#A8B2C1]">
                Archive &amp; Documentation
              </p>
              <div className="mt-4 flex flex-col gap-2">
                {SECONDARY_LINKS.map((sub) => (
                  <Link
                    key={sub.id}
                    to={sub.path}
                    onClick={() => setOpen(false)}
                    className={`inline-flex min-h-[44px] items-center justify-between font-brand text-lg font-semibold uppercase tracking-[0.08em] transition-colors ${
                      isPathMatch(sub.path)
                        ? 'text-[#F2F4F8]'
                        : 'text-[#A8B2C1] hover:text-[#F2F4F8]'
                    }`}
                  >
                    <span>{sub.label}</span>
                    <ArrowRight className="h-4 w-4 text-[#E73B24]" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-[#F2F4F8]/12 pt-6">
              <ThrottleDynoDeck active={open} />
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}
