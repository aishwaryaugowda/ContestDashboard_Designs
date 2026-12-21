import React from 'react';
import { Link } from 'react-router-dom';
import { AlertOctagon, AlertTriangle, Check, CheckCheck, ExternalLink, Info } from 'lucide-react';
import { Drawer } from '../ui/Drawer';
import { useAppStore } from '../../store/useAppStore';

export const AlertDrawer: React.FC = () => {
  const open = useAppStore((s) => s.alertDrawerOpen);
  const setOpen = useAppStore((s) => s.setAlertDrawerOpen);
  const alerts = useAppStore((s) => s.alerts);
  const acknowledgeAlert = useAppStore((s) => s.acknowledgeAlert);
  const resolveAlert = useAppStore((s) => s.resolveAlert);
  const markAllAlertsRead = useAppStore((s) => s.markAllAlertsRead);

  return (
    <Drawer
      open={open}
      onClose={() => setOpen(false)}
      title="Live Plant Alerts"
      subtitle={`${alerts.filter((a) => !a.resolved).length} active alarms & notifications`}
      headerActions={
        <button
          type="button"
          onClick={markAllAlertsRead}
          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <CheckCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
          Read all
        </button>
      }
    >
      <div className="space-y-3">
        {alerts.slice(0, 12).map((al) => {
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
            <div
              key={al.id}
              className={[
                'rounded-xl border p-3.5 transition',
                al.resolved
                  ? 'border-[var(--border)] bg-[var(--surface-subtle)] opacity-60'
                  : 'border-[var(--border)] bg-[var(--surface)]',
              ].join(' ')}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" style={{ color }} strokeWidth={1.75} />
                  <span className="truncate text-xs font-bold text-[var(--text-primary)]">
                    {al.title}
                  </span>
                </div>
                <span className="mono-num shrink-0 text-[10px] text-[var(--text-muted)]">
                  {al.timestamp}
                </span>
              </div>

              <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{al.message}</p>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <Link
                  to={`/machine/${al.machineId}`}
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--brand-bright)] hover:underline"
                >
                  {al.machineName}
                  <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                </Link>

                {!al.resolved && (
                  <div className="flex items-center gap-1.5">
                    {!al.acknowledged && (
                      <button
                        type="button"
                        onClick={() => acknowledgeAlert(al.id)}
                        className="rounded-lg border border-[var(--border)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                      >
                        Acknowledge
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => resolveAlert(al.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--brand)] px-2.5 py-1 text-[11px] font-semibold text-white hover:opacity-90"
                    >
                      <Check className="h-3 w-3" strokeWidth={2} />
                      Resolve
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        <Link
          to="/alerts"
          onClick={() => setOpen(false)}
          className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[var(--brand)] px-4 py-2.5 text-xs font-semibold text-white hover:opacity-90"
        >
          Open Full Alerts & Andon Center
        </Link>
      </div>
    </Drawer>
  );
};
