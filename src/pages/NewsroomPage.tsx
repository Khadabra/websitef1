import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, Search, X } from 'lucide-react';
import { NEWS_ARTICLES, NewsArticle } from '../data/hyundaiF1Data';
import { useReducedMotion } from '../hooks/useKieranMotion';
import { MediaFrame } from '../components/kieran/SharedUI';

const CATEGORIES: ('All' | NewsArticle['category'])[] = ['All', 'Engineering', 'Livery', 'Drivers', 'Team'];

const reveal = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

export function NewsroomPage({
  onThemeChange,
}: {
  onThemeChange: (theme: 'dark' | 'light') => void;
}) {
  const reduced = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<'All' | NewsArticle['category']>('All');
  const [query, setQuery] = useState('');
  const lead = NEWS_ARTICLES[0];

  useEffect(() => {
    onThemeChange('dark');
  }, [onThemeChange]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NEWS_ARTICLES.filter((article) => {
      const catOk = selectedCategory === 'All' || article.category === selectedCategory;
      const queryOk =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.deck.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [selectedCategory, query]);

  const archive = filtered.filter((article) => article.slug !== lead?.slug);

  return (
    <div className="bg-[#F2F4F8] text-[#081F48]">
      <section
        data-surface-polarity="dark"
        className="relative overflow-hidden bg-[#081F48] px-5 pt-32 pb-14 text-[#F2F4F8] md:px-10 md:pt-40 md:pb-20"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden opacity-30">
          <div className="absolute -top-40 right-[8%] h-[34rem] w-[34rem] rounded-full border border-white/10" />
          <div className="absolute -top-24 right-[13%] h-[27rem] w-[27rem] rounded-full border border-white/10" />
          <div className="absolute top-1/2 right-[17%] h-px w-[55vw] origin-right rotate-[-19deg] bg-gradient-to-l from-[#E73B24]/80 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-[1440px]">
          <motion.div
            initial={reduced ? false : 'hidden'}
            animate="visible"
            variants={reveal}
            transition={{ duration: reduced ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="grid gap-10 border-b border-white/20 pb-8 md:grid-cols-12 md:items-end md:gap-8 md:pb-12"
          >
            <div className="md:col-span-8">
              <p className="font-mono-data text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A8B2C1] md:text-xs">
                HGF1 / Editorial desk / 2026 concept season
              </p>
              <h1 className="mt-5 max-w-5xl font-display text-6xl leading-[0.82] font-extrabold tracking-[-0.045em] uppercase text-balance sm:text-7xl md:text-8xl lg:text-[7.8rem]">
                Inside the
                <span className="block text-[#E73B24]">thinking</span>
                behind speed.
              </h1>
            </div>
            <div className="md:col-span-4 md:pb-2">
              <div className="flex items-start gap-4">
                <span className="mt-1 h-10 w-[2px] shrink-0 bg-[#E73B24]" aria-hidden="true" />
                <div>
                  <p className="max-w-sm text-sm leading-relaxed text-[#D5DCE7] md:text-base">
                    Design decisions, engineering studies and the people shaping a fictional Hyundai Formula One identity.
                  </p>
                  <p className="mt-5 font-mono-data text-[10px] uppercase tracking-[0.16em] text-[#A8B2C1]">
                    Independent portfolio concept · Not an official team
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 font-mono-data text-[10px] uppercase tracking-[0.16em] text-[#A8B2C1]">
            <span>Dispatches / 04</span>
            <a href="#lead-story" className="group inline-flex min-h-11 items-center gap-2 text-[#F2F4F8] transition-colors hover:text-[#E73B24]">
              Explore the latest <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-y-1" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {lead && (
        <section id="lead-story" data-surface-polarity="light" className="px-5 py-12 md:px-10 md:py-20">
          <div className="mx-auto max-w-[1440px]">
            <motion.div
              initial={reduced ? false : 'hidden'}
              whileInView="visible"
              viewport={{ once: true, amount: 0.16 }}
              variants={reveal}
              transition={{ duration: reduced ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-8 lg:grid-cols-12 lg:gap-10"
            >
              <Link
                to={`/newsroom/${lead.slug}`}
                className="group relative block min-h-[360px] overflow-hidden bg-[#061126] sm:min-h-[480px] lg:col-span-8 lg:min-h-[620px]"
              >
                <MediaFrame
                  src={lead.image}
                  alt={lead.title}
                  className="absolute inset-0 h-full w-full"
                  imgClassName="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.035]"
                  loading="eager"
                  fetchPriority="high"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#020713]/95 via-[#020713]/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-[#F2F4F8] sm:p-9 lg:p-12">
                  <div className="flex items-center gap-3 font-mono-data text-[10px] font-semibold uppercase tracking-[0.16em]">
                    <span className="bg-[#E73B24] px-2.5 py-1 text-black">Lead story</span>
                    <span className="text-white/75">{lead.category}</span>
                    <span className="text-white/45">/</span>
                    <span className="text-white/75">{lead.readTime}</span>
                  </div>
                  <h2 className="mt-4 max-w-4xl font-display text-4xl leading-[0.94] font-extrabold tracking-tight uppercase text-balance sm:text-6xl lg:text-7xl">
                    {lead.title}
                  </h2>
                  <div className="mt-5 flex items-end justify-between gap-6">
                    <p className="max-w-xl text-sm leading-relaxed text-white/78 sm:text-base">{lead.deck}</p>
                    <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/40 transition-all duration-300 group-hover:border-[#E73B24] group-hover:bg-[#E73B24] group-hover:text-black sm:flex">
                      <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:rotate-45" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>

              <aside className="flex flex-col justify-between border-t border-[#081F48]/20 pt-5 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                <div>
                  <p className="font-mono-data text-[10px] font-bold uppercase tracking-[0.18em] text-[#4A5568]">
                    Editor&apos;s note / 01
                  </p>
                  <blockquote className="mt-5 font-editorial text-3xl leading-[1.1] font-medium italic text-[#081F48] sm:text-4xl">
                    “{lead.pullQuote}”
                  </blockquote>
                  <p className="mt-6 max-w-sm text-sm leading-relaxed text-[#4A5568]">
                    A considered livery starts with what the eye needs to read at speed. The details follow the shape, never compete with it.
                  </p>
                </div>
                <div className="mt-10 border-t border-[#081F48]/16 pt-5">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="font-mono-data text-[10px] uppercase tracking-[0.16em] text-[#4A5568]">In this dispatch</p>
                      <p className="mt-2 font-display text-2xl font-bold uppercase">Colour / Form / Clarity</p>
                    </div>
                    <span className="font-mono-data text-5xl leading-none text-[#081F48]/12">01</span>
                  </div>
                  <Link to={`/newsroom/${lead.slug}`} className="group mt-6 inline-flex min-h-11 items-center gap-2 border-b border-[#081F48]/35 pb-1 font-mono-data text-[10px] font-bold uppercase tracking-[0.14em] hover:border-[#E73B24] hover:text-[#E73B24]">
                    Read the feature <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </Link>
                </div>
              </aside>
            </motion.div>
          </div>
        </section>
      )}

      <section data-surface-polarity="light" className="border-t border-[#081F48]/15 bg-[#E8EBF1] px-5 py-14 md:px-10 md:py-20">
        <div className="mx-auto max-w-[1440px]">
          <div className="grid gap-8 border-b border-[#081F48]/20 pb-7 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-5">
              <p className="font-mono-data text-[10px] font-bold uppercase tracking-[0.18em] text-[#4A5568]">The archive / 2026</p>
              <h2 className="mt-2 font-display text-5xl leading-[0.9] font-extrabold tracking-tight uppercase md:text-7xl">Dispatch<br />index.</h2>
            </div>
            <div className="flex flex-col gap-5 lg:col-span-7 lg:items-end">
              <div className="flex w-full flex-wrap gap-2 lg:justify-end" role="group" aria-label="Filter news category">
                {CATEGORIES.map((category) => {
                  const active = category === selectedCategory;
                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedCategory(category)}
                      className={`min-h-10 border-b px-3 font-mono-data text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors ${active ? 'border-[#E73B24] text-[#081F48]' : 'border-transparent text-[#4A5568] hover:border-[#081F48]/35 hover:text-[#081F48]'}`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
              <label className="flex min-h-11 w-full max-w-md items-center gap-3 border-b border-[#081F48]/35 px-1 focus-within:border-[#E73B24] lg:max-w-sm">
                <Search className="h-4 w-4 shrink-0 text-[#4A5568]" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search newsroom dispatches"
                  placeholder="Search the archive"
                  className="min-w-0 flex-1 bg-transparent font-mono-data text-xs text-[#081F48] outline-none placeholder:text-[#687386]"
                />
                {query && (
                  <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="inline-flex h-8 w-8 items-center justify-center text-[#4A5568] hover:text-[#E73B24]">
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </label>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between font-mono-data text-[10px] uppercase tracking-[0.14em] text-[#4A5568]">
            <span>{filtered.length} dispatch{filtered.length === 1 ? '' : 'es'} found</span>
            <span>Sorted / latest first</span>
          </div>

          {filtered.length === 0 ? (
            <div className="mt-8 border-y border-[#081F48]/20 py-12">
              <p className="font-display text-3xl font-bold uppercase">No dispatches found.</p>
              <p className="mt-2 text-sm text-[#4A5568]">Try another search term or reset the archive filters.</p>
              <button type="button" onClick={() => { setSelectedCategory('All'); setQuery(''); }} className="mt-5 min-h-11 border-b border-[#E73B24] font-mono-data text-[10px] font-bold uppercase tracking-[0.13em]">Reset filters</button>
            </div>
          ) : (
            <div className="mt-2 border-t border-[#081F48]/20">
              <AnimatePresence mode="popLayout" initial={false}>
                {archive.map((article, index) => (
                  <motion.div
                    key={article.slug}
                    layout={!reduced}
                    initial={reduced ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: reduced ? 0 : 0.3, ease: 'easeOut' }}
                    className="border-b border-[#081F48]/20"
                  >
                    <Link to={`/newsroom/${article.slug}`} className="group grid gap-4 py-5 transition-colors sm:grid-cols-[52px_minmax(0,1fr)_minmax(180px,0.65fr)_48px] sm:items-center sm:gap-6 sm:py-7">
                      <span className="font-mono-data text-xs tabular-nums text-[#788395]">0{index + 2}</span>
                      <div>
                        <p className="font-mono-data text-[9px] font-bold uppercase tracking-[0.15em] text-[#E73B24]">{article.category} <span className="px-1 text-[#A3ABB7]">/</span> {article.date}</p>
                        <h3 className="mt-2 max-w-3xl font-display text-2xl leading-[0.98] font-bold uppercase tracking-tight transition-transform duration-300 group-hover:translate-x-1 sm:text-3xl">{article.title}</h3>
                      </div>
                      <p className="max-w-md text-sm leading-relaxed text-[#4A5568]">{article.deck}</p>
                      <span className="hidden h-11 w-11 items-center justify-center rounded-full border border-[#081F48]/25 transition-all duration-300 group-hover:border-[#E73B24] group-hover:bg-[#E73B24] group-hover:text-black sm:flex">
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" aria-hidden="true" />
                      </span>
                    </Link>
                  </motion.div>
                ))}
              </AnimatePresence>
              {filtered.length === 1 && filtered[0].slug === lead?.slug && (
                <p className="border-b border-[#081F48]/20 py-8 font-editorial text-lg italic text-[#4A5568]">The lead feature is the only dispatch matching this selection.</p>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}