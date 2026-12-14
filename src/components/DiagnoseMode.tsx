import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import { COMPONENT_MAP, ComponentId, DIAGNOSTIC_CASES } from '../data/labData';
import { SystemSchematic } from './SystemSchematic';

export const DiagnoseMode: React.FC = () => {
  const [caseIndex, setCaseIndex] = useState<number>(0);
  const [solvedCases, setSolvedCases] = useState<Record<string, boolean>>({});
  const [wrongAttemptsOnCurrent, setWrongAttemptsOnCurrent] = useState<number>(0);
  const [wrongClickedId, setWrongClickedId] = useState<ComponentId | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    type: 'neutral' | 'error' | 'success';
    text: string;
  }>({
    type: 'neutral',
    text: 'Схемадан ақаулы деп санайтын бөлшекті басыңыз.',
  });

  const currentCase = DIAGNOSTIC_CASES[caseIndex];
  const isCurrentSolved = Boolean(solvedCases[currentCase.id]);
  const totalSolved = Object.keys(solvedCases).length;
  const allSolved = totalSolved === DIAGNOSTIC_CASES.length;

  const handleSelectCase = (idx: number) => {
    setCaseIndex(idx);
    setWrongClickedId(null);
    setShowHint(false);
    setWrongAttemptsOnCurrent(0);
    const targetCase = DIAGNOSTIC_CASES[idx];
    if (solvedCases[targetCase.id]) {
      setFeedback({
        type: 'success',
        text: targetCase.correctExplanationKz,
      });
    } else {
      setFeedback({
        type: 'neutral',
        text: 'Схемадан ақаулы деп санайтын бөлшекті басыңыз.',
      });
    }
  };

  const handleInspectComponent = (clickedId: ComponentId) => {
    if (isCurrentSolved) return;

    if (clickedId === currentCase.faultyComponentId) {
      setWrongClickedId(null);
      setSolvedCases((prev) => ({ ...prev, [currentCase.id]: true }));
      setFeedback({
        type: 'success',
        text: currentCase.correctExplanationKz,
      });
    } else {
      setWrongClickedId(clickedId);
      setWrongAttemptsOnCurrent((prev) => prev + 1);
      const clickedComp = COMPONENT_MAP[clickedId];
      setFeedback({
        type: 'error',
        text: `Қате! Сіз «${clickedComp.nameKz}» бөлшегін таңдадыңыз. Ол: «${clickedComp.roleSummaryKz}». Берілген белгілерге мұқият қарап, басқа бөлшекті тексеріңіз.`,
      });
    }
  };

  const handleResetAll = () => {
    setCaseIndex(0);
    setSolvedCases({});
    setWrongClickedId(null);
    setShowHint(false);
    setWrongAttemptsOnCurrent(0);
    setFeedback({
      type: 'neutral',
      text: 'Схемадан ақаулы деп санайтын бөлшекті басыңыз.',
    });
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Ақауды тап
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Берілген жағдаятты оқып, компьютер схемасынан ақаулы бөлшекті тауып басыңыз.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-slate-600 tabular-nums">
            Шешілгені: <strong className="text-slate-900">{totalSolved} / {DIAGNOSTIC_CASES.length}</strong>
          </span>
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Қайта бастау</span>
          </button>
        </div>
      </div>

      {/* Scenario Selector Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Диагностика жағдаяттары">
        {DIAGNOSTIC_CASES.map((item, idx) => {
          const active = idx === caseIndex;
          const solved = Boolean(solvedCases[item.id]);
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectCase(idx)}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'border-sky-600 bg-sky-600 text-white'
                  : solved
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {solved && (
                <CheckCircle2
                  className={`h-4 w-4 ${active ? 'text-white' : 'text-emerald-600'}`}
                />
              )}
              <span>{idx + 1}-жағдаят</span>
            </button>
          );
        })}
      </div>

      {/* Split Layout */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SystemSchematic
            mode="diagnose"
            visualCue={currentCase.visualCue}
            answeredCorrectly={isCurrentSolved}
            faultyId={currentCase.faultyComponentId}
            wrongClickedId={wrongClickedId}
            onSelectComponent={handleInspectComponent}
          />
        </div>

        <aside className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5 text-sky-700 font-semibold">
                <Wrench className="h-4 w-4" />
                Интерактивті диагностика
              </span>
              <span className="tabular-nums">
                Қате талпыныс: {wrongAttemptsOnCurrent}
              </span>
            </div>

            <h2 className="text-xl font-bold text-slate-900">
              {currentCase.titleKz}
            </h2>

            <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-[15px] leading-relaxed text-slate-800">
              {currentCase.symptomKz}
            </p>

            {/* Hint button */}
            {!isCurrentSolved && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowHint((prev) => !prev)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-medium text-sky-700 hover:text-sky-800 cursor-pointer"
                >
                  <HelpCircle className="h-4 w-4" />
                  <span>{showHint ? 'Көмекті жасыру' : 'Көмек алу'}</span>
                </button>
                {showHint && (
                  <p className="mt-2 rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-sm text-sky-900">
                    {currentCase.hintKz}
                  </p>
                )}
              </div>
            )}

            {/* Instant Verification Feedback */}
            <div
              role="status"
              aria-live="polite"
              className={`flex items-start gap-3 rounded-lg border p-4 text-sm leading-relaxed ${
                feedback.type === 'success'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : feedback.type === 'error'
                    ? 'border-rose-300 bg-rose-50 text-rose-900'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              ) : feedback.type === 'error' ? (
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              ) : (
                <Wrench className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
              )}
              <span>{feedback.text}</span>
            </div>

            {isCurrentSolved && caseIndex < DIAGNOSTIC_CASES.length - 1 && (
              <button
                type="button"
                onClick={() => handleSelectCase(caseIndex + 1)}
                className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 cursor-pointer"
              >
                <span>Келесі жағдаятқа өту</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>

          {allSolved && (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-5">
              <div className="flex items-center gap-2 text-base font-bold text-emerald-900">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <span>Барлық ақау сәтті анықталды!</span>
              </div>
              <p className="mt-1.5 text-sm text-emerald-800">
                Сіз компьютердің барлық {DIAGNOSTIC_CASES.length} диагностикалық тапсырмасын орындап шықтыңыз.
              </p>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
};
