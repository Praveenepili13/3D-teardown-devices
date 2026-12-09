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

type MobilePane = 'viewport' | 'layers' | 'inspector';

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

  // Desktop docked panels default to visible so every panel & control is accessible right away
  const [showLayerPanel, setShowLayerPanel] = useState(true);
  const [showInspectorPanel, setShowInspectorPanel] = useState(true);
  const [mobilePane, setMobilePane] = useState<MobilePane>('viewport');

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
        if (meta) {
          setShowInspectorPanel(true);
        } else {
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
    setMobilePane('viewport');
    stageRef.current?.setCameraPreset(preset);
  }, []);

  // Keyboard shortcuts inside studio
  useEffect(() => {
    if (activeView !== 'studio') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape' && refViewsOpen) {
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
    setMobilePane('viewport');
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
    setMobilePane('viewport');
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
      setShowInspectorPanel(true);
      if (isolatedPartId) {
        setIsolatedPartId(partId);
        stageRef.current?.setIsolatePart(partId);
      }
    },
    [isolatedPartId]
  );

  const handleClearSelection = useCallback(() => {
    setIsolatedPartId(null);
    stageRef.current?.setIsolatePart(null);
    stageRef.current?.selectPartById(null);
  }, []);

  const handleTogglePartVisibility = useCallback((partId: string, nextVisible: boolean) => {
    stageRef.current?.setPartVisibility(partId, nextVisible);
  }, []);

  const handleShowAllParts = useCallback(() => {
    stageRef.current?.showAllParts();
  }, []);

  const handleJumpToPartFromRef = useCallback((partId: string) => {
    setMobilePane('viewport');
    setShowInspectorPanel(true);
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

  const handleToggleLayerPanelDesktopOrMobile = useCallback(() => {
    if (window.innerWidth < 1024) {
      setMobilePane((prev) => (prev === 'layers' ? 'viewport' : 'layers'));
    } else {
      setShowLayerPanel((prev) => !prev);
    }
  }, []);

  const handleToggleInspectorDesktopOrMobile = useCallback(() => {
    if (window.innerWidth < 1024) {
      setMobilePane((prev) => (prev === 'inspector' ? 'viewport' : 'inspector'));
    } else {
      setShowInspectorPanel((prev) => !prev);
    }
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
    <div className="w-screen h-screen flex flex-col overflow-hidden bg-[#111317] text-[#f2f4f7]">
      {/* Top 3-Zone Workbench Header */}
      <TopDeviceBar
        activeDevice={activeDevice}
        onSelectDevice={handleSelectDeviceInStudio}
        onBackToCatalog={handleBackToCatalog}
        partCount={deviceParts.length}
        layerPanelVisible={showLayerPanel}
        onToggleLayerPanel={handleToggleLayerPanelDesktopOrMobile}
        inspectorPanelVisible={showInspectorPanel}
        onToggleInspectorPanel={handleToggleInspectorDesktopOrMobile}
        onOpenReferenceViews={() => setRefViewsOpen(true)}
      />

      {/* Mobile / Narrow-Screen Clean Pane Switcher (< 1024px) */}
      <div className="lg:hidden h-8 flex items-center gap-1 px-2 py-1 bg-[#15181e] border-b border-[#272c36] shrink-0">
        {(
          [
            { id: 'viewport', label: '3D Lab' },
            { id: 'layers', label: `Layers (${deviceParts.length})` },
            { id: 'inspector', label: selectedPart ? 'Inspector' : 'Overview' },
          ] as const
        ).map((tab) => {
          const active = mobilePane === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMobilePane(tab.id)}
              className={`flex-1 h-6 px-2 rounded text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#f97316] text-[#111317] font-semibold'
                  : 'bg-[#1e222b] text-[#b1bac7] hover:text-[#f2f4f7]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Docked 3-Column Workstation Body */}
      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        {/* Left Docked Panel: 16-Layer Stack (Desktop always visible unless toggled; Mobile when selected) */}
        <div
          className={`${
            mobilePane === 'layers' ? 'flex w-full' : 'hidden'
          } ${
            showLayerPanel ? 'lg:flex lg:w-[232px] xl:w-[272px]' : 'lg:hidden'
          } h-full border-r border-[#272c36] shrink-0 overflow-hidden z-10`}
        >
          <LayerExplorerPanel
            deviceName={activeDeviceName}
            parts={deviceParts}
            statuses={partStatuses}
            selectedPartId={selectedPart?.id ?? null}
            explodeValue={explodeValue}
            onSelectPartId={(id) => {
              handleSelectPartId(id);
              if (window.innerWidth < 1024) setMobilePane('inspector');
            }}
            onFocusPart={handleFocusPart}
            onTogglePartVisibility={handleTogglePartVisibility}
            onShowAllParts={handleShowAllParts}
            onSetExplodePreset={handleExplodeChange}
            onClose={() => {
              if (window.innerWidth < 1024) setMobilePane('viewport');
              else setShowLayerPanel(false);
            }}
          />
        </div>

        {/* Center Workbench: Full Unobstructed 3D Canvas + Docked Bottom Control Bar */}
        <div
          className={`${
            mobilePane === 'viewport' ? 'flex' : 'hidden lg:flex'
          } flex-1 min-w-0 h-full flex-col overflow-hidden`}
        >
          {/* Dedicated 3D WebGL Canvas Area */}
          <div className="relative flex-1 min-h-0 bg-[#0d1015]">
            <div ref={mountRef} className="absolute inset-0 w-full h-full" />

            {/* Subtle Active Teardown Step Caption at Top of Viewport */}
            {activeStageMeta && (
              <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10 pointer-events-none max-w-[92%] px-2.5 sm:px-3 py-1 rounded bg-[#16191f]/95 border border-[#2c323d] text-[11px] sm:text-xs text-[#f2f4f7] shadow-lg text-center">
                <span className="font-mono-tabular text-[#f97316] font-semibold">
                  Step {teardownStep}/{deviceParts.length}
                </span>
                <span className="mx-1.5 text-[#5e6775]" aria-hidden="true">
                  ·
                </span>
                <span className="font-semibold">{activeStageMeta.name}</span>
                {activeStageMeta.teardownStepNote && (
                  <>
                    <span className="mx-1.5 text-[#5e6775] hidden sm:inline" aria-hidden="true">
                      —
                    </span>
                    <span className="text-[#b1bac7] hidden sm:inline">
                      {activeStageMeta.teardownStepNote}
                    </span>
                  </>
                )}
              </div>
            )}

            {/* Subtle Hover Nameplate at Bottom-Left of Viewport */}
            {hoveredPart && (
              <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 z-10 pointer-events-none px-2.5 py-1 rounded bg-[#16191f]/95 border border-[#2c323d] text-[11px] sm:text-xs text-[#f2f4f7] shadow-lg">
                <span className="font-semibold">{hoveredPart.meta.name}</span>
                <span className="mx-1.5 text-[#5e6775]" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#fb923c]">
                  {hoveredPart.isExploded ? 'Click to snap back' : 'Click to dismantle'}
                </span>
                <span className="mx-1.5 text-[#5e6775] hidden sm:inline" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#9aa3b2] hidden sm:inline">Double-click to focus</span>
              </div>
            )}

            {/* Loading Overlay */}
            {loadingDevice && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#111317]/80 pointer-events-none">
                <div className="flex items-center gap-3 px-4 py-3 rounded-md bg-[#16191f] border border-[#2f3542] shadow-xl">
                  <Loader2 className="w-4 h-4 text-[#f97316] animate-spin" aria-hidden="true" />
                  <span className="text-xs font-medium text-[#f2f4f7]">
                    Building {activeDeviceName} 3D Assembly...
                  </span>
                </div>
              </div>
            )}

            {/* Error Fallback */}
            {loadError && !loadingDevice && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#111317]/90 p-6">
                <div className="max-w-sm text-center space-y-3 border border-[#fbbf24]/40 rounded-lg p-5 bg-[#16191f]">
                  <h2 className="font-display text-base font-bold text-[#fbbf24]">
                    Device Load Failed
                  </h2>
                  <p className="text-xs text-[#9aa3b2]">{loadError}</p>
                  <button
                    type="button"
                    onClick={() => void stageRef.current?.loadDevice(activeDevice)}
                    className="px-4 py-1.5 rounded-md text-xs font-semibold bg-[#f97316] text-[#111317] hover:bg-[#fb923c] transition-colors cursor-pointer"
                  >
                    Retry Load
                  </button>
                </div>
              </div>
            )}

            {/* WebGL Context Lost */}
            {contextLost && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#111317]/90 p-6">
                <div className="max-w-sm text-center space-y-2 border border-[#2f3542] rounded-lg p-5 bg-[#16191f]">
                  <h2 className="font-display text-base font-bold text-[#f2f4f7]">
                    3D Viewport Paused
                  </h2>
                  <p className="text-xs text-[#9aa3b2]">
                    Graphics context was temporarily interrupted and is restoring automatically.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Docked Two-Row Control Bar Below 3D Canvas — Zero Hidden Buttons */}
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
          />
        </div>

        {/* Right Docked Panel: Engineering Inspector / Device Overview */}
        <div
          className={`${
            mobilePane === 'inspector' ? 'flex w-full' : 'hidden'
          } ${
            showInspectorPanel ? 'lg:flex lg:w-[288px] xl:w-[344px]' : 'lg:hidden'
          } h-full border-l border-[#272c36] shrink-0 overflow-hidden z-10`}
        >
          <InspectorPanel
            deviceId={activeDevice}
            deviceName={activeDeviceName}
            classification={deviceClassification}
            part={selectedPart}
            allParts={deviceParts}
            isExploded={currentSelectedExploded}
            isIsolated={selectedPart !== null && isolatedPartId === selectedPart.id}
            onSelectPartId={handleSelectPartId}
            onClearSelection={handleClearSelection}
            onFocusPart={handleFocusPart}
            onToggleDismantle={handleToggleDismantle}
            onToggleIsolate={handleToggleIsolate}
            onStepPart={handleStepPart}
            onClose={() => {
              if (window.innerWidth < 1024) setMobilePane('viewport');
              else setShowInspectorPanel(false);
            }}
          />
        </div>
      </div>

      {/* Reference Sheets & Multi-Angle Modal */}
      {refViewsOpen && (
        <ReferenceViewsModal
          deviceId={activeDevice}
          deviceName={activeDeviceName}
          onJumpToPart={handleJumpToPartFromRef}
          onClose={() => setRefViewsOpen(false)}
        />
      )}
    </div>
  );
}
