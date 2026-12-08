import {
  ArrowLeft,
  Camera,
  Cpu,
  Gamepad2,
  Keyboard,
  Laptop,
  Layers,
  Plane,
  Smartphone,
  Watch,
} from 'lucide-react';
import type { DeviceId } from '../types/teardown';

interface DeviceOption {
  id: DeviceId;
  label: string;
  icon: typeof Smartphone;
}

const DEVICE_OPTIONS: DeviceOption[] = [
  { id: 'smartphone', label: 'Smartphone', icon: Smartphone },
  { id: 'laptop', label: 'Laptop', icon: Laptop },
  { id: 'watch', label: 'Watch', icon: Watch },
  { id: 'controller', label: 'Controller', icon: Gamepad2 },
  { id: 'drone', label: 'Drone', icon: Plane },
  { id: 'gpu', label: 'Graphics Card', icon: Cpu },
  { id: 'camera', label: 'Camera', icon: Camera },
  { id: 'keyboard', label: 'Keyboard', icon: Keyboard },
];

interface TopDeviceBarProps {
  activeDevice: DeviceId;
  onSelectDevice: (id: DeviceId) => void;
  onBackToCatalog: () => void;
  partCount: number;
  hasSelection: boolean;
  onToggleInspector: () => void;
}

export function TopDeviceBar({
  activeDevice,
  onSelectDevice,
  onBackToCatalog,
  partCount,
  hasSelection,
  onToggleInspector,
}: TopDeviceBarProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-20 flex items-center justify-between gap-3 sm:gap-5 px-3 sm:px-6 py-2.5 bg-[#10141d]/95 border-b border-white/10">
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onBackToCatalog}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-[#171c28] hover:bg-[#1f2636] border border-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Devices</span>
        </button>
        <div className="hidden xl:block font-display text-base font-semibold tracking-tight text-slate-100 whitespace-nowrap shrink-0">
          Teardown Lab
        </div>
      </div>

      <nav
        aria-label="Device Selector"
        className="flex items-center gap-1 p-1 rounded-lg bg-[#0b0e14] border border-white/10 overflow-x-auto max-w-full"
      >
        {DEVICE_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const isActive = opt.id === activeDevice;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectDevice(opt.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                isActive
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onToggleInspector}
          className={`flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 border ${
            hasSelection
              ? 'bg-sky-500/15 text-sky-300 border-sky-400/40'
              : 'bg-[#171c28] text-slate-200 border-white/10 hover:bg-[#1f2636]'
          }`}
        >
          <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">
            {hasSelection ? 'Close Inspector' : `Inspect Parts (${partCount})`}
          </span>
          <span className="sm:hidden">{hasSelection ? 'Close' : `Parts (${partCount})`}</span>
        </button>
      </div>
    </header>
  );
}
