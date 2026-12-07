import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Maximize2, Minimize2 } from 'lucide-react';
import { PitButton } from '../components/kieran/PitButton';

export function SimulatorPage() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleFullscreen = () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
    iframeRef.current?.contentWindow?.focus();
  };

  return (
    <div
      data-surface-polarity="dark"
      className="min-h-screen bg-[#000000] pt-16 text-[#F2F4F8]"
    >
      {/* Compact Pit-Wall Telemetry Top Bar */}
      <div className="border-t border-white/10 bg-[#04112B]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-3 md:px-10">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 bg-[#E73B24]" aria-hidden="true" />
            <span className="font-mono-data text-xs font-semibold tracking-[0.18em] text-[#F2F4F8] uppercase">
              09 / Twilight Grand Prix
            </span>
            <span className="hidden font-mono-data text-xs tracking-[0.14em] text-[#A8B2C1] uppercase sm:inline">
              · Seoul Night Circuit · 6-Car Grid
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <PitButton
              to="/garage"
              variant="outline"
              size="sm"
              iconBefore={<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Back to Garage
            </PitButton>
            <PitButton
              variant="primary"
              size="sm"
              onClick={handleFullscreen}
              iconBefore={
                isFullscreen ? (
                  <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                )
              }
            >
              {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            </PitButton>
          </div>
        </div>
      </div>

      {/* Isolated 3D Game Viewport */}
      <div ref={stageRef} className="relative w-full border-y border-white/14 bg-[#020814]">
        <iframe
          ref={iframeRef}
          src="/simulator/index.html"
          title="Hyundai Racing Experience - Seoul Night Circuit"
          allow="autoplay; fullscreen"
          onLoad={() => iframeRef.current?.contentWindow?.focus()}
          onMouseEnter={() => iframeRef.current?.contentWindow?.focus()}
          className={`block w-full border-0 bg-[#020814] ${
            isFullscreen ? 'h-screen' : 'h-[calc(100dvh-166px)] min-h-[560px]'
          }`}
        />
      </div>

      {/* Single Clean Control Key Legend */}
      <div className="bg-[#000000]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-3.5 font-mono-data text-[11px] tracking-[0.16em] text-[#A8B2C1] uppercase md:px-10">
          <span>Drive: W A S D / Arrows · ERS Boost: Space · Camera: C · Reset: R · Pause: Esc</span>
          <span className="text-[#F2F4F8]/70">Click Inside Track Viewport For Immediate Keyboard Focus</span>
        </div>
      </div>
    </div>
  );
}
