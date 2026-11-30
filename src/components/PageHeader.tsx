interface PageHeaderProps {
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  variant?: 'dark' | 'light';
}

export function PageHeader({
  index,
  eyebrow,
  title,
  description,
  variant = 'dark',
}: PageHeaderProps) {
  const isLight = variant === 'light';

  return (
    <section
      className={`border-b ${
        isLight
          ? 'border-[#081F48]/14 bg-[#F2F4F8] text-[#081F48] bg-tech-grid-light'
          : 'border-[#F2F4F8]/14 bg-[#081F48] text-[#F2F4F8] bg-tech-grid-dark'
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 md:py-20">
        <div className="flex items-center gap-3 font-mono-data text-[11px] tracking-[0.2em] uppercase">
          <span className="inline-block h-2 w-2 bg-[#E73B24]" />
          <span className={isLight ? 'text-[#4A5568]' : 'text-[#A8B2C1]'}>
            {index} / {eyebrow}
          </span>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end">
          <h1 className="font-display text-5xl font-extrabold leading-[0.88] tracking-tight uppercase sm:text-7xl md:col-span-8">
            {title}
          </h1>
          <p
            className={`text-sm leading-relaxed md:col-span-4 md:text-base ${
              isLight ? 'text-[#4A5568]' : 'text-[#A8B2C1]'
            }`}
          >
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}
