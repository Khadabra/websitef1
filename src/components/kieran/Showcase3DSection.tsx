import { lazy, Suspense, useState } from 'react';
import { ChevronDown, ChevronUp, Layers, RotateCw, SunMedium } from 'lucide-react';
import { THREE_MODELS } from '../../data/hyundaiF1Data';
import type { FinishId } from '../../three/proceduralModels';
import { MediaFrame } from './SharedUI';

const LazySceneViewport = lazy(() =>
  import('../../three/ThreeStages').then((m) => ({ default: m.SceneViewport }))
);

const FINISH_OPTIONS: { id: FinishId; label: string; swatch: string }[] = [
  { id: 'hyundai-blue', label: 'Hyundai Blue (#081F48)', swatch: '#081F48' },
  { id: 'ice-white', label: 'Light Ice White (#F2F4F8)', swatch: '#F2F4F8' },
  { id: 'carbon-black', label: 'Core Carbon (#000000)', swatch: '#000000' },
];

const LIGHT_OPTIONS: { id: 'studio' | 'dusk' | 'rim'; label: string }[] = [
  { id: 'studio', label: 'Studio' },
  { id: 'dusk', label: 'Dusk' },
  { id: 'rim', label: 'Rim' },
];

export function Showcase3DSection({
  selectedModelId,
  onSelectModel,
  autoRotateDefault = true,
}: {
  selectedModelId: string;
  onSelectModel: (id: string) => void;
  autoRotateDefault?: boolean;
}) {
  const [finish, setFinish] = useState<FinishId>('hyundai-blue');
  const [lighting, setLighting] = useState<'studio' | 'dusk' | 'rim'>('studio');
  const [explode, setExplode] = useState(0);
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(autoRotateDefault);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const activeModel = THREE_MODELS.find((m) => m.id === selectedModelId) ?? THREE_MODELS[0];

  return (
    <section
      id="showcase"
      data-surface-polarity="dark"
      data-testid="showcase-3d-section"
      className="relative flex min-h-[760px] w-full flex-col justify-between overflow-hidden border-t border-[#F2F4F8]/14 bg-[#000000] text-[#F2F4F8] md:min-h-[840px]"
    >
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-col justify-between gap-4 px-5 pt-14 md:flex-row md:items-end md:px-10">
        <div>
          <p className="font-mono-data text-xs tracking-[0.18em] uppercase text-[#A8B2C1]">
            Interactive 3D Chassis Lab · Drag to Orbit
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight uppercase text-[#F2F4F8] md:text-5xl">
            {activeModel.name}
          </h2>
          <p className="mt-1 max-w-xl text-sm text-[#A8B2C1]">{activeModel.subtitle}</p>
        </div>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-2 border-t border-[#F2F4F8]/14 pt-3 sm:grid-cols-4 md:border-t-0 md:pt-0">
          {activeModel.specs.map((sp) => (
            <div key={sp.label}>
              <dt className="font-mono-data text-[10px] tracking-[0.14em] uppercase text-[#A8B2C1]">
                {sp.label}
              </dt>
              <dd className="mt-0.5 font-mono-data text-xs font-semibold text-[#F2F4F8] tabular-nums">
                {sp.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="relative z-10 min-h-[480px] w-full flex-1 md:min-h-[540px]">
        <div className="absolute inset-0">
          <Suspense
            fallback={
              <div className="relative flex h-full w-full items-center justify-center bg-[#000000] p-8">
                <div className="h-full w-full max-w-2xl bg-[#F2F4F8] p-4">
                  <MediaFrame
                    src={activeModel.fallbackImage}
                    alt={`${activeModel.name} 2D cutaway`}
                    contain
                    className="h-full w-full bg-[#F2F4F8]"
                  />
                </div>
                <span className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-[#081F48] px-3 py-1 font-mono-data text-xs uppercase tracking-[0.14em] text-[#F2F4F8]">
                  Loading 3D Stage
                </span>
              </div>
            }
          >
            <LazySceneViewport
              model={activeModel}
              finish={finish}
              lightingPreset={lighting}
              explodeAmount={explode}
              wireframe={wireframe}
              autoRotate={autoRotate}
              interactiveOrbit
              backgroundHex="#000000"
              fallbackImage={activeModel.fallbackImage}
              fallbackAlt={activeModel.name}
            />
          </Suspense>
        </div>
      </div>

      <div className="relative z-20 mx-auto w-full max-w-[1040px] px-4 pb-8">
        <div className="flex justify-center">
          <button
            type="button"
            data-testid="toggle-3d-dock"
            onClick={() => setDockCollapsed((v) => !v)}
            className="inline-flex min-h-[44px] items-center gap-1.5 border border-b-0 border-[#F2F4F8]/20 bg-[#081F48] px-4 font-mono-data text-[11px] uppercase tracking-[0.14em] text-[#F2F4F8] hover:bg-[#0B285B]"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Show 3D Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hide 3D Controls</span>
              </>
            )}
          </button>
        </div>

        {!dockCollapsed && (
          <div
            data-testid="showcase-control-dock"
            className="flex flex-col gap-4 border border-[#F2F4F8]/20 bg-[#081F48] p-4 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Select 3D study">
              {THREE_MODELS.map((m) => {
                const selected = m.id === activeModel.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectModel(m.id)}
                    className={`min-h-[44px] whitespace-nowrap px-3.5 font-mono-data text-xs transition-colors ${
                      selected
                        ? 'bg-[#E73B24] font-bold text-[#000000]'
                        : 'border border-[#F2F4F8]/20 bg-[#000000]/45 text-[#F2F4F8] hover:border-[#F2F4F8]/60'
                    }`}
                  >
                    {m.category.replace(' Study', '')}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5" role="group" aria-label="Livery finish">
              {FINISH_OPTIONS.map((f) => {
                const selected = finish === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-label={f.label}
                    title={f.label}
                    onClick={() => setFinish(f.id)}
                    className={`h-9 w-9 border transition-transform ${
                      selected ? 'scale-105 border-[#E73B24] ring-2 ring-[#E73B24]' : 'border-[#F2F4F8]/40'
                    }`}
                    style={{ backgroundColor: f.swatch }}
                  />
                );
              })}
            </div>

            <label className="flex min-h-[44px] items-center gap-2.5 font-mono-data text-xs text-[#A8B2C1]">
              <Layers className="h-3.5 w-3.5 text-[#E73B24]" aria-hidden="true" />
              <span className="whitespace-nowrap">Explode</span>
              <input
                type="range"
                aria-label="Exploded view separation"
                min={0}
                max={1}
                step={0.05}
                value={explode}
                onChange={(e) => setExplode(Number(e.target.value))}
                className="w-24 accent-[#E73B24]"
              />
              <span className="w-9 text-right tabular-nums text-[#F2F4F8]">
                {Math.round(explode * 100)}%
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-1.5">
              {LIGHT_OPTIONS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLighting(l.id)}
                  className={`inline-flex min-h-[44px] items-center gap-1 px-3 font-mono-data text-[11px] uppercase transition-colors ${
                    lighting === l.id
                      ? 'bg-[#F2F4F8] font-bold text-[#081F48]'
                      : 'border border-[#F2F4F8]/20 text-[#A8B2C1] hover:text-[#F2F4F8]'
                  }`}
                >
                  <SunMedium className="h-3 w-3" aria-hidden="true" />
                  <span>{l.label}</span>
                </button>
              ))}

              <button
                type="button"
                aria-pressed={wireframe}
                onClick={() => setWireframe((v) => !v)}
                className={`min-h-[44px] px-3 font-mono-data text-[11px] uppercase transition-colors ${
                  wireframe
                    ? 'bg-[#E73B24] font-bold text-[#000000]'
                    : 'border border-[#F2F4F8]/20 text-[#A8B2C1] hover:text-[#F2F4F8]'
                }`}
              >
                Wire
              </button>

              <button
                type="button"
                aria-pressed={autoRotate}
                onClick={() => setAutoRotate((v) => !v)}
                className={`inline-flex min-h-[44px] items-center gap-1 px-3 font-mono-data text-[11px] uppercase transition-colors ${
                  autoRotate
                    ? 'bg-[#E73B24] font-bold text-[#000000]'
                    : 'border border-[#F2F4F8]/20 text-[#A8B2C1] hover:text-[#F2F4F8]'
                }`}
              >
                <RotateCw className="h-3 w-3" aria-hidden="true" />
                <span>Orbit</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
