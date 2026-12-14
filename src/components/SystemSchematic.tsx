import React, { useState } from 'react';
import { COMPONENT_MAP, ComponentId, DiagnosticCase } from '../data/labData';

interface SystemSchematicProps {
  mode: 'learn' | 'assemble' | 'diagnose';
  selectedId?: ComponentId | null;
  onSelectComponent?: (id: ComponentId) => void;
  installedIds?: ComponentId[];
  activeDragId?: ComponentId | null;
  errorSlotId?: ComponentId | null;
  successSlotId?: ComponentId | null;
  isBooting?: boolean;
  isBooted?: boolean;
  onDropOnSlot?: (slotId: ComponentId, draggedId?: ComponentId) => void;
  visualCue?: DiagnosticCase['visualCue'];
  answeredCorrectly?: boolean;
  faultyId?: ComponentId;
  wrongClickedId?: ComponentId | null;
}

const SLOT_LABELS: Record<ComponentId, { short: string; kz: string }> = {
  motherboard: { short: 'MB', kz: 'Аналық тақша' },
  cpu: { short: 'CPU', kz: 'Процессор' },
  cooler: { short: 'COOLER', kz: 'Салқындатқыш' },
  ram: { short: 'RAM', kz: 'Жедел жад' },
  gpu: { short: 'GPU', kz: 'Бейнекарта' },
  storage: { short: 'SSD/HDD', kz: 'Тұрақты жад' },
  psu: { short: 'PSU', kz: 'Қуат блогы' },
};

export const SystemSchematic: React.FC<SystemSchematicProps> = ({
  mode,
  selectedId,
  onSelectComponent,
  installedIds = [],
  activeDragId,
  errorSlotId,
  successSlotId,
  isBooting = false,
  isBooted = false,
  onDropOnSlot,
  visualCue,
  answeredCorrectly = false,
  faultyId,
  wrongClickedId,
}) => {
  const [hoveredSlot, setHoveredSlot] = useState<ComponentId | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<ComponentId | null>(null);

  const isInstalled = (id: ComponentId) =>
    mode !== 'assemble' || installedIds.includes(id);

  const showPowerFlow =
    (mode === 'learn' && selectedId === 'psu') ||
    (mode === 'assemble' && (isBooting || isBooted)) ||
    (mode === 'diagnose' && visualCue !== 'psu-dead');

  const isFanSpinning =
    (mode === 'learn' && (selectedId === 'cooler' || selectedId === 'cpu')) ||
    (mode === 'assemble' && (isBooting || isBooted) && isInstalled('cooler')) ||
    (mode === 'diagnose' && visualCue !== 'psu-dead' && visualCue !== 'cooler-overheat');

  const handleSlotClick = (id: ComponentId, e: React.MouseEvent) => {
    e.stopPropagation();
    if (mode === 'assemble') {
      if (onDropOnSlot) {
        onDropOnSlot(id, activeDragId ?? undefined);
      }
    } else if (onSelectComponent) {
      onSelectComponent(id);
    }
  };

  const handleDragOver = (id: ComponentId, e: React.DragEvent) => {
    if (mode !== 'assemble') return;
    e.preventDefault();
    e.stopPropagation();
    if (dragOverSlot !== id) {
      setDragOverSlot(id);
    }
  };

  const handleDragLeave = (id: ComponentId, e: React.DragEvent) => {
    if (mode !== 'assemble') return;
    e.stopPropagation();
    if (dragOverSlot === id) {
      setDragOverSlot(null);
    }
  };

  const handleDrop = (id: ComponentId, e: React.DragEvent) => {
    if (mode !== 'assemble') return;
    e.preventDefault();
    e.stopPropagation();
    setDragOverSlot(null);
    const draggedId = (e.dataTransfer.getData('text/plain') || activeDragId) as ComponentId;
    if (onDropOnSlot) {
      onDropOnSlot(id, draggedId || undefined);
    }
  };

  const getSlotStroke = (id: ComponentId) => {
    if (mode === 'assemble') {
      if (errorSlotId === id) return '#EF4444';
      if (successSlotId === id) return '#10B981';
      if (dragOverSlot === id) return '#38BDF8';
      if (isInstalled(id)) return '#10B981';
      if (activeDragId) return '#38BDF8';
      return '#475569';
    }
    if (mode === 'diagnose') {
      if (answeredCorrectly && faultyId === id) return '#10B981';
      if (wrongClickedId === id) return '#EF4444';
      if (hoveredSlot === id) return '#38BDF8';
      return '#334155';
    }
    // learn mode
    if (selectedId === id) return '#38BDF8';
    if (hoveredSlot === id) return '#7DD3FC';
    return '#334155';
  };

  const getSlotStrokeWidth = (id: ComponentId) => {
    if (
      selectedId === id ||
      errorSlotId === id ||
      successSlotId === id ||
      dragOverSlot === id ||
      (mode === 'diagnose' && ((answeredCorrectly && faultyId === id) || wrongClickedId === id))
    ) {
      return 2.5;
    }
    if (hoveredSlot === id) return 2;
    return 1.25;
  };

  const renderSlotStatusPill = (id: ComponentId, x: number, y: number) => {
    const label = SLOT_LABELS[id];
    const installed = isInstalled(id);
    const isSelected = selectedId === id;
    const isErr = errorSlotId === id || (mode === 'diagnose' && wrongClickedId === id);
    const isOk =
      successSlotId === id ||
      (mode === 'assemble' && installed) ||
      (mode === 'diagnose' && answeredCorrectly && faultyId === id);

    let bg = '#0F172A';
    let border = '#475569';
    let textColor = '#CBD5E1';

    if (isErr) {
      bg = '#7F1D1D';
      border = '#F87171';
      textColor = '#FEE2E2';
    } else if (isOk) {
      bg = '#064E3B';
      border = '#34D399';
      textColor = '#D1FAE5';
    } else if (isSelected || dragOverSlot === id) {
      bg = '#0C4A6E';
      border = '#38BDF8';
      textColor = '#E0F2FE';
    }

    const width = Math.max(96, label.kz.length * 7.6 + 22);

    return (
      <g className="pointer-events-none select-none">
        <rect
          x={x}
          y={y}
          width={width}
          height={22}
          rx={5}
          fill={bg}
          stroke={border}
          strokeWidth={1.2}
          fillOpacity={0.94}
        />
        <text
          x={x + width / 2}
          y={y + 14.5}
          textAnchor="middle"
          fill={textColor}
          fontSize="11"
          fontWeight="600"
          fontFamily="IBM Plex Sans, sans-serif"
        >
          {label.kz}
        </text>
      </g>
    );
  };

  const mbInstalled = isInstalled('motherboard');
  const cpuInstalled = isInstalled('cpu');
  const coolerInstalled = isInstalled('cooler');
  const ramInstalled = isInstalled('ram');
  const gpuInstalled = isInstalled('gpu');
  const storageInstalled = isInstalled('storage');
  const psuInstalled = isInstalled('psu');

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950 shadow-sm">
      <svg
        viewBox="0 0 820 560"
        className="h-auto w-full block select-none"
        role="img"
        aria-label="Компьютердің жүйелік блогы мен аналық тақшасының интерактивті схемасы"
      >
        <defs>
          <pattern id="techGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="#1E293B"
              strokeWidth="0.7"
              opacity="0.75"
            />
          </pattern>
          <linearGradient id="pcbGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0F2E3D" />
            <stop offset="100%" stopColor="#0A1E2B" />
          </linearGradient>
          <linearGradient id="metalGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="50%" stopColor="#64748B" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <linearGradient id="gpuBodyGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
        </defs>

        {/* Outer System Case Backdrop */}
        <rect width="820" height="560" fill="#0B1220" />
        <rect width="820" height="560" fill="url(#techGrid)" />

        {/* Case Chassis Frame */}
        <rect
          x="22"
          y="18"
          width="776"
          height="524"
          rx="14"
          fill="#0F172A"
          fillOpacity="0.88"
          stroke="#334155"
          strokeWidth="2"
        />
        {/* Chassis Header Label */}
        <text
          x="42"
          y="35"
          fill="#94A3B8"
          fontSize="11"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          ЖҮЙЕЛІК БЛОК КОРПУСЫ (ATX)
        </text>

        {/* Chassis Mounting Standoffs (visible behind motherboard) */}
        {[
          [66, 56],
          [285, 56],
          [506, 56],
          [66, 222],
          [506, 222],
          [66, 390],
          [285, 390],
          [506, 390],
        ].map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r="4.5"
            fill="#1E293B"
            stroke="#475569"
            strokeWidth="1.2"
          />
        ))}

        {/* ==================== 1. MOTHERBOARD (MB) ==================== */}
        <g
          className="cursor-pointer transition-opacity"
          onClick={(e) => handleSlotClick('motherboard', e)}
          onMouseEnter={() => setHoveredSlot('motherboard')}
          onMouseLeave={() => setHoveredSlot(null)}
          onDragOver={(e) => handleDragOver('motherboard', e)}
          onDragLeave={(e) => handleDragLeave('motherboard', e)}
          onDrop={(e) => handleDrop('motherboard', e)}
          role="button"
          tabIndex={0}
          aria-label={COMPONENT_MAP.motherboard.nameKz}
        >
          {mbInstalled ? (
            <g>
              <rect
                x="50"
                y="42"
                width="474"
                height="364"
                rx="10"
                fill="url(#pcbGrad)"
                stroke={getSlotStroke('motherboard')}
                strokeWidth={getSlotStrokeWidth('motherboard')}
              />
              {/* PCB Copper Traces */}
              <g
                stroke={
                  (isBooting || isBooted) && mode === 'assemble'
                    ? '#38BDF8'
                    : '#1E5B70'
                }
                strokeWidth="1.6"
                fill="none"
                className={
                  (isBooting || isBooted) && mode === 'assemble'
                    ? 'animate-trace-flow'
                    : ''
                }
              >
                <path d="M 244 185 L 380 185" />
                <path d="M 244 200 L 380 200" />
                <path d="M 190 242 L 190 278" />
                <path d="M 215 242 L 215 278" />
                <path d="M 492 175 L 474 175" />
                <path d="M 338 358 L 338 386 L 485 386" />
              </g>
              {/* Rear I/O Panel */}
              <rect
                x="58"
                y="62"
                width="36"
                height="168"
                rx="4"
                fill="#1E293B"
                stroke="#475569"
                strokeWidth="1"
              />
              <rect x="64" y="72" width="24" height="14" rx="2" fill="#0284C7" />
              <rect x="64" y="94" width="24" height="18" rx="2" fill="#334155" />
              <rect x="64" y="120" width="24" height="18" rx="2" fill="#334155" />
              <rect x="64" y="148" width="24" height="16" rx="2" fill="#0EA5E9" />
              <circle cx="76" cy="182" r="5" fill="#10B981" />
              <circle cx="76" cy="198" r="5" fill="#F43F5E" />
              <circle cx="76" cy="214" r="5" fill="#38BDF8" />

              {/* VRM Heatsink */}
              <rect
                x="104"
                y="70"
                width="20"
                height="148"
                rx="3"
                fill="#334155"
                stroke="#64748B"
                strokeWidth="1"
              />

              {/* Chipset Heatsink & CMOS Battery */}
              <rect
                x="266"
                y="186"
                width="82"
                height="60"
                rx="6"
                fill="#1E293B"
                stroke="#475569"
                strokeWidth="1.2"
              />
              <text
                x="307"
                y="214"
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="10"
                fontWeight="600"
                fontFamily="IBM Plex Mono, monospace"
              >
                CHIPSET
              </text>
              <circle
                cx="307"
                cy="233"
                r="7"
                fill="#CBD5E1"
                stroke="#64748B"
                strokeWidth="1"
              />

              {/* 24-pin ATX Power Header */}
              <rect
                x="492"
                y="112"
                width="18"
                height="112"
                rx="3"
                fill="#0F172A"
                stroke="#64748B"
                strokeWidth="1.2"
              />
              {/* SATA Ports */}
              <rect
                x="472"
                y="296"
                width="38"
                height="34"
                rx="3"
                fill="#0F172A"
                stroke="#64748B"
                strokeWidth="1"
              />
            </g>
          ) : (
            <g>
              <rect
                x="50"
                y="42"
                width="474"
                height="364"
                rx="10"
                fill="#0F172A"
                fillOpacity="0.65"
                stroke={getSlotStroke('motherboard')}
                strokeWidth={getSlotStrokeWidth('motherboard')}
                strokeDasharray="8 6"
              />
              <text
                x="287"
                y="390"
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="12"
                fontFamily="IBM Plex Sans, sans-serif"
              >
                Аналық тақша орны (Ең алдымен осыны орнатыңыз)
              </text>
            </g>
          )}
          {renderSlotStatusPill('motherboard', 60, 376)}
        </g>

        {/* ==================== 2. CENTRAL PROCESSOR (CPU) ==================== */}
        <g
          className="cursor-pointer"
          onClick={(e) => handleSlotClick('cpu', e)}
          onMouseEnter={() => setHoveredSlot('cpu')}
          onMouseLeave={() => setHoveredSlot(null)}
          onDragOver={(e) => handleDragOver('cpu', e)}
          onDragLeave={(e) => handleDragLeave('cpu', e)}
          onDrop={(e) => handleDrop('cpu', e)}
          role="button"
          tabIndex={0}
          aria-label={COMPONENT_MAP.cpu.nameKz}
        >
          {/* Socket Base */}
          <rect
            x="138"
            y="130"
            width="110"
            height="110"
            rx="8"
            fill="#1E293B"
            fillOpacity={mbInstalled ? 1 : 0.45}
            stroke={getSlotStroke('cpu')}
            strokeWidth={getSlotStrokeWidth('cpu')}
            strokeDasharray={cpuInstalled ? 'none' : '5 4'}
          />
          {cpuInstalled ? (
            <g>
              {/* CPU Green Substrate */}
              <rect
                x="148"
                y="140"
                width="90"
                height="90"
                rx="5"
                fill="#047857"
                stroke="#34D399"
                strokeWidth="1"
              />
              {/* Metallic IHS */}
              <rect
                x="157"
                y="149"
                width="72"
                height="72"
                rx="6"
                fill="url(#metalGrad)"
                stroke="#CBD5E1"
                strokeWidth="1.2"
              />
              <text
                x="193"
                y="182"
                textAnchor="middle"
                fill="#0F172A"
                fontSize="13"
                fontWeight="800"
                fontFamily="IBM Plex Mono, monospace"
              >
                CPU
              </text>
              <text
                x="193"
                y="198"
                textAnchor="middle"
                fill="#1E293B"
                fontSize="9.5"
                fontWeight="600"
                fontFamily="IBM Plex Mono, monospace"
              >
                4.2 GHz
              </text>
              {/* Corner orientation triangle */}
              <polygon points="152,226 160,226 152,218" fill="#FBBF24" />
            </g>
          ) : (
            <g className="pointer-events-none">
              {/* Empty socket pin grid */}
              <rect
                x="154"
                y="146"
                width="78"
                height="78"
                rx="4"
                fill="#0F172A"
                stroke="#475569"
                strokeWidth="1"
              />
              <text
                x="193"
                y="189"
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="11"
                fontWeight="600"
                fontFamily="IBM Plex Mono, monospace"
              >
                CPU SOCKET
              </text>
            </g>
          )}
          {renderSlotStatusPill('cpu', 142, 232)}
        </g>

        {/* ==================== 3. COOLING SYSTEM (COOLER) ==================== */}
        <g
          className="cursor-pointer"
          onClick={(e) => handleSlotClick('cooler', e)}
          onMouseEnter={() => setHoveredSlot('cooler')}
          onMouseLeave={() => setHoveredSlot(null)}
          onDragOver={(e) => handleDragOver('cooler', e)}
          onDragLeave={(e) => handleDragLeave('cooler', e)}
          onDrop={(e) => handleDrop('cooler', e)}
          role="button"
          tabIndex={0}
          aria-label={COMPONENT_MAP.cooler.nameKz}
        >
          {/* Copper Heatpipes connecting CPU & Cooler */}
          <path
            d="M 232 146 Q 248 146 258 124"
            fill="none"
            stroke={coolerInstalled ? '#D97706' : '#475569'}
            strokeWidth="4"
            strokeLinecap="round"
            opacity={coolerInstalled ? 1 : 0.4}
          />
          <path
            d="M 240 156 Q 258 156 268 136"
            fill="none"
            stroke={coolerInstalled ? '#B45309' : '#475569'}
            strokeWidth="4"
            strokeLinecap="round"
            opacity={coolerInstalled ? 1 : 0.4}
          />

          <rect
            x="258"
            y="54"
            width="104"
            height="104"
            rx="10"
            fill={coolerInstalled ? '#1E293B' : '#0F172A'}
            fillOpacity={coolerInstalled ? 1 : 0.55}
            stroke={getSlotStroke('cooler')}
            strokeWidth={getSlotStrokeWidth('cooler')}
            strokeDasharray={coolerInstalled ? 'none' : '5 4'}
          />

          {coolerInstalled ? (
            <g>
              {/* Heatsink fin lines */}
              {[62, 70, 78, 86, 94, 102, 110, 118, 126, 134, 142, 150].map((ly) => (
                <line
                  key={ly}
                  x1="264"
                  y1={ly}
                  x2="356"
                  y2={ly}
                  stroke="#334155"
                  strokeWidth="1.2"
                />
              ))}
              {/* Fan housing */}
              <circle
                cx="310"
                cy="106"
                r="40"
                fill="#0F172A"
                stroke="#64748B"
                strokeWidth="2"
              />
              {/* Fan Blades */}
              <g className={isFanSpinning ? 'animate-fan-spin' : ''}>
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                  <path
                    key={deg}
                    d="M 310 106 Q 324 78 338 92 Q 332 108 310 106 Z"
                    fill="#38BDF8"
                    fillOpacity="0.82"
                    transform={`rotate(${deg} 310 106)`}
                  />
                ))}
                <circle
                  cx="310"
                  cy="106"
                  r="10"
                  fill="#1E293B"
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                />
              </g>
              {/* Overheat Warning Cue in Diagnose Mode */}
              {mode === 'diagnose' && visualCue === 'cooler-overheat' && (
                <g>
                  <circle
                    cx="348"
                    cy="66"
                    r="10"
                    fill="#DC2626"
                    stroke="#FEE2E2"
                    strokeWidth="1.5"
                  />
                  <text
                    x="348"
                    y="70"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="12"
                    fontWeight="800"
                  >
                    !
                  </text>
                </g>
              )}
            </g>
          ) : (
            <g className="pointer-events-none">
              <circle
                cx="310"
                cy="106"
                r="32"
                fill="none"
                stroke="#475569"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <text
                x="310"
                y="110"
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="10"
                fontWeight="600"
                fontFamily="IBM Plex Mono, monospace"
              >
                COOLER
              </text>
            </g>
          )}
          {renderSlotStatusPill('cooler', 252, 150)}
        </g>

        {/* ==================== 4. RAM (DIMM SLOTS) ==================== */}
        <g
          className="cursor-pointer"
          onClick={(e) => handleSlotClick('ram', e)}
          onMouseEnter={() => setHoveredSlot('ram')}
          onMouseLeave={() => setHoveredSlot(null)}
          onDragOver={(e) => handleDragOver('ram', e)}
          onDragLeave={(e) => handleDragLeave('ram', e)}
          onDrop={(e) => handleDrop('ram', e)}
          role="button"
          tabIndex={0}
          aria-label={COMPONENT_MAP.ram.nameKz}
        >
          <rect
            x="384"
            y="72"
            width="90"
            height="176"
            rx="6"
            fill="#0F172A"
            fillOpacity={mbInstalled ? 0.9 : 0.45}
            stroke={getSlotStroke('ram')}
            strokeWidth={getSlotStrokeWidth('ram')}
            strokeDasharray={ramInstalled ? 'none' : '5 4'}
          />
          {ramInstalled ? (
            <g>
              {/* Two DDR Sticks */}
              {[396, 434].map((rxPos, i) => (
                <g key={i}>
                  <rect
                    x={rxPos}
                    y="84"
                    width="24"
                    height="152"
                    rx="3"
                    fill="#1E293B"
                    stroke="#38BDF8"
                    strokeWidth="1.2"
                  />
                  {/* Memory Chips */}
                  {[94, 122, 150, 178, 206].map((cyPos) => (
                    <rect
                      key={cyPos}
                      x={rxPos + 5}
                      y={cyPos}
                      width="14"
                      height="18"
                      rx="1.5"
                      fill="#0284C7"
                    />
                  ))}
                  {/* Gold pins strip on edge */}
                  <rect
                    x={rxPos + 21}
                    y="92"
                    width="3"
                    height="136"
                    fill="#FBBF24"
                  />
                </g>
              ))}
              {mode === 'diagnose' && visualCue === 'ram-beep' && (
                <g>
                  <circle
                    cx="464"
                    cy="84"
                    r="10"
                    fill="#DC2626"
                    stroke="#FEE2E2"
                    strokeWidth="1.5"
                  />
                  <text
                    x="464"
                    y="88"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="12"
                    fontWeight="800"
                  >
                    !
                  </text>
                </g>
              )}
            </g>
          ) : (
            <g className="pointer-events-none">
              <rect x="402" y="84" width="14" height="152" rx="2" fill="#1E293B" stroke="#475569" />
              <rect x="438" y="84" width="14" height="152" rx="2" fill="#1E293B" stroke="#475569" />
              <text
                x="429"
                y="164"
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="10"
                fontWeight="600"
                fontFamily="IBM Plex Mono, monospace"
              >
                DIMM
              </text>
            </g>
          )}
          {renderSlotStatusPill('ram', 382, 240)}
        </g>

        {/* ==================== 5. GRAPHICS CARD (GPU / PCIe x16) ==================== */}
        <g
          className="cursor-pointer"
          onClick={(e) => handleSlotClick('gpu', e)}
          onMouseEnter={() => setHoveredSlot('gpu')}
          onMouseLeave={() => setHoveredSlot(null)}
          onDragOver={(e) => handleDragOver('gpu', e)}
          onDragLeave={(e) => handleDragLeave('gpu', e)}
          onDrop={(e) => handleDrop('gpu', e)}
          role="button"
          tabIndex={0}
          aria-label={COMPONENT_MAP.gpu.nameKz}
        >
          {/* PCIe x16 Slot Base */}
          <rect
            x="138"
            y="274"
            width="302"
            height="14"
            rx="2"
            fill="#0F172A"
            stroke="#64748B"
            strokeWidth="1"
          />
          <rect
            x="138"
            y="278"
            width="302"
            height="78"
            rx="8"
            fill={gpuInstalled ? 'url(#gpuBodyGrad)' : '#0F172A'}
            fillOpacity={gpuInstalled ? 1 : 0.5}
            stroke={getSlotStroke('gpu')}
            strokeWidth={getSlotStrokeWidth('gpu')}
            strokeDasharray={gpuInstalled ? 'none' : '6 4'}
          />

          {gpuInstalled ? (
            <g>
              {/* Gold PCIe connector strip */}
              <rect x="160" y="274" width="180" height="5" fill="#FBBF24" />
              {/* Dual GPU Fans */}
              {[222, 344].map((cxPos, idx) => (
                <g key={idx}>
                  <circle
                    cx={cxPos}
                    cy="318"
                    r="28"
                    fill="#0F172A"
                    stroke="#64748B"
                    strokeWidth="1.5"
                  />
                  {[0, 72, 144, 216, 288].map((deg) => (
                    <path
                      key={deg}
                      d={`M ${cxPos} 318 Q ${cxPos + 10} 298 ${cxPos + 20} 308 Q ${cxPos + 15} 320 ${cxPos} 318 Z`}
                      fill="#475569"
                      transform={`rotate(${deg} ${cxPos} 318)`}
                    />
                  ))}
                  <circle cx={cxPos} cy="318" r="7" fill="#38BDF8" />
                </g>
              ))}
              {/* GPU Branding */}
              <text
                x="283"
                y="322"
                textAnchor="middle"
                fill="#E2E8F0"
                fontSize="11"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
              >
                GPU
              </text>
              {mode === 'diagnose' && visualCue === 'gpu-artifact' && (
                <g>
                  <rect x="260" y="290" width="44" height="6" fill="#EC4899" opacity="0.85" />
                  <rect x="272" y="340" width="38" height="5" fill="#22D3EE" opacity="0.85" />
                  <circle
                    cx="426"
                    cy="292"
                    r="10"
                    fill="#DC2626"
                    stroke="#FEE2E2"
                    strokeWidth="1.5"
                  />
                  <text
                    x="426"
                    y="296"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="12"
                    fontWeight="800"
                  >
                    !
                  </text>
                </g>
              )}
            </g>
          ) : (
            <g className="pointer-events-none">
              <text
                x="289"
                y="321"
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="11"
                fontWeight="600"
                fontFamily="IBM Plex Mono, monospace"
              >
                PCIe x16 СЛОТЫ (БЕЙНЕКАРТА)
              </text>
            </g>
          )}
          {renderSlotStatusPill('gpu', 238, 348)}
        </g>

        {/* ==================== 6. STORAGE (SSD / HDD) ==================== */}
        <g
          className="cursor-pointer"
          onClick={(e) => handleSlotClick('storage', e)}
          onMouseEnter={() => setHoveredSlot('storage')}
          onMouseLeave={() => setHoveredSlot(null)}
          onDragOver={(e) => handleDragOver('storage', e)}
          onDragLeave={(e) => handleDragLeave('storage', e)}
          onDrop={(e) => handleDrop('storage', e)}
          role="button"
          tabIndex={0}
          aria-label={COMPONENT_MAP.storage.nameKz}
        >
          {/* SATA Data Cable */}
          <path
            d="M 510 313 C 560 313, 556 225, 580 205"
            fill="none"
            stroke={storageInstalled ? '#0EA5E9' : '#334155'}
            strokeWidth="4"
            strokeDasharray={storageInstalled ? 'none' : '5 5'}
          />

          <rect
            x="566"
            y="72"
            width="196"
            height="194"
            rx="10"
            fill={storageInstalled ? '#1E293B' : '#0F172A'}
            fillOpacity={storageInstalled ? 1 : 0.55}
            stroke={getSlotStroke('storage')}
            strokeWidth={getSlotStrokeWidth('storage')}
            strokeDasharray={storageInstalled ? 'none' : '6 4'}
          />

          {storageInstalled ? (
            <g>
              {/* 2.5" SSD / HDD Housing */}
              <rect
                x="586"
                y="92"
                width="156"
                height="152"
                rx="8"
                fill="#0F172A"
                stroke="#64748B"
                strokeWidth="1.5"
              />
              {/* Platter / Flash Module Visual */}
              <circle
                cx="664"
                cy="152"
                r="38"
                fill="#1E293B"
                stroke="#38BDF8"
                strokeWidth="1.5"
              />
              <circle cx="664" cy="152" r="12" fill="#475569" stroke="#CBD5E1" strokeWidth="1.5" />
              <rect
                x="604"
                y="204"
                width="120"
                height="24"
                rx="4"
                fill="#1E293B"
                stroke="#475569"
              />
              <text
                x="664"
                y="220"
                textAnchor="middle"
                fill="#E2E8F0"
                fontSize="11"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
              >
                SSD 1 ТБ / HDD
              </text>
            </g>
          ) : (
            <g className="pointer-events-none">
              <text
                x="664"
                y="165"
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="11"
                fontWeight="600"
                fontFamily="IBM Plex Mono, monospace"
              >
                ЖИНАҚТАУЫШ БӨЛІМІ
              </text>
              <text
                x="664"
                y="183"
                textAnchor="middle"
                fill="#64748B"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
              >
                (SSD / HDD)
              </text>
            </g>
          )}
          {renderSlotStatusPill('storage', 612, 258)}
        </g>

        {/* ==================== 7. POWER SUPPLY UNIT (PSU) ==================== */}
        <g
          className="cursor-pointer"
          onClick={(e) => handleSlotClick('psu', e)}
          onMouseEnter={() => setHoveredSlot('psu')}
          onMouseLeave={() => setHoveredSlot(null)}
          onDragOver={(e) => handleDragOver('psu', e)}
          onDragLeave={(e) => handleDragLeave('psu', e)}
          onDrop={(e) => handleDrop('psu', e)}
          role="button"
          tabIndex={0}
          aria-label={COMPONENT_MAP.psu.nameKz}
        >
          {/* Power Cable Harness from PSU to Motherboard 24-pin */}
          <path
            d="M 322 465 C 455 465, 540 390, 540 245 C 540 168, 530 168, 510 168"
            fill="none"
            stroke={showPowerFlow && psuInstalled ? '#F59E0B' : '#334155'}
            strokeWidth="5"
            strokeDasharray={psuInstalled ? 'none' : '6 6'}
          />
          {showPowerFlow && psuInstalled && (
            <path
              d="M 322 465 C 455 465, 540 390, 540 245 C 540 168, 530 168, 510 168"
              fill="none"
              stroke="#FEF08A"
              strokeWidth="2"
              className="animate-trace-flow"
            />
          )}

          <rect
            x="50"
            y="422"
            width="272"
            height="102"
            rx="10"
            fill={psuInstalled ? '#1E293B' : '#0F172A'}
            fillOpacity={psuInstalled ? 1 : 0.55}
            stroke={getSlotStroke('psu')}
            strokeWidth={getSlotStrokeWidth('psu')}
            strokeDasharray={psuInstalled ? 'none' : '6 4'}
          />

          {psuInstalled ? (
            <g>
              {/* Fan Grill */}
              <circle
                cx="104"
                cy="473"
                r="34"
                fill="#0F172A"
                stroke="#64748B"
                strokeWidth="1.5"
              />
              <circle cx="104" cy="473" r="22" fill="none" stroke="#475569" strokeWidth="1" />
              <circle cx="104" cy="473" r="10" fill="#334155" />

              {/* Wattage Plate */}
              <rect
                x="154"
                y="438"
                width="144"
                height="68"
                rx="6"
                fill="#0F172A"
                stroke="#475569"
              />
              <text
                x="226"
                y="466"
                textAnchor="middle"
                fill="#F8FAFC"
                fontSize="16"
                fontWeight="800"
                fontFamily="IBM Plex Mono, monospace"
              >
                650 Вт
              </text>
              <text
                x="226"
                y="486"
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
              >
                80 PLUS · +12В / +5В
              </text>
              {mode === 'diagnose' && visualCue === 'psu-dead' && (
                <g>
                  <circle
                    cx="306"
                    cy="436"
                    r="10"
                    fill="#DC2626"
                    stroke="#FEE2E2"
                    strokeWidth="1.5"
                  />
                  <text
                    x="306"
                    y="440"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="12"
                    fontWeight="800"
                  >
                    !
                  </text>
                </g>
              )}
            </g>
          ) : (
            <g className="pointer-events-none">
              <text
                x="186"
                y="476"
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="11"
                fontWeight="600"
                fontFamily="IBM Plex Mono, monospace"
              >
                ҚУАТ БЛОГЫ ОРНЫ (PSU)
              </text>
            </g>
          )}
          {renderSlotStatusPill('psu', 132, 512)}
        </g>

        {/* ==================== CASE FRONT / MONITOR STATUS BAY ==================== */}
        <g>
          <rect
            x="566"
            y="302"
            width="196"
            height="222"
            rx="10"
            fill="#0F172A"
            stroke="#1E293B"
            strokeWidth="1.5"
          />
          <text
            x="664"
            y="326"
            textAnchor="middle"
            fill="#94A3B8"
            fontSize="10.5"
            fontWeight="600"
            fontFamily="IBM Plex Mono, monospace"
          >
            ЖҮЙЕ ЖАҒДАЙЫ
          </text>

          {/* Mini Diagnostic / Boot Monitor */}
          <rect
            x="584"
            y="340"
            width="160"
            height="112"
            rx="6"
            fill={
              mode === 'assemble' && isBooted
                ? '#064E3B'
                : mode === 'assemble' && isBooting
                  ? '#0C4A6E'
                  : '#020617'
            }
            stroke={
              mode === 'assemble' && isBooted
                ? '#10B981'
                : mode === 'assemble' && isBooting
                  ? '#38BDF8'
                  : '#334155'
            }
            strokeWidth="1.5"
          />

          {mode === 'assemble' ? (
            isBooted ? (
              <g>
                <text
                  x="664"
                  y="386"
                  textAnchor="middle"
                  fill="#6EE7B7"
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="IBM Plex Sans, sans-serif"
                >
                  ЖҮЙЕ ІСКЕ ҚОСЫЛДЫ!
                </text>
                <text
                  x="664"
                  y="408"
                  textAnchor="middle"
                  fill="#A7F3D0"
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  POST: OK · 7/7 БӨЛШЕК
                </text>
              </g>
            ) : isBooting ? (
              <g>
                <text
                  x="664"
                  y="392"
                  textAnchor="middle"
                  fill="#7DD3FC"
                  fontSize="11.5"
                  fontWeight="600"
                  fontFamily="IBM Plex Sans, sans-serif"
                >
                  Қосылуда...
                </text>
                <text
                  x="664"
                  y="412"
                  textAnchor="middle"
                  fill="#BAE6FD"
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  BIOS тексеруі жүруде
                </text>
              </g>
            ) : (
              <g>
                <text
                  x="664"
                  y="388"
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize="11"
                  fontFamily="IBM Plex Sans, sans-serif"
                >
                  Жиналған бөлшектер:
                </text>
                <text
                  x="664"
                  y="412"
                  textAnchor="middle"
                  fill="#38BDF8"
                  fontSize="18"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {installedIds.length} / 7
                </text>
              </g>
            )
          ) : mode === 'diagnose' ? (
            <g>
              {visualCue === 'ram-beep' && (
                <>
                  <text x="664" y="388" textAnchor="middle" fill="#FCA5A5" fontSize="11" fontWeight="600">
                    ЭКРАНДА СУРЕТ ЖОҚ
                  </text>
                  <text x="664" y="408" textAnchor="middle" fill="#F87171" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                    БИП-БИП-БИП СИГНАЛ
                  </text>
                </>
              )}
              {visualCue === 'psu-dead' && (
                <>
                  <text x="664" y="388" textAnchor="middle" fill="#94A3B8" fontSize="11" fontWeight="600">
                    ТОК ЖОҚ (СӨНУЛІ)
                  </text>
                  <text x="664" y="408" textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                    0 Вт · КЕРНЕУ ЖОҚ
                  </text>
                </>
              )}
              {visualCue === 'cooler-overheat' && (
                <>
                  <text x="664" y="388" textAnchor="middle" fill="#FDBA74" fontSize="11" fontWeight="600">
                    ҚАТТЫ ҚЫЗУ: 99 °C
                  </text>
                  <text x="664" y="408" textAnchor="middle" fill="#F87171" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                    ЖЕЛДЕТКІШ ТОҚТАҒАН
                  </text>
                </>
              )}
              {visualCue === 'gpu-artifact' && (
                <>
                  <rect x="598" y="352" width="132" height="10" fill="#EC4899" opacity="0.6" />
                  <rect x="610" y="370" width="98" height="8" fill="#22D3EE" opacity="0.6" />
                  <text x="664" y="406" textAnchor="middle" fill="#FDE047" fontSize="10.5" fontWeight="600">
                    КЕСКІНДЕГІ ЖОЛАҚТАР
                  </text>
                </>
              )}
            </g>
          ) : (
            <g>
              <text
                x="664"
                y="386"
                textAnchor="middle"
                fill="#E2E8F0"
                fontSize="11"
                fontWeight="600"
                fontFamily="IBM Plex Sans, sans-serif"
              >
                {selectedId ? COMPONENT_MAP[selectedId].shortCode : 'ТАҢДАУ'}
              </text>
              <text
                x="664"
                y="408"
                textAnchor="middle"
                fill="#38BDF8"
                fontSize="10.5"
                fontFamily="IBM Plex Sans, sans-serif"
              >
                {selectedId ? COMPONENT_MAP[selectedId].nameKz : 'Бөлшекті басыңыз'}
              </text>
            </g>
          )}

          {/* Front Panel Buttons */}
          <rect x="584" y="468" width="160" height="40" rx="6" fill="#1E293B" />
          <circle
            cx="612"
            cy="488"
            r="10"
            fill={
              (mode === 'assemble' && (isBooting || isBooted)) ||
              (mode === 'diagnose' && visualCue !== 'psu-dead') ||
              mode === 'learn'
                ? '#0284C7'
                : '#334155'
            }
            stroke="#94A3B8"
            strokeWidth="1.5"
          />
          <text
            x="680"
            y="492"
            textAnchor="middle"
            fill="#CBD5E1"
            fontSize="10.5"
            fontFamily="IBM Plex Mono, monospace"
          >
            USB 3.0 · POWER
          </text>
        </g>
      </svg>
    </div>
  );
};
