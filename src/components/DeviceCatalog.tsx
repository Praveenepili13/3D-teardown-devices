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
  Search,
  Smartphone,
  Speaker,
  Tablet,
  Watch,
  Wifi,
  X,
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
  const [searchQuery, setSearchQuery] = useState('');
  const [thumbnails, setThumbnails] = useState<Partial<Record<DeviceId, string>>>(() =>
    getCachedThumbnails()
  );

  useEffect(() => {
    const ids = CATALOG_DEVICES_META.map((d) => d.id);
    return generateAllThumbnails(ids, (id, dataUrl) => {
      setThumbnails((prev) => ({ ...prev, [id]: dataUrl }));
    });
  }, []);

  const query = searchQuery.trim().toLowerCase();
  const filteredDevices = CATALOG_DEVICES_META.filter((d) => {
    if (activeFilter !== 'All' && d.groupFilter !== activeFilter) return false;
    if (!query) return true;
    return (
      d.name.toLowerCase().includes(query) ||
      d.category.toLowerCase().includes(query) ||
      d.summary.toLowerCase().includes(query)
    );
  });

  return (
    <div className="h-screen w-full overflow-y-auto lab-scroll bg-[#111317] text-[#f2f4f7]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-8 px-6 sm:px-10 py-3.5 bg-[#14171c] border-b border-[#262b35]">
        <a
          href="#catalog-top"
          onClick={(e) => {
            e.preventDefault();
            setActiveFilter('All');
            setSearchQuery('');
          }}
          className="font-display text-lg font-bold tracking-tight text-[#f2f4f7] whitespace-nowrap shrink-0"
        >
          Teardown Lab
        </a>

        <nav
          aria-label="Hardware Categories"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#9aa3b2]"
        >
          {CATEGORY_FILTERS.slice(1).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveFilter(cat)}
              className={`hover:text-[#f2f4f7] transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 border-b ${
                activeFilter === cat
                  ? 'text-[#f2f4f7] border-[#f97316]'
                  : 'border-transparent'
              }`}
            >
              {cat}
            </button>
          ))}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onSelectDevice('smartphone')}
            className="px-4 py-2 rounded-md text-xs font-semibold bg-[#f97316] text-[#111317] hover:bg-[#fb923c] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316]"
          >
            Open Workbench
          </button>
        </div>
      </header>

      <main id="catalog-top" className="max-w-[1380px] mx-auto px-6 sm:px-10 pt-10 pb-16">
        {/* Editorial Workbench Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#262b35]">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#f97316] mb-2">
              3D Hardware Engineering Laboratory
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#f2f4f7] leading-[1.12] text-balance">
              Inspect 15 devices from outer housing to silicon die
            </h1>
            <p className="mt-3 text-sm sm:text-[15px] text-[#9aa3b2] leading-relaxed">
              Orbit underneath any chassis in full 360°, isolate internal subsystems, toggle layer visibility, compare reference diagrams, and query the hardware tutor.
            </p>
          </div>

          {/* Search Input */}
          <div className="w-full lg:w-[320px] shrink-0">
            <label htmlFor="catalog-search" className="sr-only">
              Search hardware devices
            </label>
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-[#717b8a] absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="catalog-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search devices or parts..."
                className="w-full pl-9 pr-8 py-2 rounded-md bg-[#181b21] border border-[#2c323d] text-sm text-[#f2f4f7] placeholder:text-[#687282] focus:outline-none focus:border-[#f97316]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 p-1 text-[#717b8a] hover:text-[#f2f4f7] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Interactive Filter Tabs + Specimen Count */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-5">
          <div
            role="tablist"
            aria-label="Filter hardware categories"
            className="flex flex-wrap items-center gap-1.5"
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
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    active
                      ? 'bg-[#f97316] text-[#111317] border-[#f97316] font-semibold'
                      : 'bg-[#181b21] text-[#b1bac7] hover:text-[#f2f4f7] border-[#2a2f3a] hover:border-[#3c4352]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="font-mono-tabular text-xs text-[#9aa3b2]">
            Showing {filteredDevices.length} of {CATALOG_DEVICES_META.length} hardware assemblies
          </div>
        </div>

        {/* Device Grid */}
        {filteredDevices.length === 0 ? (
          <div className="py-16 text-center border border-[#262b35] rounded-lg bg-[#16191f]">
            <p className="text-sm text-[#b1bac7] mb-3">
              No hardware devices match "{searchQuery}".
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveFilter('All');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-md text-xs font-medium bg-[#222731] text-[#f2f4f7] hover:bg-[#2c323f] cursor-pointer"
            >
              Show All 15 Devices
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDevices.map((device) => {
              const Icon = ICON_MAP[device.id] || Cpu;
              const thumb = thumbnails[device.id];

              return (
                <button
                  key={device.id}
                  type="button"
                  onClick={() => onSelectDevice(device.id)}
                  className="group text-left bg-[#16191f] border border-[#2a2f3a] hover:border-[#f97316]/80 rounded-lg overflow-hidden transition-colors flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316]"
                >
                  <div className="relative w-full aspect-[16/10] bg-[#101216] border-b border-[#262b35] overflow-hidden flex items-center justify-center">
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={`${device.name} exploded 3D preview`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-2 text-[#6e7787]">
                        <Icon className="w-9 h-9 text-[#9aa3b2]" aria-hidden="true" />
                        <span className="font-mono-tabular text-xs">Preparing 3D Preview</span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#9aa3b2] mb-1.5">
                        <span className="text-[#f97316] font-medium">{device.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{device.layersCount} Layers</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{device.microPartsLabel}</span>
                      </div>

                      <h2 className="font-display text-lg font-bold text-[#f2f4f7] mb-2">
                        {device.name}
                      </h2>

                      <p className="text-xs text-[#9aa3b2] leading-relaxed mb-3">
                        {device.summary}
                      </p>

                      <div className="text-[11px] text-[#7c8594] leading-snug">
                        {device.accuracySummary}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#242933] flex items-center justify-between gap-3">
                      <span className="text-[11px] text-[#7c8594] truncate">
                        {device.learningModes.slice(0, 3).join(' · ')}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f97316] group-hover:text-[#fb923c] whitespace-nowrap shrink-0">
                        <span>Explore 3D</span>
                        <ArrowRight
                          className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
