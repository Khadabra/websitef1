import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { MERCH_ITEMS } from '../data/hyundaiF1Data';
import { MediaFrame, PageHeader } from '../components/kieran/SharedUI';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const item = MERCH_ITEMS.find((m) => m.slug === slug);

  if (!item) {
    return (
      <div className="min-h-[70vh] bg-[#000000] px-5 pt-32 pb-24 text-[#F2F4F8] md:px-10">
        <div className="mx-auto max-w-2xl border border-[#F2F4F8]/18 bg-[#081F48] p-8">
          <p className="font-mono-data text-xs uppercase tracking-[0.16em] text-[#A8B2C1]">
            Concept Item Not Found
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold uppercase">
            Collection Study Unavailable
          </h1>
          <Link
            to="/collection"
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 bg-[#E73B24] px-5 font-display text-sm font-bold uppercase text-[#000000]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Collection</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F2F4F8] text-[#081F48]">
      <PageHeader
        index={item.category.toUpperCase()}
        eyebrow={`${item.sku} · Concept Showcase Only`}
        title={item.name}
        description={item.description}
      />

      <section
        data-surface-polarity="light"
        className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-5 py-16 md:px-10 lg:grid-cols-12"
      >
        <div className="border border-[#081F48]/14 bg-white p-8 lg:col-span-6">
          <div className="aspect-square bg-[#F2F4F8] p-6">
            <MediaFrame src={item.image} alt={item.name} contain className="h-full w-full" />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div className="border border-[#081F48]/14 bg-white p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-data text-xs uppercase tracking-[0.14em] text-[#4A5568]">
                {item.edition}
              </span>
              <span className="bg-[#081F48] px-3 py-1 font-mono-data text-[10px] font-bold uppercase tracking-[0.12em] text-[#F2F4F8]">
                Portfolio Concept · Not For Sale
              </span>
            </div>

            <dl className="mt-6 space-y-4 border-t border-[#081F48]/12 pt-5">
              <div>
                <dt className="font-mono-data text-[11px] uppercase tracking-[0.12em] text-[#4A5568]">
                  Concept Reference Code
                </dt>
                <dd className="mt-1 font-mono-data text-sm font-semibold text-[#081F48]">
                  {item.sku}
                </dd>
              </div>
              <div>
                <dt className="font-mono-data text-[11px] uppercase tracking-[0.12em] text-[#4A5568]">
                  Material &amp; Finish Direction
                </dt>
                <dd className="mt-1 text-sm text-[#081F48]">{item.materials}</dd>
              </div>
            </dl>

            <div className="mt-6 border-t border-[#081F48]/12 pt-5">
              <p className="font-mono-data text-[11px] uppercase tracking-[0.12em] text-[#4A5568]">
                Application Details
              </p>
              <ul className="mt-3 space-y-2 text-sm text-[#081F48]">
                {item.details.map((detail) => (
                  <li key={detail} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#E73B24]" aria-hidden="true" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/collection"
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#081F48]/25 bg-white px-5 font-mono-data text-xs font-semibold uppercase text-[#081F48] hover:bg-[#081F48] hover:text-[#F2F4F8]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>All Collection Items</span>
            </Link>
            <Link
              to="/brand-identity"
              className="inline-flex min-h-[44px] items-center gap-2 bg-[#E73B24] px-6 font-display text-sm font-bold uppercase text-[#000000] hover:bg-[#081F48] hover:text-[#F2F4F8]"
            >
              <span>Inspect Color &amp; Marks</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
