import { ArrowLeftRight, ChevronLeft, ChevronRight, Focus, X } from 'lucide-react';
import type { ComponentMeta } from '../types/teardown';

interface InspectorPanelProps {
  part: ComponentMeta;
  allParts: ComponentMeta[];
  isExploded: boolean;
  isIsolated: boolean;
  onSelectPartId: (id: string) => void;
  onToggleDismantle: () => void;
  onToggleIsolate: () => void;
  onStepPart: (direction: -1 | 1) => void;
  onClose: () => void;
}

export function InspectorPanel({
  part,
  allParts,
  isExploded,
  isIsolated,
  onSelectPartId,
  onToggleDismantle,
  onToggleIsolate,
  onStepPart,
  onClose,
}: InspectorPanelProps) {
  const totalParts = allParts.length;

  return (
    <aside
      aria-label="Component Inspector"
      className="fixed right-4 sm:right-6 top-[72px] z-20 w-[min(350px,calc(100vw-32px))] bg-[#121620]/95 border border-white/10 rounded-xl shadow-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 px-4 pt-4 pb-3 border-b border-white/10">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
            <span className="font-mono-tabular">Layer {part.layerIndex} of {totalParts}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{part.category}</span>
          </div>
          <h2 className="font-display text-base font-semibold text-slate-50 leading-snug">
            {part.name}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close inspector"
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Quick Layer Selector Strip */}
      <div className="px-4 py-2 bg-[#0e121b] border-b border-white/10 flex items-center gap-1 overflow-x-auto">
        {allParts.map((p) => {
          const active = p.id === part.id;
          return (
            <button
              key={p.id}
              type="button"
              title={p.name}
              onClick={() => onSelectPartId(p.id)}
              className={`px-2 py-1 rounded text-[11px] font-mono-tabular font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent hover:bg-white/5'
              }`}
            >
              L{p.layerIndex}
            </button>
          );
        })}
      </div>

      {/* Body */}
      <div className="px-4 py-3.5 space-y-3.5 max-h-[calc(100vh-310px)] overflow-y-auto">
        <div>
          <div className="text-[11px] font-medium text-slate-400 mb-0.5">Material Composition</div>
          <div className="text-sm font-medium text-slate-100">{part.material}</div>
        </div>

        <div>
          <div className="text-[11px] font-medium text-slate-400 mb-0.5">Engineering Function</div>
          <p className="text-xs leading-relaxed text-slate-300">{part.engineeringFunction}</p>
        </div>

        <div className="pt-2 border-t border-white/10 space-y-2">
          <div className="text-[11px] font-medium text-slate-400">Key Specifications</div>
          <dl className="space-y-1.5">
            {part.specs.map((spec) => (
              <div key={spec.label} className="flex items-center justify-between gap-3 text-xs">
                <dt className="text-slate-400">{spec.label}</dt>
                <dd className="font-mono-tabular text-slate-100 font-medium text-right">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Interactive Actions */}
        <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
          <button
            type="button"
            onClick={onToggleIsolate}
            aria-pressed={isIsolated}
            className={`w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 border ${
              isIsolated
                ? 'bg-sky-500/20 text-sky-300 border-sky-400/50'
                : 'bg-[#1a202e] text-slate-100 border-white/10 hover:bg-[#232b3d]'
            }`}
          >
            <Focus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{isIsolated ? 'Exit Isolate Mode (360°)' : 'Isolate Part (360° View)'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleDismantle}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#1a202e] text-slate-200 hover:bg-[#232b3d] border border-white/10 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{isExploded ? 'Snap Part Into Place' : 'Dismantle Part Outward'}</span>
          </button>
        </div>
      </div>

      {/* Footer Stepper */}
      <div className="flex items-center justify-between px-3 py-2.5 bg-[#0e121b] border-t border-white/10">
        <button
          type="button"
          onClick={() => onStepPart(-1)}
          className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Previous</span>
        </button>

        <span className="font-mono-tabular text-[11px] text-slate-400">
          {part.layerIndex} / {totalParts}
        </span>

        <button
          type="button"
          onClick={() => onStepPart(1)}
          className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>Next</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
