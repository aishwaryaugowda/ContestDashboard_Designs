import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Machine } from '../../types';
import { ZONES } from '../../data/mockData';
import { STATUS_META } from '../../utils/status';
import { GlassCard } from '../../components/ui/GlassCard';
import { StatusBadge } from '../../components/ui/StatusBadge';

interface PlantFloorMapProps {
  machines: Machine[];
}

export const PlantFloorMap: React.FC<PlantFloorMapProps> = ({ machines }) => {
  const navigate = useNavigate();
  const [hoveredMachine, setHoveredMachine] = useState<Machine | null>(null);

  return (
    <GlassCard className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Interactive Plant Floor Map — PT2 CNC Shopfloor
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Hover any cell for live telemetry; click a zone or machine node to drill down
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[var(--text-secondary)]">
          {(['running', 'idle', 'downtime', 'nodata'] as const).map((st) => (
            <span key={st} className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: STATUS_META[st].color }}
              />
              {STATUS_META[st].label}
            </span>
          ))}
        </div>
      </div>

      <div className="relative w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-2">
        <svg
          viewBox="0 0 1000 490"
          className="h-auto w-full select-none"
          role="img"
          aria-label="PT2 CNC Plant Interactive Floor Map"
        >
          {/* Subtle floor aisle lines */}
          <line x1="24" y1="284" x2="974" y2="284" stroke="var(--border-strong)" strokeWidth="2" strokeDasharray="8 6" />
          <text x="488" y="280" textAnchor="middle" fontSize="9" fill="var(--text-muted)" letterSpacing="2">
            MAIN AGV LOGISTICS AISLE
          </text>

          {/* Zone Blocks */}
          {ZONES.map((zone) => {
            const r = zone.floorRect;
            const zoneMachines = machines.filter((m) => m.zoneId === zone.id);
            const hasDown = zoneMachines.some((m) => m.status === 'downtime');
            return (
              <g key={zone.id}>
                <rect
                  x={r.x}
                  y={r.y}
                  width={r.w}
                  height={r.h}
                  rx="14"
                  fill="var(--surface)"
                  stroke={hasDown ? 'rgba(239, 68, 68, 0.45)' : 'var(--border-strong)'}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:fill-[var(--surface-hover)]"
                  onClick={() => navigate(`/zone/${zone.id}`)}
                />
                <text
                  x={r.x + 14}
                  y={r.y + 22}
                  fontSize="12"
                  fontWeight="700"
                  fill="var(--text-primary)"
                  className="pointer-events-none"
                >
                  {zone.name.toUpperCase()}
                </text>
                <text
                  x={r.x + r.w - 14}
                  y={r.y + 22}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--brand-bright)"
                  className="mono-num pointer-events-none"
                >
                  {zoneMachines.filter((m) => m.status === 'running').length}/{zoneMachines.length} RUN
                </text>
              </g>
            );
          })}

          {/* Machine Nodes */}
          {machines.map((m) => {
            const meta = STATUS_META[m.status];
            const isHovered = hoveredMachine?.id === m.id;
            return (
              <g
                key={m.id}
                transform={`translate(${m.floorPos.x}, ${m.floorPos.y})`}
                onClick={() => navigate(`/machine/${m.id}`)}
                onMouseEnter={() => setHoveredMachine(m)}
                onMouseLeave={() => setHoveredMachine(null)}
                onFocus={() => setHoveredMachine(m)}
                onBlur={() => setHoveredMachine(null)}
                tabIndex={0}
                role="button"
                aria-label={`${m.name} - ${meta.label} - OEE ${m.oee}%`}
                className="cursor-pointer outline-none"
              >
                {/* Glow ring */}
                <circle
                  r={isHovered ? 25 : 21}
                  fill={meta.color}
                  fillOpacity={m.status === 'downtime' ? 0.24 : 0.14}
                  stroke={meta.color}
                  strokeWidth={isHovered ? 2.5 : 1.5}
                />
                {m.status === 'downtime' && (
                  <circle r="26" fill="none" stroke={meta.color} strokeWidth="1" strokeOpacity="0.55">
                    <animate attributeName="r" values="21;29;21" dur="1.8s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.7;0;0.7" dur="1.8s" repeatCount="indefinite" />
                  </circle>
                )}

                {/* Machine miniature body */}
                <rect
                  x="-11"
                  y="-11"
                  width="22"
                  height="22"
                  rx="6"
                  fill="var(--surface-elevated)"
                  stroke="var(--text-primary)"
                  strokeWidth="1.2"
                />
                <circle cx="0" cy="0" r="4" fill={meta.color} />

                {/* Code label */}
                <text
                  y="32"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="var(--text-primary)"
                  className="mono-num"
                >
                  {m.code}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating Live Machine Preview Bar */}
        <div className="mt-2 flex min-h-[52px] flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2 text-xs">
          {hoveredMachine ? (
            <>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-bold text-[var(--text-primary)]">{hoveredMachine.name}</span>
                <StatusBadge status={hoveredMachine.status} compact />
                <span className="text-[var(--text-muted)]">
                  Part: <strong className="text-[var(--text-secondary)]">{hoveredMachine.currentPart.partNo}</strong>
                </span>
              </div>
              <div className="flex items-center gap-4 mono-num">
                <span>
                  OEE: <strong className="text-[var(--brand-bright)]">{hoveredMachine.oee}%</strong>
                </span>
                <span>
                  Output: <strong>{hoveredMachine.actualOutput}/{hoveredMachine.plannedOutput}</strong>
                </span>
                <span>
                  Temp: <strong>{hoveredMachine.temperatureC}°C</strong>
                </span>
              </div>
            </>
          ) : (
            <span className="text-[var(--text-muted)]">
              Tip: Hover any machine node on the map to inspect real-time OEE, output, and spindle temperature, or click to open its operator workstation.
            </span>
          )}
        </div>
      </div>
    </GlassCard>
  );
};
