import { Crosshair, Eye, EyeOff, Layers, RotateCcw, X } from 'lucide-react';
import type { ComponentMeta, PartStatusSnapshot } from '../types/teardown';

interface LayerExplorerPanelProps {
  deviceName: string;
  parts: ComponentMeta[];
  statuses: PartStatusSnapshot[];
  selectedPartId: string | null;
  explodeValue: number;
  onSelectPartId: (id: string) => void;
  onFocusPart: (id: string) => void;
  onTogglePartVisibility: (id: string, nextVisible: boolean) => void;
  onShowAllParts: () => void;
  onSetExplodePreset: (val: number) => void;
  onClose: () => void;
}

export function LayerExplorerPanel({
  deviceName,
  parts,
  statuses,
  selectedPartId,
  explodeValue,
  onSelectPartId,
  onFocusPart,
  onTogglePartVisibility,
  onShowAllParts,
  onSetExplodePreset,
  onClose,
}: LayerExplorerPanelProps) {
  const statusMap = new Map(statuses.map((s) => [s.id, s]));
  const hiddenCount = statuses.filter((s) => !s.isVisible).length;

  return (
    <aside
      aria-label="16-Layer Explorer"
      className="fixed left-3 sm:left-6 top-[60px] sm:top-[68px] z-20 w-[min(324px,calc(100vw-24px))] bg-[#121620]/96 border border-white/10 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[calc(100vh-210px)] sm:max-h-[calc(100vh-198px)]"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-3 border-b border-white/10 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-mono-tabular text-sky-300">
            <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{parts.length}-Layer Explorer</span>
          </div>
          <h2 className="font-display text-sm font-semibold text-slate-50 truncate">
            {deviceName}
          </h2>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={onShowAllParts}
              title="Restore all hidden layers"
              className="flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-sky-500/15 text-sky-300 hover:bg-sky-500/25 border border-sky-400/30 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Show All</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close layer explorer"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Quick Explode Presets */}
      <div className="px-3.5 py-2 bg-[#0e121b] border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <span className="text-[11px] text-slate-400 whitespace-nowrap">Assembly:</span>
        <div className="flex items-center gap-1">
          {[0, 0.5, 1].map((preset) => {
            const pct = Math.round(preset * 100);
            const active = Math.abs(explodeValue - preset) < 0.04;
            return (
              <button
                key={pct}
                type="button"
                onClick={() => onSetExplodePreset(preset)}
                className={`px-2 py-0.5 rounded text-[11px] font-mono-tabular transition-colors cursor-pointer whitespace-nowrap border ${
                  active
                    ? 'bg-sky-500/20 text-sky-300 border-sky-400/40'
                    : 'bg-[#171c28] text-slate-300 hover:text-white border-white/10'
                }`}
              >
                {pct === 0 ? '0%' : pct === 50 ? '50%' : '100%'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Component Layer List */}
      <div className="overflow-y-auto flex-1 divide-y divide-white/5">
        {parts.map((part) => {
          const snap = statusMap.get(part.id);
          const isSelected = selectedPartId === part.id;
          const isVisible = snap?.isVisible ?? true;
          const isExploded = snap?.isExploded ?? false;
          const coords = snap?.position;
          const layerLabel = String(part.layerIndex).padStart(2, '0');

          return (
            <div
              key={part.id}
              className={`px-3 py-2 transition-colors ${
                isSelected ? 'bg-sky-500/12' : 'hover:bg-white/[0.03]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectPartId(part.id)}
                  className="flex-1 min-w-0 text-left cursor-pointer focus-visible:outline-none"
                >
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span
                      className={`font-mono-tabular text-[11px] font-semibold px-1.5 py-0.5 rounded ${
                        isSelected
                          ? 'bg-sky-500/25 text-sky-300'
                          : 'bg-[#1a202e] text-slate-300'
                      }`}
                    >
                      {layerLabel}
                    </span>
                    <span
                      className={`text-xs font-medium truncate ${
                        isVisible ? 'text-slate-100' : 'text-slate-500 line-through'
                      }`}
                    >
                      {part.name}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400 pl-0.5">
                    <span className="truncate">{part.parentAssembly || part.category}</span>
                    <span
                      className={`font-mono-tabular shrink-0 ${
                        isExploded ? 'text-amber-300/90' : 'text-slate-500'
                      }`}
                    >
                      {isExploded ? 'Exploded' : 'Seated'}
                    </span>
                  </div>

                  {coords && (
                    <div className="font-mono-tabular text-[10px] text-slate-500 pl-0.5 mt-0.5">
                      XYZ ({coords[0].toFixed(2)}, {coords[1].toFixed(2)}, {coords[2].toFixed(2)})
                    </div>
                  )}
                </button>

                <div className="flex items-center gap-1 shrink-0 pt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPartId(part.id);
                      onFocusPart(part.id);
                    }}
                    title={`Focus camera on ${part.name}`}
                    aria-label={`Focus camera on ${part.name}`}
                    className="p-1 rounded text-slate-400 hover:text-sky-300 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onTogglePartVisibility(part.id, !isVisible)}
                    title={isVisible ? `Hide ${part.name}` : `Show ${part.name}`}
                    aria-label={isVisible ? `Hide ${part.name}` : `Show ${part.name}`}
                    aria-pressed={!isVisible}
                    className={`p-1 rounded transition-colors cursor-pointer ${
                      isVisible
                        ? 'text-slate-300 hover:text-white hover:bg-white/10'
                        : 'text-amber-300 bg-amber-500/15 hover:bg-amber-500/25'
                    }`}
                  >
                    {isVisible ? (
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
