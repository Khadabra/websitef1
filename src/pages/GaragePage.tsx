import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Play } from 'lucide-react';
import { CAR_ANGLES, CAR_TECH_SPECS, THREE_MODELS } from '../data/hyundaiF1Data';
import { HallOfFameSection } from '../components/kieran/HallOfFameSection';
import { PitButton } from '../components/kieran/PitButton';
import { MediaFrame, PageHeader } from '../components/kieran/SharedUI';
import { Showcase3DSection } from '../components/kieran/Showcase3DSection';

export function GaragePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialAngle = searchParams.get('angle');
  const validInitial = CAR_ANGLES.some((a) => a.id === initialAngle)
    ? (initialAngle as string)
    : CAR_ANGLES[0].id;

  const [selectedModelId, setSelectedModelId] = useState(THREE_MODELS[0].id);
  const [activeAngleId, setActiveAngleId] = useState(validInitial);

  useEffect(() => {
    const param = searchParams.get('angle');
    if (param && CAR_ANGLES.some((a) => a.id === param)) {
      setActiveAngleId(param);
    }
  }, [searchParams]);

  const activeAngle = CAR_ANGLES.find((a) => a.id === activeAngleId) ?? CAR_ANGLES[0];

  const handleSelectAngle = (angleId: string) => {
    setActiveAngleId(angleId);
    setSearchParams({ angle: angleId });
    document.getElementById('cutaway-spotlight')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-[#000000] text-[#F2F4F8]">
      <PageHeader
        index="03"
        eyebrow="The Garage"
        title="3D Chassis Lab &amp; Five Livery Views"
        description="Inspect the Hyundai Blue HGF1-27 3D chassis with clickable aero components, exploded assembly separation, lighting presets, and wireframe mode alongside all five orthographic and detail cutaway views."
      />

      <Showcase3DSection
        selectedModelId={selectedModelId}
        onSelectModel={setSelectedModelId}
      />

      {/* Active Cutaway Spotlight synced with 5-Angle Livery Archive */}
      <section
        id="cutaway-spotlight"
        data-surface-polarity="light"
        className="border-t border-[#081F48]/14 bg-[#F2F4F8] px-5 py-16 text-[#081F48] md:px-10 md:py-20"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-col justify-between gap-4 border-b border-[#081F48]/14 pb-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono-data text-xs font-semibold tracking-[0.18em] uppercase text-[#4A5568]">
                Active Cutaway Spotlight · Select Below to Switch
              </p>
              <h2 className="mt-2 font-display text-4xl font-extrabold uppercase md:text-5xl">
                {activeAngle.title}
              </h2>
            </div>
            <span className="font-mono-data text-xs font-semibold uppercase tracking-[0.14em] text-[#081F48]">
              View: {activeAngle.label}
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="border border-[#081F48]/14 bg-white p-6 lg:col-span-7">
              <div className="aspect-[16/10] bg-[#F2F4F8] p-4">
                <MediaFrame
                  src={activeAngle.image}
                  alt={activeAngle.title}
                  contain
                  className="h-full w-full"
                />
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#4A5568]">{activeAngle.caption}</p>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <p className="font-mono-data text-xs font-semibold uppercase tracking-[0.14em] text-[#4A5568]">
                Surface &amp; Graphic Breakdown
              </p>
              {activeAngle.highlights.map((item) => (
                <div key={item.zone} className="border border-[#081F48]/14 bg-white p-5">
                  <p className="font-mono-data text-xs font-semibold uppercase tracking-[0.12em] text-[#081F48]">
                    {item.zone}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4A5568]">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <HallOfFameSection
        activeAngleId={activeAngleId}
        onSelectAngle={handleSelectAngle}
      />

      {/* Concept Technical Specification Matrix */}
      <section
        data-surface-polarity="dark"
        className="border-t border-[#F2F4F8]/14 bg-[#081F48] px-5 py-16 text-[#F2F4F8] md:px-10 md:py-20"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-col justify-between gap-4 border-b border-[#F2F4F8]/14 pb-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono-data text-xs tracking-[0.18em] uppercase text-[#A8B2C1]">
                Portfolio Study Matrix
              </p>
              <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
                HGF1-27 Concept Overview
              </h2>
            </div>
            <PitButton
              to="/simulator"
              variant="primary"
              size="sm"
              iconBefore={<Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />}
            >
              Drive On Track
            </PitButton>
          </div>

          <div data-reveal-group="up" className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {CAR_TECH_SPECS.map((spec) => (
              <div
                key={spec.group}
                data-reveal-item="true"
                className="border border-[#F2F4F8]/14 bg-[#000000]/35 p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono-data text-xs uppercase tracking-[0.14em] text-[#A8B2C1]">
                    {spec.group}
                  </span>
                  <span className="bg-[#E73B24] px-2 py-0.5 font-mono-data text-[10px] font-bold uppercase text-[#000000]">
                    {spec.value}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#F2F4F8]">{spec.item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
