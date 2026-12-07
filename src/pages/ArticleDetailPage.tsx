import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { NEWS_ARTICLES } from '../data/hyundaiF1Data';
import { useReducedMotion } from '../hooks/useKieranMotion';
import { MediaFrame } from '../components/kieran/SharedUI';

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const article = NEWS_ARTICLES.find((item) => item.slug === slug);
  const reduced = useReducedMotion();

  if (!article) {
    return (
      <div className="min-h-[70vh] bg-[#F2F4F8] px-5 pt-32 pb-24 text-[#081F48] md:px-10">
        <div className="mx-auto max-w-3xl border-y border-[#081F48]/20 py-10">
          <p className="font-mono-data text-xs uppercase tracking-[0.16em] text-[#4A5568]">Dispatch not found</p>
          <h1 className="mt-3 font-display text-5xl font-extrabold uppercase">Article unavailable</h1>
          <Link to="/newsroom" className="mt-7 inline-flex min-h-11 items-center gap-2 border-b border-[#E73B24] font-mono-data text-xs font-bold uppercase tracking-[0.12em]">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to newsroom
          </Link>
        </div>
      </div>
    );
  }

  const articleIndex = NEWS_ARTICLES.findIndex((item) => item.slug === article.slug);
  const nextArticle = NEWS_ARTICLES[(articleIndex + 1) % NEWS_ARTICLES.length];
  const previousArticle = NEWS_ARTICLES[(articleIndex - 1 + NEWS_ARTICLES.length) % NEWS_ARTICLES.length];

  return (
    <div className="bg-[#F2F4F8] text-[#081F48]">
      <header data-surface-polarity="dark" className="bg-[#081F48] px-5 pt-32 pb-10 text-[#F2F4F8] md:px-10 md:pt-40 md:pb-14">
        <div className="mx-auto max-w-[1440px]">
          <Link to="/newsroom" className="group inline-flex min-h-11 items-center gap-2 font-mono-data text-[10px] font-semibold uppercase tracking-[0.15em] text-[#C4CCD8] transition-colors hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" aria-hidden="true" /> All dispatches
          </Link>
          <div className="mt-9 grid gap-8 border-t border-white/20 pt-6 lg:grid-cols-12 lg:items-end lg:gap-12">
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-8"
            >
              <p className="font-mono-data text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A8B2C1]">
                <span className="text-[#E73B24]">{article.category}</span> / {article.date} / {article.readTime}
              </p>
              <h1 className="mt-5 max-w-5xl font-display text-5xl leading-[0.88] font-extrabold tracking-tight uppercase text-balance sm:text-6xl md:text-7xl lg:text-[5.8rem]">
                {article.title}
              </h1>
            </motion.div>
            <p className="max-w-lg border-l border-[#E73B24] pl-5 text-sm leading-relaxed text-[#D5DCE7] lg:col-span-4 lg:mb-1 lg:text-base">
              {article.deck}
            </p>
          </div>
        </div>
      </header>

      <main data-surface-polarity="light" className="px-5 py-10 md:px-10 md:py-16">
        <div className="mx-auto max-w-[1440px]">
          <motion.figure
            initial={reduced ? false : { opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden bg-[#E5E9EF]"
          >
            <MediaFrame
              src={article.image}
              alt={article.title}
              className="aspect-[16/8] min-h-[260px] w-full sm:min-h-[420px] lg:min-h-[600px]"
              imgClassName="object-cover"
              loading="eager"
              fetchPriority="high"
            />
            <figcaption className="absolute right-4 bottom-4 bg-[#081F48]/90 px-3 py-2 font-mono-data text-[9px] uppercase tracking-[0.14em] text-white backdrop-blur-sm sm:right-6 sm:bottom-6">
              HGF1 / Design study / {article.category}
            </figcaption>
          </motion.figure>

          <div className="grid gap-10 pt-10 lg:grid-cols-12 lg:gap-16 lg:pt-14">
            <aside className="flex flex-col justify-between gap-8 lg:col-span-3">
              <div>
                <p className="font-mono-data text-[10px] font-bold uppercase tracking-[0.18em] text-[#4A5568]">The idea / 0{articleIndex + 1}</p>
                <blockquote className="mt-4 border-l-2 border-[#E73B24] pl-5 font-editorial text-2xl leading-[1.15] italic sm:text-3xl">
                  “{article.pullQuote}”
                </blockquote>
              </div>
              <div className="border-t border-[#081F48]/18 pt-4">
                <p className="font-mono-data text-[9px] uppercase tracking-[0.15em] text-[#4A5568]">Reading time</p>
                <p className="mt-1 font-display text-2xl font-bold uppercase">{article.readTime}</p>
              </div>
            </aside>

            <article className="lg:col-span-6">
              <p className="mb-7 font-mono-data text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4A5568]">Field notes / {article.category}</p>
              <div className="space-y-6 text-base leading-[1.85] text-[#28364B] sm:text-lg sm:leading-[1.85]">
                {article.body.map((paragraph, index) => (
                  <motion.p
                    key={`${article.slug}-${index}`}
                    initial={reduced ? false : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: reduced ? 0 : 0.45, delay: reduced ? 0 : index * 0.06, ease: 'easeOut' }}
                    className={index === 0 ? 'first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-6xl first-letter:leading-[0.8] first-letter:font-bold first-letter:text-[#081F48]' : ''}
                  >
                    {paragraph}
                  </motion.p>
                ))}
              </div>
              <div className="mt-10 border-y border-[#081F48]/18 py-5">
                <p className="font-mono-data text-[9px] uppercase tracking-[0.16em] text-[#4A5568]">Project note</p>
                <p className="mt-2 text-xs leading-relaxed text-[#4A5568]">This is an independent fictional portfolio concept. It does not represent an official Hyundai or Formula One team announcement.</p>
              </div>
              <Link to="/garage" className="group mt-7 inline-flex min-h-11 items-center gap-2 bg-[#E73B24] px-5 font-mono-data text-[10px] font-bold uppercase tracking-[0.12em] text-black transition-colors hover:bg-[#081F48] hover:text-white">
                Inspect the chassis <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </Link>
            </article>

            <aside className="border-t border-[#081F48]/18 pt-5 lg:col-span-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7">
              <p className="font-mono-data text-[10px] font-bold uppercase tracking-[0.16em] text-[#4A5568]">From the archive</p>
              <Link to={`/newsroom/${previousArticle.slug}`} className="group mt-5 block border-b border-[#081F48]/18 pb-5">
                <p className="font-mono-data text-[9px] uppercase tracking-[0.13em] text-[#E73B24]">Previous / {previousArticle.category}</p>
                <h2 className="mt-2 font-display text-xl leading-tight font-bold uppercase group-hover:text-[#E73B24]">{previousArticle.title}</h2>
                <span className="mt-3 inline-flex items-center gap-1 font-mono-data text-[9px] font-semibold uppercase tracking-[0.12em]">Read dispatch <ArrowUpRight className="h-3 w-3" aria-hidden="true" /></span>
              </Link>
              <Link to={`/newsroom/${nextArticle.slug}`} className="group mt-5 block">
                <p className="font-mono-data text-[9px] uppercase tracking-[0.13em] text-[#E73B24]">Next / {nextArticle.category}</p>
                <h2 className="mt-2 font-display text-xl leading-tight font-bold uppercase group-hover:text-[#E73B24]">{nextArticle.title}</h2>
                <span className="mt-3 inline-flex items-center gap-1 font-mono-data text-[9px] font-semibold uppercase tracking-[0.12em]">Read dispatch <ArrowUpRight className="h-3 w-3" aria-hidden="true" /></span>
              </Link>
            </aside>
          </div>

          <div className="mt-14 flex flex-col justify-between gap-4 border-t border-[#081F48]/20 pt-5 sm:flex-row sm:items-center">
            <Link to="/newsroom" className="group inline-flex min-h-11 items-center gap-2 font-mono-data text-[10px] font-bold uppercase tracking-[0.13em] hover:text-[#E73B24]">
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" /> Back to the newsroom
            </Link>
            <Link to={`/newsroom/${nextArticle.slug}`} className="group inline-flex min-h-11 items-center gap-2 font-mono-data text-[10px] font-bold uppercase tracking-[0.13em] hover:text-[#E73B24]">
              Next dispatch <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}