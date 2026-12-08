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
import type { ComponentMeta, DeviceClassification, DeviceId } from '../types/teardown';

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

  return (
    <aside
      aria-label="Component Inspector"
      className="fixed right-3 sm:right-6 top-[60px] sm:top-[68px] z-20 w-[min(390px,calc(100vw-24px))] bg-[#121620]/96 border border-white/10 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[calc(100vh-205px)] sm:max-h-[calc(100vh-195px)]"
    >
      {/* 1. Header: Layer Index · Category · Component Name · Accuracy Tag */}
      <div className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-3 border-b border-white/10 shrink-0">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400 mb-1">
            <span className="font-mono-tabular text-sky-300">
              Layer {part.layerIndex} of {totalParts}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{part.category}</span>
            {part.accuracyTag && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-300/90">{part.accuracyTag}</span>
              </>
            )}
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
        {/* 2. Live 3D Close-Up Image + Focus Camera */}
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

        {/* 3. Function */}
        <div>
          <div className="text-[11px] font-medium text-slate-400 mb-0.5">Engineering Function</div>
          <p className="text-xs leading-relaxed text-slate-200">{part.engineeringFunction}</p>
        </div>

        {/* 4. Working Principle */}
        {part.workingPrinciple && (
          <div className="pt-2.5 border-t border-white/10">
            <div className="text-[11px] font-medium text-slate-400 mb-0.5">Working Principle</div>
            <p className="text-xs leading-relaxed text-slate-300">{part.workingPrinciple}</p>
          </div>
        )}

        {/* 5. Material Composition */}
        <div className="pt-2.5 border-t border-white/10">
          <div className="text-[11px] font-medium text-slate-400 mb-0.5">Material Composition</div>
          <div className="text-xs font-medium text-slate-100">{part.material}</div>
        </div>

        {/* 6. Connections with Other Components */}
        {part.connectedTo && (
          <div className="pt-2.5 border-t border-white/10">
            <div className="text-[11px] font-medium text-slate-400 mb-0.5">
              Interfaces &amp; Connections
            </div>
            <p className="text-xs leading-relaxed text-slate-300">{part.connectedTo}</p>
          </div>
        )}

        {/* 7. Engineering Importance */}
        {part.engineeringImportance && (
          <div className="pt-2.5 border-t border-white/10">
            <div className="text-[11px] font-medium text-slate-400 mb-0.5">
              Importance in Operation
            </div>
            <p className="text-xs leading-relaxed text-slate-300">{part.engineeringImportance}</p>
          </div>
        )}

        {/* 8. Common Failure Modes */}
        {part.failureModes && part.failureModes.length > 0 && (
          <div className="pt-2.5 border-t border-white/10">
            <div className="text-[11px] font-medium text-slate-400 mb-1">Common Failure Modes</div>
            <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4">
              {part.failureModes.map((fm) => (
                <li key={fm} className="leading-snug">
                  {fm}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 9. Technical Facts & Verified / Approximate Specifications */}
        {part.technicalFacts && part.technicalFacts.length > 0 && (
          <div className="pt-2.5 border-t border-white/10">
            <div className="text-[11px] font-medium text-slate-400 mb-1">
              Engineering Facts &amp; Notes
            </div>
            <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4">
              {part.technicalFacts.map((fact) => (
                <li key={fact} className="leading-snug">
                  {fact}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="pt-2.5 border-t border-white/10 space-y-2">
          <div className="text-[11px] font-medium text-slate-400">Reference Specifications</div>
          <dl className="space-y-1.5">
            {part.specs.map((spec) => (
              <div key={spec.label} className="flex items-baseline justify-between gap-3 text-xs">
                <dt className="text-slate-400 shrink-0">{spec.label}</dt>
                <dd className="font-mono-tabular text-slate-100 font-medium text-right">
                  {spec.value}
                  {spec.basis && (
                    <span className="block text-[10px] font-sans font-normal text-slate-500">
                      {spec.basis}
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Optional Ask AI Engineering Tutor */}
        <div className="pt-2.5 border-t border-white/10">
          <button
            type="button"
            onClick={() => setTutorOpen((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 text-xs font-medium text-sky-300 hover:text-sky-200 cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Ask Hardware Engineering Tutor</span>
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${tutorOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {tutorOpen && (
            <div className="mt-2.5 space-y-2">
              <form onSubmit={handleAskTutor} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={`Ask about ${part.name}...`}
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
