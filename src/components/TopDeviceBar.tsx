import {
  ArrowLeft,
  BookOpen,
  Box,
  Camera,
  Cpu,
  Gamepad2,
  Headphones,
  Keyboard,
  Laptop,
  Layers,
  Monitor,
  Plane,
  SlidersHorizontal,
  Smartphone,
  Speaker,
  Tablet,
  Watch,
  Wifi,
} from 'lucide-react';
import { CATALOG_DEVICES_META } from '../data/deviceCatalogData';
import type { DeviceId } from '../types/teardown';

const DEVICE_ICON_MAP: Record<DeviceId, typeof Smartphone> = {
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

interface TopDeviceBarProps {
  activeDevice: DeviceId;
  onSelectDevice: (id: DeviceId) => void;
  onBackToCatalog: () => void;
  partCount: number;
  layerPanelOpen: boolean;
  onToggleLayerPanel: () => void;
  onOpenReferenceViews: () => void;
  hasSelection: boolean;
  onToggleInspector: () => void;
}

export function TopDeviceBar({
  activeDevice,
  onSelectDevice,
  onBackToCatalog,
  partCount,
  layerPanelOpen,
  onToggleLayerPanel,
  onOpenReferenceViews,
  hasSelection,
  onToggleInspector,
}: TopDeviceBarProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-20 flex items-center justify-between gap-2.5 sm:gap-4 px-3 sm:px-5 py-2.5 bg-[#10141d]/95 border-b border-white/10">
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onBackToCatalog}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-[#171c28] hover:bg-[#1f2636] border border-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Catalog</span>
        </button>

        <button
          type="button"
          onClick={onToggleLayerPanel}
          aria-pressed={layerPanelOpen}
          title="Toggle 16-Layer Explorer"
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
            layerPanelOpen
              ? 'bg-sky-500/20 text-sky-300 border-sky-400/40'
              : 'bg-[#171c28] text-slate-300 hover:text-white border-white/10 hover:bg-[#1f2636]'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden md:inline">Layers ({partCount})</span>
          <span className="md:hidden">L{partCount}</span>
        </button>
      </div>

      <nav
        aria-label="Device Selector"
        className="flex items-center gap-1 p-1 rounded-lg bg-[#0b0e14] border border-white/10 overflow-x-auto max-w-full"
      >
        {CATALOG_DEVICES_META.map((dev) => {
          const Icon = DEVICE_ICON_MAP[dev.id] || Cpu;
          const isActive = dev.id === activeDevice;
          return (
            <button
              key={dev.id}
              type="button"
              onClick={() => onSelectDevice(dev.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                isActive
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{dev.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenReferenceViews}
          title="Open numbered 01-16 exploded sheet & multi-angle renders"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#171c28] text-slate-200 hover:text-white hover:bg-[#1f2636] border border-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden lg:inline">Reference Views</span>
          <span className="lg:hidden">Refs</span>
        </button>

        <button
          type="button"
          onClick={onToggleInspector}
          className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 border ${
            hasSelection
              ? 'bg-sky-500/15 text-sky-300 border-sky-400/40'
              : 'bg-[#171c28] text-slate-200 border-white/10 hover:bg-[#1f2636]'
          }`}
        >
          <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">
            {hasSelection ? 'Close Inspector' : 'Inspect'}
          </span>
        </button>
      </div>
    </header>
  );
}
