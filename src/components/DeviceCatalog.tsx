import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Box,
  Camera,
  Cpu,
  Gamepad2,
  Headphones,
  Keyboard,
  Laptop,
  Monitor,
  Plane,
  Smartphone,
  Speaker,
  Tablet,
  Watch,
  Wifi,
} from 'lucide-react';
import {
  CATALOG_DEVICES_META,
  type CatalogCategoryFilter,
} from '../data/deviceCatalogData';
import { generateAllThumbnails, getCachedThumbnails } from '../three/thumbnailRenderer';
import type { DeviceId } from '../types/teardown';

const CATEGORY_FILTERS: CatalogCategoryFilter[] = [
  'All',
  'Mobile & Wearables',
  'Compute & Systems',
  'Audio & Peripherals',
  'Optics & Maker',
];

const ICON_MAP: Record<DeviceId, typeof Smartphone> = {
  smartphone: Smartphone,
  laptop: Laptop,
  tablet: Tablet,
  desktop: Monitor,
  smartwatch: Watch,
  camera: Camera,
  earbuds: Headphones,
  controller: Gamepad2,
  router: Wifi,
  printer3d: Box,
  keyboard: Keyboard,
  speaker: Speaker,
  watch: Watch,
  drone: Plane,
  gpu: Cpu,
};

export const CATALOG_DEVICES = CATALOG_DEVICES_META;

interface DeviceCatalogProps {
  onSelectDevice: (id: DeviceId) => void;
}

export function DeviceCatalog({ onSelectDevice }: DeviceCatalogProps) {
  const [activeFilter, setActiveFilter] = useState<CatalogCategoryFilter>('All');
  const [thumbnails, setThumbnails] = useState<Partial<Record<DeviceId, string>>>(() =>
    getCachedThumbnails()
  );

  useEffect(() => {
    const ids = CATALOG_DEVICES_META.map((d) => d.id);
    return generateAllThumbnails(ids, (id, dataUrl) => {
      setThumbnails((prev) => ({ ...prev, [id]: dataUrl }));
    });
  }, []);

  const filteredDevices =
    activeFilter === 'All'
      ? CATALOG_DEVICES_META
      : CATALOG_DEVICES_META.filter((d) => d.groupFilter === activeFilter);

  return (
    <div className="h-screen w-full overflow-y-auto bg-[#0b0e14] text-slate-100">
      <div
        className="fixed inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.08) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <header className="sticky top-0 z-20 flex items-center justify-between gap-4 px-5 sm:px-10 py-4 bg-[#0b0e14]/95 border-b border-white/10">
        <div className="font-display text-lg font-semibold tracking-tight text-slate-50 whitespace-nowrap shrink-0">
          3D Device Teardown &amp; Assembly Lab
        </div>

        <nav className="hidden lg:flex items-center gap-5 text-xs sm:text-sm text-slate-400">
          <span className="whitespace-nowrap">15 Hardware Devices</span>
          <span aria-hidden="true">·</span>
          <span className="whitespace-nowrap">16-Layer Interactive Architecture</span>
          <span aria-hidden="true">·</span>
          <span className="whitespace-nowrap">Full 360° &amp; Underside Inspection</span>
        </nav>

        <button
          type="button"
          onClick={() => onSelectDevice('tablet')}
          className="px-4 py-2 rounded-lg text-xs font-medium bg-sky-500 text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          Launch Pro Tablet
        </button>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-5 sm:px-10 pt-8 pb-16">
        <div className="max-w-3xl mb-7">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-slate-50 leading-tight text-balance mb-3">
            Explore 15 hardware assemblies in interactive 360° 3D
          </h1>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            Every core system dismantles into 16–17 individual internal component groups with live coordinates, X-Ray shell view, step-by-step teardown playback, numbered reference sheets, and an engineering tutor.
          </p>
        </div>

        {/* Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter hardware categories"
          className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-7"
        >
          {CATEGORY_FILTERS.map((cat) => {
            const active = activeFilter === cat;
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setActiveFilter(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? 'bg-sky-500/20 text-sky-300 border-sky-400/50'
                    : 'bg-[#121620] text-slate-400 hover:text-slate-100 border-white/10'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Device Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDevices.map((device) => {
            const Icon = ICON_MAP[device.id] || Cpu;
            const thumb = thumbnails[device.id];

            return (
              <button
                key={device.id}
                type="button"
                onClick={() => onSelectDevice(device.id)}
                className="group text-left bg-[#121620] border border-white/10 hover:border-sky-400/50 rounded-xl overflow-hidden transition-colors flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <div className="relative w-full aspect-[16/10] bg-[#0d1119] border-b border-white/10 overflow-hidden flex items-center justify-center">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={`${device.name} exploded 3D preview`}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2 text-slate-500">
                      <Icon className="w-10 h-10 text-sky-400/60" aria-hidden="true" />
                      <span className="font-mono-tabular text-xs">Rendering 3D Preview</span>
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-3.5">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                      <span className="text-sky-300 font-medium">{device.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular font-semibold text-slate-200">
                        {device.layersCount} Component Groups
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{device.microPartsLabel}</span>
                    </div>

                    <h2 className="font-display text-lg font-semibold text-slate-50">
                      {device.name}
                    </h2>

                    <p className="text-xs text-slate-400 leading-relaxed">{device.summary}</p>

                    <div className="text-[11px] text-slate-400 pt-1">
                      <span className="text-slate-500">Modes: </span>
                      <span>{device.learningModes.join(' · ')}</span>
                    </div>

                    <div className="text-[11px] text-amber-300/85">
                      <span className="text-slate-500">Model Scope: </span>
                      <span>{device.accuracySummary}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                    <span className="text-[11px] text-slate-500 truncate">
                      {device.highlights}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-300 group-hover:text-sky-200 whitespace-nowrap shrink-0">
                      <span>Explore in 3D</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}
