import { Component, lazy, ReactNode, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { FooterAndInquiryModal } from './components/kieran/FooterAndInquiryModal';
import { HeaderAndDrawer } from './components/kieran/HeaderAndDrawer';
import { IntroLoader } from './components/kieran/IntroLoader';
import { SponsorCurtainTransition } from './components/kieran/SponsorCurtainTransition';
import { RouteCurtainProvider } from './context/RouteCurtainContext';
import { useReducedMotion, useScrollChoreography, useSmoothScroll } from './hooks/useKieranMotion';
import { HomePage } from './pages/HomePage';

// Code-split all non-home routes so initial landing page never parses unused 3D/subpage bundles
const ArticleDetailPage = lazy(() =>
  import('./pages/ArticleDetailPage').then((m) => ({ default: m.ArticleDetailPage }))
);
const BrandIdentityPage = lazy(() =>
  import('./pages/BrandIdentityPage').then((m) => ({ default: m.BrandIdentityPage }))
);
const CollectionPage = lazy(() =>
  import('./pages/CollectionPage').then((m) => ({ default: m.CollectionPage }))
);
const DriverDetailPage = lazy(() =>
  import('./pages/DriverDetailPage').then((m) => ({ default: m.DriverDetailPage }))
);
const GaragePage = lazy(() =>
  import('./pages/GaragePage').then((m) => ({ default: m.GaragePage }))
);
const NewsroomPage = lazy(() =>
  import('./pages/NewsroomPage').then((m) => ({ default: m.NewsroomPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const PartnersPage = lazy(() =>
  import('./pages/PartnersPage').then((m) => ({ default: m.PartnersPage }))
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const RaceDetailPage = lazy(() =>
  import('./pages/RaceDetailPage').then((m) => ({ default: m.RaceDetailPage }))
);
const RacingPage = lazy(() =>
  import('./pages/RacingPage').then((m) => ({ default: m.RacingPage }))
);
const SimulatorPage = lazy(() =>
  import('./pages/SimulatorPage').then((m) => ({ default: m.SimulatorPage }))
);
const TeamPage = lazy(() =>
  import('./pages/TeamPage').then((m) => ({ default: m.TeamPage }))
);

class AppErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#081F48] p-8 text-[#F2F4F8]">
          <div className="max-w-md border border-[#F2F4F8]/20 bg-[#000000] p-6">
            <p className="font-mono-data text-xs uppercase text-[#E73B24]">Render Recovery</p>
            <h1 className="mt-2 font-display text-3xl font-bold uppercase">View Reloaded</h1>
            <p className="mt-2 text-sm text-[#A8B2C1]">{this.state.error.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 bg-[#E73B24] px-4 py-2 font-display text-sm font-bold uppercase text-[#000000]"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Hyundai Group Formula 1 Team | Fictional Motorsport Identity Concept',
  '/team': 'The Team (#27 & #28) | Hyundai Group Formula 1 Team',
  '/garage': 'The Garage (3D & 5 Livery Views) | Hyundai Group Formula 1 Team',
  '/simulator': 'Track Simulator (Seoul Night Circuit) | Hyundai Group Formula 1 Team',
  '/racing': 'Racing Calendar & Circuit Specs | Hyundai Group Formula 1 Team',
  '/newsroom': 'Newsroom & Livery Dispatches | Hyundai Group Formula 1 Team',
  '/brand-identity': 'Brand Identity & Color System | Hyundai Group Formula 1 Team',
  '/partners': 'Partners & Surface Placements | Hyundai Group Formula 1 Team',
  '/collection': 'Collection (Non-Commercial Showcase) | Hyundai Group Formula 1 Team',
};

function RouteFallback() {
  return <div className="min-h-screen bg-[#020817]" aria-hidden="true" />;
}

function AppShell() {
  const location = useLocation();
  const reduced = useReducedMotion();
  const [navTheme, setNavTheme] = useState<'dark' | 'light'>('dark');
  const [introRolling, setIntroRolling] = useState(!reduced);
  const [belowFoldReady, setBelowFoldReady] = useState(reduced);

  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const { setPaused, resetScrollImmediate } = useSmoothScroll(true, (p) => {
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
    }
  });
  useScrollChoreography(`${location.pathname}:${belowFoldReady ? '1' : '0'}`);

  // Pause Lenis while the intro wheel is rolling so zero extra RAF ticks fight the opening animation
  useEffect(() => {
    setPaused(introRolling);
  }, [introRolling, setPaused]);

  useEffect(() => {
    resetScrollImmediate();
    setNavTheme('dark');

    const baseTitle =
      ROUTE_TITLES[location.pathname] ??
      (location.pathname.startsWith('/team/')
        ? 'Driver Dossier | Hyundai Group Formula 1 Team'
        : location.pathname.startsWith('/racing/')
          ? 'Grand Prix Reference | Hyundai Group Formula 1 Team'
          : location.pathname.startsWith('/newsroom/')
            ? 'Dispatch | Hyundai Group Formula 1 Team'
            : location.pathname.startsWith('/collection/')
              ? 'Collection Study | Hyundai Group Formula 1 Team'
              : 'Hyundai Group Formula 1 Team | Concept Portfolio');

    document.title = baseTitle;
  }, [location.pathname, resetScrollImmediate]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-surface-polarity]'));
    if (!nodes.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const pol = entry.target.getAttribute('data-surface-polarity');
            if (pol === 'dark' || pol === 'light') setNavTheme(pol);
          }
        }
      },
      { rootMargin: '-12% 0px -80% 0px' }
    );
    nodes.forEach((n) => obs.observe(n));
    return () => obs.disconnect();
  }, [location.pathname, belowFoldReady]);

  const handleIntroExitStart = useCallback(() => {
    setIntroRolling(false);
    setBelowFoldReady(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroRolling(false);
    setBelowFoldReady(true);
    resetScrollImmediate();
  }, [resetScrollImmediate]);

  return (
    <div className="min-h-screen bg-[#000000] text-[#F2F4F8] selection:bg-[#E73B24] selection:text-[#000000]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[95] focus:bg-[#E73B24] focus:px-4 focus:py-2 focus:font-mono-data focus:text-xs focus:font-bold focus:text-[#000000]"
      >
        Skip to content
      </a>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] bg-transparent"
      >
        <div
          ref={progressBarRef}
          className="h-full origin-left bg-[#E73B24]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      <IntroLoader
        onExitStart={handleIntroExitStart}
        onComplete={handleIntroComplete}
      />

      <HeaderAndDrawer
        navTheme={navTheme}
        onPauseSmoothScroll={setPaused}
      />

      <main id="main-content" className="min-h-[70vh]">
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  introRolling={introRolling}
                  belowFoldReady={belowFoldReady}
                  onThemeChange={setNavTheme}
                />
              }
            />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/team/:slug" element={<DriverDetailPage />} />
            <Route path="/garage" element={<GaragePage />} />
            <Route path="/racing" element={<RacingPage />} />
            <Route path="/racing/:slug" element={<RaceDetailPage />} />
            <Route
              path="/newsroom"
              element={<NewsroomPage onThemeChange={setNavTheme} />}
            />
            <Route path="/newsroom/:slug" element={<ArticleDetailPage />} />
            <Route path="/brand-identity" element={<BrandIdentityPage />} />
            <Route path="/simulator" element={<SimulatorPage />} />
            <Route path="/partners" element={<PartnersPage />} />
            <Route path="/collection" element={<CollectionPage />} />
            <Route path="/collection/:slug" element={<ProductDetailPage />} />
            <Route path="/merch" element={<CollectionPage />} />
            <Route path="/shop" element={<CollectionPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      <SponsorCurtainTransition />

      <FooterAndInquiryModal />
    </div>
  );
}

export function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <RouteCurtainProvider>
          <AppShell />
        </RouteCurtainProvider>
      </BrowserRouter>
    </AppErrorBoundary>
  );
}

export default App;
