import React from 'react';
import { Link } from 'react-router-dom';
import { AlertOctagon, AlertTriangle, Info, Radio } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export const AlertTicker: React.FC = () => {
  const alerts = useAppStore((s) => s.alerts);
  const active = alerts.filter((a) => !a.resolved).slice(0, 8);

  if (active.length === 0) return null;

  const items = [...active, ...active]; // seamless loop

  return (
    <div
      className="relative flex h-8 items-center overflow-hidden border-b border-[var(--border)] bg-[var(--surface-subtle)] text-xs"
      aria-label="Live Andon event ticker"
    >
      <div className="z-10 flex h-full shrink-0 items-center gap-1.5 border-r border-[var(--border)] bg-[var(--surface-elevated)] px-3 font-bold uppercase tracking-wider text-[10px] text-[var(--brand-bright)]">
        <Radio className="h-3.5 w-3.5 animate-pulse text-red-500" strokeWidth={2} />
        <span>Andon Feed</span>
      </div>

      <div className="flex-1 overflow-hidden">
        <div className="ticker-track items-center gap-8 px-4">
          {items.map((al, idx) => {
            const Icon =
              al.severity === 'critical'
                ? AlertOctagon
                : al.severity === 'warning'
                ? AlertTriangle
                : Info;
            const color =
              al.severity === 'critical'
                ? '#ef4444'
                : al.severity === 'warning'
                ? '#f59e0b'
                : '#14b8a6';

            return (
              <Link
                key={`${al.id}-${idx}`}
                to={`/machine/${al.machineId}`}
                className="inline-flex items-center gap-2 whitespace-nowrap text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Icon className="h-3.5 w-3.5 shrink-0" style={{ color }} strokeWidth={1.75} />
                <span className="mono-num text-[11px] font-semibold text-[var(--text-muted)]">
                  [{al.timestamp}]
                </span>
                <span className="font-semibold text-[var(--text-primary)]">{al.machineName}:</span>
                <span>{al.title}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};
