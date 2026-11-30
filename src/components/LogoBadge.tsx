interface LogoBadgeProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  surface?: 'light' | 'none';
}

/**
 * Renders light-background PNG marks cleanly inside dark sections using an
 * intentional Light Ice White (#F2F4F8) architectural plaque.
 */
export function LogoBadge({
  src,
  alt,
  className = '',
  imgClassName = 'h-7 w-auto',
  surface = 'light',
}: LogoBadgeProps) {
  if (surface === 'none') {
    return <img src={src} alt={alt} className={`object-contain ${imgClassName} ${className}`} />;
  }

  return (
    <span
      className={`inline-flex items-center justify-center border border-[#081F48]/15 bg-[#F2F4F8] px-2.5 py-1.5 ${className}`}
    >
      <img src={src} alt={alt} className={`object-contain ${imgClassName}`} />
    </span>
  );
}
