import { ReactNode, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ensureGsapScrollTrigger, KIERAN_EASE, useReducedMotion } from '../../hooks/useKieranMotion';

export function MediaFrame({
  src,
  alt,
  className = '',
  imgClassName = '',
  contain = false,
  monochrome = false,
  loading = 'eager',
  fetchPriority,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  contain?: boolean;
  monochrome?: boolean;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex items-end overflow-hidden bg-[#081F48] p-4 ${className}`}
      >
        <div className="border-t border-[#E73B24] pt-2 text-xs font-medium tracking-wide text-[#F2F4F8]">
          {alt}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        fetchPriority={fetchPriority}
        onError={() => setFailed(true)}
        className={`h-full w-full ${contain ? 'object-contain' : 'object-cover'} ${
          monochrome ? 'grayscale contrast-115' : ''
        } ${imgClassName}`}
      />
    </div>
  );
}

export function LogoBadge({
  src,
  alt,
  className = '',
  imgClassName = 'h-7 w-auto',
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}) {
  return (
    <span
      className={`inline-flex items-center justify-center border border-[#081F48]/15 bg-[#F2F4F8] px-2.5 py-1.5 ${className}`}
    >
      <img src={src} alt={alt} className={`object-contain ${imgClassName}`} />
    </span>
  );
}

export function BlockRevealText({
  children,
  blockColor = '#E73B24',
  delay = 0,
  immediate = false,
  className = '',
}: {
  children: ReactNode;
  blockColor?: string;
  delay?: number;
  immediate?: boolean;
  className?: string;
}) {
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);
  const wipeRef = useRef<HTMLSpanElement | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    const text = textRef.current;
    const wipe = wipeRef.current;
    if (!root || !text || !wipe) return;

    if (reduced) {
      text.style.opacity = '1';
      wipe.style.transform = 'scaleX(0)';
      return;
    }

    ensureGsapScrollTrigger();
    const ctx = gsap.context(() => {
      gsap.set(text, { opacity: 0.001 });
      gsap.set(wipe, { scaleX: 0, transformOrigin: 'left center' });
      gsap
        .timeline({
          delay,
          ...(immediate ? {} : { scrollTrigger: { trigger: root, start: 'top 88%', once: true } }),
        })
        .to(wipe, { scaleX: 1, duration: 0.28, ease: KIERAN_EASE })
        .set(text, { opacity: 1 })
        .set(wipe, { transformOrigin: 'right center' })
        .to(wipe, { scaleX: 0, duration: 0.34, ease: KIERAN_EASE });
    }, rootRef);

    return () => ctx.revert();
  }, [delay, immediate, reduced]);

  return (
    <span ref={rootRef} className={`relative inline-block overflow-hidden align-bottom ${className}`}>
      <span ref={textRef} className="inline-block">
        {children}
      </span>
      <span
        ref={wipeRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 block will-change-transform"
        style={{ backgroundColor: blockColor, transform: 'scaleX(0)' }}
      />
    </span>
  );
}

export function TopoBackground({
  strokeColor = 'rgba(242, 244, 248, 0.07)',
  className = '',
}: {
  strokeColor?: string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    >
      <g fill="none" stroke={strokeColor} strokeWidth="1.2">
        <path d="M-120 140 C 160 60, 410 260, 680 180 C 920 110, 1080 20, 1320 90" />
        <path d="M-100 260 C 180 170, 440 380, 720 290 C 960 210, 1110 120, 1340 200" />
        <path d="M-80 390 C 200 290, 460 510, 740 410 C 990 320, 1140 240, 1360 320" />
        <path d="M-60 520 C 240 420, 500 630, 780 540 C 1020 460, 1170 360, 1380 460" />
        <path d="M-40 660 C 260 560, 540 760, 820 670 C 1060 590, 1190 500, 1400 590" />
        <ellipse cx="260" cy="310" rx="180" ry="88" transform="rotate(-14 260 310)" />
        <ellipse cx="940" cy="460" rx="220" ry="110" transform="rotate(18 940 460)" />
      </g>
    </svg>
  );
}

export function SignatureStroke({
  pathData,
  strokeColor = '#E73B24',
  strokeWidth = 3.5,
  viewBox = '0 0 300 84',
  className = '',
}: {
  pathData: string;
  strokeColor?: string;
  strokeWidth?: number;
  viewBox?: string;
  className?: string;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const svg = svgRef.current;
    const path = pathRef.current;
    if (!svg || !path) return;

    const len = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 420;
    if (reduced) {
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = '0';
      return;
    }

    ensureGsapScrollTrigger();
    const ctx = gsap.context(() => {
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(path, {
        strokeDashoffset: 0,
        duration: 1.15,
        ease: 'power2.out',
        scrollTrigger: { trigger: svg, start: 'top 86%', once: true },
      });
    }, svgRef);

    return () => ctx.revert();
  }, [pathData, reduced]);

  return (
    <svg ref={svgRef} viewBox={viewBox} fill="none" aria-hidden="true" className={className}>
      <path
        ref={pathRef}
        d={pathData}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PageHeader({
  index,
  eyebrow,
  title,
  description,
  variant = 'dark',
}: {
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  variant?: 'dark' | 'light';
}) {
  const isLight = variant === 'light';

  return (
    <section
      data-surface-polarity={isLight ? 'light' : 'dark'}
      className={`border-b pt-24 md:pt-28 ${
        isLight
          ? 'border-[#081F48]/14 bg-[#F2F4F8] text-[#081F48]'
          : 'border-[#F2F4F8]/14 bg-[#081F48] text-[#F2F4F8]'
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-5 py-12 md:px-10 md:py-16">
        <div className="flex items-center gap-3 font-mono-data text-xs tracking-[0.18em] uppercase">
          <span className="inline-block h-2.5 w-2.5 bg-[#E73B24]" aria-hidden="true" />
          <span className={isLight ? 'text-[#4A5568]' : 'text-[#A8B2C1]'}>
            {index} / {eyebrow}
          </span>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end">
          <h1 className="font-display text-5xl font-extrabold leading-[0.88] tracking-tight uppercase sm:text-7xl md:col-span-8">
            <BlockRevealText blockColor={isLight ? '#081F48' : '#E73B24'} immediate>
              {title}
            </BlockRevealText>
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
