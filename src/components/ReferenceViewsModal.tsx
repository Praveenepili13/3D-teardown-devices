import { useEffect, useState } from 'react';
import { BookOpen, Camera, Crosshair, Layers, Loader2, X } from 'lucide-react';
import { CATALOG_DEVICES_META } from '../data/deviceCatalogData';
import {
  getCachedReferencePackage,
  renderDeviceReferencePackage,
  type DeviceReferencePackage,
} from '../three/referenceRenderer';
import type { DeviceId } from '../types/teardown';

type ReferenceTab = 'exploded' | 'angles' | 'closeups' | 'sheets';

interface ReferenceViewsModalProps {
  deviceId: DeviceId;
  deviceName: string;
  onJumpToPart: (partId: string) => void;
  onClose: () => void;
}

export function ReferenceViewsModal({
  deviceId,
  deviceName,
  onJumpToPart,
  onClose,
}: ReferenceViewsModalProps) {
  const [pkg, setPkg] = useState<DeviceReferencePackage | null>(() =>
    getCachedReferencePackage(deviceId)
  );
  const [loading, setLoading] = useState(!getCachedReferencePackage(deviceId));
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ReferenceTab>('exploded');

  const deviceMeta = CATALOG_DEVICES_META.find((d) => d.id === deviceId);
  const refImages = deviceMeta?.referenceImages ?? [];

  useEffect(() => {
    let active = true;
    const cached = getCachedReferencePackage(deviceId);
    if (cached) {
      setPkg(cached);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    renderDeviceReferencePackage(deviceId)
      .then((res) => {
        if (!active) return;
        setPkg(res);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to generate reference views.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [deviceId]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${deviceName} Reference Sheets and Views`}
      className="fixed inset-0 z-40 bg-[#0b0e14]/98 flex flex-col text-slate-100"
    >
      {/* Top Modal Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-8 py-3.5 bg-[#10141d] border-b border-white/10 shrink-0">
        <div>
          <div className="text-[11px] font-mono-tabular text-sky-300">
            Engineering Reference Sheets &amp; 3D Renders
          </div>
          <h2 className="font-display text-lg font-semibold text-slate-50">{deviceName}</h2>
        </div>

        <nav className="flex items-center gap-1 p-1 rounded-lg bg-[#0b0e14] border border-white/10 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('exploded')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'exploded'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                : 'text-slate-400 hover:text-slate-100 border border-transparent'
            }`}
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>01–{pkg?.explodedMarkers.length ?? 16} Exploded Diagram</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('angles')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'angles'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                : 'text-slate-400 hover:text-slate-100 border border-transparent'
            }`}
          >
            <Camera className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Assembled &amp; 360° Views</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('closeups')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'closeups'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                : 'text-slate-400 hover:text-slate-100 border border-transparent'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Internal Close-Ups</span>
          </button>

          {refImages.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab('sheets')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'sheets'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Blueprint Sheets ({refImages.length})</span>
            </button>
          )}
        </nav>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close reference views"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#171c28] hover:bg-[#232b3d] text-slate-200 border border-white/10 transition-colors cursor-pointer whitespace-nowrap"
        >
          <X className="w-4 h-4" aria-hidden="true" />
          <span>Back to 3D Lab</span>
        </button>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8 max-w-7xl w-full mx-auto">
        {loading && activeTab !== 'sheets' && (
          <div className="h-[55vh] flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="w-7 h-7 text-sky-400 animate-spin" aria-hidden="true" />
            <span className="text-sm font-medium text-slate-200">
              Capturing 3D assembled, exploded, and underside views...
            </span>
          </div>
        )}

        {error && activeTab !== 'sheets' && (
          <div className="max-w-md mx-auto mt-16 p-5 rounded-xl bg-[#121620] border border-amber-400/30 text-center space-y-2">
            <div className="text-sm font-semibold text-amber-300">Reference Capture Unavailable</div>
            <p className="text-xs text-slate-400">{error}</p>
          </div>
        )}

        {!loading && !error && pkg && activeTab === 'exploded' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Numbered 01–16 Interactive Callout Canvas */}
            <div className="lg:col-span-8 bg-[#121620] border border-white/10 rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between text-xs text-slate-400">
                <span>Numbered Exploded Assembly Diagram (Click any pin to inspect in 3D)</span>
                <span className="font-mono-tabular text-sky-300">
                  {pkg.explodedMarkers.length} Layers
                </span>
              </div>
              <div className="relative w-full aspect-[16/10] bg-[#0b0f17] select-none overflow-hidden">
                <img
                  src={pkg.explodedUrl}
                  alt={`${deviceName} numbered exploded view`}
                  className="w-full h-full object-contain"
                />
                {pkg.explodedMarkers.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    title={`Layer ${String(m.layerIndex).padStart(2, '0')}: ${m.name}`}
                    onClick={() => {
                      onJumpToPart(m.id);
                      onClose();
                    }}
                    style={{ left: `${m.xPct}%`, top: `${m.yPct}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-sky-500 text-slate-950 font-mono-tabular text-[11px] font-bold shadow-lg border border-white/80 hover:scale-115 hover:bg-sky-300 transition-transform cursor-pointer flex items-center justify-center"
                  >
                    {String(m.layerIndex).padStart(2, '0')}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive 01–16 Layer Index */}
            <div className="lg:col-span-4 bg-[#121620] border border-white/10 rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 border-b border-white/10 text-xs font-medium text-slate-200">
                Component Callout Index
              </div>
              <div className="divide-y divide-white/5 max-h-[520px] overflow-y-auto">
                {pkg.explodedMarkers.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onJumpToPart(m.id);
                      onClose();
                    }}
                    className="w-full px-3.5 py-2 flex items-center gap-3 text-left hover:bg-white/[0.04] transition-colors cursor-pointer"
                  >
                    <span className="font-mono-tabular text-[11px] font-semibold px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 shrink-0">
                      {String(m.layerIndex).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-100 truncate">{m.name}</div>
                      <div className="text-[11px] text-slate-400 truncate">{m.parentAssembly}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {!loading && !error && pkg && activeTab === 'angles' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="bg-[#121620] border border-white/10 rounded-xl overflow-hidden">
              <div className="px-3.5 py-2 border-b border-white/10 text-xs font-medium text-sky-300">
                Assembled 3/4 Isometric
              </div>
              <img
                src={pkg.assembledUrl}
                alt={`${deviceName} assembled view`}
                className="w-full aspect-[3/2] object-cover bg-[#0b0f17]"
              />
            </div>
            {pkg.angleUrls.map((view) => (
              <div
                key={view.id}
                className="bg-[#121620] border border-white/10 rounded-xl overflow-hidden"
              >
                <div className="px-3.5 py-2 border-b border-white/10 text-xs font-medium text-slate-200">
                  {view.label}
                </div>
                <img
                  src={view.dataUrl}
                  alt={`${deviceName} ${view.label}`}
                  className="w-full aspect-[3/2] object-cover bg-[#0b0f17]"
                />
              </div>
            ))}
          </div>
        )}

        {!loading && !error && pkg && activeTab === 'closeups' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pkg.closeups.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onJumpToPart(item.id);
                  onClose();
                }}
                className="text-left bg-[#121620] border border-white/10 hover:border-sky-400/50 rounded-xl overflow-hidden transition-colors cursor-pointer"
              >
                <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-mono-tabular text-[11px] text-sky-300 mr-2">
                      Layer {String(item.layerIndex).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-medium text-slate-100">{item.name}</span>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">{item.parentAssembly}</span>
                </div>
                <img
                  src={item.dataUrl}
                  alt={`${item.name} close-up render`}
                  className="w-full aspect-[3/2] object-cover bg-[#0b0f17]"
                />
              </button>
            ))}
          </div>
        )}

        {activeTab === 'sheets' && refImages.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {refImages.map((img) => (
              <figure
                key={img.src}
                className="bg-[#121620] border border-white/10 rounded-xl overflow-hidden"
              >
                <figcaption className="px-4 py-2.5 border-b border-white/10 text-xs font-medium text-slate-200">
                  {img.caption}
                </figcaption>
                <img
                  src={img.src}
                  alt={img.caption}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-contain bg-[#0b0f17]"
                />
              </figure>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
