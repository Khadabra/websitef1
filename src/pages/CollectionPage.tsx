import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookmarkCheck, Plus } from 'lucide-react';
import { MERCH_ITEMS, MerchItem } from '../data/hyundaiF1Data';
import { PageHeader } from '../components/kieran/SharedUI';

const CATEGORIES: ('All' | MerchItem['category'])[] = ['All', 'Headwear', 'Apparel', 'Accessories'];

export function CollectionPage() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | MerchItem['category']>('All');
  const [query, setQuery] = useState('');
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MERCH_ITEMS.filter((item) => {
      const catOk = selectedCategory === 'All' || item.category === selectedCategory;
      const queryOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.materials.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [selectedCategory, query]);

  const toggleSaved = (slug: string) => {
    setSavedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  return (
    <div className="bg-[#000000] text-[#F2F4F8]">
      <PageHeader
        index="08"
        eyebrow="Merch Shop · Portfolio Showcase"
        title="Paddock Store &amp; Official Kit Study"
        description="Seven team apparel, headwear, and accessory studies accessible directly from the Hamburger Menu. Presented strictly as a non-commercial portfolio showcase with zero fake checkout."
      />

      <section
        data-surface-polarity="dark"
        className="mx-auto max-w-[1440px] px-5 py-16 md:px-10"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[#F2F4F8]/14 pb-6 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter merchandise category">
            {CATEGORIES.map((category) => {
              const active = category === selectedCategory;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-[44px] px-5 font-mono-data text-xs uppercase transition-colors ${
                    active
                      ? 'bg-[#E73B24] font-bold text-[#000000]'
                      : 'border border-[#F2F4F8]/20 bg-[#081F48]/40 text-[#F2F4F8] hover:border-[#E73B24]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex min-h-[44px] items-center gap-2 border border-[#F2F4F8]/18 bg-[#081F48] px-4 font-mono-data text-xs uppercase text-[#F2F4F8] tabular-nums">
              <BookmarkCheck className="h-4 w-4 text-[#E73B24]" aria-hidden="true" />
              <span>Kit Shortlist: {savedSlugs.length}</span>
            </span>

            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search paddock merchandise"
              placeholder="Search cap, jacket, flask..."
              className="min-h-[44px] border border-[#F2F4F8]/25 bg-[#081F48]/35 px-4 font-mono-data text-xs text-[#F2F4F8] placeholder:text-[#A8B2C1]"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-[#F2F4F8]/14 bg-[#081F48]/55 px-5 py-3">
          <p className="font-mono-data text-xs text-[#A8B2C1]">
            PORTFOLIO SHOWCASE ONLY: Items demonstrate brand applications on merchandise and are not for commercial sale.
          </p>
          {savedSlugs.length > 0 && (
            <button
              type="button"
              onClick={() => setSavedSlugs([])}
              className="font-mono-data text-[11px] uppercase tracking-[0.12em] text-[#E73B24] underline underline-offset-4 hover:text-[#F2F4F8]"
            >
              Clear Shortlist
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="mt-10 border border-[#F2F4F8]/14 bg-[#081F48]/40 p-10 text-center">
            <p className="font-display text-2xl font-bold uppercase text-[#F2F4F8]">
              No Merchandise Matches Current Filter
            </p>
            <p className="mt-2 text-sm text-[#A8B2C1]">
              Reset the category or search input to display all seven team kit items.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setQuery('');
              }}
              className="mt-5 inline-flex min-h-[44px] items-center bg-[#E73B24] px-6 font-display text-sm font-bold uppercase text-[#000000]"
            >
              Reset Shop Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => {
              const isSaved = savedSlugs.includes(item.slug);
              return (
                <div
                  key={item.slug}
                  className="group flex flex-col justify-between border border-[#F2F4F8]/14 bg-[#081F48]/35 p-5 transition-colors hover:border-[#E73B24]"
                >
                  <div>
                    <Link
                      to={`/collection/${item.slug}`}
                      className="flex aspect-square items-center justify-center bg-[#000000]/75 p-4"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="max-h-full w-auto object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.9)] transition-transform duration-500 group-hover:scale-105"
                      />
                    </Link>
                    <div className="mt-4 flex items-center justify-between gap-2">
                      <span className="font-mono-data text-[10px] uppercase tracking-[0.12em] text-[#A8B2C1]">
                        {item.category} · {item.sku}
                      </span>
                      <span className="bg-[#000000] px-2 py-0.5 font-mono-data text-[10px] uppercase text-[#F2F4F8]">
                        Concept Kit
                      </span>
                    </div>
                    <h2 className="mt-2 font-display text-2xl font-bold uppercase text-[#F2F4F8]">
                      <Link to={`/collection/${item.slug}`} className="hover:text-[#E73B24]">
                        {item.name}
                      </Link>
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#A8B2C1]">{item.description}</p>
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-[#F2F4F8]/12 pt-4">
                    <button
                      type="button"
                      onClick={() => toggleSaved(item.slug)}
                      aria-pressed={isSaved}
                      className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 font-mono-data text-xs font-semibold uppercase transition-colors ${
                        isSaved
                          ? 'bg-[#E73B24] text-[#000000]'
                          : 'border border-[#F2F4F8]/25 bg-[#000000]/45 text-[#F2F4F8] hover:border-[#E73B24]'
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>In Kit</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Save Kit</span>
                        </>
                      )}
                    </button>

                    <Link
                      to={`/collection/${item.slug}`}
                      aria-label={`Inspect ${item.name}`}
                      className="inline-flex h-11 w-11 items-center justify-center border border-[#F2F4F8]/25 text-[#F2F4F8] hover:border-[#E73B24] hover:text-[#E73B24]"
                    >
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
