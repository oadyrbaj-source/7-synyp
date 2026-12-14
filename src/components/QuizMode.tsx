import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/labData';

function getGradeLabel(correct: number, total: number): {
  grade: string;
  title: string;
  tone: 'emerald' | 'sky' | 'amber' | 'rose';
} {
  const pct = (correct / total) * 100;
  if (pct >= 85) {
    return { grade: '5', title: 'Өте жақсы!', tone: 'emerald' };
  }
  if (pct >= 70) {
    return { grade: '4', title: 'Жақсы нәтиже!', tone: 'sky' };
  }
  if (pct >= 50) {
    return { grade: '3', title: 'Қанағаттанарлық', tone: 'amber' };
  }
  return { grade: '2', title: 'Қайталап оқу қажет', tone: 'rose' };
}

export const QuizMode: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const currentQuestion = QUIZ_QUESTIONS[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === QUIZ_QUESTIONS.length;

  const handleSelectOption = (optionIndex: number) => {
    if (isSubmitted) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  };

  const handleReset = () => {
    setCurrentIdx(0);
    setAnswers({});
    setIsSubmitted(false);
  };

  if (isSubmitted) {
    const correctCount = QUIZ_QUESTIONS.reduce((sum, q) => {
      return sum + (answers[q.id] === q.correctIndex ? 1 : 0);
    }, 0);
    const percentage = Math.round((correctCount / QUIZ_QUESTIONS.length) * 100);
    const evaluation = getGradeLabel(correctCount, QUIZ_QUESTIONS.length);

    return (
      <section className="mx-auto max-w-4xl space-y-6">
        {/* Final Score Summary */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700">
                <Award className="h-4 w-4" />
                <span>Тест қорытындысы</span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                {evaluation.title}
              </h1>
              <p className="text-sm text-slate-600">
                Төменде әр сұрақ бойынша дұрыс жауаптар мен қатемен жұмыс берілген.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-center">
                <div className="text-xs text-slate-500">Баға</div>
                <div className="font-display text-3xl font-extrabold text-slate-900 tabular-nums">
                  {evaluation.grade}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-center">
                <div className="text-xs text-slate-500">Дұрыс жауап</div>
                <div className="font-mono text-2xl font-bold text-sky-700 tabular-nums">
                  {correctCount} / {QUIZ_QUESTIONS.length}
                </div>
                <div className="font-mono text-xs text-slate-500 tabular-nums">
                  {percentage}%
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Тестті қайта тапсыру</span>
            </button>
          </div>
        </div>

        {/* Question-by-Question Error Review (Қатемен жұмыс) */}
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">
            Қатемен жұмыс және талдау
          </h2>
          {QUIZ_QUESTIONS.map((q, idx) => {
            const chosenIdx = answers[q.id];
            const isCorrect = chosenIdx === q.correctIndex;

            return (
              <div
                key={q.id}
                className={`rounded-xl border bg-white p-5 ${
                  isCorrect ? 'border-emerald-200' : 'border-rose-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base font-semibold text-slate-900">
                    {idx + 1}. {q.questionKz}
                  </h3>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${
                      isCorrect ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Дұрыс</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" />
                        <span>Қате</span>
                      </>
                    )}
                  </span>
                </div>

                <div className="mt-3 space-y-1.5 text-sm">
                  <p className="text-slate-700">
                    <span className="font-medium text-slate-500">Сіздің жауабыңыз: </span>
                    <span className={isCorrect ? 'font-semibold text-emerald-700' : 'font-semibold text-rose-700'}>
                      {chosenIdx !== undefined ? q.optionsKz[chosenIdx] : 'Жауап берілмеген'}
                    </span>
                  </p>
                  {!isCorrect && (
                    <p className="text-slate-700">
                      <span className="font-medium text-slate-500">Дұрыс жауап: </span>
                      <span className="font-semibold text-emerald-700">
                        {q.optionsKz[q.correctIndex]}
                      </span>
                    </p>
                  )}
                  <p className="mt-2 rounded-lg bg-slate-50 px-3.5 py-2.5 text-slate-600 border border-slate-200/70">
                    <span className="font-semibold text-slate-800">Түсініктеме: </span>
                    {q.explanationKz}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  const chosenOption = answers[currentQuestion.id];

  return (
    <section className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Білімді тексеру
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Тақырыпты бекітуге арналған 7 сұрақтан тұратын шағын тест.
          </p>
        </div>
        <div className="font-mono text-sm font-semibold text-slate-600 tabular-nums">
          Сұрақ {currentIdx + 1} / {QUIZ_QUESTIONS.length}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full bg-sky-600 transition-transform duration-200 origin-left"
          style={{
            transform: `scaleX(${(answeredCount / QUIZ_QUESTIONS.length) || 0.04})`,
          }}
        />
      </div>

      {/* Question Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-lg font-bold leading-snug text-slate-900 sm:text-xl">
          {currentIdx + 1}. {currentQuestion.questionKz}
        </h2>

        <div className="mt-5 space-y-3" role="radiogroup" aria-label={currentQuestion.questionKz}>
          {currentQuestion.optionsKz.map((optionText, idx) => {
            const selected = chosenOption === idx;
            const letter = ['А', 'Ә', 'Б', 'В'][idx] || String(idx + 1);
            return (
              <button
                key={idx}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => handleSelectOption(idx)}
                className={`flex w-full min-h-[52px] items-center gap-3.5 rounded-xl border px-4 py-3 text-left text-[15px] transition-colors cursor-pointer ${
                  selected
                    ? 'border-sky-600 bg-sky-50 font-semibold text-sky-950 ring-2 ring-sky-200'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs font-bold ${
                    selected
                      ? 'border-sky-600 bg-sky-600 text-white'
                      : 'border-slate-300 bg-slate-50 text-slate-600'
                  }`}
                >
                  {letter}
                </span>
                <span>{optionText}</span>
              </button>
            );
          })}
        </div>

        {/* Question Step Dots & Navigation */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Алдыңғы</span>
          </button>

          {/* Quick Question Index */}
          <div className="flex items-center gap-1.5">
            {QUIZ_QUESTIONS.map((q, idx) => {
              const hasAns = answers[q.id] !== undefined;
              const active = idx === currentIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  aria-label={`${idx + 1}-сұрақ`}
                  className={`h-8 w-8 rounded-md text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-600 text-white'
                      : hasAns
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {currentIdx < QUIZ_QUESTIONS.length - 1 ? (
            <button
              type="button"
              onClick={() =>
                setCurrentIdx((prev) => Math.min(QUIZ_QUESTIONS.length - 1, prev + 1))
              }
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 cursor-pointer"
            >
              <span>Келесі</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!allAnswered}
              onClick={() => setIsSubmitted(true)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Тестті аяқтау ({answeredCount}/{QUIZ_QUESTIONS.length})</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
