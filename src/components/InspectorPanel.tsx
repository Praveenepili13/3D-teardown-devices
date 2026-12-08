import { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Focus,
  Info,
  Send,
  Sparkles,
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
  part: ComponentMeta;
  allParts: ComponentMeta[];
  isExploded: boolean;
  isIsolated: boolean;
  onSelectPartId: (id: string) => void;
  onFocusPart: (id: string) => void;
  onToggleDismantle: () => void;
  onToggleIsolate: () => void;
  onStepPart: (direction: -1 | 1) => void;
  onClose: () => void;
}

function getEvidenceBadgeClass(status: EvidenceStatus): string {
  if (status === 'VERIFIED') {
    return 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30';
  }
  if (status === 'APPROXIMATE') {
    return 'bg-sky-500/15 text-sky-300 border-sky-400/30';
  }
  return 'bg-amber-500/15 text-amber-300 border-amber-400/30';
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
  onFocusPart,
  onToggleDismantle,
  onToggleIsolate,
  onStepPart,
  onClose,
}: InspectorPanelProps) {
  const totalParts = allParts.length;
  const [closeupUrl, setCloseupUrl] = useState<string | null>(null);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [explanationLevel, setExplanationLevel] = useState<'beginner' | 'advanced'>('beginner');
  const [question, setQuestion] = useState('');
  const [tutorAnswer, setTutorAnswer] = useState<string | null>(null);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [tutorLoading, setTutorLoading] = useState(false);
  const [showAccuracyNote, setShowAccuracyNote] = useState(false);

  useEffect(() => {
    let active = true;
    setCloseupUrl(null);
    setTutorAnswer(null);
    setTutorError(null);

    renderComponentCloseup(deviceId, part.id).then((url) => {
      if (active && url) {
        setCloseupUrl(url);
      }
    });

    return () => {
      active = false;
    };
  }, [deviceId, part.id]);

  const handleAskTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || tutorLoading) return;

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

  const partEvidence = toEvidenceStatus(part.accuracyTag, part.evidenceStatus);
  const parentAssembly = part.parentAssembly || `${deviceName} · ${part.category}`;
  const realWorldApps =
    part.realWorldApplications && part.realWorldApplications.length > 0
      ? part.realWorldApplications
      : [`${deviceName} ${part.category.toLowerCase()} subsystem`, 'Serviceability & reliability engineering'];
  const explanationText =
    part.engineeringExplanation ||
    part.engineeringImportance ||
    part.engineeringFunction;

  return (
    <aside
      aria-label="Component Inspector"
      className="fixed right-3 sm:right-6 top-[60px] sm:top-[68px] z-20 w-[min(400px,calc(100vw-24px))] bg-[#121620]/96 border border-white/10 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[calc(100vh-210px)] sm:max-h-[calc(100vh-198px)]"
    >
      {/* 1. Header: Layer Index · Parent Assembly · Component Name · Evidence Status */}
      <div className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-3 border-b border-white/10 shrink-0">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400 mb-1">
            <span className="font-mono-tabular text-sky-300">
              Layer {String(part.layerIndex).padStart(2, '0')} / {totalParts}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{part.category}</span>
            <span
              className={`font-mono-tabular text-[10px] px-1.5 py-0.5 rounded border ${getEvidenceBadgeClass(
                partEvidence
              )}`}
            >
              {partEvidence}
            </span>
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

      {/* Quick Layer Strip */}
      <div className="px-4 py-2 bg-[#0e121b] border-b border-white/10 flex items-center gap-1 overflow-x-auto shrink-0">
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

      {/* Scrollable 9-Field Engineering Dossier */}
      <div className="px-4 py-3.5 space-y-3.5 overflow-y-auto flex-1">
        {/* Live 3D Close-Up Image + Focus Camera */}
        <div className="relative rounded-lg overflow-hidden border border-white/10 bg-[#0b0f17] aspect-[16/9] flex items-center justify-center">
          {closeupUrl ? (
            <img
              src={closeupUrl}
              alt={`${part.name} isolated 3D close-up`}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="font-mono-tabular text-[11px] text-slate-500">
              Rendering 3D Component View...
            </span>
          )}
          <button
            type="button"
            onClick={() => onFocusPart(part.id)}
            title="Focus main 3D camera onto this component"
            className="absolute bottom-2 right-2 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#121620]/90 hover:bg-[#1e2638] border border-white/15 text-[11px] font-medium text-sky-300 transition-colors cursor-pointer whitespace-nowrap"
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
            className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 border ${
              isIsolated
                ? 'bg-sky-500/20 text-sky-300 border-sky-400/50'
                : 'bg-[#1a202e] text-slate-100 border-white/10 hover:bg-[#232b3d]'
            }`}
          >
            <Focus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{isIsolated ? 'Exit Isolate' : 'Isolate 360°'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleDismantle}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium bg-[#1a202e] text-slate-200 hover:bg-[#232b3d] border border-white/10 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{isExploded ? 'Snap In' : 'Dismantle'}</span>
          </button>
        </div>

        {/* 1. Engineering Function */}
        <div>
          <div className="text-[11px] font-medium text-slate-400 mb-0.5">1. Engineering Function</div>
          <p className="text-xs leading-relaxed text-slate-200">{part.engineeringFunction}</p>
        </div>

        {/* 2. Working Principle */}
        {part.workingPrinciple && (
          <div className="pt-2.5 border-t border-white/10">
            <div className="text-[11px] font-medium text-slate-400 mb-0.5">2. Working Principle</div>
            <p className="text-xs leading-relaxed text-slate-300">{part.workingPrinciple}</p>
          </div>
        )}

        {/* 3. Material Composition */}
        <div className="pt-2.5 border-t border-white/10">
          <div className="text-[11px] font-medium text-slate-400 mb-0.5">3. Material Composition</div>
          <div className="text-xs font-medium text-slate-100">{part.material}</div>
        </div>

        {/* 4. Parent Assembly & Connections */}
        <div className="pt-2.5 border-t border-white/10 space-y-1">
          <div className="text-[11px] font-medium text-slate-400">
            4. Connections &amp; Parent Assembly
          </div>
          <div className="text-xs font-medium text-sky-300">Parent: {parentAssembly}</div>
          {part.connectedTo && (
            <p className="text-xs leading-relaxed text-slate-300">{part.connectedTo}</p>
          )}
        </div>

        {/* 5. Engineering Specifications with Truthfulness Labels */}
        <div className="pt-2.5 border-t border-white/10 space-y-2">
          <div className="text-[11px] font-medium text-slate-400">
            5. Specifications (Truthfulness Labeled)
          </div>
          <dl className="space-y-1.5">
            {part.specs.map((spec) => {
              const status = toEvidenceStatus(spec.basis, part.evidenceStatus);
              return (
                <div key={spec.label} className="flex items-start justify-between gap-3 text-xs">
                  <dt className="text-slate-400 shrink-0">{spec.label}</dt>
                  <dd className="font-mono-tabular text-slate-100 font-medium text-right">
                    <span>{spec.value}</span>
                    <span
                      className={`ml-1.5 inline-block px-1 py-0.2 rounded text-[9px] font-sans border ${getEvidenceBadgeClass(
                        status
                      )}`}
                    >
                      {status}
                    </span>
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>

        {/* 6. Real-World Applications */}
        <div className="pt-2.5 border-t border-white/10">
          <div className="text-[11px] font-medium text-slate-400 mb-1">6. Real-World Applications</div>
          <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4">
            {realWorldApps.map((app) => (
              <li key={app} className="leading-snug">
                {app}
              </li>
            ))}
          </ul>
        </div>

        {/* 7. Engineering Explanation & Technical Notes */}
        <div className="pt-2.5 border-t border-white/10 space-y-1.5">
          <div className="text-[11px] font-medium text-slate-400">
            7. Engineering Explanation &amp; Design Rationale
          </div>
          <p className="text-xs leading-relaxed text-slate-300">{explanationText}</p>
          {part.technicalFacts && part.technicalFacts.length > 0 && (
            <ul className="space-y-1 text-xs text-slate-400 list-disc pl-4 pt-1">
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
          <div className="pt-2.5 border-t border-white/10">
            <div className="text-[11px] font-medium text-slate-400 mb-1">8. Common Failure Modes</div>
            <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4">
              {part.failureModes.map((fm) => (
                <li key={fm} className="leading-snug">
                  {fm}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 9. Beginner vs. Advanced AI Hardware Engineering Tutor */}
        <div className="pt-2.5 border-t border-white/10">
          <button
            type="button"
            onClick={() => setTutorOpen((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 text-xs font-medium text-sky-300 hover:text-sky-200 cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>9. AI Hardware Engineering Tutor</span>
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${tutorOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {tutorOpen && (
            <div className="mt-2.5 space-y-2.5">
              {/* Beginner / Advanced Segmented Toggle */}
              <div className="flex items-center justify-between gap-2 p-1 rounded-lg bg-[#0b0e14] border border-white/10">
                <button
                  type="button"
                  onClick={() => setExplanationLevel('beginner')}
                  className={`flex-1 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                    explanationLevel === 'beginner'
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  Beginner-Friendly
                </button>
                <button
                  type="button"
                  onClick={() => setExplanationLevel('advanced')}
                  className={`flex-1 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                    explanationLevel === 'advanced'
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  Advanced Engineering
                </button>
              </div>

              <form onSubmit={handleAskTutor} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={`Ask (${explanationLevel}) about ${part.name}...`}
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-[#0b0e14] border border-white/15 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                />
                <button
                  type="submit"
                  disabled={tutorLoading || !question.trim()}
                  aria-label="Send engineering question"
                  className="p-2 rounded-lg bg-sky-500 text-slate-950 hover:bg-sky-400 disabled:opacity-40 transition-colors cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </form>

              {tutorLoading && (
                <p className="text-[11px] text-slate-400">Analyzing component architecture...</p>
              )}
              {tutorError && <p className="text-[11px] text-amber-300">{tutorError}</p>}
              {tutorAnswer && (
                <div className="p-2.5 rounded-lg bg-[#0b0e14] border border-white/10 text-xs leading-relaxed text-slate-200">
                  {tutorAnswer}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Device Model Accuracy & Standards Scope */}
        {classification && (
          <div className="pt-2.5 border-t border-white/10">
            <button
              type="button"
              onClick={() => setShowAccuracyNote((prev) => !prev)}
              className="w-full flex items-center justify-between gap-2 text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Model Scope &amp; Accuracy Notice</span>
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${showAccuracyNote ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
            {showAccuracyNote && (
              <div className="mt-2 space-y-1 text-[11px] text-slate-400 leading-relaxed bg-[#0b0e14] p-2.5 rounded-lg border border-white/10">
                <div className="text-slate-200 font-medium">{classification.modelClass}</div>
                <div>{classification.approximateDimensions}</div>
                <div>Standards: {classification.verifiedStandards}</div>
                <div className="text-slate-500">{classification.illustrativeNote}</div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Part Stepper */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#0e121b] border-t border-white/10 shrink-0">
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
