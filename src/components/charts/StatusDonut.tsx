import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { MachineStatus } from '../../types';
import { STATUS_META } from '../../utils/status';
import { ChartTooltip } from './ChartTooltip';

interface StatusDonutProps {
  counts: Record<MachineStatus, number>;
  onSelectStatus?: (status: MachineStatus) => void;
}

export const StatusDonut: React.FC<StatusDonutProps> = ({ counts, onSelectStatus }) => {
  const total =
    counts.running + counts.idle + counts.downtime + counts.nodata;

  const data: { key: MachineStatus; name: string; value: number; color: string }[] = [
    { key: 'running', name: STATUS_META.running.label, value: counts.running, color: STATUS_META.running.color },
    { key: 'idle', name: STATUS_META.idle.label, value: counts.idle, color: STATUS_META.idle.color },
    { key: 'downtime', name: STATUS_META.downtime.label, value: counts.downtime, color: STATUS_META.downtime.color },
    { key: 'nodata', name: STATUS_META.nodata.label, value: counts.nodata, color: STATUS_META.nodata.color },
  ];

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      <div className="relative h-44 w-44 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={74}
              paddingAngle={3}
              stroke="none"
            >
              {data.map((entry) => (
                <Cell
                  key={entry.key}
                  fill={entry.color}
                  className={onSelectStatus ? 'cursor-pointer' : ''}
                  onClick={() => onSelectStatus?.(entry.key)}
                />
              ))}
            </Pie>
            <Tooltip
              content={<ChartTooltip unitMap={{ Running: 'units', Idle: 'units', Downtime: 'units', 'No Data': 'units' }} />}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="kpi-value text-2xl font-bold text-[var(--text-primary)]">{total}</span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Assets
          </span>
        </div>
      </div>

      <div className="grid w-full grid-cols-2 gap-2">
        {data.map((item) => {
          const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onSelectStatus?.(item.key)}
              className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-left transition-colors hover:bg-[var(--surface-hover)]"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate text-xs font-medium text-[var(--text-secondary)]">
                  {item.name}
                </span>
              </div>
              <div className="ml-2 shrink-0 text-right">
                <span className="mono-num text-sm font-bold text-[var(--text-primary)]">
                  {item.value}
                </span>
                <span className="ml-1 text-[10px] text-[var(--text-muted)]">({pct}%)</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
