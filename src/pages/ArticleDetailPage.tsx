import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { NEWS_ARTICLES } from '../data/teamData';

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const article = NEWS_ARTICLES.find((a) => a.slug === slug) ?? NEWS_ARTICLES[0];
  const related = NEWS_ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 2);

  return (
    <>
      <article className="bg-[#F2F4F8] text-[#081F48]">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-8 md:py-20">
          <Link
            to="/newsroom"
            className="inline-flex items-center gap-2 font-mono-data text-xs uppercase tracking-[0.14em] text-[#4A5568] hover:text-[#E73B24]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Newsroom</span>
          </Link>

          <div className="mt-8 flex items-center gap-3 font-mono-data text-xs uppercase tracking-[0.16em]">
            <span className="text-[#E73B24] font-semibold">{article.category}</span>
            <span className="text-[#4A5568]">·</span>
            <span className="text-[#4A5568]">{article.date}</span>
            <span className="text-[#4A5568]">·</span>
            <span className="text-[#4A5568]">{article.readTime}</span>
          </div>

          <h1 className="mt-4 font-display text-4xl font-extrabold leading-[0.9] uppercase sm:text-6xl">
            {article.title}
          </h1>

          <p className="mt-5 text-lg leading-relaxed text-[#4A5568]">{article.deck}</p>

          <div className="mt-8 flex h-72 items-center justify-center border border-[#081F48]/14 bg-white p-8">
            <img
              src={article.image}
              alt={article.title}
              className="max-h-full w-auto object-contain"
            />
          </div>

          <blockquote className="my-10 border-l-4 border-[#E73B24] bg-white p-6 font-display text-2xl font-bold uppercase leading-snug text-[#081F48] sm:text-3xl">
            “{article.pullQuote}”
          </blockquote>

          <div className="space-y-5 text-base leading-relaxed text-[#081F48]/90 sm:text-lg">
            {article.body.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>
      </article>

      <section className="border-t border-[#F2F4F8]/14 bg-[#000000] text-[#F2F4F8]">
        <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8">
          <h2 className="font-display text-3xl font-extrabold uppercase">More Dispatches</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item.slug}
                to={`/newsroom/${item.slug}`}
                className="border border-[#F2F4F8]/14 bg-[#081F48]/30 p-6 transition-colors hover:border-[#E73B24]"
              >
                <span className="font-mono-data text-[10px] uppercase tracking-[0.16em] text-[#E73B24]">
                  {item.category}
                </span>
                <h3 className="mt-2 font-display text-2xl font-bold uppercase text-[#F2F4F8]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-[#A8B2C1]">{item.deck}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
