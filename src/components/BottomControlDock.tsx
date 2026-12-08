import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { CameraPresetId, DeviceId } from '../types/teardown';

const CAMERA_PRESETS: Array<{ id: CameraPresetId; label: string }> = [
  { id: 'front', label: 'Front' },
  { id: 'back', label: 'Back' },
  { id: 'left', label: 'Left' },
  { id: 'right', label: 'Right' },
  { id: 'top', label: 'Top' },
  { id: 'bottom', label: 'Bottom' },
];

interface BottomControlDockProps {
  explodeValue: number;
  onExplodeChange: (val: number) => void;
  onExplodeAll: () => void;
  onReassembleAll: () => void;
  xrayMode: boolean;
  onToggleXray: () => void;
  onCameraPreset: (preset: CameraPresetId) => void;
  activeDevice: DeviceId;
  watchRunning: boolean;
  onToggleWatchRunning: () => void;
  teardownPlaying: boolean;
  teardownStep: number;
  totalSteps: number;
  onToggleTeardownPlay: () => void;
  onPrevTeardownStep: () => void;
  onNextTeardownStep: () => void;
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
  onCameraPreset,
  activeDevice,
  watchRunning,
  onToggleWatchRunning,
  teardownPlaying,
  teardownStep,
  totalSteps,
  onToggleTeardownPlay,
  onPrevTeardownStep,
  onNextTeardownStep,
  collapsed,
  onToggleCollapsed,
}: BottomControlDockProps) {
  const percent = Math.round(explodeValue * 100);

  return (
    <div
      className={`fixed bottom-3 left-1/2 -translate-x-1/2 z-20 w-[min(1040px,96vw)] transition-transform duration-200 ease-out ${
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

      <div className="bg-[#121620]/95 border border-white/10 rounded-xl px-3.5 py-2.5 shadow-2xl space-y-2">
        {/* Row 1: Step-by-Step Teardown + Slider + X-Ray */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Teardown Sequence Group */}
          <div className="flex items-center gap-1.5 shrink-0 overflow-x-auto">
            <button
              type="button"
              onClick={onToggleTeardownPlay}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                teardownPlaying
                  ? 'bg-amber-500/20 text-amber-300 border-amber-400/50'
                  : 'bg-sky-500/20 text-sky-300 border-sky-400/40 hover:bg-sky-500/30'
              }`}
            >
              {teardownPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{teardownStep > 0 && teardownStep < totalSteps ? 'Resume Teardown' : 'Start Teardown'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onPrevTeardownStep}
              disabled={teardownStep <= 0}
              title="Previous teardown step"
              className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium bg-[#1a202e] text-slate-200 hover:bg-[#232b3d] disabled:opacity-40 border border-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Previous Step</span>
              <span className="sm:hidden">Prev</span>
            </button>

            <span className="font-mono-tabular text-[11px] text-slate-400 px-1 whitespace-nowrap shrink-0">
              {teardownStep}/{totalSteps}
            </span>

            <button
              type="button"
              onClick={onNextTeardownStep}
              disabled={teardownStep >= totalSteps}
              title="Next teardown step"
              className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium bg-[#1a202e] text-slate-200 hover:bg-[#232b3d] disabled:opacity-40 border border-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="hidden sm:inline">Next Step</span>
              <span className="sm:hidden">Next</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Explode Slider + Assemble / Explode All */}
          <div className="flex items-center gap-2 flex-1 min-w-[230px]">
            <button
              type="button"
              onClick={onReassembleAll}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#1a202e] text-slate-200 hover:bg-[#232b3d] border border-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">Reset Assembly</span>
              <span className="md:hidden">Reset</span>
            </button>

            <div className="flex items-center gap-2 flex-1 min-w-[90px]">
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
              <span className="font-mono-tabular text-xs font-medium text-slate-300 w-9 text-right shrink-0">
                {percent}%
              </span>
            </div>

            <button
              type="button"
              onClick={() => onExplodeChange(0.5)}
              title="50% Mid-Exploded Split View"
              className={`px-2 py-1.5 rounded-lg text-xs font-mono-tabular font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                Math.abs(explodeValue - 0.5) < 0.04
                  ? 'bg-sky-500/20 text-sky-300 border-sky-400/40'
                  : 'bg-[#1a202e] text-slate-300 hover:bg-[#232b3d] border-white/10'
              }`}
            >
              50%
            </button>

            <button
              type="button"
              onClick={onExplodeAll}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#1a202e] text-slate-200 hover:bg-[#232b3d] border border-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">Exploded View</span>
              <span className="md:hidden">Explode</span>
            </button>
          </div>

          {/* X-Ray & Calibre Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleXray}
              aria-pressed={xrayMode}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                xrayMode
                  ? 'bg-sky-500/20 text-sky-300 border-sky-400/50'
                  : 'bg-[#1a202e] text-slate-200 border-white/10 hover:bg-[#232b3d]'
              }`}
            >
              <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>X-Ray</span>
            </button>

            {activeDevice === 'watch' && (
              <button
                type="button"
                onClick={onToggleWatchRunning}
                aria-pressed={watchRunning}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  watchRunning
                    ? 'bg-amber-500/15 text-amber-300 border-amber-400/40'
                    : 'bg-[#1a202e] text-slate-300 border-white/10 hover:bg-[#232b3d]'
                }`}
              >
                {watchRunning ? (
                  <>
                    <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">Pause Calibre</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">Run Calibre</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Row 2: Dedicated 360° & Underside Camera View Presets */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 overflow-x-auto">
          <span className="text-[11px] font-medium text-slate-400 whitespace-nowrap shrink-0">
            Camera 360°:
          </span>

          <div className="flex items-center gap-1 overflow-x-auto">
            {CAMERA_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onCameraPreset(preset.id)}
                className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#171c28] hover:bg-[#232b3d] text-slate-200 border border-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                {preset.label} View
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onCameraPreset('reset')}
            title="Reset camera angle (R)"
            className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#171c28] text-sky-300 hover:text-sky-200 hover:bg-[#232b3d] border border-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Reset View</span>
          </button>
        </div>
      </div>
    </div>
  );
}
