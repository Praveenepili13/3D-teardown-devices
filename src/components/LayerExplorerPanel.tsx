import { Crosshair, Eye, EyeOff, RotateCcw, X } from 'lucide-react';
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
  onClose?: () => void;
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
      aria-label="Component Layer Stack"
      className="w-full h-full bg-[#16191f] flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-[#262b35] shrink-0">
        <div className="min-w-0">
          <div className="text-[11px] font-mono-tabular text-[#f97316]">
            {parts.length}-Layer Assembly Stack
          </div>
          <h2 className="font-display text-sm font-bold text-[#f2f4f7] truncate">
            {deviceName}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={onShowAllParts}
              className="flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-[#f97316]/15 text-[#fb923c] hover:bg-[#f97316]/25 border border-[#f97316]/50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Show ({hiddenCount})</span>
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Collapse layer panel"
              className="p-1.5 rounded text-[#9aa3b2] hover:text-[#f2f4f7] hover:bg-[#222731] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Quick Separation Presets */}
      <div className="px-3.5 py-1.5 bg-[#13161c] border-b border-[#262b35] flex items-center justify-between gap-2 shrink-0">
        <span className="text-[11px] text-[#9aa3b2] whitespace-nowrap">Spread:</span>
        <div className="flex items-center gap-1">
          {[0, 0.5, 1].map((preset) => {
            const pct = Math.round(preset * 100);
            const active = Math.abs(explodeValue - preset) < 0.04;
            return (
              <button
                key={pct}
                type="button"
                onClick={() => onSetExplodePreset(preset)}
                className={`px-2 py-0.5 rounded text-[11px] font-mono-tabular font-medium transition-colors cursor-pointer whitespace-nowrap border ${
                  active
                    ? 'bg-[#f97316] text-[#111317] border-[#f97316]'
                    : 'bg-[#1c2028] text-[#c8cfd9] hover:text-[#f2f4f7] border-[#2d3340]'
                }`}
              >
                {pct}%
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Component Layer Rows */}
      <div className="overflow-y-auto lab-scroll flex-1 divide-y divide-[#222731]">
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
                isSelected ? 'bg-[#202530]' : 'hover:bg-[#1b1f27]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectPartId(part.id)}
                  className="flex-1 min-w-0 text-left cursor-pointer focus-visible:outline-none"
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    <span
                      className={`font-mono-tabular text-[11px] font-semibold shrink-0 ${
                        isSelected ? 'text-[#f97316]' : 'text-[#7c8594]'
                      }`}
                    >
                      {layerLabel}.
                    </span>
                    <span
                      className={`text-xs font-semibold truncate ${
                        isVisible ? 'text-[#f2f4f7]' : 'text-[#687282] line-through'
                      }`}
                    >
                      {part.name}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#8c96a6] pl-5">
                    <span className="truncate">{part.parentAssembly || part.category}</span>
                    <span
                      className={`font-mono-tabular shrink-0 ${
                        isExploded ? 'text-[#fb923c]' : 'text-[#6e7787]'
                      }`}
                    >
                      {isExploded ? 'Exploded' : 'Seated'}
                    </span>
                  </div>

                  {coords && (
                    <div className="font-mono-tabular text-[10px] text-[#6e7787] pl-5 mt-0.5">
                      X {coords[0].toFixed(2)} · Y {coords[1].toFixed(2)} · Z {coords[2].toFixed(2)}
                    </div>
                  )}
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPartId(part.id);
                      onFocusPart(part.id);
                    }}
                    title={`Focus camera on ${part.name}`}
                    aria-label={`Focus camera on ${part.name}`}
                    className="p-1.5 rounded text-[#9aa3b2] hover:text-[#f97316] hover:bg-[#272d3a] transition-colors cursor-pointer"
                  >
                    <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onTogglePartVisibility(part.id, !isVisible)}
                    title={isVisible ? `Hide ${part.name}` : `Show ${part.name}`}
                    aria-label={isVisible ? `Hide ${part.name}` : `Show ${part.name}`}
                    aria-pressed={!isVisible}
                    className={`p-1.5 rounded transition-colors cursor-pointer ${
                      isVisible
                        ? 'text-[#b1bac7] hover:text-[#f2f4f7] hover:bg-[#272d3a]'
                        : 'text-[#fb923c] bg-[#f97316]/15 hover:bg-[#f97316]/25'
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
