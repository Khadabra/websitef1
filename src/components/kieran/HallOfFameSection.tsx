import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-react';
import { CAR_ANGLES } from '../../data/hyundaiF1Data';
import { ensureGsapScrollTrigger, useReducedMotion } from '../../hooks/useKieranMotion';
import { TopoShaderCanvas } from '../../three/ThreeStages';
import { MediaFrame } from './SharedUI';

export function HallOfFameSection({
  activeAngleId,
  onSelectAngle,
}: {
  activeAngleId: string;
  onSelectAngle: (angleId: string) => void;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    ensureGsapScrollTrigger();

    const mm = gsap.matchMedia(sectionRef);
    mm.add('(min-width: 1024px)', () => {
      const evens = sectionRef.current?.querySelectorAll('[data-hof-even="true"]');
      if (evens && evens.length) {
        gsap.fromTo(
          evens,
          { y: 40 },
          {
            y: -24,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7,
            },
          }
        );
      }
    });

    return () => mm.revert();
  }, [reduced]);

  return (
    <section
      id="livery-angles"
      ref={sectionRef}
      data-surface-polarity="dark"
      data-testid="hall-of-fame-section"
      className="relative overflow-hidden bg-[#000000] px-5 py-20 text-[#F2F4F8] md:px-10 md:py-28"
    >
      <TopoShaderCanvas color="#E73B24" intensity={0.22} />

      <div className="relative mx-auto max-w-[1440px]">
        <div className="flex flex-col justify-between gap-8 border-b border-[#F2F4F8]/14 pb-10 lg:flex-row lg:items-end">
          <div>
            <h2
              data-reveal="up"
              className="font-display text-5xl leading-[0.88] font-extrabold tracking-tight uppercase sm:text-7xl md:text-8xl"
            >
              <span className="block text-[#F2F4F8]">FIVE-ANGLE</span>
              <span className="block text-[#E73B24]">LIVERY ARCHIVE</span>
            </h2>
          </div>

          <div
            data-reveal="up"
            data-reveal-delay="0.15"
            className="flex max-w-md flex-col items-start gap-4"
          >
            <p className="text-sm leading-relaxed text-[#A8B2C1] md:text-base">
              Select any livery plate below to load its cutaway specification and focus the 3D Inspection Lab above.
            </p>
          </div>
        </div>

        <div
          data-reveal-group="fade"
          className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:pb-12"
        >
          {CAR_ANGLES.map((angle, idx) => {
            const isEven = idx % 2 === 1;
            const selected = activeAngleId === angle.id;
            return (
              <button
                key={angle.id}
                type="button"
                data-hof-even={isEven ? 'true' : 'false'}
                data-reveal-item="true"
                data-tilt="true"
                onClick={() => onSelectAngle(angle.id)}
                className={`hall-chamfer-card hall-glare group relative flex cursor-pointer flex-col border text-left transition-colors ${
                  selected
                    ? 'border-[#E73B24] bg-[#081F48]/65'
                    : 'border-[#F2F4F8]/14 bg-[#081F48]/25 hover:border-[#E73B24]/70'
                }`}
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#F2F4F8] p-5">
                  <MediaFrame
                    src={angle.image}
                    alt={angle.title}
                    contain
                    className="h-full w-full"
                    imgClassName="transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-mono-data">
                      <span className="text-[#E73B24] tabular-nums">0{idx + 1}</span>
                      <span className="text-[#A8B2C1]">{angle.label}</span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-bold tracking-tight uppercase text-[#F2F4F8]">
                      {angle.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#A8B2C1]">{angle.caption}</p>
                  </div>
                  <div className="mt-5 flex items-center gap-1.5 font-mono-data text-[11px] uppercase tracking-[0.14em] text-[#F2F4F8]">
                    <span>Inspect Angle</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#E73B24]" aria-hidden="true" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
