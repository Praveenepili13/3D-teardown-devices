import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { CameraPresetId, DeviceId } from '../types/teardown';

const CAMERA_PRESETS: Array<{ id: CameraPresetId; shortLabel: string; label: string }> = [
  { id: 'front', shortLabel: 'Front', label: 'Front View' },
  { id: 'back', shortLabel: 'Back', label: 'Back View' },
  { id: 'left', shortLabel: 'Left', label: 'Left View' },
  { id: 'right', shortLabel: 'Right', label: 'Right View' },
  { id: 'top', shortLabel: 'Top', label: 'Top View' },
  { id: 'bottom', shortLabel: 'Bot', label: 'Bottom (Underside)' },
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
}: BottomControlDockProps) {
  const percent = Math.round(explodeValue * 100);

  return (
    <section
      aria-label="Teardown and Camera Controls"
      className="bg-[#15181e] border-t border-[#272c36] px-2 sm:px-3 py-1.5 space-y-1.5 shrink-0"
    >
      {/* Row 1: Single-line on phones, full descriptive controls on tablets/laptops/desktops */}
      <div className="flex items-center justify-between gap-1 sm:gap-2">
        {/* Guided Teardown Sequence */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleTeardownPlay}
            title={teardownPlaying ? 'Pause teardown playback' : 'Play step-by-step teardown'}
            className={`h-7 flex items-center gap-1 px-1.5 sm:px-2.5 rounded text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              teardownPlaying
                ? 'bg-[#f97316]/20 text-[#fb923c] border-[#f97316]'
                : 'bg-[#f97316] text-[#111317] border-[#f97316] hover:bg-[#fb923c]'
            }`}
          >
            {teardownPlaying ? (
              <>
                <Pause className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden lg:inline">Pause Teardown</span>
                <span className="lg:hidden">Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden lg:inline">
                  {teardownStep > 0 && teardownStep < totalSteps
                    ? 'Resume Teardown'
                    : 'Start Teardown'}
                </span>
                <span className="lg:hidden">
                  {teardownStep > 0 && teardownStep < totalSteps ? 'Resume' : 'Run'}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onPrevTeardownStep}
            disabled={teardownStep <= 0}
            title="Previous teardown step"
            aria-label="Previous teardown step"
            className="h-7 flex items-center gap-0.5 px-1 sm:px-2 rounded text-[11px] font-medium bg-[#1e222b] text-[#d1d7e0] hover:bg-[#282e3a] disabled:opacity-40 border border-[#2f3542] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden xl:inline">Prev</span>
          </button>

          <span className="font-mono-tabular text-[10px] sm:text-[11px] text-[#9aa3b2] px-0.5 sm:px-1 whitespace-nowrap shrink-0">
            <span className="hidden lg:inline">Step </span>
            {teardownStep}/{totalSteps}
          </span>

          <button
            type="button"
            onClick={onNextTeardownStep}
            disabled={teardownStep >= totalSteps}
            title="Next teardown step"
            aria-label="Next teardown step"
            className="h-7 flex items-center gap-0.5 px-1 sm:px-2 rounded text-[11px] font-medium bg-[#1e222b] text-[#d1d7e0] hover:bg-[#282e3a] disabled:opacity-40 border border-[#2f3542] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="hidden xl:inline">Next</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Explode Slider + Quick Presets */}
        <div className="flex items-center gap-1 sm:gap-1.5 flex-1 min-w-[44px]">
          <button
            type="button"
            onClick={onReassembleAll}
            title="Reassemble all components (0%)"
            className="h-7 flex items-center gap-1 px-1.5 md:px-2 rounded text-[10px] sm:text-[11px] font-medium bg-[#1e222b] text-[#d1d7e0] hover:bg-[#282e3a] border border-[#2f3542] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Minimize2 className="hidden md:block w-3 h-3 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">Assemble (0%)</span>
            <span className="xl:hidden font-mono-tabular">0%</span>
          </button>

          <div className="flex items-center gap-1.5 flex-1 min-w-[44px]">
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
            <span className="hidden sm:inline font-mono-tabular text-[11px] font-semibold text-[#f2f4f7] w-9 text-right shrink-0">
              {percent}%
            </span>
          </div>

          <button
            type="button"
            onClick={() => onExplodeChange(0.5)}
            title="50% split view"
            className={`hidden sm:inline-flex items-center h-7 px-2 rounded text-[11px] font-mono-tabular font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              Math.abs(explodeValue - 0.5) < 0.04
                ? 'bg-[#f97316]/15 text-[#fb923c] border-[#f97316]/60'
                : 'bg-[#1e222b] text-[#d1d7e0] hover:bg-[#282e3a] border-[#2f3542]'
            }`}
          >
            50%
          </button>

          <button
            type="button"
            onClick={onExplodeAll}
            title="Explode all layers (100%)"
            className="h-7 flex items-center gap-1 px-1.5 md:px-2 rounded text-[10px] sm:text-[11px] font-medium bg-[#1e222b] text-[#d1d7e0] hover:bg-[#282e3a] border border-[#2f3542] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Maximize2 className="hidden md:block w-3 h-3 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">Explode (100%)</span>
            <span className="xl:hidden font-mono-tabular">100%</span>
          </button>
        </div>

        {/* Optical X-Ray & Movement Toggle */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleXray}
            aria-pressed={xrayMode}
            title="Toggle X-Ray shell transparency"
            className={`h-7 flex items-center gap-1 px-1.5 sm:px-2.5 rounded text-[10px] sm:text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              xrayMode
                ? 'bg-[#14b8a6]/20 text-[#2dd4bf] border-[#14b8a6]/70'
                : 'bg-[#1e222b] text-[#d1d7e0] border-[#2f3542] hover:bg-[#282e3a]'
            }`}
          >
            <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">{xrayMode ? 'X-Ray On' : 'X-Ray Shell'}</span>
            <span className="lg:hidden">X-Ray</span>
          </button>

          {activeDevice === 'watch' && (
            <button
              type="button"
              onClick={onToggleWatchRunning}
              aria-pressed={watchRunning}
              title={watchRunning ? 'Pause mechanical calibre' : 'Run mechanical calibre'}
              className={`h-7 flex items-center gap-1 px-1.5 sm:px-2 rounded text-[10px] sm:text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                watchRunning
                  ? 'bg-[#f97316]/15 text-[#fb923c] border-[#f97316]/60'
                  : 'bg-[#1e222b] text-[#d1d7e0] border-[#2f3542] hover:bg-[#282e3a]'
              }`}
            >
              {watchRunning ? (
                <>
                  <Pause className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span className="hidden lg:inline">Pause Calibre</span>
                  <span className="lg:hidden">Cal</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span className="hidden lg:inline">Run Calibre</span>
                  <span className="lg:hidden">Cal</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Row 2: All 7 Camera Views Always Visible in One Single Row */}
      <div className="grid grid-cols-7 md:flex md:items-center md:justify-between gap-1 pt-1.5 border-t border-[#242933]">
        <div className="contents md:flex md:items-center md:gap-1.5">
          <span className="hidden lg:inline text-[11px] font-medium text-[#9aa3b2] mr-0.5 whitespace-nowrap">
            360° Camera:
          </span>

          {CAMERA_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onCameraPreset(preset.id)}
              title={preset.label}
              className="h-6 sm:h-7 px-0.5 md:px-2.5 rounded text-[10px] sm:text-[11px] font-medium bg-[#1e222b] hover:bg-[#282e3a] text-[#d1d7e0] hover:text-[#f2f4f7] border border-[#2f3542] transition-colors whitespace-nowrap text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316]"
            >
              <span className="md:hidden">{preset.shortLabel}</span>
              <span className="hidden md:inline">{preset.label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onCameraPreset('reset')}
          title="Reset camera angle (R)"
          className="h-6 sm:h-7 flex items-center justify-center gap-1 px-0.5 md:px-2.5 rounded text-[10px] sm:text-[11px] font-medium bg-[#1e222b] text-[#fb923c] hover:text-[#fdba74] hover:bg-[#282e3a] border border-[#2f3542] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316]"
        >
          <RotateCcw className="hidden sm:block w-3 h-3 shrink-0" aria-hidden="true" />
          <span className="md:hidden">Reset</span>
          <span className="hidden md:inline">Reset View</span>
        </button>
      </div>
    </section>
  );
}
