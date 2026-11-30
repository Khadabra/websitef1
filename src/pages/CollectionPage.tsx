import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { MERCH_ITEMS, MerchItem } from '../data/teamData';
import { PageHeader } from '../components/PageHeader';

const CATS: Array<'All' | MerchItem['category']> = ['All', 'Headwear', 'Apparel', 'Accessories'];

export function CollectionPage() {
  const [category, setCategory] = useState<'All' | MerchItem['category']>('All');

  const items =
    category === 'All' ? MERCH_ITEMS : MERCH_ITEMS.filter((item) => item.category === category);

  return (
    <>
      <PageHeader
        index="08"
        eyebrow="Collection"
        title="Paddock & Fan Applications"
        description="Seven brand application concepts across headwear, team apparel, and accessories. Displayed purely as non-commercial design studies."
        variant="light"
      />

      <section className="bg-[#F2F4F8] text-[#081F48]">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 md:py-16">
          <div className="flex flex-col justify-between gap-4 border-b border-[#081F48]/14 pb-6 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-2">
              {CATS.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`cursor-pointer border px-4 py-2 font-mono-data text-xs uppercase tracking-[0.14em] transition-colors ${
                      active
                        ? 'border-[#081F48] bg-[#081F48] text-[#F2F4F8]'
                        : 'border-[#081F48]/20 bg-white text-[#081F48] hover:border-[#E73B24]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <span className="font-mono-data text-[11px] uppercase tracking-wider text-[#E73B24]">
              CONCEPT SHOWCASE ONLY · NO CHECKOUT
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Link
                key={item.slug}
                to={`/collection/${item.slug}`}
                className="group flex flex-col justify-between border border-[#081F48]/15 bg-white p-6 transition-colors hover:border-[#E73B24]"
              >
                <div>
                  <div className="flex items-center justify-between font-mono-data text-[10px] uppercase tracking-[0.14em] text-[#4A5568]">
                    <span>{item.category}</span>
                    <span>{item.sku}</span>
                  </div>
                  <div className="mt-4 flex h-56 items-center justify-center bg-[#F2F4F8] p-6">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="max-h-full w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <h2 className="mt-5 font-display text-2xl font-extrabold uppercase text-[#081F48] group-hover:text-[#E73B24] transition-colors">
                    {item.name}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A5568]">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#081F48]/12 pt-4 font-mono-data text-[11px] font-semibold uppercase tracking-wider text-[#081F48]">
                  <span>Inspect Concept Spec</span>
                  <ArrowRight className="h-4 w-4 text-[#E73B24]" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
