import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomControlDock } from './components/BottomControlDock';
import { DeviceCatalog } from './components/DeviceCatalog';
import { InspectorPanel } from './components/InspectorPanel';
import { TopDeviceBar } from './components/TopDeviceBar';
import { TeardownStage } from './three/TeardownStage';
import type { ComponentMeta, DeviceId, PartStatusSnapshot } from './types/teardown';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<TeardownStage | null>(null);

  const [activeView, setActiveView] = useState<'catalog' | 'studio'>('catalog');
  const [activeDevice, setActiveDevice] = useState<DeviceId>('smartphone');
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
  const [contextLost, setContextLost] = useState(false);

  // Initialize Three.js TeardownStage whenever entering 'studio' view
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
      onDeviceLoaded: (parts, statuses) => {
        setDeviceParts(parts);
        setPartStatuses(statuses);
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
    stage.loadDevice(activeDevice);
    stage.setXrayMode(xrayMode);
    stage.setWatchMovementRunning(watchRunning);

    return () => {
      stage.dispose();
      stageRef.current = null;
    };
    // Only mount/unmount when activeView toggles between catalog and studio
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeView]);

  // Keyboard shortcuts inside studio
  useEffect(() => {
    if (activeView !== 'studio') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape' && isolatedPartId) {
        setIsolatedPartId(null);
        stageRef.current?.setIsolatePart(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, isolatedPartId]);

  const handleOpenDeviceFromCatalog = useCallback((id: DeviceId) => {
    setActiveDevice(id);
    setExplodeValue(0);
    setIsolatedPartId(null);
    setSelectedPart(null);
    setHoveredPart(null);
    setXrayMode(false);
    setActiveView('studio');
  }, []);

  const handleBackToCatalog = useCallback(() => {
    setIsolatedPartId(null);
    setSelectedPart(null);
    setHoveredPart(null);
    setExplodeValue(0);
    setXrayMode(false);
    setActiveView('catalog');
  }, []);

  const handleSelectDeviceInStudio = useCallback((id: DeviceId) => {
    setActiveDevice(id);
    setExplodeValue(0);
    setIsolatedPartId(null);
    setSelectedPart(null);
    setHoveredPart(null);
    stageRef.current?.loadDevice(id);
  }, []);

  const handleExplodeChange = useCallback((val: number) => {
    setExplodeValue(val);
    stageRef.current?.setGlobalExplode(val);
  }, []);

  const handleExplodeAll = useCallback(() => {
    setExplodeValue(1);
    stageRef.current?.setGlobalExplode(1);
  }, []);

  const handleReassembleAll = useCallback(() => {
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

  const handleResetView = useCallback(() => {
    stageRef.current?.resetCameraView();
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

  const handleToggleDismantle = useCallback(() => {
    if (!selectedPart) return;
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

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0b0e14]">
      {/* Dedicated WebGL Mount Container */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Top Navigation & Device Selector */}
      <TopDeviceBar
        activeDevice={activeDevice}
        onSelectDevice={handleSelectDeviceInStudio}
        onBackToCatalog={handleBackToCatalog}
        partCount={deviceParts.length}
        hasSelection={selectedPart !== null}
        onToggleInspector={handleToggleInspector}
      />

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

      {/* Subtle Hover Nameplate above Bottom Dock */}
      {hoveredPart && !dockCollapsed && (
        <div className="fixed bottom-[106px] left-1/2 -translate-x-1/2 z-10 pointer-events-none px-3.5 py-1.5 rounded-lg bg-[#121620]/95 border border-white/10 text-xs text-slate-200 whitespace-nowrap shadow-lg">
          <span className="font-medium text-white">{hoveredPart.meta.name}</span>
          <span className="mx-2 text-slate-500" aria-hidden="true">
            ·
          </span>
          <span className="text-sky-300">
            {hoveredPart.isExploded ? 'Click to snap back' : 'Click to dismantle'}
          </span>
        </div>
      )}

      {/* Component Inspector Side Card */}
      {selectedPart && (
        <InspectorPanel
          part={selectedPart}
          allParts={deviceParts}
          isExploded={currentSelectedExploded}
          isIsolated={isolatedPartId === selectedPart.id}
          onSelectPartId={handleSelectPartId}
          onToggleDismantle={handleToggleDismantle}
          onToggleIsolate={handleToggleIsolate}
          onStepPart={handleStepPart}
          onClose={handleCloseInspector}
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
        onResetView={handleResetView}
        activeDevice={activeDevice}
        watchRunning={watchRunning}
        onToggleWatchRunning={handleToggleWatchRunning}
        collapsed={dockCollapsed}
        onToggleCollapsed={() => setDockCollapsed((prev) => !prev)}
      />
    </div>
  );
}
