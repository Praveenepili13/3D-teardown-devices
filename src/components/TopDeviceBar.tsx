import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Box,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Gamepad2,
  Headphones,
  Keyboard,
  Laptop,
  Layers,
  Monitor,
  PanelRight,
  Plane,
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
  layerPanelVisible: boolean;
  onToggleLayerPanel: () => void;
  inspectorPanelVisible: boolean;
  onToggleInspectorPanel: () => void;
  onOpenReferenceViews: () => void;
}

export function TopDeviceBar({
  activeDevice,
  onSelectDevice,
  onBackToCatalog,
  partCount,
  layerPanelVisible,
  onToggleLayerPanel,
  inspectorPanelVisible,
  onToggleInspectorPanel,
  onOpenReferenceViews,
}: TopDeviceBarProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement | null>(null);

  const activeIdx = CATALOG_DEVICES_META.findIndex((d) => d.id === activeDevice);
  const currentMeta = CATALOG_DEVICES_META[activeIdx] || CATALOG_DEVICES_META[0];
  const ActiveIcon = DEVICE_ICON_MAP[activeDevice] || Cpu;

  useEffect(() => {
    if (!pickerOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPickerOpen(false);
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [pickerOpen]);

  const handleStepDevice = (dir: -1 | 1) => {
    const nextIdx =
      (activeIdx + dir + CATALOG_DEVICES_META.length) % CATALOG_DEVICES_META.length;
    onSelectDevice(CATALOG_DEVICES_META[nextIdx].id);
  };

  return (
    <header className="relative z-30 flex items-center justify-between gap-2 px-2.5 sm:px-4 h-11 bg-[#15181e] border-b border-[#272c36] shrink-0">
      {/* Left Zone: Back to Catalog + Wordmark */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onBackToCatalog}
          title="Back to Device Catalog"
          className="flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded text-[11px] font-medium text-[#d1d7e0] hover:text-[#f2f4f7] bg-[#1e222b] hover:bg-[#272c38] border border-[#2f3542] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Catalog</span>
        </button>

        <span className="hidden xl:inline font-display text-sm font-bold tracking-tight text-[#f2f4f7] whitespace-nowrap shrink-0">
          Teardown Lab
        </span>
      </div>

      {/* Center Zone: Single-Line Device Switcher */}
      <div ref={pickerRef} className="relative flex items-center gap-1 min-w-0">
        <button
          type="button"
          onClick={() => handleStepDevice(-1)}
          title="Previous device"
          aria-label="Previous device"
          className="p-1 rounded bg-[#1e222b] hover:bg-[#272c38] text-[#b1bac7] hover:text-[#f2f4f7] border border-[#2f3542] transition-colors cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => setPickerOpen((prev) => !prev)}
          aria-expanded={pickerOpen}
          aria-haspopup="listbox"
          className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#1e222b] hover:bg-[#272c38] border border-[#323946] text-xs font-medium text-[#f2f4f7] transition-colors whitespace-nowrap min-w-0 cursor-pointer"
        >
          <ActiveIcon className="w-3.5 h-3.5 text-[#f97316] shrink-0" aria-hidden="true" />
          <span className="font-semibold truncate max-w-[125px] sm:max-w-none">
            {currentMeta.shortLabel}
          </span>
          <span className="hidden md:inline text-[#7c8594]" aria-hidden="true">
            ·
          </span>
          <span className="hidden md:inline font-mono-tabular text-[11px] text-[#9aa3b2]">
            {partCount || currentMeta.layersCount}L
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#9aa3b2] shrink-0 transition-transform ${
              pickerOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={() => handleStepDevice(1)}
          title="Next device"
          aria-label="Next device"
          className="p-1 rounded bg-[#1e222b] hover:bg-[#272c38] text-[#b1bac7] hover:text-[#f2f4f7] border border-[#2f3542] transition-colors cursor-pointer shrink-0"
        >
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>

        {pickerOpen && (
          <div
            role="listbox"
            aria-label="Select 3D Hardware Device"
            className="fixed sm:absolute left-2 right-2 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 top-[48px] sm:top-[calc(100%+6px)] w-auto sm:w-[640px] max-w-[calc(100vw-16px)] bg-[#16191f] border border-[#2f3542] rounded-lg shadow-2xl p-2.5 z-50"
          >
            <div className="flex items-center justify-between px-1 pb-1.5 mb-1.5 border-b border-[#262b35]">
              <span className="text-xs font-semibold text-[#f2f4f7]">
                All 15 Hardware Devices
              </span>
              <span className="font-mono-tabular text-[11px] text-[#9aa3b2]">
                Select model
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-[60vh] overflow-y-auto lab-scroll">
              {CATALOG_DEVICES_META.map((dev) => {
                const Icon = DEVICE_ICON_MAP[dev.id] || Cpu;
                const isSelected = dev.id === activeDevice;
                return (
                  <button
                    key={dev.id}
                    role="option"
                    aria-selected={isSelected}
                    type="button"
                    onClick={() => {
                      onSelectDevice(dev.id);
                      setPickerOpen(false);
                    }}
                    className={`flex items-center justify-between gap-1.5 px-2.5 py-2 rounded text-left text-xs transition-colors cursor-pointer border ${
                      isSelected
                        ? 'bg-[#f97316]/15 text-[#f2f4f7] border-[#f97316]'
                        : 'bg-[#1c2028] text-[#c8cfd9] hover:text-[#f2f4f7] hover:bg-[#232833] border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isSelected ? 'text-[#f97316]' : 'text-[#8c96a6]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="font-medium truncate">{dev.shortLabel}</span>
                    </span>
                    <span className="font-mono-tabular text-[10px] text-[#8c96a6] shrink-0">
                      {dev.layersCount}L
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Right Zone: Desktop Side Dock Toggles + Compact Reference Sheets */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onToggleLayerPanel}
          aria-pressed={layerPanelVisible}
          className={`hidden lg:flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
            layerPanelVisible
              ? 'bg-[#f97316]/15 text-[#fb923c] border-[#f97316]/60'
              : 'bg-[#1e222b] text-[#c8cfd9] hover:text-[#f2f4f7] border-[#2f3542] hover:bg-[#272c38]'
          }`}
        >
          <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Layers</span>
        </button>

        <button
          type="button"
          onClick={onToggleInspectorPanel}
          aria-pressed={inspectorPanelVisible}
          className={`hidden lg:flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
            inspectorPanelVisible
              ? 'bg-[#f97316]/15 text-[#fb923c] border-[#f97316]/60'
              : 'bg-[#1e222b] text-[#c8cfd9] hover:text-[#f2f4f7] border-[#2f3542] hover:bg-[#272c38]'
          }`}
        >
          <PanelRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Inspector</span>
        </button>

        <button
          type="button"
          onClick={onOpenReferenceViews}
          title="Reference Sheets & 360 Renders"
          className="flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold bg-[#f97316] text-[#111317] hover:bg-[#fb923c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Reference Sheets</span>
          <span className="sm:hidden">Refs</span>
        </button>
      </div>
    </header>
  );
}
