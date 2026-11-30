import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { PageShell } from './components/PageShell';
import { HomePage } from './pages/HomePage';
import { TeamPage } from './pages/TeamPage';
import { DriverDetailPage } from './pages/DriverDetailPage';
import { GaragePage } from './pages/GaragePage';
import { RacingPage } from './pages/RacingPage';
import { RaceDetailPage } from './pages/RaceDetailPage';
import { NewsroomPage } from './pages/NewsroomPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { BrandIdentityPage } from './pages/BrandIdentityPage';
import { PartnersPage } from './pages/PartnersPage';
import { CollectionPage } from './pages/CollectionPage';
import { ProductDetailPage } from './pages/ProductDetailPage';

function NotFoundPage() {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center bg-[#000000] px-4 text-center text-[#F2F4F8]">
      <p className="font-mono-data text-xs uppercase tracking-[0.2em] text-[#E73B24]">404 / Route Not Found</p>
      <h1 className="mt-3 font-display text-6xl font-extrabold uppercase">Off Track</h1>
      <Link
        to="/"
        className="mt-6 border border-[#F2F4F8]/25 bg-[#081F48] px-5 py-2.5 font-mono-data text-xs uppercase tracking-widest text-[#F2F4F8] hover:border-[#E73B24] hover:bg-[#E73B24]"
      >
        Return Home
      </Link>
    </section>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <PageShell>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/team/:slug" element={<DriverDetailPage />} />
          <Route path="/garage" element={<GaragePage />} />
          <Route path="/racing" element={<RacingPage />} />
          <Route path="/racing/:slug" element={<RaceDetailPage />} />
          <Route path="/newsroom" element={<NewsroomPage />} />
          <Route path="/newsroom/:slug" element={<ArticleDetailPage />} />
          <Route path="/brand-identity" element={<BrandIdentityPage />} />
          <Route path="/partners" element={<PartnersPage />} />
          <Route path="/collection" element={<CollectionPage />} />
          <Route path="/collection/:slug" element={<ProductDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </PageShell>
    </BrowserRouter>
  );
}

export default App;
