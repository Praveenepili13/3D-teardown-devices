import {
  ChevronDown,
  ChevronUp,
  Eye,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { DeviceId } from '../types/teardown';

interface BottomControlDockProps {
  explodeValue: number;
  onExplodeChange: (val: number) => void;
  onExplodeAll: () => void;
  onReassembleAll: () => void;
  xrayMode: boolean;
  onToggleXray: () => void;
  onResetView: () => void;
  activeDevice: DeviceId;
  watchRunning: boolean;
  onToggleWatchRunning: () => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

export function BottomControlDock({
  explodeValue,
  onExplodeChange,
  onExplodeAll,
  onReassembleAll,
  xrayMode,
  onToggleXray,
  onResetView,
  activeDevice,
  watchRunning,
  onToggleWatchRunning,
  collapsed,
  onToggleCollapsed,
}: BottomControlDockProps) {
  const percent = Math.round(explodeValue * 100);

  return (
    <div
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-20 w-[min(920px,94vw)] transition-transform duration-200 ease-out ${
        collapsed ? 'translate-y-[calc(100%-26px)]' : 'translate-y-0'
      }`}
    >
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-expanded={!collapsed}
          className="flex items-center gap-1.5 px-3 py-1 rounded-t-lg bg-[#121620]/95 border border-b-0 border-white/10 text-[11px] font-medium text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          {collapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Show Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Hide Controls</span>
            </>
          )}
        </button>
      </div>

      <div className="bg-[#121620]/95 border border-white/10 rounded-xl px-4 py-3 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Explode / Reassemble Group */}
          <div className="flex items-center gap-2.5 flex-1 min-w-[260px]">
            <button
              type="button"
              onClick={onReassembleAll}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#1a202e] text-slate-200 hover:bg-[#232b3d] border border-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <Minimize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Reassemble All</span>
            </button>

            <div className="flex items-center gap-2.5 flex-1 min-w-[120px] px-1">
              <label htmlFor="explode-slider" className="sr-only">
                Explode Assembly Slider
              </label>
              <input
                id="explode-slider"
                type="range"
                min={0}
                max={100}
                step={1}
                value={percent}
                onChange={(e) => onExplodeChange(Number(e.target.value) / 100)}
                className="lab-slider w-full"
              />
              <span className="font-mono-tabular text-xs font-medium text-slate-300 w-10 text-right shrink-0">
                {percent}%
              </span>
            </div>

            <button
              type="button"
              onClick={onExplodeAll}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#1a202e] text-slate-200 hover:bg-[#232b3d] border border-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Explode All</span>
            </button>
          </div>

          {/* Mode & Camera Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleXray}
              aria-pressed={xrayMode}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 border ${
                xrayMode
                  ? 'bg-sky-500/20 text-sky-300 border-sky-400/50'
                  : 'bg-[#1a202e] text-slate-200 border-white/10 hover:bg-[#232b3d]'
              }`}
            >
              <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>X-Ray Mode</span>
            </button>

            {activeDevice === 'watch' && (
              <button
                type="button"
                onClick={onToggleWatchRunning}
                aria-pressed={watchRunning}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 border ${
                  watchRunning
                    ? 'bg-amber-500/15 text-amber-300 border-amber-400/40'
                    : 'bg-[#1a202e] text-slate-300 border-white/10 hover:bg-[#232b3d]'
                }`}
              >
                {watchRunning ? (
                  <>
                    <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Pause Calibre</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Run Calibre</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onResetView}
              title="Reset camera angle"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#1a202e] text-slate-300 hover:text-white hover:bg-[#232b3d] border border-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Reset View</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
