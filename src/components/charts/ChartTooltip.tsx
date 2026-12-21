import React from 'react';

interface TooltipEntry {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string;
  unit?: string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
  unitMap?: Record<string, string>;
}

export const ChartTooltip: React.FC<ChartTooltipProps> = ({
  active,
  payload,
  label,
  unitMap = {},
}) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div
      className="rounded-xl border px-3 py-2 text-xs shadow-lg backdrop-blur-xl"
      style={{
        backgroundColor: 'var(--tooltip-bg)',
        borderColor: 'var(--tooltip-border)',
        color: 'var(--text-primary)',
      }}
    >
      {label && (
        <p className="mb-1.5 border-b border-[var(--border)] pb-1 font-semibold text-[var(--text-primary)]">
          {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const key = entry.dataKey ?? entry.name ?? String(idx);
          const unit = entry.unit ?? unitMap[key] ?? '';
          return (
            <div key={key} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: entry.color ?? 'var(--brand-light)' }}
                />
                {entry.name}
              </span>
              <span className="mono-num font-bold text-[var(--text-primary)]">
                {entry.value}
                {unit ? ` ${unit}` : ''}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
