import { useState } from 'react';
import { AssemblyMode } from './components/AssemblyMode';
import { DiagnoseMode } from './components/DiagnoseMode';
import { LearnMode } from './components/LearnMode';
import { QuizMode } from './components/QuizMode';
import { LabMode } from './data/labData';

const NAV_MODES: { id: LabMode; label: string }[] = [
  { id: 'learn', label: 'Бөлшектермен танысу' },
  { id: 'assemble', label: 'Виртуалды құрастыру' },
  { id: 'diagnose', label: 'Ақауды тап' },
  { id: 'quiz', label: 'Білімді тексеру' },
];

export default function App() {
  const [activeMode, setActiveMode] = useState<LabMode>('learn');

  const getPrimaryAction = (): { label: string; target: LabMode } => {
    switch (activeMode) {
      case 'learn':
        return { label: 'Құрастыруға өту', target: 'assemble' };
      case 'assemble':
        return { label: 'Ақауды табу', target: 'diagnose' };
      case 'diagnose':
        return { label: 'Тестке өту', target: 'quiz' };
      case 'quiz':
        return { label: 'Оқу режиміне өту', target: 'learn' };
    }
  };

  const primaryAction = getPrimaryAction();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar: 3-Zone Contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => setActiveMode('learn')}
            className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer hover:text-sky-700 transition-colors"
          >
            Компьютер құрылысы
          </button>

          {/* Zone 2: 4 Single-line Navigation Links (Desktop) */}
          <nav
            className="hidden lg:flex items-center gap-7 text-sm font-medium"
            aria-label="Негізгі бөлімдер"
          >
            {NAV_MODES.map((item) => {
              const active = activeMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveMode(item.id)}
                  className={`relative py-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'text-sky-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-3.5 h-0.5 bg-sky-600" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setActiveMode(primaryAction.target)}
              className="min-h-[40px] rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer sm:text-sm"
            >
              {primaryAction.label}
            </button>
          </div>
        </div>

        {/* Responsive Mobile & Tablet Mode Switcher */}
        <nav
          className="flex lg:hidden items-center gap-1.5 overflow-x-auto border-t border-slate-100 bg-slate-50/80 px-4 py-2"
          aria-label="Мобильді мәзір"
        >
          {NAV_MODES.map((item) => {
            const active = activeMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveMode(item.id)}
                className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors sm:text-sm ${
                  active
                    ? 'bg-sky-600 text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Interactive Virtual Lab Stage */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {activeMode === 'learn' && <LearnMode />}
        {activeMode === 'assemble' && <AssemblyMode />}
        {activeMode === 'diagnose' && <DiagnoseMode />}
        {activeMode === 'quiz' && <QuizMode />}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>7-сынып информатика · «Компьютер құрылысы» виртуалды зертханасы</span>
          <span>Оқу · Құрастыру · Диагностика · Тест</span>
        </div>
      </footer>
    </div>
  );
}
