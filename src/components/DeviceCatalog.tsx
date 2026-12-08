import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Camera,
  Cpu,
  Gamepad2,
  Keyboard,
  Laptop,
  Plane,
  Smartphone,
  Watch,
} from 'lucide-react';
import { generateAllThumbnails, getCachedThumbnails } from '../three/thumbnailRenderer';
import type { DeviceId } from '../types/teardown';

export interface CatalogDeviceCard {
  id: DeviceId;
  name: string;
  category: string;
  layersCount: number;
  microPartsLabel: string;
  summary: string;
  highlights: string;
  icon: typeof Smartphone;
}

export const CATALOG_DEVICES: CatalogDeviceCard[] = [
  {
    id: 'smartphone',
    name: 'Modern Smartphone',
    category: 'Mobile Compute',
    layersCount: 17,
    microPartsLabel: '180+ Micro-Parts',
    summary:
      'Ceramic cover glass, capacitive ITO digitizer, LTPO OLED, dual-SIM tray, vapor chamber, EMI brackets, 3nm SoC, RAM/UFS, USB-C, LRA, speakers & antennas.',
    highlights: '17 Individual Internals · 3nm SoC · Triple Periscope · Titanium Frame',
    icon: Smartphone,
  },
  {
    id: 'laptop',
    name: 'Workstation Laptop',
    category: 'Mobile Workstation',
    layersCount: 16,
    microPartsLabel: '170+ Micro-Parts',
    summary:
      'Anodized QHD+ display lid, CNC torque hinges, scissor-switch keyboard, haptic trackpad, CPU + discrete GPU, dual DDR5, NVMe SSD, heatpipes, fans & 99.9 Wh battery.',
    highlights: '16 Individual Internals · CPU + dGPU · Dual Fans & Heatpipes · Thunderbolt 4',
    icon: Laptop,
  },
  {
    id: 'watch',
    name: 'Mechanical Wristwatch',
    category: 'Horology',
    layersCount: 7,
    microPartsLabel: '130+ Micro-Parts',
    summary:
      'Calibre 324 automatic movement with free-sprung balance wheel, Swiss lever pallet fork, ruby bearings, 22K gold rotor, and sapphire exhibition back.',
    highlights: 'Sapphire Bezel · Guilloché Dial · Live Escapement · Gear Train · 22K Rotor',
    icon: Watch,
  },
  {
    id: 'gpu',
    name: 'Desktop Graphics Card',
    category: 'Silicon & Cooling',
    layersCount: 5,
    microPartsLabel: '150+ Micro-Parts',
    summary:
      'Triple-axial fan shroud, 42-fin copper heatpipe stack, 16-phase VRM PCB with 12 GDDR6X chips, exposed 4nm silicon die, and rear spring X-clamp.',
    highlights: 'Triple Fans · 6 Heatpipes · 16-Phase VRM · 4nm Silicon Die · Backplate',
    icon: Cpu,
  },
  {
    id: 'camera',
    name: 'Mirrorless Camera',
    category: 'Precision Optics',
    layersCount: 6,
    microPartsLabel: '110+ Micro-Parts',
    summary:
      '50mm f/1.2 multi-element prime lens with 9-blade iris, 5-axis copper IBIS full-frame CMOS sensor, dual ASICs, and AZ91D magnesium unibody with 1/4"-20 base.',
    highlights: '50mm Prime Lens · OLED EVF · 5-Axis IBIS · Dual ASICs · Tripod Unibody',
    icon: Camera,
  },
  {
    id: 'drone',
    name: 'Quadcopter Drone',
    category: 'Aerial Robotics',
    layersCount: 7,
    microPartsLabel: '140+ Micro-Parts',
    summary:
      '2306 brushless outrunner motors with 48 copper stator coils, 55A ESC stack, GNSS canopy, underside optical-flow TOF VPS, and 3-axis 4K gimbal.',
    highlights: 'Tri-Blade Props · Carbon Canopy · 48-Pole Motors · Belly TOF · 4K Gimbal',
    icon: Plane,
  },
  {
    id: 'controller',
    name: 'Gaming Controller',
    category: 'Haptic Peripherals',
    layersCount: 7,
    microPartsLabel: '100+ Micro-Parts',
    summary:
      'Contactless Hall-effect thumbsticks, silicone conductive domes, adaptive worm-gear trigger actuators, dual ERM motors, and rear reset housing.',
    highlights: 'Faceplate · Hall Thumbsticks · Tactile Domes · Main PCB · ERM Haptics',
    icon: Gamepad2,
  },
  {
    id: 'keyboard',
    name: 'Mechanical Keyboard',
    category: 'Input Hardware',
    layersCount: 6,
    microPartsLabel: '280+ Micro-Parts',
    summary:
      '65% gasket-mounted CNC aluminum chassis with 67 PBT keycaps, 67 tactile switches, C260 brass plate, Poron foam, QMK RGB PCB, and brass sole weight.',
    highlights: '67 PBT Keycaps · 67 Tactile Switches · Brass Plate · RGB PCB · Brass Weight',
    icon: Keyboard,
  },
];

interface DeviceCatalogProps {
  onSelectDevice: (id: DeviceId) => void;
}

export function DeviceCatalog({ onSelectDevice }: DeviceCatalogProps) {
  const [thumbnails, setThumbnails] = useState<Partial<Record<DeviceId, string>>>(() =>
    getCachedThumbnails()
  );

  useEffect(() => {
    const ids = CATALOG_DEVICES.map((d) => d.id);
    return generateAllThumbnails(ids, (id, dataUrl) => {
      setThumbnails((prev) => ({ ...prev, [id]: dataUrl }));
    });
  }, []);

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

      <header className="sticky top-0 z-20 flex items-center justify-between gap-6 px-6 sm:px-10 py-4 bg-[#0b0e14]/95 border-b border-white/10">
        <div className="font-display text-lg font-semibold tracking-tight text-slate-50 whitespace-nowrap shrink-0">
          Teardown Lab
        </div>

        <nav className="hidden md:flex items-center gap-5 text-sm text-slate-400">
          <span className="whitespace-nowrap">8 Hardware Systems</span>
          <span aria-hidden="true">·</span>
          <span className="whitespace-nowrap">Full 360° &amp; Underside Inspection</span>
          <span aria-hidden="true">·</span>
          <span className="whitespace-nowrap">Step-by-Step Teardown</span>
        </nav>

        <button
          type="button"
          onClick={() => onSelectDevice('smartphone')}
          className="px-4 py-2 rounded-lg text-xs font-medium bg-sky-500 text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          Open Featured Lab
        </button>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 pt-10 pb-16">
        <div className="max-w-3xl mb-10">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-slate-50 leading-tight text-balance mb-3">
            Select a device to inspect every internal layer in 360° 3D
          </h1>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            Explore eight interactive engineering teardowns from top to bottom. Orbit beneath any chassis, run guided step-by-step disassembly, isolate individual parts in 360 degrees, or study component engineering dossiers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATALOG_DEVICES.map((device) => {
            const Icon = device.icon;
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

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mb-1.5">
                      <span>{device.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{device.layersCount} Parts</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{device.microPartsLabel}</span>
                    </div>

                    <h2 className="font-display text-lg font-semibold text-slate-50 mb-2">
                      {device.name}
                    </h2>

                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-3">
                      {device.summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                    <span className="text-[11px] text-slate-500 truncate">
                      {device.highlights}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-300 group-hover:text-sky-200 whitespace-nowrap shrink-0">
                      <span>Inspect</span>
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
