import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  BRAND_META,
  CAR_ANGLES,
  DRIVERS,
  HELMET_ASSETS,
  MERCH_ITEMS,
  RACEWEAR_ASSETS,
} from '../data/teamData';
import { PageHeader } from '../components/PageHeader';

export function BrandIdentityPage() {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const copyHex = (hex: string) => {
    void navigator.clipboard?.writeText(hex);
    setCopiedHex(hex);
    window.setTimeout(() => setCopiedHex(null), 1500);
  };

  return (
    <>
      <PageHeader
        index="06"
        eyebrow="Brand Identity"
        title="Digital Brand Book"
        description="Cohesive visual system spanning marks, color architecture, condensed motorsport typography, racing numerals, and cross-surface applications."
        variant="light"
      />

      {/* 01 Logo System */}
      <section className="border-b border-[#081F48]/14 bg-white text-[#081F48]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 md:py-20">
          <p className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E73B24]">
            01 / Mark &amp; Lockup Hierarchy
          </p>
          <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
            Primary &amp; Standalone Marks
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: 'Color Lockup', src: BRAND_META.logos.teamColor, note: 'Primary vertical lockup on light grounds' },
              { title: 'Monochrome Dark', src: BRAND_META.logos.teamDark, note: 'High-contrast ink version for editorial print' },
              { title: 'Hyundai Emblem', src: BRAND_META.logos.hyundaiEmblem, note: 'Standalone symbol for compact spaces' },
              { title: 'N Line Mark', src: BRAND_META.logos.nLine, note: 'Performance sub-brand divider element' },
            ].map((mark) => (
              <div key={mark.title} className="border border-[#081F48]/15 bg-[#F2F4F8] p-6">
                <div className="flex h-40 items-center justify-center bg-white p-4 border border-[#081F48]/10">
                  <img src={mark.src} alt={mark.title} className="max-h-full w-auto object-contain" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold uppercase">{mark.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#4A5568]">{mark.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 02 Interactive Color System */}
      <section className="border-b border-[#F2F4F8]/14 bg-[#000000] text-[#F2F4F8]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 md:py-20">
          <div className="flex flex-col justify-between gap-4 border-b border-[#F2F4F8]/14 pb-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E73B24]">
                02 / Color Architecture
              </p>
              <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
                Six-Token Palette (Click to Copy)
              </h2>
            </div>
            <span className="font-mono-data text-xs text-[#A8B2C1]">
              SOURCE: assets/tokens/colors.css
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {BRAND_META.colors.map((c) => {
              const isCopied = copiedHex === c.hex;
              return (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => copyHex(c.hex)}
                  className="group cursor-pointer border border-[#F2F4F8]/15 bg-[#081F48]/30 p-4 text-left transition-colors hover:border-[#E73B24]"
                >
                  <div
                    className="h-24 w-full border border-[#F2F4F8]/15"
                    style={{ backgroundColor: c.hex }}
                  />
                  <div className="mt-4 flex items-center justify-between">
                    <span className="font-mono-data text-base font-semibold text-[#F2F4F8]">
                      {c.hex}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono-data text-[10px] uppercase text-[#A8B2C1] group-hover:text-[#E73B24]">
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#E73B24]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-2xl font-bold uppercase text-[#F2F4F8]">
                    {c.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#A8B2C1]">{c.role}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 03 Typography & Racing Numbers */}
      <section className="border-b border-[#081F48]/14 bg-[#F2F4F8] text-[#081F48]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 md:py-20">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E73B24]">
                03 / Typography System
              </p>
              <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
                Display, Body &amp; Telemetry
              </h2>
              <div className="mt-8 space-y-6 border-t border-[#081F48]/15 pt-6">
                <div>
                  <span className="font-mono-data text-[10px] uppercase tracking-widest text-[#4A5568]">
                    Display Headlines — Barlow Condensed Bold
                  </span>
                  <p className="mt-1 font-display text-5xl font-extrabold uppercase">
                    AaBbCc 0123456789
                  </p>
                </div>
                <div>
                  <span className="font-mono-data text-[10px] uppercase tracking-widest text-[#4A5568]">
                    Editorial Copy — Plus Jakarta Sans
                  </span>
                  <p className="mt-1 text-lg text-[#081F48]">
                    Disciplined hierarchy engineered for high-density race notes and long-form articles.
                  </p>
                </div>
                <div>
                  <span className="font-mono-data text-[10px] uppercase tracking-widest text-[#4A5568]">
                    Technical Data — JetBrains Mono (Tabular)
                  </span>
                  <p className="mt-1 font-mono-data text-base text-[#081F48]">
                    LAP 01:18.402 · #081F48 · CHASSIS-01
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E73B24]">
                04 / Racing Numerals
              </p>
              <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
                Car Identifiers #27 &amp; #28
              </h2>
              <div className="mt-8 grid grid-cols-2 gap-6">
                {DRIVERS.map((d) => (
                  <div key={d.slug} className="border border-[#081F48]/15 bg-white p-6">
                    <div className="flex h-28 items-center justify-center bg-[#F2F4F8] p-4">
                      <img
                        src={d.numberBadge}
                        alt={`Racing number ${d.number}`}
                        className="max-h-full w-auto object-contain"
                      />
                    </div>
                    <p className="mt-4 font-display text-2xl font-bold uppercase text-[#081F48]">
                      {d.name}
                    </p>
                    <p className="font-mono-data text-[11px] text-[#4A5568]">
                      Engine Cover &amp; Nosecone
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 05 Surface Applications */}
      <section className="bg-[#081F48] text-[#F2F4F8]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 md:py-20">
          <p className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E73B24]">
            05 / Identity Applications
          </p>
          <h2 className="mt-2 font-display text-4xl font-extrabold uppercase">
            Car, Wearpack, Helmet &amp; Merchandise
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Livery Chassis', src: CAR_ANGLES[0].image },
              { label: 'Driver Suit', src: RACEWEAR_ASSETS[0].image },
              { label: 'Helmet Protection', src: HELMET_ASSETS[1].image },
              { label: 'Team Outerwear', src: MERCH_ITEMS[2].image },
            ].map((app) => (
              <div key={app.label} className="border border-[#F2F4F8]/15 bg-[#000000]/40 p-5">
                <div className="flex h-48 items-center justify-center bg-[#F2F4F8] p-4">
                  <img src={app.src} alt={app.label} className="max-h-full w-auto object-contain" />
                </div>
                <p className="mt-4 font-display text-xl font-bold uppercase text-[#F2F4F8]">
                  {app.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
