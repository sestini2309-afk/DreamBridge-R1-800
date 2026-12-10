import React, { useEffect, useState } from 'react';
import { CheckSquare, Square, RotateCcw, Wrench, ShoppingBag } from 'lucide-react';
import {
  ARCHITECTURES,
  BOM_ITEMS,
  CHECKLIST_STEPS,
  TROUBLESHOOTING_ITEMS,
} from '../data/projectData';
import {
  calculateBomSummary,
  calculateChecklistProgress,
  type ArchitectureId,
} from '../utils/dreambridgeLogic';

interface BuildGuideChecklistProps {
  architecture: ArchitectureId;
}

const STORAGE_STEPS_KEY = 'dreambridge_completed_steps_v1';
const STORAGE_OWNED_BOM_KEY = 'dreambridge_owned_bom_v1';

function readStoredSet(key: string, fallback: string[]): Set<string> {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return new Set(fallback);
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((item): item is string => typeof item === 'string'));
    }
  } catch {
    // Ignore storage read errors in restricted contexts
  }
  return new Set(fallback);
}

export const BuildGuideChecklist: React.FC<BuildGuideChecklistProps> = ({ architecture }) => {
  const defaultOwnedBom = BOM_ITEMS.filter((i) => i.oftenAlreadyOwned).map((i) => i.id);

  const [completedSteps, setCompletedSteps] = useState<Set<string>>(() =>
    readStoredSet(STORAGE_STEPS_KEY, [])
  );
  const [ownedBomIds, setOwnedBomIds] = useState<Set<string>>(() =>
    readStoredSet(STORAGE_OWNED_BOM_KEY, defaultOwnedBom)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_STEPS_KEY, JSON.stringify(Array.from(completedSteps)));
    } catch {
      // Ignore storage write errors
    }
  }, [completedSteps]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_OWNED_BOM_KEY, JSON.stringify(Array.from(ownedBomIds)));
    } catch {
      // Ignore storage write errors
    }
  }, [ownedBomIds]);

  const activeSteps = CHECKLIST_STEPS.filter((step) => step.architectures.includes(architecture));
  const activeBom = BOM_ITEMS.filter((item) => item.requiredFor.includes(architecture));

  const progress = calculateChecklistProgress(
    activeSteps.length,
    completedSteps,
    activeSteps.map((s) => s.id)
  );
  const bomSummary = calculateBomSummary(BOM_ITEMS, architecture, ownedBomIds);

  const activeArchName =
    ARCHITECTURES.find((a) => a.id === architecture)?.shortName ?? 'Ponte LAN';

  const toggleStep = (id: string) => {
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleBom = (id: string) => {
    setOwnedBomIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const resetProgress = () => {
    setCompletedSteps(new Set());
  };

  return (
    <section id="guida" className="scroll-mt-16 py-14 lg:py-20 border-t border-slate-200 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2">
            Guida passo-passo e lista materiale ({activeArchName})
          </h2>
          <p className="text-base text-slate-600">
            Segui i passaggi in ordine e spunta ciò che hai già in casa: lo stato di avanzamento e il
            costo stimato si salvano automaticamente nel browser.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-14">
          {/* Interactive Step-by-Step Checklist */}
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100 mb-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Checklist di realizzazione</h3>
                <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums" data-testid="checklist-progress-text">
                  {progress.completed} di {progress.total} completati ({progress.percent}%)
                </p>
              </div>
              <button
                type="button"
                onClick={resetProgress}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reimposta progressi
              </button>
            </div>

            <div className="h-2 rounded-full bg-slate-100 overflow-hidden mb-6">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-200"
                style={{ width: `${progress.percent}%` }}
              />
            </div>

            <ol className="space-y-3">
              {activeSteps.map((step, idx) => {
                const isDone = completedSteps.has(step.id);
                return (
                  <li key={step.id}>
                    <button
                      type="button"
                      onClick={() => toggleStep(step.id)}
                      aria-pressed={isDone}
                      className={`w-full text-left p-4 rounded-lg border transition-colors cursor-pointer flex items-start gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        isDone
                          ? 'bg-emerald-50/40 border-emerald-200'
                          : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <span className="mt-0.5 shrink-0">
                        {isDone ? (
                          <CheckSquare className="w-5 h-5 text-emerald-600" aria-hidden="true" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-400" aria-hidden="true" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2 text-xs text-slate-500 mb-0.5">
                          <span className="font-mono tabular-nums font-medium">
                            0{idx + 1}.
                          </span>
                          <span>{step.phase}</span>
                        </span>
                        <span
                          className={`block text-sm font-semibold mb-1 ${
                            isDone ? 'text-slate-500 line-through' : 'text-slate-900'
                          }`}
                        >
                          {step.title}
                        </span>
                        <span className="block text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {step.detail}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Interactive BOM Calculator */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
              <ShoppingBag className="w-4 h-4 text-blue-600" aria-hidden="true" />
              <span>Lista componenti (BOM)</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">Calcolatore spesa reale</h3>
            <p className="text-xs text-slate-500 mb-5">
              Spunta i cavi o gli adattatori che possiedi già per calcolare il budget effettivo.
            </p>

            <div className="grid grid-cols-2 gap-3 p-4 rounded-lg bg-slate-50 border border-slate-200 mb-5">
              <div>
                <p className="text-xs text-slate-500">Da acquistare</p>
                <p
                  className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-0.5"
                  data-testid="bom-remaining-euro"
                >
                  {bomSummary.remainingEuro} €
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Già in casa</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-emerald-700 mt-0.5">
                  {bomSummary.ownedCount}/{bomSummary.totalCount}
                </p>
              </div>
            </div>

            <ul className="space-y-3">
              {activeBom.map((item) => {
                const isOwned = ownedBomIds.has(item.id);
                return (
                  <li key={item.id} className="pb-3 border-b border-slate-100 last:border-b-0 last:pb-0">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isOwned}
                        onChange={() => toggleBom(item.id)}
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                      />
                      <span className="flex-1 min-w-0">
                        <span className="flex items-center justify-between gap-2">
                          <span
                            className={`text-sm font-semibold ${
                              isOwned ? 'text-slate-500 line-through' : 'text-slate-900'
                            }`}
                          >
                            {item.name}
                          </span>
                          <span className="text-xs font-mono tabular-nums font-semibold text-slate-700 shrink-0">
                            ~{item.estimatedEuro} €
                          </span>
                        </span>
                        <span className="block text-xs text-slate-600 mt-0.5 leading-relaxed">
                          {item.purpose}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Troubleshooting Section */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:p-8">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
            <Wrench className="w-4 h-4 text-amber-600" aria-hidden="true" />
            <span>Diagnostica sul campo</span>
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-6">
            Problemi classici tra DM800 HD e TV Box R1 (e come risolverli)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {TROUBLESHOOTING_ITEMS.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-lg bg-slate-50 border border-slate-200/80 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-mono text-slate-500 mb-1.5">{item.affectedModels}</p>
                  <h4 className="text-base font-bold text-slate-900 mb-2">{item.symptom}</h4>
                  <p className="text-sm text-slate-600 mb-3">
                    <strong className="text-slate-800">Causa:</strong> {item.cause}
                  </p>
                </div>
                <p className="text-sm text-slate-800 pt-3 border-t border-slate-200">
                  <strong className="text-blue-700">Soluzione:</strong> {item.solution}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
