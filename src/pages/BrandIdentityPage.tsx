import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Copy, X } from 'lucide-react';
import { BRAND_META, DRIVERS } from '../data/hyundaiF1Data';
import { useReducedMotion } from '../hooks/useKieranMotion';
import Folder, { type FolderEntry } from '../components/kieran/Folder';
import { HyundaiAeroBackdrop } from '../components/kieran/HyundaiAeroBackdrop';
import { PitButton, PitIconButton } from '../components/kieran/PitButton';

const LIVERY_ANGLES = [
  {
    id: 'side',
    label: 'Side Profile',
    src: '/assets/car/06_f1_car_side_view.webp',
    caption:
      'Dual-tone #081F48 Hyundai Blue spans the upper monocoque and engine cover while exposed carbon defines the ground-effect floor.',
  },
  {
    id: 'iso',
    label: 'Three-Quarter Aero',
    src: '/assets/car/06_f1_car_isometric_view.webp',
    caption:
      'Sharp #E73B24 airflow vectors follow the undercut sidepod sweep so broadcast cameras read the silhouette at 340 km/h.',
  },
  {
    id: 'nose',
    label: 'Nosecone & Wing',
    src: '/assets/car/06_f1_car_nose_detail.webp',
    caption:
      'Front-wing endplates carry clean sponsor separation and the centered Flying-H crest on low-glare satin navy.',
  },
];

const LOGO_ASSETS = [
  {
    title: 'Primary Team Wordmark',
    src: BRAND_META.logos.teamColor,
    surface: 'light' as const,
    note: 'Used across Light Ice White headers, press kits, and trackside hospitality.',
  },
  {
    title: 'Inverted Dark Lockup',
    src: BRAND_META.logos.teamDark,
    surface: 'dark' as const,
    note: 'Reserved for Hyundai Blue bodywork, racewear, and deep obsidian canvases.',
  },
  {
    title: 'Hyundai Flying-H Emblem',
    src: BRAND_META.logos.hyundaiEmblem,
    surface: 'light' as const,
    note: 'Primary marque anchored on the nosecone spine and driver helmet brow.',
  },
  {
    title: 'N Line Performance Slash',
    src: BRAND_META.logos.nLine,
    surface: 'light' as const,
    note: 'Motorsport performance mark paired beneath the main Hyundai crest.',
  },
];

interface BrandPillar {
  id: string;
  index: string;
  folderLabel: string;
  title: string;
  subtitle: string;
  color: string;
  drawerTone: 'dark' | 'light';
  drawerGradient: string;
  accentGlow: string;
  items: FolderEntry[];
}

const BRAND_PILLARS: BrandPillar[] = [
  {
    id: 'livery',
    index: '01',
    folderLabel: 'Livery',
    title: 'Car Livery',
    subtitle: 'Bodywork split & carbon surfaces',
    color: '#2563EB',
    drawerTone: 'dark',
    drawerGradient: 'linear-gradient(155deg, #081F48 0%, #030A18 58%, #210B14 100%)',
    accentGlow: 'rgba(231, 59, 36, 0.24)',
    items: [
      { image: '/assets/car/06_f1_car_side_view.webp', title: 'Side Profile' },
      { image: '/assets/car/06_f1_car_isometric_view.webp', title: 'Three-Quarter Aero' },
      { image: '/assets/car/06_f1_car_nose_detail.webp', title: 'Nosecone Crest' },
    ],
  },
  {
    id: 'marks',
    index: '02',
    folderLabel: 'Marks',
    title: 'Team Marks',
    subtitle: 'Wordmarks, crest & clear space',
    color: '#1746A2',
    drawerTone: 'light',
    drawerGradient: 'linear-gradient(155deg, #F8FAFC 0%, #E6EDF7 65%, #DCE6F5 100%)',
    accentGlow: 'rgba(37, 99, 235, 0.14)',
    items: [
      {
        content: (
          <div className="flex h-full flex-col justify-between bg-[#F2F4F8] p-2.5 text-[#081F48]">
            <span className="font-brand text-[9px] font-bold uppercase text-[#4A5568]">
              Wordmark
            </span>
            <div className="flex flex-1 items-center justify-center p-1">
              <img
                src={BRAND_META.logos.teamColor}
                alt="Primary wordmark"
                draggable={false}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          </div>
        ),
      },
      {
        content: (
          <div className="flex h-full flex-col justify-between bg-[#081F48] p-2.5 text-[#F2F4F8]">
            <span className="font-brand text-[9px] font-bold uppercase text-[#A8B2C1]">
              Emblem
            </span>
            <div className="flex flex-1 items-center justify-center p-2">
              <img
                src={BRAND_META.logos.hyundaiEmblem}
                alt="Hyundai Flying-H emblem"
                draggable={false}
                className="max-h-full max-w-full object-contain brightness-0 invert"
              />
            </div>
          </div>
        ),
      },
      {
        content: (
          <div className="flex h-full flex-col justify-between bg-[#F2F4F8] p-2.5 text-[#081F48]">
            <span className="font-brand text-[9px] font-bold uppercase text-[#E73B24]">
              N Line
            </span>
            <div className="flex flex-1 items-center justify-center p-2">
              <img
                src={BRAND_META.logos.nLine}
                alt="N Line sub-brand"
                draggable={false}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          </div>
        ),
      },
    ],
  },
  {
    id: 'palette',
    index: '03',
    folderLabel: 'Palette',
    title: 'Color System',
    subtitle: 'Six-token broadcast colors',
    color: '#D9321C',
    drawerTone: 'dark',
    drawerGradient: 'linear-gradient(155deg, #0C1528 0%, #040812 62%, #180A0D 100%)',
    accentGlow: 'rgba(231, 59, 36, 0.28)',
    items: [
      {
        content: (
          <div className="flex h-full flex-col justify-between bg-[#081F48] p-3 text-[#F2F4F8]">
            <span className="font-brand text-[9px] font-semibold uppercase text-[#A8B2C1]">
              Primary
            </span>
            <div>
              <p className="font-brand text-xs font-bold">#081F48</p>
              <p className="text-[9px] text-[#A8B2C1]">Hyundai Blue</p>
            </div>
          </div>
        ),
      },
      {
        content: (
          <div className="flex h-full flex-col justify-between bg-[#E73B24] p-3 text-[#000000]">
            <span className="font-brand text-[9px] font-semibold uppercase text-[#000000]/70">
              Accent
            </span>
            <div>
              <p className="font-brand text-xs font-bold">#E73B24</p>
              <p className="text-[9px] font-medium">Racing Red</p>
            </div>
          </div>
        ),
      },
      {
        content: (
          <div className="flex h-full flex-col justify-between bg-[#F2F4F8] p-3 text-[#081F48]">
            <span className="font-brand text-[9px] font-semibold uppercase text-[#4A5568]">
              Light Ink
            </span>
            <div>
              <p className="font-brand text-xs font-bold">#F2F4F8</p>
              <p className="text-[9px] text-[#4A5568]">Ice White</p>
            </div>
          </div>
        ),
      },
    ],
  },
  {
    id: 'typography',
    index: '04',
    folderLabel: 'Type & Gear',
    title: 'Type & Gear',
    subtitle: 'Numerals, fonts & helmet crest',
    color: '#344B73',
    drawerTone: 'dark',
    drawerGradient: 'linear-gradient(155deg, #102142 0%, #050C1B 64%, #14192A 100%)',
    accentGlow: 'rgba(59, 130, 246, 0.25)',
    items: [
      { image: '/assets/helmet/08_helmet_side.webp', title: 'Helmet Spec' },
      { image: '/assets/drivers/driver_lee_jeong_woo_27.webp', title: 'Car #27 Crest' },
      { image: '/assets/racewear/07_wearpack_front.webp', title: 'Team Racewear' },
    ],
  },
];

export function BrandIdentityPage() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();
  const [activeFolderIdx, setActiveFolderIdx] = useState<number | null>(null);
  const [hoveredFolderIdx, setHoveredFolderIdx] = useState<number | null>(null);
  const [liveryAngleIdx, setLiveryAngleIdx] = useState(0);
  const [markSurface, setMarkSurface] = useState<'dark' | 'light'>('light');
  const [activeTokenHex, setActiveTokenHex] = useState<string>('#E73B24');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [folderScale, setFolderScale] = useState(1.05);

  useEffect(() => {
    const syncScale = () => {
      const w = window.innerWidth;
      if (w < 640) setFolderScale(0.95);
      else if (w < 1280) setFolderScale(1.05);
      else setFolderScale(1.12);
    };
    syncScale();
    window.addEventListener('resize', syncScale, { passive: true });
    return () => window.removeEventListener('resize', syncScale);
  }, []);

  useEffect(() => {
    if (activeFolderIdx === null) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveFolderIdx(null);
      if (e.key === 'ArrowLeft') {
        setActiveFolderIdx((prev) =>
          prev === null ? 0 : (prev - 1 + BRAND_PILLARS.length) % BRAND_PILLARS.length
        );
      }
      if (e.key === 'ArrowRight') {
        setActiveFolderIdx((prev) => (prev === null ? 0 : (prev + 1) % BRAND_PILLARS.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeFolderIdx]);

  const handleCopy = async (hex: string) => {
    setActiveTokenHex(hex);
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      // Visual state feedback remains active
    }
    setCopiedHex(hex);
    window.setTimeout(() => setCopiedHex(null), 1600);
  };

  const openDrawerFor = (pillarIdx: number, sheetIdx?: number) => {
    setActiveFolderIdx(pillarIdx);
    if (pillarIdx === 0 && typeof sheetIdx === 'number' && sheetIdx < LIVERY_ANGLES.length) {
      setLiveryAngleIdx(sheetIdx);
    }
  };

  const activePillar = activeFolderIdx !== null ? BRAND_PILLARS[activeFolderIdx] : null;
  const activeAngle = LIVERY_ANGLES[liveryAngleIdx] ?? LIVERY_ANGLES[0];
  const isLightDrawer = activePillar?.drawerTone === 'light';

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#04112B] text-[#F2F4F8]">
      {/* Main Interactive Studio Stage with Rich Multi-Layer Gradient Canvas */}
      <section
        ref={sectionRef}
        data-surface-polarity="dark"
        className="relative flex min-h-screen flex-col justify-between overflow-hidden px-5 pt-28 pb-16 md:px-10 md:pt-32"
        style={{
          background:
            'radial-gradient(ellipse 85% 60% at 18% 12%, rgba(29, 78, 216, 0.34) 0%, transparent 60%), radial-gradient(ellipse 70% 55% at 88% 85%, rgba(231, 59, 36, 0.22) 0%, transparent 58%), linear-gradient(155deg, #06183D 0%, #030B1D 52%, #091B3F 100%)',
        }}
      >
        <HyundaiAeroBackdrop targetRef={sectionRef} variant="full" />

        {/* Clean Minimal Masthead */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px]">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#F2F4F8]/14 pb-6">
            <div>
              <h1 className="font-brand text-4xl font-bold tracking-tight text-[#F2F4F8] sm:text-5xl lg:text-6xl">
                Brand Identity
              </h1>
              <p className="mt-2 max-w-xl text-sm text-[#A8B2C1] sm:text-base">
                Hover a folder to preview its sheets. Click any folder to slide open its full design specification.
              </p>
            </div>

            <PitButton
              to="/garage"
              variant="outline"
              size="sm"
              icon={<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              View 3D Car
            </PitButton>
          </div>
        </div>

        {/* Four Folder Pillars Across Gradient Studio Stage */}
        <div className="relative z-10 mx-auto my-auto grid w-full max-w-[1440px] grid-cols-1 gap-y-14 gap-x-8 py-14 sm:grid-cols-2 xl:grid-cols-4">
          {BRAND_PILLARS.map((pillar, idx) => {
            const isHovered = hoveredFolderIdx === idx;
            const isActive = activeFolderIdx === idx;
            return (
              <div
                key={pillar.id}
                onMouseEnter={() => setHoveredFolderIdx(idx)}
                onMouseLeave={() => setHoveredFolderIdx((prev) => (prev === idx ? null : prev))}
                className="group relative flex flex-col items-center text-center"
              >
                {/* Ambient spotlight behind each folder tinted to its pillar accent */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 h-44 w-44 rounded-full blur-3xl transition-opacity duration-500"
                  style={{
                    backgroundColor: pillar.color,
                    opacity: isHovered || isActive ? 0.34 : 0.14,
                  }}
                />

                <div className="relative flex min-h-[250px] w-full items-center justify-center pt-6">
                  <Folder
                    label={pillar.folderLabel}
                    items={pillar.items}
                    mode="flap"
                    variant="solid"
                    layout="spread"
                    color={pillar.color}
                    paperColor="#ffffff"
                    tabPosition="right"
                    openOn="hover"
                    size={folderScale}
                    tilt={0.55}
                    speed={1.05}
                    bounce={0.42}
                    peek
                    intro
                    draggable={false}
                    zoomOnClick={false}
                    onFolderClick={() => openDrawerFor(idx)}
                    onItemClick={(_item, sheetIdx) => openDrawerFor(idx, sheetIdx)}
                    theme="dark"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => openDrawerFor(idx)}
                  className="mt-4 inline-flex flex-col items-center gap-1 rounded-2xl px-4 py-2 transition-colors hover:bg-[#F2F4F8]/6"
                >
                  <span className="font-brand text-xs font-semibold text-[#E73B24]">
                    {pillar.index}
                  </span>
                  <span className="font-brand text-2xl font-bold text-[#F2F4F8] transition-colors group-hover:text-white">
                    {pillar.title}
                  </span>
                  <span className="text-xs text-[#A8B2C1]">{pillar.subtitle}</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Subtle Bottom Footer Hint */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 border-t border-[#F2F4F8]/10 pt-5 text-xs text-[#A8B2C1]">
          <span>Click any folder above to open its specification panel</span>
          <span>Hyundai Group Formula 1 Concept Identity</span>
        </div>
      </section>

      {/* Aston Martin F1 Style Half-Screen Right Pop-Up Drawer */}
      <AnimatePresence>
        {activePillar && activeFolderIdx !== null && (
          <>
            {/* Dimmed Backdrop Blur Layer */}
            <motion.div
              key="brand-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.32 }}
              onClick={() => setActiveFolderIdx(null)}
              aria-hidden="true"
              className="fixed inset-0 z-[79] bg-[#020816]/65 backdrop-blur-sm"
            />

            {/* Full-Height Half-Screen Drawer Sweeping In From Right */}
            <motion.aside
              key="brand-drawer-panel"
              role="dialog"
              aria-modal="true"
              aria-label={`${activePillar.title} specification`}
              data-lenis-prevent=""
              initial={
                reduced
                  ? { opacity: 0 }
                  : { x: '100%', clipPath: 'inset(0% 0% 0% 100%)' }
              }
              animate={
                reduced
                  ? { opacity: 1 }
                  : { x: '0%', clipPath: 'inset(0% 0% 0% 0%)' }
              }
              exit={
                reduced
                  ? { opacity: 0 }
                  : { x: '100%', clipPath: 'inset(0% 0% 0% 100%)' }
              }
              transition={{ duration: reduced ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
              style={{
                background: activePillar.drawerGradient,
              }}
              className={`fixed inset-y-0 right-0 z-[80] flex w-full flex-col overflow-y-auto shadow-[-24px_0_80px_rgba(0,0,0,0.6)] md:w-[56vw] lg:w-[50vw] ${
                isLightDrawer ? 'text-[#081F48]' : 'text-[#F2F4F8]'
              }`}
            >
              {/* Adaptive Ambient Gradient Flare Inside Drawer */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full blur-3xl transition-colors duration-500"
                style={{
                  backgroundColor:
                    activeFolderIdx === 2 ? activeTokenHex : activePillar.accentGlow,
                  opacity: activeFolderIdx === 2 ? 0.28 : 1,
                }}
              />

              {/* Top Navigation & Close Bar */}
              <div
                className={`relative z-10 flex items-center justify-between gap-4 border-b px-6 py-5 sm:px-10 ${
                  isLightDrawer ? 'border-[#081F48]/12' : 'border-[#F2F4F8]/12'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  {BRAND_PILLARS.map((pillar, idx) => {
                    const current = idx === activeFolderIdx;
                    return (
                      <button
                        key={pillar.id}
                        type="button"
                        onClick={() => openDrawerFor(idx)}
                        className={`pit-chamfer-sm px-3 py-1 font-mono-data text-xs font-semibold transition-colors ${
                          current
                            ? 'bg-[#E73B24] text-[#000000]'
                            : isLightDrawer
                              ? 'text-[#4A5568] hover:bg-[#081F48]/8 hover:text-[#081F48]'
                              : 'text-[#A8B2C1] hover:bg-[#F2F4F8]/10 hover:text-[#F2F4F8]'
                        }`}
                      >
                        {pillar.index}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <PitIconButton
                    ariaLabel="Previous brand folder"
                    size="sm"
                    surface={isLightDrawer ? 'light' : 'dark'}
                    onClick={() =>
                      openDrawerFor(
                        (activeFolderIdx - 1 + BRAND_PILLARS.length) % BRAND_PILLARS.length
                      )
                    }
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </PitIconButton>
                  <PitIconButton
                    ariaLabel="Next brand folder"
                    size="sm"
                    surface={isLightDrawer ? 'light' : 'dark'}
                    onClick={() => openDrawerFor((activeFolderIdx + 1) % BRAND_PILLARS.length)}
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </PitIconButton>
                  <PitButton
                    variant="outline"
                    size="sm"
                    surface={isLightDrawer ? 'light' : 'dark'}
                    ariaLabel="Close drawer"
                    onClick={() => setActiveFolderIdx(null)}
                    iconBefore={<X className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    Close
                  </PitButton>
                </div>
              </div>

              {/* Staggered Drawer Body Switching Cleanly Between Pillars */}
              <div className="relative z-10 flex-1 px-6 py-8 sm:px-10 sm:py-10">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePillar.id}
                    initial={reduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? undefined : { opacity: 0, y: -16 }}
                    transition={{ duration: reduced ? 0 : 0.36, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <p className="font-brand text-xs font-semibold text-[#E73B24]">
                      {activePillar.index} / Brand System
                    </p>
                    <h2 className="mt-2 font-brand text-4xl font-bold tracking-tight sm:text-5xl">
                      {activePillar.title}
                    </h2>

                    {/* 01 · CAR LIVERY */}
                    {activeFolderIdx === 0 && (
                      <div className="mt-7 space-y-6">
                        <div className="flex flex-wrap gap-2">
                          {LIVERY_ANGLES.map((angle, idx) => (
                            <button
                              key={angle.id}
                              type="button"
                              onClick={() => setLiveryAngleIdx(idx)}
                              className={`pit-chamfer-sm px-4 py-1.5 font-mono-data text-xs font-semibold transition-colors ${
                                idx === liveryAngleIdx
                                  ? 'bg-[#E73B24] text-[#000000]'
                                  : 'bg-[#F2F4F8]/10 text-[#A8B2C1] hover:bg-[#F2F4F8]/18 hover:text-[#F2F4F8]'
                              }`}
                            >
                              {angle.label}
                            </button>
                          ))}
                        </div>

                        <AnimatePresence mode="wait">
                          <motion.div
                            key={activeAngle.id}
                            initial={reduced ? false : { opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={reduced ? undefined : { opacity: 0, scale: 0.98 }}
                            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden rounded-2xl bg-[#020816]"
                          >
                            <img
                              src={activeAngle.src}
                              alt={activeAngle.label}
                              className="aspect-[16/10] w-full object-cover"
                            />
                          </motion.div>
                        </AnimatePresence>

                        <p className="text-sm leading-relaxed text-[#A8B2C1] sm:text-base">
                          {activeAngle.caption}
                        </p>

                        <div className="border-t border-[#F2F4F8]/12 pt-5">
                          <PitButton
                            to="/garage"
                            variant="light"
                            icon={<ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
                          >
                            Open Interactive 3D Car
                          </PitButton>
                        </div>
                      </div>
                    )}

                    {/* 02 · TEAM MARKS (Bright Ice-Silk Surface Refresh) */}
                    {activeFolderIdx === 1 && (
                      <div className="mt-7 space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <p className="text-sm text-[#4A5568]">
                            Preview official team marks across light and dark chassis backgrounds.
                          </p>
                          <div className="inline-flex rounded-full bg-[#081F48]/8 p-1">
                            <button
                              type="button"
                              onClick={() => setMarkSurface('light')}
                              className={`rounded-full px-3.5 py-1 font-brand text-xs font-semibold transition-colors ${
                                markSurface === 'light'
                                  ? 'bg-[#081F48] text-[#F2F4F8]'
                                  : 'text-[#4A5568] hover:text-[#081F48]'
                              }`}
                            >
                              Light
                            </button>
                            <button
                              type="button"
                              onClick={() => setMarkSurface('dark')}
                              className={`rounded-full px-3.5 py-1 font-brand text-xs font-semibold transition-colors ${
                                markSurface === 'dark'
                                  ? 'bg-[#E73B24] text-[#000000]'
                                  : 'text-[#4A5568] hover:text-[#081F48]'
                              }`}
                            >
                              Dark
                            </button>
                          </div>
                        </div>

                        <div className="divide-y divide-[#081F48]/12 border-t border-b border-[#081F48]/12">
                          {LOGO_ASSETS.map((mark) => (
                            <div
                              key={mark.title}
                              className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center"
                            >
                              <div
                                className={`flex h-16 w-36 shrink-0 items-center justify-center rounded-xl p-3 transition-colors ${
                                  markSurface === 'dark' ? 'bg-[#081F48]' : 'bg-white'
                                }`}
                              >
                                <img
                                  src={mark.src}
                                  alt={mark.title}
                                  className={`max-h-full max-w-full object-contain ${
                                    markSurface === 'dark' && mark.surface === 'light'
                                      ? 'brightness-0 invert'
                                      : ''
                                  }`}
                                />
                              </div>
                              <div>
                                <h3 className="font-brand text-base font-bold text-[#081F48]">
                                  {mark.title}
                                </h3>
                                <p className="mt-0.5 text-xs leading-relaxed text-[#4A5568] sm:text-sm">
                                  {mark.note}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 03 · COLOR SYSTEM (Live Token-Reactive Gradient Strips) */}
                    {activeFolderIdx === 2 && (
                      <div className="mt-7 space-y-5">
                        <p className="text-sm text-[#A8B2C1]">
                          Hover or click any color ribbon below to copy its HEX token and shift the studio ambient glow.
                        </p>

                        <div className="space-y-2.5">
                          {BRAND_META.colors.map((token) => {
                            const copied = copiedHex === token.hex;
                            const isLight = token.hex === '#F2F4F8' || token.hex === '#A8B2C1';
                            return (
                              <button
                                key={token.hex}
                                type="button"
                                onMouseEnter={() => setActiveTokenHex(token.hex)}
                                onClick={() => handleCopy(token.hex)}
                                className="group flex w-full items-center justify-between gap-4 rounded-2xl bg-[#F2F4F8]/6 p-3.5 pr-5 text-left transition-all hover:bg-[#F2F4F8]/12"
                              >
                                <div className="flex items-center gap-4">
                                  <span
                                    className="flex h-12 w-20 shrink-0 items-center justify-center rounded-xl font-brand text-xs font-bold ring-1 ring-white/15"
                                    style={{
                                      backgroundColor: token.hex,
                                      color: isLight ? '#04112B' : '#F2F4F8',
                                    }}
                                  >
                                    {token.hex}
                                  </span>
                                  <div>
                                    <p className="font-brand text-base font-bold text-[#F2F4F8]">
                                      {token.name}
                                    </p>
                                    <p className="text-xs text-[#A8B2C1]">{token.role}</p>
                                  </div>
                                </div>

                                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#F2F4F8]/10 px-3.5 py-1.5 font-brand text-xs font-semibold text-[#F2F4F8] transition-colors group-hover:bg-[#E73B24] group-hover:text-[#000000]">
                                  {copied ? (
                                    <>
                                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>Copy</span>
                                    </>
                                  )}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* 04 · TYPOGRAPHY & DRIVER GEAR */}
                    {activeFolderIdx === 3 && (
                      <div className="mt-7 space-y-7">
                        <div className="space-y-5 divide-y divide-[#F2F4F8]/12 border-t border-b border-[#F2F4F8]/12 py-5">
                          <div>
                            <p className="text-xs font-medium text-[#A8B2C1]">
                              Display · Barlow Condensed
                            </p>
                            <p className="mt-1.5 font-display text-4xl leading-none font-extrabold uppercase text-[#F2F4F8] sm:text-5xl">
                              Aerodynamic Precision #27
                            </p>
                          </div>
                          <div className="pt-5">
                            <p className="text-xs font-medium text-[#A8B2C1]">
                              Editorial Accent · Fraunces Italic
                            </p>
                            <p className="mt-1.5 font-editorial text-2xl italic text-[#F2F4F8] sm:text-3xl">
                              Disciplined surfaces at broadcast speed.
                            </p>
                          </div>
                          <div className="pt-5">
                            <p className="text-xs font-medium text-[#A8B2C1]">
                              Interface &amp; Body · Space Grotesk &amp; Plus Jakarta Sans
                            </p>
                            <p className="mt-1.5 text-sm leading-relaxed text-[#A8B2C1]">
                              Geometric headings paired with crisp legible sans body copy and tabular timing digits.
                            </p>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="overflow-hidden rounded-2xl bg-[#020816]">
                              <img
                                src="/assets/helmet/08_helmet_side.webp"
                                alt="Driver helmet side profile"
                                className="h-44 w-full object-cover"
                              />
                            </div>
                            <div className="overflow-hidden rounded-2xl bg-[#020816]">
                              <img
                                src="/assets/racewear/07_wearpack_front.webp"
                                alt="Team fireproof racewear front"
                                className="h-44 w-full object-cover"
                              />
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-3">
                            {DRIVERS.map((driver) => (
                              <Link
                                key={driver.slug}
                                to={`/team/${driver.slug}`}
                                className="flex flex-1 items-center justify-between gap-4 rounded-2xl bg-[#F2F4F8] px-4 py-3 text-[#04112B] transition-transform hover:scale-[1.01]"
                              >
                                <img
                                  src={driver.labelGraphic}
                                  alt={driver.name}
                                  className="h-7 w-auto object-contain"
                                />
                                <img
                                  src={driver.numberBadge}
                                  alt={`Racing number ${driver.number}`}
                                  className="h-9 w-auto object-contain"
                                />
                              </Link>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
