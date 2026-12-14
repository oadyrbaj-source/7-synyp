import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Cpu,
  HardDrive,
  Info,
  Layers,
  MemoryStick,
  Monitor,
  Power,
  Wind,
} from 'lucide-react';
import { COMPONENT_MAP, ComponentId, HARDWARE_COMPONENTS } from '../data/labData';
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

export const LearnMode: React.FC = () => {
  const [selectedId, setSelectedId] = useState<ComponentId>('cpu');

  const selectedIndex = HARDWARE_COMPONENTS.findIndex((c) => c.id === selectedId);
  const component = COMPONENT_MAP[selectedId];

  const handlePrev = () => {
    const prevIdx =
      (selectedIndex - 1 + HARDWARE_COMPONENTS.length) % HARDWARE_COMPONENTS.length;
    setSelectedId(HARDWARE_COMPONENTS[prevIdx].id);
  };

  const handleNext = () => {
    const nextIdx = (selectedIndex + 1) % HARDWARE_COMPONENTS.length;
    setSelectedId(HARDWARE_COMPONENTS[nextIdx].id);
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Бөлшектермен танысу
          </h1>
          <p className="mt-1 text-sm text-slate-600 sm:text-base">
            Схемадағы кез келген бөлшекті немесе төмендегі тізімнен таңдап, оның қызметі мен сипаттамаларын зерттеңіз.
          </p>
        </div>
        <div className="text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap">
          Бөлшек {selectedIndex + 1} / {HARDWARE_COMPONENTS.length}
        </div>
      </div>

      {/* Quick Component Selector Bar */}
      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Компьютер бөлшектерінің тізімі"
      >
        {HARDWARE_COMPONENTS.map((item) => {
          const active = item.id === selectedId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedId(item.id)}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                active
                  ? 'border-sky-600 bg-sky-600 text-white shadow-xs'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50/60 hover:text-slate-900'
              }`}
            >
              {COMPONENT_ICONS[item.id]}
              <span>{item.nameKz}</span>
            </button>
          );
        })}
      </div>

      {/* Main Split Stage: Schematic Left + Inspector Right */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 flex flex-col justify-between">
          <SystemSchematic
            mode="learn"
            selectedId={selectedId}
            onSelectComponent={(id) => setSelectedId(id)}
          />
          <p className="mt-2.5 text-xs text-slate-500">
            Кеңес: Сызбадағы бөлшектерді тікелей тінтуірмен немесе саусақпен басу арқылы да таңдауға болады.
          </p>
        </div>

        <aside className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
          <div className="space-y-5">
            {/* Header info without pill sandwiches */}
            <div className="border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2 text-xs font-medium text-sky-700">
                <span>{component.categoryKz}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{component.shortCode}</span>
              </div>
              <h2 className="mt-1.5 text-2xl font-bold text-slate-900">
                {component.nameKz}
              </h2>
              <p className="mt-0.5 text-sm font-medium text-slate-500">
                {component.nameEn}
              </p>
            </div>

            {/* Plain-language Function */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Info className="h-4 w-4 text-sky-600 shrink-0" />
                <span>Қарапайым тілмен қызметі</span>
              </div>
              <p className="text-[15px] leading-relaxed text-slate-700">
                {component.explanationKz}
              </p>
              <p className="rounded-lg bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600 border border-slate-200/80">
                <span className="font-semibold text-slate-800">Салыстыру: </span>
                {component.analogyKz}
              </p>
            </div>

            {/* Technical Specifications Grid */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-900">
                Негізгі сипаттамалары
              </h3>
              <dl className="grid grid-cols-2 gap-2.5">
                {component.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5"
                  >
                    <dt className="text-xs text-slate-500">{spec.label}</dt>
                    <dd className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Failure Consequence */}
            <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                <span>Бұл бөлшек істен шықса не болады?</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-amber-950/90">
                {component.failureSymptomKz}
              </p>
            </div>
          </div>

          {/* Previous / Next Navigation */}
          <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handlePrev}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Алдыңғы</span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-700 whitespace-nowrap cursor-pointer"
            >
              <span>Келесі бөлшек</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
};
