import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Focus,
  Info,
  Send,
  X,
} from 'lucide-react';
import { renderComponentCloseup } from '../three/thumbnailRenderer';
import {
  toEvidenceStatus,
  type ComponentMeta,
  type DeviceClassification,
  type DeviceId,
  type EvidenceStatus,
} from '../types/teardown';

interface InspectorPanelProps {
  deviceId: DeviceId;
  deviceName: string;
  classification?: DeviceClassification;
  part: ComponentMeta | null;
  allParts: ComponentMeta[];
  isExploded: boolean;
  isIsolated: boolean;
  onSelectPartId: (id: string) => void;
  onClearSelection: () => void;
  onFocusPart: (id: string) => void;
  onToggleDismantle: () => void;
  onToggleIsolate: () => void;
  onStepPart: (direction: -1 | 1) => void;
  onClose?: () => void;
}

function getEvidenceColor(status: EvidenceStatus): string {
  if (status === 'VERIFIED') return 'text-[#2dd4bf]';
  if (status === 'APPROXIMATE') return 'text-[#93c5fd]';
  return 'text-[#fbbf24]';
}

export function InspectorPanel({
  deviceId,
  deviceName,
  classification,
  part,
  allParts,
  isExploded,
  isIsolated,
  onSelectPartId,
  onClearSelection,
  onFocusPart,
  onToggleDismantle,
  onToggleIsolate,
  onStepPart,
  onClose,
}: InspectorPanelProps) {
  const totalParts = allParts.length;
  const [closeupUrl, setCloseupUrl] = useState<string | null>(null);
  const [tutorOpen, setTutorOpen] = useState(true);
  const [explanationLevel, setExplanationLevel] = useState<'beginner' | 'advanced'>('beginner');
  const [question, setQuestion] = useState('');
  const [tutorAnswer, setTutorAnswer] = useState<string | null>(null);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [tutorLoading, setTutorLoading] = useState(false);
  const [showAccuracyNote, setShowAccuracyNote] = useState(false);

  const selectedPartId = part?.id ?? null;

  useEffect(() => {
    if (!selectedPartId) {
      setCloseupUrl(null);
      return;
    }
    let active = true;
    setCloseupUrl(null);
    setTutorAnswer(null);
    setTutorError(null);

    renderComponentCloseup(deviceId, selectedPartId).then((url) => {
      if (active && url) {
        setCloseupUrl(url);
      }
    });

    return () => {
      active = false;
    };
  }, [deviceId, selectedPartId]);

  const handleAskTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || tutorLoading || !part) return;

    setTutorLoading(true);
    setTutorError(null);

    try {
      const res = await fetch('/api/engineering-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceName,
          deviceAccuracy: classification?.representationNotice || 'Illustrative 3D engineering model',
          componentName: part.name,
          componentMaterial: part.material,
          componentFunction: part.engineeringFunction,
          explanationLevel,
          question: trimmed,
        }),
      });

      const data = (await res.json()) as { answer?: string; error?: string };
      if (!res.ok) {
        setTutorError(data.error || 'Unable to reach AI engineering assistant.');
      } else if (data.answer) {
        setTutorAnswer(data.answer);
        setQuestion('');
      }
    } catch {
      setTutorError('Network error reaching the AI engineering assistant.');
    } finally {
      setTutorLoading(false);
    }
  };

  // Device Overview when no individual component is selected yet
  if (!part) {
    return (
      <aside
        aria-label="Engineering Inspector"
        className="w-full h-full bg-[#16191f] flex flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[#262b35] shrink-0">
          <div>
            <div className="text-[11px] font-mono-tabular text-[#f97316]">
              Hardware Architecture Dossier
            </div>
            <h2 className="font-display text-sm font-bold text-[#f2f4f7]">{deviceName}</h2>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Collapse inspector panel"
              className="p-1.5 rounded text-[#9aa3b2] hover:text-[#f2f4f7] hover:bg-[#222731] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="p-4 space-y-4 overflow-y-auto lab-scroll flex-1">
          <p className="text-xs leading-relaxed text-[#b1bac7]">
            Click any subsystem in the 3D viewport or choose a component below to open its 9-field engineering breakdown, isolated 360° inspection view, and interactive tutor.
          </p>

          {classification && (
            <div className="pt-3 border-t border-[#242933] space-y-1.5 text-xs">
              <div className="font-semibold text-[#f2f4f7]">{classification.modelClass}</div>
              <div className="text-[#9aa3b2] leading-relaxed">
                {classification.approximateDimensions}
              </div>
              <div className="text-[#9aa3b2] leading-relaxed">
                <span className="text-[#d1d7e0] font-medium">Standards: </span>
                {classification.verifiedStandards}
              </div>
              <div className="text-[11px] text-[#7c8594] leading-relaxed">
                {classification.illustrativeNote}
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-[#242933]">
            <div className="text-[11px] font-medium text-[#9aa3b2] mb-2">
              Jump to Subsystem ({totalParts})
            </div>
            <div className="space-y-1">
              {allParts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectPartId(p.id)}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-left text-xs bg-[#1c2028] hover:bg-[#242934] border border-[#2a2f3a] hover:border-[#f97316]/60 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="font-mono-tabular text-[11px] text-[#f97316] shrink-0">
                      {String(p.layerIndex).padStart(2, '0')}
                    </span>
                    <span className="font-medium text-[#f2f4f7] truncate">{p.name}</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#7c8594] shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>
    );
  }

  const partEvidence = toEvidenceStatus(part.accuracyTag, part.evidenceStatus);
  const parentAssembly = part.parentAssembly || `${deviceName} · ${part.category}`;
  const realWorldApps =
    part.realWorldApplications && part.realWorldApplications.length > 0
      ? part.realWorldApplications
      : [
          `${deviceName} ${part.category.toLowerCase()} subsystem`,
          'Serviceability & reliability engineering',
        ];
  const explanationText =
    part.engineeringExplanation || part.engineeringImportance || part.engineeringFunction;

  return (
    <aside
      aria-label="Component Inspector"
      className="w-full h-full bg-[#16191f] flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 px-4 pt-3 pb-2.5 border-b border-[#262b35] shrink-0">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#9aa3b2] mb-1">
            <span className="font-mono-tabular text-[#f97316] font-semibold">
              Layer {String(part.layerIndex).padStart(2, '0')} / {totalParts}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{part.category}</span>
            <span aria-hidden="true">·</span>
            <span className={`font-mono-tabular font-medium ${getEvidenceColor(partEvidence)}`}>
              {partEvidence}
            </span>
          </div>
          <h2 className="font-display text-base font-bold text-[#f2f4f7] leading-snug">
            {part.name}
          </h2>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onClearSelection}
            title="Back to device overview"
            aria-label="Back to device overview"
            className="p-1.5 rounded text-[#9aa3b2] hover:text-[#f2f4f7] hover:bg-[#222731] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Collapse inspector panel"
              className="p-1.5 rounded text-[#9aa3b2] hover:text-[#f2f4f7] hover:bg-[#222731] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Layer Stepper Strip */}
      <div className="px-4 py-2 bg-[#13161c] border-b border-[#262b35] flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => onStepPart(-1)}
          className="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-[#d1d7e0] hover:text-[#f2f4f7] hover:bg-[#222731] transition-colors cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Previous</span>
        </button>

        <span className="font-mono-tabular text-xs text-[#9aa3b2]">
          Component {part.layerIndex} of {totalParts}
        </span>

        <button
          type="button"
          onClick={() => onStepPart(1)}
          className="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-[#d1d7e0] hover:text-[#f2f4f7] hover:bg-[#222731] transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>Next</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Scrollable 9-Field Engineering Dossier */}
      <div className="px-4 py-3.5 space-y-4 overflow-y-auto lab-scroll flex-1">
        {/* Live 3D Close-Up Image + Focus Camera */}
        <div className="relative rounded-md overflow-hidden border border-[#2a2f3a] bg-[#101216] aspect-[16/9] flex items-center justify-center">
          {closeupUrl ? (
            <img
              src={closeupUrl}
              alt={`${part.name} isolated 3D close-up`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="font-mono-tabular text-[11px] text-[#7c8594]">
              Rendering 3D Component View...
            </span>
          )}
          <button
            type="button"
            onClick={() => onFocusPart(part.id)}
            title="Focus main 3D camera onto this component"
            className="absolute bottom-2 right-2 flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#15181e]/95 hover:bg-[#1f242e] border border-[#323946] text-[11px] font-medium text-[#fb923c] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Crosshair className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Focus Camera</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onToggleIsolate}
            aria-pressed={isIsolated}
            className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap border ${
              isIsolated
                ? 'bg-[#f97316] text-[#111317] border-[#f97316] font-semibold'
                : 'bg-[#1e222b] text-[#f2f4f7] border-[#2f3542] hover:bg-[#272c38]'
            }`}
          >
            <Focus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{isIsolated ? 'Exit Isolate' : 'Isolate 360°'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleDismantle}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium bg-[#1e222b] text-[#f2f4f7] hover:bg-[#272c38] border border-[#2f3542] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{isExploded ? 'Snap In' : 'Dismantle'}</span>
          </button>
        </div>

        {/* 1. Engineering Function */}
        <div>
          <div className="text-[11px] font-semibold text-[#9aa3b2] mb-1">
            01. Engineering Function
          </div>
          <p className="text-xs leading-relaxed text-[#e2e6ed]">{part.engineeringFunction}</p>
        </div>

        {/* 2. Working Principle */}
        {part.workingPrinciple && (
          <div className="pt-3 border-t border-[#242933]">
            <div className="text-[11px] font-semibold text-[#9aa3b2] mb-1">
              02. Working Principle
            </div>
            <p className="text-xs leading-relaxed text-[#c8cfd9]">{part.workingPrinciple}</p>
          </div>
        )}

        {/* 3. Material Composition */}
        <div className="pt-3 border-t border-[#242933]">
          <div className="text-[11px] font-semibold text-[#9aa3b2] mb-1">
            03. Material Composition
          </div>
          <div className="text-xs font-medium text-[#f2f4f7]">{part.material}</div>
        </div>

        {/* 4. Connections & Parent Assembly */}
        <div className="pt-3 border-t border-[#242933] space-y-1">
          <div className="text-[11px] font-semibold text-[#9aa3b2]">
            04. Connections &amp; Parent Assembly
          </div>
          <div className="text-xs font-medium text-[#fb923c]">Parent: {parentAssembly}</div>
          {part.connectedTo && (
            <p className="text-xs leading-relaxed text-[#c8cfd9]">{part.connectedTo}</p>
          )}
        </div>

        {/* 5. Engineering Specifications */}
        <div className="pt-3 border-t border-[#242933] space-y-2">
          <div className="text-[11px] font-semibold text-[#9aa3b2]">
            05. Specifications
          </div>
          <dl className="space-y-2">
            {part.specs.map((spec) => {
              const status = toEvidenceStatus(spec.basis, part.evidenceStatus);
              return (
                <div key={spec.label} className="flex items-start justify-between gap-3 text-xs">
                  <dt className="text-[#9aa3b2] shrink-0">{spec.label}</dt>
                  <dd className="font-mono-tabular text-[#f2f4f7] font-medium text-right">
                    <div>{spec.value}</div>
                    <div className={`text-[10px] font-normal ${getEvidenceColor(status)}`}>
                      {status}
                    </div>
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>

        {/* 6. Real-World Applications */}
        <div className="pt-3 border-t border-[#242933]">
          <div className="text-[11px] font-semibold text-[#9aa3b2] mb-1">
            06. Real-World Applications
          </div>
          <ul className="space-y-1 text-xs text-[#c8cfd9] list-disc pl-4">
            {realWorldApps.map((app) => (
              <li key={app} className="leading-snug">
                {app}
              </li>
            ))}
          </ul>
        </div>

        {/* 7. Engineering Explanation & Design Rationale */}
        <div className="pt-3 border-t border-[#242933] space-y-1.5">
          <div className="text-[11px] font-semibold text-[#9aa3b2]">
            07. Engineering Explanation
          </div>
          <p className="text-xs leading-relaxed text-[#c8cfd9]">{explanationText}</p>
          {part.technicalFacts && part.technicalFacts.length > 0 && (
            <ul className="space-y-1 text-xs text-[#9aa3b2] list-disc pl-4 pt-1">
              {part.technicalFacts.map((fact) => (
                <li key={fact} className="leading-snug">
                  {fact}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 8. Common Failure Modes */}
        {part.failureModes && part.failureModes.length > 0 && (
          <div className="pt-3 border-t border-[#242933]">
            <div className="text-[11px] font-semibold text-[#9aa3b2] mb-1">
              08. Common Failure Modes
            </div>
            <ul className="space-y-1 text-xs text-[#c8cfd9] list-disc pl-4">
              {part.failureModes.map((fm) => (
                <li key={fm} className="leading-snug">
                  {fm}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 9. Hardware Engineering Tutor (Beginner / Advanced) */}
        <div className="pt-3 border-t border-[#242933]">
          <button
            type="button"
            onClick={() => setTutorOpen((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 text-xs font-semibold text-[#fb923c] hover:text-[#fdba74] cursor-pointer"
          >
            <span>09. Hardware Engineering Tutor</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${tutorOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {tutorOpen && (
            <div className="mt-2.5 space-y-2.5">
              <div className="flex items-center gap-1 p-1 rounded-md bg-[#111317] border border-[#262b35]">
                <button
                  type="button"
                  title="Beginner-Friendly explanation mode"
                  onClick={() => setExplanationLevel('beginner')}
                  className={`flex-1 py-1 rounded text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    explanationLevel === 'beginner'
                      ? 'bg-[#f97316] text-[#111317] font-semibold'
                      : 'text-[#9aa3b2] hover:text-[#f2f4f7]'
                  }`}
                >
                  Beginner
                </button>
                <button
                  type="button"
                  title="Advanced Engineering explanation mode"
                  onClick={() => setExplanationLevel('advanced')}
                  className={`flex-1 py-1 rounded text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    explanationLevel === 'advanced'
                      ? 'bg-[#f97316] text-[#111317] font-semibold'
                      : 'text-[#9aa3b2] hover:text-[#f2f4f7]'
                  }`}
                >
                  Advanced
                </button>
              </div>

              <form onSubmit={handleAskTutor} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={`Ask (${explanationLevel}) about ${part.name}...`}
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-md bg-[#111317] border border-[#2c323d] text-xs text-[#f2f4f7] placeholder:text-[#687282] focus:outline-none focus:border-[#f97316]"
                />
                <button
                  type="submit"
                  disabled={tutorLoading || !question.trim()}
                  aria-label="Send engineering question"
                  className="p-2 rounded-md bg-[#f97316] text-[#111317] hover:bg-[#fb923c] disabled:opacity-40 transition-colors cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </form>

              {tutorLoading && (
                <p className="text-[11px] text-[#9aa3b2]">Analyzing component architecture...</p>
              )}
              {tutorError && <p className="text-[11px] text-[#fbbf24]">{tutorError}</p>}
              {tutorAnswer && (
                <div className="p-2.5 rounded-md bg-[#111317] border border-[#262b35] text-xs leading-relaxed text-[#e2e6ed]">
                  {tutorAnswer}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Device Model Scope & Accuracy Notice */}
        {classification && (
          <div className="pt-3 border-t border-[#242933]">
            <button
              type="button"
              onClick={() => setShowAccuracyNote((prev) => !prev)}
              className="w-full flex items-center justify-between gap-2 text-[11px] text-[#9aa3b2] hover:text-[#f2f4f7] cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Model Scope &amp; Accuracy Notice</span>
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  showAccuracyNote ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {showAccuracyNote && (
              <div className="mt-2 space-y-1 text-[11px] text-[#9aa3b2] leading-relaxed bg-[#111317] p-2.5 rounded-md border border-[#262b35]">
                <div className="text-[#f2f4f7] font-medium">{classification.modelClass}</div>
                <div>{classification.approximateDimensions}</div>
                <div>Standards: {classification.verifiedStandards}</div>
                <div className="text-[#7c8594]">{classification.illustrativeNote}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
