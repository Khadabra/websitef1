import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <section
      data-surface-polarity="dark"
      className="flex min-h-[75vh] items-center justify-center bg-[#000000] px-5 pt-28 pb-20 text-[#F2F4F8]"
    >
      <div className="w-full max-w-xl border border-[#F2F4F8]/18 bg-[#081F48] p-8 md:p-10">
        <p className="font-mono-data text-xs uppercase tracking-[0.18em] text-[#A8B2C1]">
          404 / Route Not Found
        </p>
        <h1 className="mt-2 font-display text-5xl font-extrabold uppercase">
          Sector Off-Track
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#A8B2C1]">
          The requested concept URL does not match one of the eight active Hyundai Group Formula 1 Team routes.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2 bg-[#E73B24] px-6 font-display text-sm font-bold uppercase text-[#000000]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return Home</span>
          </Link>
          <Link
            to="/garage"
            className="inline-flex min-h-[44px] items-center border border-[#F2F4F8]/25 px-5 font-mono-data text-xs uppercase text-[#F2F4F8] hover:border-[#E73B24]"
          >
            Open 3D Garage
          </Link>
        </div>
      </div>
    </section>
  );
}
