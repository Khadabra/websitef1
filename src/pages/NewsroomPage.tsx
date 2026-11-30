import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { NEWS_ARTICLES, NewsArticle } from '../data/teamData';
import { PageHeader } from '../components/PageHeader';

const CATEGORIES: Array<'All' | NewsArticle['category']> = [
  'All',
  'Livery',
  'Drivers',
  'Engineering',
  'Team',
];

export function NewsroomPage() {
  const [filter, setFilter] = useState<'All' | NewsArticle['category']>('All');

  const items =
    filter === 'All' ? NEWS_ARTICLES : NEWS_ARTICLES.filter((a) => a.category === filter);

  return (
    <>
      <PageHeader
        index="05"
        eyebrow="Newsroom"
        title="Editorial Dispatches & Notes"
        description="Long-form design and engineering notes documenting how the fictional Hyundai Group Formula 1 concept holds together."
        variant="light"
      />

      <section className="bg-white text-[#081F48]">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 md:py-16">
          {/* Category Filter */}
          <div className="flex flex-wrap items-center gap-2 border-b border-[#081F48]/14 pb-6">
            {CATEGORIES.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`cursor-pointer border px-4 py-2 font-mono-data text-xs uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? 'border-[#081F48] bg-[#081F48] text-[#F2F4F8]'
                      : 'border-[#081F48]/20 bg-transparent text-[#081F48] hover:border-[#E73B24]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Editorial Articles List */}
          <div className="divide-y divide-[#081F48]/14">
            {items.map((article, idx) => (
              <Link
                key={article.slug}
                to={`/newsroom/${article.slug}`}
                className="group grid grid-cols-1 gap-8 py-10 lg:grid-cols-12 lg:items-center"
              >
                <div
                  className={`flex h-60 items-center justify-center border border-[#081F48]/12 bg-[#F2F4F8] p-6 ${
                    idx % 2 === 1 ? 'lg:order-2 lg:col-span-5' : 'lg:col-span-5'
                  }`}
                >
                  <img
                    src={article.image}
                    alt={article.title}
                    className="max-h-full w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>

                <div className={idx % 2 === 1 ? 'lg:order-1 lg:col-span-7' : 'lg:col-span-7'}>
                  <div className="flex items-center gap-3 font-mono-data text-xs uppercase tracking-[0.14em]">
                    <span className="text-[#E73B24] font-semibold">{article.category}</span>
                    <span className="text-[#4A5568]">·</span>
                    <span className="text-[#4A5568]">{article.date}</span>
                    <span className="text-[#4A5568]">·</span>
                    <span className="text-[#4A5568]">{article.readTime}</span>
                  </div>
                  <h2 className="mt-3 font-display text-3xl font-extrabold uppercase leading-tight text-[#081F48] group-hover:text-[#E73B24] transition-colors sm:text-5xl">
                    {article.title}
                  </h2>
                  <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#4A5568]">
                    {article.deck}
                  </p>
                  <span className="mt-6 inline-flex items-center gap-2 font-mono-data text-xs font-semibold uppercase tracking-[0.14em] text-[#081F48]">
                    <span>Read Editorial</span>
                    <ArrowRight
                      className="h-4 w-4 text-[#E73B24] transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
