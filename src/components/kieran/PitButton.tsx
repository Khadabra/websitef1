import { ReactNode } from 'react';
import { Link } from 'react-router-dom';

function PitRollLabel({ text }: { text: string }) {
  return (
    <span className="relative inline-flex overflow-hidden leading-none py-[2px]">
      <span className="pit-roll-top inline-block">{text}</span>
      <span
        aria-hidden="true"
        className="pit-roll-bot absolute inset-0 flex items-center"
      >
        {text}
      </span>
    </span>
  );
}

export interface PitButtonProps {
  children: string;
  to?: string;
  href?: string;
  onClick?: () => void;
  variant?: 'primary' | 'light' | 'outline';
  surface?: 'dark' | 'light';
  size?: 'sm' | 'md';
  icon?: ReactNode;
  iconBefore?: ReactNode;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

export function PitButton({
  children,
  to,
  href,
  onClick,
  variant = 'primary',
  surface = 'dark',
  size = 'md',
  icon,
  iconBefore,
  type = 'button',
  disabled = false,
  ariaLabel,
  className = '',
}: PitButtonProps) {
  const heightCls = size === 'sm' ? 'min-h-[38px] px-4 py-2' : 'min-h-[44px] px-6 py-2.5';

  if (variant === 'outline') {
    const outerShellCls =
      surface === 'light'
        ? 'bg-[#081F48]/25 group-hover:bg-[#E73B24]'
        : 'bg-[#F2F4F8]/25 group-hover:bg-[#E73B24]';
    const innerSurfaceCls =
      surface === 'light'
        ? 'bg-[#F2F4F8] text-[#081F48] group-hover:text-[#000000]'
        : 'bg-[#04112B] text-[#F2F4F8] group-hover:text-[#000000]';
    const outlinePad = size === 'sm' ? 'min-h-[38px] pl-5 pr-4 py-2' : 'min-h-[44px] pl-6 pr-6 py-2.5';

    const inner = (
      <span
        className={`pit-chamfer inline-flex w-full p-[1px] transition-colors duration-300 ${outerShellCls}`}
      >
        <span
          className={`pit-chamfer relative inline-flex w-full items-center justify-center gap-2.5 overflow-hidden font-mono-data text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors duration-300 ${outlinePad} ${innerSurfaceCls}`}
        >
          <span
            aria-hidden="true"
            className="pit-corner-wedge pointer-events-none absolute top-0 left-0 h-full w-4 bg-[#E73B24]"
          />
          <span aria-hidden="true" className="pit-wipe pointer-events-none absolute bg-[#E73B24]" />
          <span className="relative z-10 inline-flex items-center gap-2.5">
            {iconBefore}
            <PitRollLabel text={children} />
            {icon}
          </span>
        </span>
      </span>
    );

    const wrapCls = `group inline-flex shrink-0 ${className}`;
    if (to) {
      return (
        <Link to={to} onClick={onClick} aria-label={ariaLabel} className={wrapCls}>
          {inner}
        </Link>
      );
    }
    if (href) {
      return (
        <a href={href} onClick={onClick} aria-label={ariaLabel} className={wrapCls}>
          {inner}
        </a>
      );
    }
    return (
      <button type={type} disabled={disabled} onClick={onClick} aria-label={ariaLabel} className={wrapCls}>
        {inner}
      </button>
    );
  }

  const baseFill =
    variant === 'light'
      ? 'bg-[#F2F4F8] text-[#081F48] hover:text-[#000000]'
      : surface === 'light'
        ? 'bg-[#E73B24] text-[#000000] hover:text-[#F2F4F8]'
        : 'bg-[#E73B24] text-[#000000] hover:text-[#081F48]';

  const wipeColor =
    variant === 'light'
      ? 'bg-[#E73B24]'
      : surface === 'light'
        ? 'bg-[#081F48]'
        : 'bg-[#F2F4F8]';

  const content = (
    <>
      {variant === 'light' && (
        <span
          aria-hidden="true"
          className="pit-corner-wedge pointer-events-none absolute top-0 left-0 h-full w-4 bg-[#E73B24]"
        />
      )}
      <span aria-hidden="true" className={`pit-wipe pointer-events-none absolute ${wipeColor}`} />
      <span className="relative z-10 inline-flex items-center gap-2.5">
        {iconBefore}
        <PitRollLabel text={children} />
        {icon}
      </span>
    </>
  );

  const solidCls = `group pit-chamfer relative inline-flex shrink-0 items-center justify-center overflow-hidden font-mono-data text-[11px] font-bold tracking-[0.16em] uppercase transition-colors duration-300 ${heightCls} ${baseFill} ${className}`;

  if (to) {
    return (
      <Link to={to} onClick={onClick} aria-label={ariaLabel} className={solidCls}>
        {content}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} onClick={onClick} aria-label={ariaLabel} className={solidCls}>
        {content}
      </a>
    );
  }
  return (
    <button type={type} disabled={disabled} onClick={onClick} aria-label={ariaLabel} className={solidCls}>
      {content}
    </button>
  );
}

export function PitIconButton({
  children,
  onClick,
  ariaLabel,
  tone = 'outline',
  surface = 'dark',
  size = 'md',
  className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  ariaLabel: string;
  tone?: 'outline' | 'primary';
  surface?: 'dark' | 'light';
  size?: 'sm' | 'md';
  className?: string;
}) {
  const dim = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11';

  if (tone === 'primary') {
    const wipe = surface === 'light' ? 'bg-[#081F48]' : 'bg-[#F2F4F8]';
    const textHover = surface === 'light' ? 'hover:text-[#F2F4F8]' : 'hover:text-[#081F48]';
    return (
      <button
        type="button"
        aria-label={ariaLabel}
        onClick={onClick}
        className={`group pit-chamfer-sm relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-[#E73B24] text-[#000000] transition-colors duration-300 ${dim} ${textHover} ${className}`}
      >
        <span aria-hidden="true" className={`pit-wipe pointer-events-none absolute ${wipe}`} />
        <span className="relative z-10 inline-flex items-center justify-center">{children}</span>
      </button>
    );
  }

  const outerBorder =
    surface === 'light'
      ? 'bg-[#081F48]/25 group-hover:bg-[#E73B24]'
      : 'bg-[#F2F4F8]/22 group-hover:bg-[#E73B24]';
  const innerBg =
    surface === 'light'
      ? 'bg-[#F2F4F8] text-[#081F48] group-hover:text-[#000000]'
      : 'bg-[#04112B] text-[#F2F4F8] group-hover:text-[#000000]';

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
      className={`group inline-flex shrink-0 ${className}`}
    >
      <span className={`pit-chamfer-sm inline-flex p-[1px] transition-colors duration-300 ${outerBorder}`}>
        <span
          className={`pit-chamfer-sm relative inline-flex items-center justify-center overflow-hidden transition-colors duration-300 ${dim} ${innerBg}`}
        >
          <span
            aria-hidden="true"
            className="pit-corner-wedge-sm pointer-events-none absolute top-0 left-0 h-full w-3.5 bg-[#E73B24]"
          />
          <span aria-hidden="true" className="pit-wipe pointer-events-none absolute bg-[#E73B24]" />
          <span className="relative z-10 inline-flex items-center justify-center">{children}</span>
        </span>
      </span>
    </button>
  );
}

export function PitEditorialLink({
  children,
  to,
  href,
  surface = 'dark',
  icon,
  magnetic = false,
  className = '',
}: {
  children: string;
  to?: string;
  href?: string;
  surface?: 'dark' | 'light';
  icon?: ReactNode;
  magnetic?: boolean;
  className?: string;
}) {
  const colorCls =
    surface === 'light'
      ? 'text-[#081F48] hover:text-[#E73B24]'
      : 'text-[#F2F4F8] hover:text-[#E73B24]';

  const body = (
    <>
      <span className="inline-flex items-center gap-2 font-mono-data text-xs font-bold tracking-[0.16em] uppercase">
        <PitRollLabel text={children} />
        {icon}
      </span>
      <span
        aria-hidden="true"
        className="mt-1.5 block h-[1.5px] w-full origin-left scale-x-60 bg-[#E73B24] transition-transform duration-300 group-hover:scale-x-100"
      />
    </>
  );

  const cls = `group relative inline-flex min-h-[44px] flex-col justify-center transition-colors ${colorCls} ${className}`;
  const attrs = magnetic ? { 'data-magnetic': 'true' } : {};

  if (to) {
    return (
      <Link to={to} className={cls} {...attrs}>
        {body}
      </Link>
    );
  }
  return (
    <a href={href} className={cls} {...attrs}>
      {body}
    </a>
  );
}
