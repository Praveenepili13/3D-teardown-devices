import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { BottomControlDock } from './components/BottomControlDock';
import { CATALOG_DEVICES, DeviceCatalog } from './components/DeviceCatalog';
import { InspectorPanel } from './components/InspectorPanel';
import { LayerExplorerPanel } from './components/LayerExplorerPanel';
import { ReferenceViewsModal } from './components/ReferenceViewsModal';
import { TopDeviceBar } from './components/TopDeviceBar';
import { TeardownStage } from './three/TeardownStage';
import type {
  CameraPresetId,
  ComponentMeta,
  DeviceClassification,
  DeviceId,
  PartStatusSnapshot,
} from './types/teardown';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<TeardownStage | null>(null);

  const [activeView, setActiveView] = useState<'catalog' | 'studio'>('catalog');
  const [activeDevice, setActiveDevice] = useState<DeviceId>('smartphone');
  const [deviceClassification, setDeviceClassification] = useState<
    DeviceClassification | undefined
  >(undefined);
  const [deviceParts, setDeviceParts] = useState<ComponentMeta[]>([]);
  const [partStatuses, setPartStatuses] = useState<PartStatusSnapshot[]>([]);
  const [selectedPart, setSelectedPart] = useState<ComponentMeta | null>(null);
  const [selectedExploded, setSelectedExploded] = useState(false);
  const [hoveredPart, setHoveredPart] = useState<{
    meta: ComponentMeta;
    isExploded: boolean;
  } | null>(null);

  const [explodeValue, setExplodeValue] = useState(0);
  const [xrayMode, setXrayMode] = useState(false);
  const [isolatedPartId, setIsolatedPartId] = useState<string | null>(null);
  const [watchRunning, setWatchRunning] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [layerPanelOpen, setLayerPanelOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1180 : false
  );
  const [refViewsOpen, setRefViewsOpen] = useState(false);
  const [loadingDevice, setLoadingDevice] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);

  // Step-by-Step Guided Teardown Playback State
  const [teardownStep, setTeardownStep] = useState(0);
  const [teardownPlaying, setTeardownPlaying] = useState(false);

  useEffect(() => {
    if (activeView !== 'studio') return;
    const container = mountRef.current;
    if (!container) return;

    const stage = new TeardownStage(container, {
      onSelectPart: (meta, isExploded) => {
        setSelectedPart(meta);
        setSelectedExploded(isExploded);
        if (!meta) {
          setIsolatedPartId(null);
        }
      },
      onHoverPart: (meta, isExploded) => {
        setHoveredPart(meta ? { meta, isExploded } : null);
      },
      onDeviceLoaded: (parts, statuses, classification) => {
        setDeviceParts(parts);
        setPartStatuses(statuses);
        setDeviceClassification(classification);
        setTeardownStep(0);
        setTeardownPlaying(false);
        setLoadError(null);
      },
      onLoadingChange: (loading, error) => {
        setLoadingDevice(loading);
        setLoadError(error ?? null);
      },
      onPartsChanged: (statuses) => {
        setPartStatuses(statuses);
        if (statuses.length > 0) {
          const explodedCount = statuses.filter((s) => s.isExploded).length;
          if (explodedCount === statuses.length) setExplodeValue(1);
          else if (explodedCount === 0) setExplodeValue(0);
        }
      },
      onContextLost: (lost) => setContextLost(lost),
    });

    stageRef.current = stage;
    void stage.loadDevice(activeDevice);
    stage.setXrayMode(xrayMode);
    stage.setWatchMovementRunning(watchRunning);

    return () => {
      stage.dispose();
      stageRef.current = null;
    };
    // Only mount/unmount when activeView toggles between catalog and studio
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeView]);

  // Auto-step timer for Start Teardown simulation
  useEffect(() => {
    if (activeView !== 'studio' || !teardownPlaying || deviceParts.length === 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setTeardownStep((prev) => {
        const next = prev + 1;
        if (next > deviceParts.length) {
          setTeardownPlaying(false);
          return prev;
        }
        stageRef.current?.setExplodeSequenceCount(next);
        if (next >= deviceParts.length) {
          setTeardownPlaying(false);
        }
        return next;
      });
    }, 1300);

    return () => window.clearInterval(timer);
  }, [activeView, teardownPlaying, deviceParts.length]);

  const handleToggleTeardownPlay = useCallback(() => {
    if (deviceParts.length === 0) return;
    if (teardownPlaying) {
      setTeardownPlaying(false);
      return;
    }
    setIsolatedPartId(null);
    stageRef.current?.setIsolatePart(null);

    if (teardownStep >= deviceParts.length || teardownStep === 0) {
      setTeardownStep(1);
      stageRef.current?.setExplodeSequenceCount(1);
      setTeardownPlaying(true);
    } else {
      setTeardownPlaying(true);
    }
  }, [deviceParts.length, teardownPlaying, teardownStep]);

  const handleNextTeardownStep = useCallback(() => {
    if (deviceParts.length === 0) return;
    setTeardownPlaying(false);
    setIsolatedPartId(null);
    stageRef.current?.setIsolatePart(null);
    setTeardownStep((prev) => {
      const next = Math.min(deviceParts.length, prev + 1);
      stageRef.current?.setExplodeSequenceCount(next);
      return next;
    });
  }, [deviceParts.length]);

  const handlePrevTeardownStep = useCallback(() => {
    if (deviceParts.length === 0) return;
    setTeardownPlaying(false);
    setIsolatedPartId(null);
    stageRef.current?.setIsolatePart(null);
    setTeardownStep((prev) => {
      const next = Math.max(0, prev - 1);
      stageRef.current?.setExplodeSequenceCount(next);
      return next;
    });
  }, [deviceParts.length]);

  const handleCameraPreset = useCallback((preset: CameraPresetId) => {
    stageRef.current?.setCameraPreset(preset);
  }, []);

  // Keyboard shortcuts inside studio
  useEffect(() => {
    if (activeView !== 'studio') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape' && refViewsOpen) {
        setRefViewsOpen(false);
      } else if (e.key === 'Escape' && isolatedPartId) {
        setIsolatedPartId(null);
        stageRef.current?.setIsolatePart(null);
      } else if (e.key === 'r' || e.key === 'R') {
        stageRef.current?.setCameraPreset('reset');
      } else if (e.key === '1') {
        stageRef.current?.setCameraPreset('front');
      } else if (e.key === '2') {
        stageRef.current?.setCameraPreset('back');
      } else if (e.key === '3') {
        stageRef.current?.setCameraPreset('left');
      } else if (e.key === '4') {
        stageRef.current?.setCameraPreset('right');
      } else if (e.key === '5') {
        stageRef.current?.setCameraPreset('top');
      } else if (e.key === '6') {
        stageRef.current?.setCameraPreset('bottom');
      } else if (e.key === ' ') {
        e.preventDefault();
        handleToggleTeardownPlay();
      } else if (e.key === 'ArrowRight') {
        handleNextTeardownStep();
      } else if (e.key === 'ArrowLeft') {
        handlePrevTeardownStep();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeView,
    isolatedPartId,
    refViewsOpen,
    handleToggleTeardownPlay,
    handleNextTeardownStep,
    handlePrevTeardownStep,
  ]);

  const handleOpenDeviceFromCatalog = useCallback((id: DeviceId) => {
    setActiveDevice(id);
    setExplodeValue(0);
    setTeardownStep(0);
    setTeardownPlaying(false);
    setIsolatedPartId(null);
    setSelectedPart(null);
    setHoveredPart(null);
    setXrayMode(false);
    setRefViewsOpen(false);
    setActiveView('studio');
  }, []);

  const handleBackToCatalog = useCallback(() => {
    setIsolatedPartId(null);
    setSelectedPart(null);
    setHoveredPart(null);
    setExplodeValue(0);
    setTeardownStep(0);
    setTeardownPlaying(false);
    setXrayMode(false);
    setRefViewsOpen(false);
    setActiveView('catalog');
  }, []);

  const handleSelectDeviceInStudio = useCallback((id: DeviceId) => {
    setActiveDevice(id);
    setExplodeValue(0);
    setTeardownStep(0);
    setTeardownPlaying(false);
    setIsolatedPartId(null);
    setSelectedPart(null);
    setHoveredPart(null);
    setRefViewsOpen(false);
    void stageRef.current?.loadDevice(id);
  }, []);

  const handleExplodeChange = useCallback((val: number) => {
    setTeardownPlaying(false);
    setExplodeValue(val);
    stageRef.current?.setGlobalExplode(val);
  }, []);

  const handleExplodeAll = useCallback(() => {
    setTeardownPlaying(false);
    setTeardownStep(deviceParts.length);
    setExplodeValue(1);
    stageRef.current?.setGlobalExplode(1);
  }, [deviceParts.length]);

  const handleReassembleAll = useCallback(() => {
    setTeardownPlaying(false);
    setTeardownStep(0);
    setExplodeValue(0);
    setIsolatedPartId(null);
    stageRef.current?.setIsolatePart(null);
    stageRef.current?.setGlobalExplode(0);
  }, []);

  const handleToggleXray = useCallback(() => {
    setXrayMode((prev) => {
      const next = !prev;
      stageRef.current?.setXrayMode(next);
      return next;
    });
  }, []);

  const handleToggleWatchRunning = useCallback(() => {
    setWatchRunning((prev) => {
      const next = !prev;
      stageRef.current?.setWatchMovementRunning(next);
      return next;
    });
  }, []);

  const handleToggleIsolate = useCallback(() => {
    if (!selectedPart) return;
    setIsolatedPartId((prev) => {
      const next = prev === selectedPart.id ? null : selectedPart.id;
      stageRef.current?.setIsolatePart(next);
      return next;
    });
  }, [selectedPart]);

  const handleFocusPart = useCallback((partId: string) => {
    stageRef.current?.focusPartById(partId);
  }, []);

  const handleToggleDismantle = useCallback(() => {
    if (!selectedPart) return;
    setTeardownPlaying(false);
    stageRef.current?.togglePartDismantle(selectedPart.id);
  }, [selectedPart]);

  const handleSelectPartId = useCallback(
    (partId: string) => {
      stageRef.current?.selectPartById(partId);
      if (isolatedPartId) {
        setIsolatedPartId(partId);
        stageRef.current?.setIsolatePart(partId);
      }
    },
    [isolatedPartId]
  );

  const handleTogglePartVisibility = useCallback((partId: string, nextVisible: boolean) => {
    stageRef.current?.setPartVisibility(partId, nextVisible);
  }, []);

  const handleShowAllParts = useCallback(() => {
    stageRef.current?.showAllParts();
  }, []);

  const handleJumpToPartFromRef = useCallback((partId: string) => {
    stageRef.current?.setGlobalExplode(0.85);
    setExplodeValue(0.85);
    stageRef.current?.selectPartById(partId);
    stageRef.current?.focusPartById(partId);
  }, []);

  const handleStepPart = useCallback(
    (direction: -1 | 1) => {
      if (!selectedPart || deviceParts.length === 0) return;
      const idx = deviceParts.findIndex((p) => p.id === selectedPart.id);
      if (idx === -1) return;
      const nextIdx = (idx + direction + deviceParts.length) % deviceParts.length;
      const nextPart = deviceParts[nextIdx];
      handleSelectPartId(nextPart.id);
    },
    [selectedPart, deviceParts, handleSelectPartId]
  );

  const handleToggleInspector = useCallback(() => {
    if (selectedPart) {
      setIsolatedPartId(null);
      stageRef.current?.setIsolatePart(null);
      stageRef.current?.selectPartById(null);
    } else if (deviceParts.length > 0) {
      stageRef.current?.selectPartById(deviceParts[0].id);
    }
  }, [selectedPart, deviceParts]);

  const handleCloseInspector = useCallback(() => {
    setIsolatedPartId(null);
    stageRef.current?.setIsolatePart(null);
    stageRef.current?.selectPartById(null);
  }, []);

  if (activeView === 'catalog') {
    return <DeviceCatalog onSelectDevice={handleOpenDeviceFromCatalog} />;
  }

  const currentSelectedExploded =
    selectedPart
      ? partStatuses.find((s) => s.id === selectedPart.id)?.isExploded ?? selectedExploded
      : false;

  const activeDeviceName =
    CATALOG_DEVICES.find((d) => d.id === activeDevice)?.name || 'Hardware Assembly';

  const activeStageMeta =
    teardownStep > 0 && teardownStep <= deviceParts.length
      ? deviceParts[teardownStep - 1]
      : null;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0b0e14]">
      {/* Dedicated Full-Viewport WebGL Mount */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Top Navigation & Device Selector */}
      <TopDeviceBar
        activeDevice={activeDevice}
        onSelectDevice={handleSelectDeviceInStudio}
        onBackToCatalog={handleBackToCatalog}
        partCount={deviceParts.length}
        layerPanelOpen={layerPanelOpen}
        onToggleLayerPanel={() => setLayerPanelOpen((prev) => !prev)}
        onOpenReferenceViews={() => setRefViewsOpen(true)}
        hasSelection={selectedPart !== null}
        onToggleInspector={handleToggleInspector}
      />

      {/* Left 16-Layer Explorer Drawer */}
      {layerPanelOpen && deviceParts.length > 0 && !loadingDevice && (
        <LayerExplorerPanel
          deviceName={activeDeviceName}
          parts={deviceParts}
          statuses={partStatuses}
          selectedPartId={selectedPart?.id ?? null}
          explodeValue={explodeValue}
          onSelectPartId={handleSelectPartId}
          onFocusPart={handleFocusPart}
          onTogglePartVisibility={handleTogglePartVisibility}
          onShowAllParts={handleShowAllParts}
          onSetExplodePreset={handleExplodeChange}
          onClose={() => setLayerPanelOpen(false)}
        />
      )}

      {/* Loading Spinner Overlay */}
      {loadingDevice && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0b0e14]/85 text-slate-200 pointer-events-none">
          <div className="flex items-center gap-3 px-5 py-3.5 rounded-xl bg-[#121620] border border-white/10 shadow-2xl">
            <Loader2 className="w-5 h-5 text-sky-400 animate-spin" aria-hidden="true" />
            <span className="text-xs font-medium text-slate-100">
              Loading {activeDeviceName} 3D Assembly...
            </span>
          </div>
        </div>
      )}

      {/* Device Load Error Fallback */}
      {loadError && !loadingDevice && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0b0e14]/90 text-slate-200 p-6">
          <div className="max-w-sm text-center space-y-3 border border-amber-400/30 rounded-xl p-6 bg-[#121620]">
            <h2 className="font-display text-base font-semibold text-amber-300">
              Device Load Failed
            </h2>
            <p className="text-xs text-slate-400">{loadError}</p>
            <button
              type="button"
              onClick={() => void stageRef.current?.loadDevice(activeDevice)}
              className="px-4 py-1.5 rounded-lg text-xs font-medium bg-sky-500 text-slate-950 hover:bg-sky-400 transition-colors cursor-pointer"
            >
              Retry Load
            </button>
          </div>
        </div>
      )}

      {/* WebGL Context Loss Fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0b0e14]/90 text-slate-200 p-6">
          <div className="max-w-sm text-center space-y-2 border border-white/10 rounded-xl p-6 bg-[#121620]">
            <h2 className="font-display text-lg font-semibold">3D Context Paused</h2>
            <p className="text-xs text-slate-400">
              The graphics context was temporarily interrupted. Restoring the studio viewport automatically.
            </p>
          </div>
        </div>
      )}

      {/* Subtle Hover Nameplate OR Active Teardown Stage Instruction above Bottom Dock */}
      {hoveredPart && !dockCollapsed ? (
        <div className="fixed bottom-[134px] left-1/2 -translate-x-1/2 z-10 pointer-events-none px-3.5 py-1.5 rounded-lg bg-[#121620]/95 border border-white/10 text-xs text-slate-200 whitespace-nowrap shadow-lg">
          <span className="font-medium text-white">{hoveredPart.meta.name}</span>
          <span className="mx-2 text-slate-500" aria-hidden="true">
            ·
          </span>
          <span className="text-sky-300">
            {hoveredPart.isExploded ? 'Click to snap back' : 'Click to dismantle'}
          </span>
          <span className="mx-2 text-slate-600 hidden sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="text-slate-400 hidden sm:inline">Double-click to focus</span>
        </div>
      ) : activeStageMeta && !dockCollapsed ? (
        <div className="fixed bottom-[134px] left-1/2 -translate-x-1/2 z-10 pointer-events-none max-w-[min(780px,92vw)] px-4 py-2 rounded-lg bg-[#121620]/95 border border-white/10 text-xs text-slate-200 shadow-lg text-center">
          <span className="font-mono-tabular text-sky-300 font-medium">
            Step {teardownStep} of {deviceParts.length}
          </span>
          <span className="mx-2 text-slate-500" aria-hidden="true">
            ·
          </span>
          <span className="font-medium text-white">{activeStageMeta.name}</span>
          {activeStageMeta.teardownStepNote && (
            <>
              <span className="mx-2 text-slate-500" aria-hidden="true">
                —
              </span>
              <span className="text-slate-300">{activeStageMeta.teardownStepNote}</span>
            </>
          )}
        </div>
      ) : null}

      {/* Component Inspector Side Card */}
      {selectedPart && (
        <InspectorPanel
          deviceId={activeDevice}
          deviceName={activeDeviceName}
          classification={deviceClassification}
          part={selectedPart}
          allParts={deviceParts}
          isExploded={currentSelectedExploded}
          isIsolated={isolatedPartId === selectedPart.id}
          onSelectPartId={handleSelectPartId}
          onFocusPart={handleFocusPart}
          onToggleDismantle={handleToggleDismantle}
          onToggleIsolate={handleToggleIsolate}
          onStepPart={handleStepPart}
          onClose={handleCloseInspector}
        />
      )}

      {/* Reference Sheets & Multi-Angle Modal */}
      {refViewsOpen && (
        <ReferenceViewsModal
          deviceId={activeDevice}
          deviceName={activeDeviceName}
          onJumpToPart={handleJumpToPartFromRef}
          onClose={() => setRefViewsOpen(false)}
        />
      )}

      {/* Collapsible Bottom Control Dock */}
      <BottomControlDock
        explodeValue={explodeValue}
        onExplodeChange={handleExplodeChange}
        onExplodeAll={handleExplodeAll}
        onReassembleAll={handleReassembleAll}
        xrayMode={xrayMode}
        onToggleXray={handleToggleXray}
        onCameraPreset={handleCameraPreset}
        activeDevice={activeDevice}
        watchRunning={watchRunning}
        onToggleWatchRunning={handleToggleWatchRunning}
        teardownPlaying={teardownPlaying}
        teardownStep={teardownStep}
        totalSteps={deviceParts.length}
        onToggleTeardownPlay={handleToggleTeardownPlay}
        onPrevTeardownStep={handlePrevTeardownStep}
        onNextTeardownStep={handleNextTeardownStep}
        collapsed={dockCollapsed}
        onToggleCollapsed={() => setDockCollapsed((prev) => !prev)}
      />
    </div>
  );
}
