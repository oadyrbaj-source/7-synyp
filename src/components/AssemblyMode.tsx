import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  HardDrive,
  Layers,
  MemoryStick,
  Monitor,
  Play,
  Power,
  RotateCcw,
  Wind,
} from 'lucide-react';
import {
  COMPONENT_MAP,
  ComponentId,
  HARDWARE_COMPONENTS,
  getMismatchErrorMessage,
} from '../data/labData';
import { SystemSchematic } from './SystemSchematic';

const COMPONENT_ICONS: Record<ComponentId, React.ReactNode> = {
  motherboard: <Layers className="h-4 w-4 shrink-0" />,
  cpu: <Cpu className="h-4 w-4 shrink-0" />,
  cooler: <Wind className="h-4 w-4 shrink-0" />,
  ram: <MemoryStick className="h-4 w-4 shrink-0" />,
  gpu: <Monitor className="h-4 w-4 shrink-0" />,
  storage: <HardDrive className="h-4 w-4 shrink-0" />,
  psu: <Power className="h-4 w-4 shrink-0" />,
};

const REQUIRES_MOTHERBOARD: ComponentId[] = ['cpu', 'cooler', 'ram', 'gpu'];

interface FeedbackState {
  type: 'info' | 'success' | 'error';
  message: string;
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const AssemblyMode: React.FC = () => {
  const [installedIds, setInstalledIds] = useState<ComponentId[]>([]);
  const [selectedPartId, setSelectedPartId] = useState<ComponentId | null>(null);
  const [score, setScore] = useState<number>(0);
  const [errorCount, setErrorCount] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [timerActive, setTimerActive] = useState<boolean>(false);
  const [errorSlotId, setErrorSlotId] = useState<ComponentId | null>(null);
  const [successSlotId, setSuccessSlotId] = useState<ComponentId | null>(null);
  const [isBooting, setIsBooting] = useState<boolean>(false);
  const [isBooted, setIsBooted] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<FeedbackState>({
    type: 'info',
    message:
      'Оң жақтағы бөлшектерді сүйреп (немесе түртіп таңдап) жүйелік блоктағы өз орнына орналастырыңыз. Алдымен аналық тақшаны қою ұсынылады.',
  });

  useEffect(() => {
    if (!timerActive || isBooted) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [timerActive, isBooted]);

  const handleReset = () => {
    setInstalledIds([]);
    setSelectedPartId(null);
    setScore(0);
    setErrorCount(0);
    setElapsedSeconds(0);
    setTimerActive(false);
    setErrorSlotId(null);
    setSuccessSlotId(null);
    setIsBooting(false);
    setIsBooted(false);
    setFeedback({
      type: 'info',
      message:
        'Зертхана қайта басталды. Бөлшекті сүйреп немесе таңдап, аналық тақшадағы өз слотына орнатыңыз.',
    });
  };

  const triggerSlotHighlight = (slotId: ComponentId, kind: 'error' | 'success') => {
    if (kind === 'error') {
      setErrorSlotId(slotId);
      window.setTimeout(() => {
        setErrorSlotId((prev) => (prev === slotId ? null : prev));
      }, 1100);
    } else {
      setSuccessSlotId(slotId);
      window.setTimeout(() => {
        setSuccessSlotId((prev) => (prev === slotId ? null : prev));
      }, 900);
    }
  };

  const handleDropOnSlot = (slotId: ComponentId, draggedId?: ComponentId) => {
    if (isBooting || isBooted) return;

    const candidateId = draggedId || selectedPartId;
    if (!candidateId) {
      if (installedIds.includes(slotId)) {
        setFeedback({
          type: 'success',
          message: `«${COMPONENT_MAP[slotId].nameKz}» бөлшегі өз орнына сәтті орнатылған.`,
        });
      } else {
        setFeedback({
          type: 'info',
          message: `Алдымен тізімнен бөлшекті таңдаңыз немесе «${COMPONENT_MAP[slotId].slotNameKz}» орнына сүйреп әкеліңіз.`,
        });
      }
      return;
    }

    if (!timerActive) {
      setTimerActive(true);
    }

    if (installedIds.includes(candidateId)) {
      setSelectedPartId(null);
      return;
    }

    // Wrong slot check
    if (candidateId !== slotId) {
      setErrorCount((prev) => prev + 1);
      triggerSlotHighlight(slotId, 'error');
      setFeedback({
        type: 'error',
        message: getMismatchErrorMessage(candidateId, slotId),
      });
      return;
    }

    // Logical dependency check: Motherboard should be installed before CPU/RAM/GPU/Cooler
    if (
      REQUIRES_MOTHERBOARD.includes(candidateId) &&
      !installedIds.includes('motherboard')
    ) {
      setErrorCount((prev) => prev + 1);
      triggerSlotHighlight('motherboard', 'error');
      setFeedback({
        type: 'error',
        message: `Қате! «${COMPONENT_MAP[candidateId].nameKz}» бөлшегін орнату үшін алдымен Аналық тақшаны (Motherboard) корпус ішіне бекіту керек.`,
      });
      return;
    }

    // Logical dependency check: CPU must be installed before Cooler
    if (candidateId === 'cooler' && !installedIds.includes('cpu')) {
      setErrorCount((prev) => prev + 1);
      triggerSlotHighlight('cpu', 'error');
      setFeedback({
        type: 'error',
        message:
          'Қате! Салқындату жүйесі процессордың үстіне қойылады. Алдымен Орталық процессорды (CPU) орнатыңыз.',
      });
      return;
    }

    // Correct placement
    const nextInstalled = [...installedIds, candidateId];
    setInstalledIds(nextInstalled);
    setSelectedPartId(null);
    setScore((prev) => prev + 100);
    triggerSlotHighlight(slotId, 'success');

    if (nextInstalled.length === HARDWARE_COMPONENTS.length) {
      setFeedback({
        type: 'success',
        message:
          'Тамаша! Барлық 7 бөлшек дұрыс орнатылды (+100 ұпай). Енді «Компьютерді іске қосу» батырмасын басыңыз!',
      });
    } else {
      setFeedback({
        type: 'success',
        message: `Дұрыс! «${COMPONENT_MAP[candidateId].nameKz}» өз орнына орнатылды (+100 ұпай).`,
      });
    }
  };

  const handlePowerOn = () => {
    if (installedIds.length < HARDWARE_COMPONENTS.length || isBooting || isBooted) return;
    setIsBooting(true);
    setTimerActive(false);
    setFeedback({
      type: 'info',
      message: 'Қуат берілуде... Жүйелік бөлшектер мен салқындату жүйесі тексерілуде.',
    });

    window.setTimeout(() => {
      setIsBooting(false);
      setIsBooted(true);
      setFeedback({
        type: 'success',
        message:
          'Құттықтаймыз! Компьютер сәтті жиналып, еш ақаусыз іске қосылды.',
      });
    }, 1300);
  };

  const allInstalled = installedIds.length === HARDWARE_COMPONENTS.length;

  return (
    <section className="space-y-5">
      {/* Header & Live Metrics */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Виртуалды құрастыру
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Бөлшектерді сүйреп апару немесе басып таңдау арқылы өз слоттарына орнатыңыз.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm">
          <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white px-4 py-2">
            <div>
              <span className="text-xs text-slate-500">Ұпай: </span>
              <span className="font-mono font-bold text-emerald-700 tabular-nums">
                {score}
              </span>
            </div>
            <span className="text-slate-300" aria-hidden="true">|</span>
            <div>
              <span className="text-xs text-slate-500">Қателер: </span>
              <span className="font-mono font-bold text-rose-700 tabular-nums">
                {errorCount}
              </span>
            </div>
            <span className="text-slate-300" aria-hidden="true">|</span>
            <div>
              <span className="text-xs text-slate-500">Уақыт: </span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                {formatDuration(elapsedSeconds)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Қайта бастау</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      <div
        role="status"
        aria-live="polite"
        className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm transition-colors ${
          feedback.type === 'error'
            ? 'border-rose-300 bg-rose-50 text-rose-900'
            : feedback.type === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'border-sky-200 bg-sky-50 text-sky-900'
        }`}
      >
        {feedback.type === 'error' ? (
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
        ) : feedback.type === 'success' ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
        ) : (
          <Cpu className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />
        )}
        <div className="font-medium leading-relaxed">{feedback.message}</div>
      </div>

      {/* Main Assembly Workspace */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left: Interactive Motherboard Target Stage */}
        <div className="lg:col-span-8">
          <SystemSchematic
            mode="assemble"
            installedIds={installedIds}
            activeDragId={selectedPartId}
            errorSlotId={errorSlotId}
            successSlotId={successSlotId}
            isBooting={isBooting}
            isBooted={isBooted}
            onDropOnSlot={handleDropOnSlot}
          />
        </div>

        {/* Right: Component Tray + Power On Control */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Құрастыру бөлшектері
              </h2>
              <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                {installedIds.length} / {HARDWARE_COMPONENTS.length}
              </span>
            </div>

            <div className="space-y-2">
              {HARDWARE_COMPONENTS.map((part) => {
                const placed = installedIds.includes(part.id);
                const selected = selectedPartId === part.id;

                return (
                  <button
                    key={part.id}
                    type="button"
                    draggable={!placed && !isBooting && !isBooted}
                    disabled={placed || isBooting || isBooted}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', part.id);
                      setSelectedPartId(part.id);
                      if (!timerActive) setTimerActive(true);
                    }}
                    onDragEnd={() => {
                      // keep selection if they missed or let them tap
                    }}
                    onClick={() => {
                      if (placed) return;
                      if (!timerActive) setTimerActive(true);
                      setSelectedPartId(selected ? null : part.id);
                      setFeedback({
                        type: 'info',
                        message: `«${part.nameKz}» таңдалды. Енді оны сызбадағы сәйкес слотқа басып орнатыңыз.`,
                      });
                    }}
                    className={`flex w-full min-h-[48px] items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                      placed
                        ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 cursor-default'
                        : selected
                          ? 'border-sky-600 bg-sky-50 text-sky-950 ring-2 ring-sky-200 cursor-grab active:cursor-grabbing'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300 hover:bg-slate-50 cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={
                          placed
                            ? 'text-emerald-600'
                            : selected
                              ? 'text-sky-600'
                              : 'text-slate-500'
                        }
                      >
                        {COMPONENT_ICONS[part.id]}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold">
                          {part.nameKz}
                        </div>
                        <div className="truncate text-xs text-slate-500">
                          {part.shortCode} · {part.slotNameKz}
                        </div>
                      </div>
                    </div>

                    <span className="shrink-0 text-xs font-semibold">
                      {placed ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" />
                          Орнатылды
                        </span>
                      ) : selected ? (
                        <span className="text-sky-700">Таңдалды</span>
                      ) : (
                        <span className="text-slate-400">Сүйреңіз</span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Power On Action */}
            <div className="mt-4 border-t border-slate-100 pt-4">
              <button
                type="button"
                disabled={!allInstalled || isBooting || isBooted}
                onClick={handlePowerOn}
                className={`flex w-full min-h-[48px] items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-bold transition-colors whitespace-nowrap ${
                  allInstalled && !isBooted
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer shadow-xs'
                    : isBooted
                      ? 'bg-emerald-100 text-emerald-800 cursor-default'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Play className="h-4 w-4" />
                <span>
                  {isBooting
                    ? 'Қосылуда...'
                    : isBooted
                      ? 'Компьютер сәтті қосылды'
                      : 'Компьютерді іске қосу'}
                </span>
              </button>
            </div>
          </div>

          {/* Final Result Summary Card after Boot */}
          {isBooted && (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-5">
              <div className="flex items-center gap-2 text-base font-bold text-emerald-900">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                <span>Қорытынды нәтиже</span>
              </div>
              <p className="mt-1 text-sm text-emerald-800">
                Жүйелік блок толық жиналып, сәтті тексеруден өтті.
              </p>
              <dl className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-lg border border-emerald-200 bg-white p-2.5">
                  <dt className="text-xs text-slate-500">Уақыт</dt>
                  <dd className="mt-0.5 font-mono text-base font-bold text-slate-900 tabular-nums">
                    {formatDuration(elapsedSeconds)}
                  </dd>
                </div>
                <div className="rounded-lg border border-emerald-200 bg-white p-2.5">
                  <dt className="text-xs text-slate-500">Қателер</dt>
                  <dd className="mt-0.5 font-mono text-base font-bold text-rose-700 tabular-nums">
                    {errorCount}
                  </dd>
                </div>
                <div className="rounded-lg border border-emerald-200 bg-white p-2.5">
                  <dt className="text-xs text-slate-500">Ұпай</dt>
                  <dd className="mt-0.5 font-mono text-base font-bold text-emerald-700 tabular-nums">
                    {score}
                  </dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={handleReset}
                className="mt-4 flex w-full min-h-[42px] items-center justify-center gap-2 rounded-lg border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Қайта құрастыру</span>
              </button>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
};
