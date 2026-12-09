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
      className="fixed inset-0 z-50 bg-[#111317] flex flex-col text-[#f2f4f7]"
    >
      {/* Top Modal Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-8 py-3.5 bg-[#15181e] border-b border-[#272c36] shrink-0">
        <div>
          <div className="text-[11px] font-mono-tabular text-[#f97316]">
            Engineering Reference Sheets &amp; 3D Renders
          </div>
          <h2 className="font-display text-lg font-bold text-[#f2f4f7]">{deviceName}</h2>
        </div>

        <nav className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('exploded')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              activeTab === 'exploded'
                ? 'bg-[#f97316] text-[#111317] border-[#f97316] font-semibold'
                : 'bg-[#1c2028] text-[#c8cfd9] hover:text-[#f2f4f7] border-[#2c323d]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>01–{pkg?.explodedMarkers.length ?? 16} Exploded Diagram</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('angles')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              activeTab === 'angles'
                ? 'bg-[#f97316] text-[#111317] border-[#f97316] font-semibold'
                : 'bg-[#1c2028] text-[#c8cfd9] hover:text-[#f2f4f7] border-[#2c323d]'
            }`}
          >
            <Camera className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Assembled &amp; 360° Views</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('closeups')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              activeTab === 'closeups'
                ? 'bg-[#f97316] text-[#111317] border-[#f97316] font-semibold'
                : 'bg-[#1c2028] text-[#c8cfd9] hover:text-[#f2f4f7] border-[#2c323d]'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Internal Close-Ups</span>
          </button>

          {refImages.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab('sheets')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                activeTab === 'sheets'
                  ? 'bg-[#f97316] text-[#111317] border-[#f97316] font-semibold'
                  : 'bg-[#1c2028] text-[#c8cfd9] hover:text-[#f2f4f7] border-[#2c323d]'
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
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#1e222b] hover:bg-[#282e3a] text-[#f2f4f7] border border-[#2f3542] transition-colors cursor-pointer whitespace-nowrap"
        >
          <X className="w-4 h-4" aria-hidden="true" />
          <span>Return to Workbench</span>
        </button>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto lab-scroll p-4 sm:p-8 max-w-[1380px] w-full mx-auto">
        {loading && activeTab !== 'sheets' && (
          <div className="h-[55vh] flex flex-col items-center justify-center gap-3 text-[#9aa3b2]">
            <Loader2 className="w-7 h-7 text-[#f97316] animate-spin" aria-hidden="true" />
            <span className="text-sm font-medium text-[#f2f4f7]">
              Capturing 3D assembled, exploded, and underside views...
            </span>
          </div>
        )}

        {error && activeTab !== 'sheets' && (
          <div className="max-w-md mx-auto mt-16 p-5 rounded-lg bg-[#16191f] border border-[#fbbf24]/40 text-center space-y-2">
            <div className="text-sm font-semibold text-[#fbbf24]">Reference Capture Unavailable</div>
            <p className="text-xs text-[#9aa3b2]">{error}</p>
          </div>
        )}

        {!loading && !error && pkg && activeTab === 'exploded' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-[#16191f] border border-[#272c36] rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[#262b35] flex items-center justify-between text-xs text-[#9aa3b2]">
                <span>Numbered Exploded Diagram (Click any pin to focus in 3D)</span>
                <span className="font-mono-tabular text-[#f97316]">
                  {pkg.explodedMarkers.length} Layers
                </span>
              </div>
              <div className="relative w-full aspect-[16/10] bg-[#101216] select-none overflow-hidden">
                <img
                  src={pkg.explodedUrl}
                  alt={`${deviceName} numbered exploded view`}
                  referrerPolicy="no-referrer"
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
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded bg-[#f97316] text-[#111317] font-mono-tabular text-[11px] font-bold shadow-lg border border-[#f2f4f7] hover:scale-110 hover:bg-[#fb923c] transition-transform cursor-pointer flex items-center justify-center"
                  >
                    {String(m.layerIndex).padStart(2, '0')}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 bg-[#16191f] border border-[#272c36] rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[#262b35] text-xs font-semibold text-[#f2f4f7]">
                Component Callout Index
              </div>
              <div className="divide-y divide-[#222731] max-h-[520px] overflow-y-auto lab-scroll">
                {pkg.explodedMarkers.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onJumpToPart(m.id);
                      onClose();
                    }}
                    className="w-full px-3.5 py-2 flex items-center gap-3 text-left hover:bg-[#1e222b] transition-colors cursor-pointer"
                  >
                    <span className="font-mono-tabular text-[11px] font-bold text-[#f97316] shrink-0">
                      {String(m.layerIndex).padStart(2, '0')}.
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[#f2f4f7] truncate">{m.name}</div>
                      <div className="text-[11px] text-[#9aa3b2] truncate">{m.parentAssembly}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {!loading && !error && pkg && activeTab === 'angles' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="bg-[#16191f] border border-[#272c36] rounded-lg overflow-hidden">
              <div className="px-3.5 py-2 border-b border-[#262b35] text-xs font-semibold text-[#f97316]">
                Assembled 3/4 Isometric
              </div>
              <img
                src={pkg.assembledUrl}
                alt={`${deviceName} assembled view`}
                referrerPolicy="no-referrer"
                className="w-full aspect-[3/2] object-cover bg-[#101216]"
              />
            </div>
            {pkg.angleUrls.map((view) => (
              <div
                key={view.id}
                className="bg-[#16191f] border border-[#272c36] rounded-lg overflow-hidden"
              >
                <div className="px-3.5 py-2 border-b border-[#262b35] text-xs font-medium text-[#f2f4f7]">
                  {view.label}
                </div>
                <img
                  src={view.dataUrl}
                  alt={`${deviceName} ${view.label}`}
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[3/2] object-cover bg-[#101216]"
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
                className="text-left bg-[#16191f] border border-[#272c36] hover:border-[#f97316] rounded-lg overflow-hidden transition-colors cursor-pointer"
              >
                <div className="px-4 py-2.5 border-b border-[#262b35] flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-mono-tabular text-[11px] font-semibold text-[#f97316] mr-2">
                      Layer {String(item.layerIndex).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-semibold text-[#f2f4f7]">{item.name}</span>
                  </div>
                  <span className="text-[11px] text-[#9aa3b2] shrink-0">{item.parentAssembly}</span>
                </div>
                <img
                  src={item.dataUrl}
                  alt={`${item.name} close-up render`}
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[3/2] object-cover bg-[#101216]"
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
                className="bg-[#16191f] border border-[#272c36] rounded-lg overflow-hidden"
              >
                <figcaption className="px-4 py-2.5 border-b border-[#262b35] text-xs font-medium text-[#f2f4f7]">
                  {img.caption}
                </figcaption>
                <img
                  src={img.src}
                  alt={img.caption}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-contain bg-[#101216]"
                />
              </figure>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
