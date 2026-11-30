import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { MERCH_ITEMS } from '../data/teamData';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const item = MERCH_ITEMS.find((m) => m.slug === slug) ?? MERCH_ITEMS[0];

  return (
    <section className="bg-[#F2F4F8] text-[#081F48]">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 md:py-20">
        <Link
          to="/collection"
          className="inline-flex items-center gap-2 font-mono-data text-xs uppercase tracking-[0.14em] text-[#4A5568] hover:text-[#E73B24]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Collection</span>
        </Link>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="flex h-96 items-center justify-center border border-[#081F48]/15 bg-white p-10 lg:col-span-6">
            <img
              src={item.image}
              alt={item.name}
              className="max-h-full w-auto object-contain"
            />
          </div>

          <div className="lg:col-span-6">
            <p className="font-mono-data text-xs font-semibold uppercase tracking-[0.18em] text-[#E73B24]">
              {item.category} · {item.sku}
            </p>
            <h1 className="mt-2 font-display text-5xl font-extrabold uppercase sm:text-6xl">
              {item.name}
            </h1>
            <p className="mt-2 font-mono-data text-xs uppercase tracking-wider text-[#4A5568]">
              {item.edition} — {item.materials}
            </p>

            <p className="mt-6 text-base leading-relaxed text-[#4A5568]">{item.description}</p>

            <ul className="mt-6 divide-y divide-[#081F48]/12 border-y border-[#081F48]/12 bg-white px-5">
              {item.details.map((d) => (
                <li key={d} className="py-3.5 font-mono-data text-xs text-[#081F48]">
                  {d}
                </li>
              ))}
            </ul>

            <div className="mt-8 border-l-4 border-[#E73B24] bg-[#081F48] p-5 text-[#F2F4F8]">
              <p className="font-mono-data text-xs font-semibold uppercase tracking-[0.14em] text-[#E73B24]">
                Non-Commercial Portfolio Concept
              </p>
              <p className="mt-1.5 text-sm text-[#A8B2C1]">
                This item is presented strictly as a visual brand application study. No checkout, pricing, or commercial store is active.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
