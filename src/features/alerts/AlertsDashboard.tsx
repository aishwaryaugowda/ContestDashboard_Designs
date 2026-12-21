import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertOctagon,
  AlertTriangle,
  Check,
  CheckCircle2,
  ExternalLink,
  Info,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Radio,
  Tv,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { ZONES } from '../../data/mockData';
import { AlertSeverity } from '../../types';
import { aggregateMachines, filterMachinesByZone } from '../../utils/oee';
import { TRANSLATIONS } from '../../utils/i18n';
import { GlassCard } from '../../components/ui/GlassCard';
import { HealthRing } from '../../components/ui/HealthRing';

const TV_SLIDES = ['Zone Andon Wallboard', 'Active Critical Alarms', 'Plant Throughput Summary'] as const;

export const AlertsDashboard: React.FC = () => {
  const navigate = useNavigate();
  const alerts = useAppStore((s) => s.alerts);
  const machines = useAppStore((s) => s.machines);
  const language = useAppStore((s) => s.language);
  const acknowledgeAlert = useAppStore((s) => s.acknowledgeAlert);
  const resolveAlert = useAppStore((s) => s.resolveAlert);
  const tvMode = useAppStore((s) => s.tvMode);
  const setTvMode = useAppStore((s) => s.setTvMode);

  const [severityFilter, setSeverityFilter] = useState<'all' | AlertSeverity>('all');
  const [statusFilter, setStatusFilter] = useState<'active' | 'resolved' | 'all'>('active');
  const [tvSlideIdx, setTvSlideIdx] = useState(0);
  const [tvAutoRotate, setTvAutoRotate] = useState(true);

  const labels = TRANSLATIONS[language];
  const plantAgg = useMemo(() => aggregateMachines(machines), [machines]);

  const zoneAndon = useMemo(
    () =>
      ZONES.map((z) => {
        const zm = filterMachinesByZone(machines, z.id);
        const agg = aggregateMachines(zm);
        const zoneAlerts = alerts.filter((a) => a.zoneId === z.id && !a.resolved);
        const hasDown = agg.statusCounts.downtime > 0 || zoneAlerts.some((a) => a.severity === 'critical');
        const hasWarn = agg.statusCounts.idle > 0 || zoneAlerts.some((a) => a.severity === 'warning');
        const state: 'green' | 'amber' | 'red' = hasDown ? 'red' : hasWarn ? 'amber' : 'green';
        return { zone: z, agg, activeAlerts: zoneAlerts.length, state };
      }),
    [machines, alerts]
  );

  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      if (severityFilter !== 'all' && a.severity !== severityFilter) return false;
      if (statusFilter === 'active' && a.resolved) return false;
      if (statusFilter === 'resolved' && !a.resolved) return false;
      return true;
    });
  }, [alerts, severityFilter, statusFilter]);

  useEffect(() => {
    if (!tvMode || !tvAutoRotate) return;
    const id = window.setInterval(() => {
      setTvSlideIdx((idx) => (idx + 1) % TV_SLIDES.length);
    }, 8000);
    return () => window.clearInterval(id);
  }, [tvMode, tvAutoRotate]);

  const enterTvMode = () => {
    setTvMode(true);
    try {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch {
      // fallback to CSS fullscreen overlay
    }
  };

  const exitTvMode = () => {
    setTvMode(false);
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {labels.alertsTitle}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            Real-time shopfloor alarm escalation & wallboard Andon status
          </p>
        </div>

        <button
          type="button"
          onClick={enterTvMode}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2 text-xs font-bold text-white shadow-lg transition hover:opacity-90"
        >
          <Tv className="h-4 w-4" strokeWidth={1.75} />
          <span>Launch TV Wallboard Mode</span>
          <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Andon Board View (Big Color Tiles per Zone) */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Radio className="h-4 w-4 animate-pulse text-red-500" strokeWidth={2} />
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Shopfloor Zone Andon Board
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {zoneAndon.map(({ zone, agg, activeAlerts, state }) => {
            const tileColors =
              state === 'red'
                ? 'border-red-500/60 bg-red-500/15'
                : state === 'amber'
                ? 'border-amber-500/55 bg-amber-500/15'
                : 'border-emerald-500/55 bg-emerald-500/15';
            const dotColor =
              state === 'red' ? '#ef4444' : state === 'amber' ? '#f59e0b' : '#22c55e';
            const statusText =
              state === 'red' ? 'ATTENTION' : state === 'amber' ? 'IDLE / WARN' : 'NORMAL';

            return (
              <GlassCard
                key={zone.id}
                interactive
                onClick={() => navigate(`/zone/${zone.id}`)}
                className={`border-2 ${tileColors} flex flex-col justify-between gap-3 p-4`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-bold text-[var(--text-primary)]">
                    {zone.name}
                  </span>
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                    style={{ backgroundColor: dotColor }}
                  >
                    {statusText}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="kpi-value text-2xl font-bold text-[var(--text-primary)]">
                      {agg.statusCounts.running}/{agg.totalMachines}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">Machines Running</div>
                  </div>
                  <div className="text-right">
                    <div className="mono-num text-lg font-bold" style={{ color: dotColor }}>
                      {activeAlerts}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">Active Alarms</div>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* Live Alarm Feed with Filters */}
      <GlassCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Live Alarm & Event Feed ({filteredAlerts.length})
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Acknowledge or resolve shopfloor alarms with live machine links
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'critical', 'warning', 'info'] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={[
                  'min-h-[36px] rounded-xl border px-3 py-1 text-xs font-semibold capitalize transition',
                  severityFilter === sev
                    ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-bright)]'
                    : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-muted)]',
                ].join(' ')}
              >
                {sev}
              </button>
            ))}

            <select
              aria-label="Filter by alarm status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'active' | 'resolved' | 'all')}
              className="min-h-[36px] rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)]"
            >
              <option value="active" className="bg-slate-900 text-white">Active Only</option>
              <option value="resolved" className="bg-slate-900 text-white">Resolved</option>
              <option value="all" className="bg-slate-900 text-white">All Events</option>
            </select>
          </div>
        </div>

        {filteredAlerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] py-10 text-center">
            <CheckCircle2 className="mb-2 h-8 w-8 text-emerald-400" strokeWidth={1.75} />
            <p className="text-sm font-semibold text-[var(--text-primary)]">All clear in this filter</p>
            <p className="text-xs text-[var(--text-muted)]">No alarms match the selected severity/status.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredAlerts.map((al) => {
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
                    'flex flex-col gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between',
                    al.resolved
                      ? 'border-[var(--border)] bg-[var(--surface-subtle)] opacity-65'
                      : 'border-[var(--border)] bg-[var(--surface)]',
                  ].join(' ')}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                      style={{ backgroundColor: `${color}20`, color }}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[var(--text-primary)]">{al.title}</span>
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase text-white"
                          style={{ backgroundColor: color }}
                        >
                          {al.severity}
                        </span>
                        {al.acknowledged && !al.resolved && (
                          <span className="rounded-full bg-[var(--brand-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--brand-bright)]">
                            ACK
                          </span>
                        )}
                        {al.resolved && (
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                            RESOLVED
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">{al.message}</p>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                        <span className="mono-num">{al.timestamp}</span>
                        <span>•</span>
                        <button
                          type="button"
                          onClick={() => navigate(`/machine/${al.machineId}`)}
                          className="inline-flex items-center gap-1 font-semibold text-[var(--brand-bright)] hover:underline"
                        >
                          {al.machineName} ({al.zoneName})
                          <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {!al.resolved && (
                    <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                      {!al.acknowledged && (
                        <button
                          type="button"
                          onClick={() => acknowledgeAlert(al.id)}
                          className="min-h-[40px] rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand)]"
                        >
                          Acknowledge
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => resolveAlert(al.id)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--brand)] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                      >
                        <Check className="h-4 w-4" strokeWidth={2} />
                        Resolve
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </GlassCard>

      {/* Dedicated TV Wallboard Overlay */}
      {tvMode && (
        <div
          className="fixed inset-0 z-[90] flex flex-col app-backdrop industrial-grid-bg p-6 sm:p-8 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="TV Wallboard Mode"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
            <div className="flex items-center gap-3">
              <span className="flex h-3 w-3 rounded-full bg-emerald-400 animate-ping" />
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                  PT2 CNC PLANT — ANDON TV WALLBOARD
                </h2>
                <p className="text-sm text-[var(--brand-bright)] font-semibold">
                  Slide {tvSlideIdx + 1}/3: {TV_SLIDES[tvSlideIdx]}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTvAutoRotate((v) => !v)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--text-primary)]"
              >
                {tvAutoRotate ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {tvAutoRotate ? 'Pause Rotation' : 'Resume Rotation'}
              </button>
              <button
                type="button"
                onClick={() => setTvSlideIdx((i) => (i + 1) % TV_SLIDES.length)}
                className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--text-primary)]"
              >
                Next Slide
              </button>
              <button
                type="button"
                onClick={exitTvMode}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-bold text-white"
              >
                <Minimize2 className="h-4 w-4" />
                Exit TV Mode
              </button>
            </div>
          </div>

          <div className="mt-6 flex-1">
            {tvSlideIdx === 0 && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {zoneAndon.map(({ zone, agg, activeAlerts, state }) => {
                  const bg =
                    state === 'red'
                      ? 'border-red-500 bg-red-500/20'
                      : state === 'amber'
                      ? 'border-amber-500 bg-amber-500/20'
                      : 'border-emerald-500 bg-emerald-500/20';
                  return (
                    <div key={zone.id} className={`glass-card border-2 ${bg} p-6 space-y-4`}>
                      <div className="flex items-center justify-between">
                        <h3 className="text-2xl font-bold text-[var(--text-primary)]">{zone.name}</h3>
                        <HealthRing score={agg.healthScore} size={76} strokeWidth={7} />
                      </div>
                      <div className="grid grid-cols-3 gap-3 text-center">
                        <div className="rounded-xl bg-[var(--surface)] p-3">
                          <div className="kpi-value text-3xl font-bold text-emerald-700 dark:text-emerald-400">
                            {agg.statusCounts.running}/{agg.totalMachines}
                          </div>
                          <div className="text-xs text-[var(--text-muted)]">Running</div>
                        </div>
                        <div className="rounded-xl bg-[var(--surface)] p-3">
                          <div className="kpi-value text-3xl font-bold text-[var(--brand-bright)]">
                            {agg.oee}%
                          </div>
                          <div className="text-xs text-[var(--text-muted)]">OEE</div>
                        </div>
                        <div className="rounded-xl bg-[var(--surface)] p-3">
                          <div className="kpi-value text-3xl font-bold text-red-700 dark:text-red-400">
                            {activeAlerts}
                          </div>
                          <div className="text-xs text-[var(--text-muted)]">Alarms</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {tvSlideIdx === 1 && (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {alerts
                  .filter((a) => !a.resolved)
                  .slice(0, 6)
                  .map((al) => (
                    <div
                      key={al.id}
                      className="glass-card border-2 border-red-500/50 p-6 flex items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="text-xl font-bold text-[var(--text-primary)]">{al.title}</div>
                        <div className="text-base text-[var(--text-secondary)]">
                          {al.machineName} • {al.zoneName}
                        </div>
                        <div className="text-sm text-[var(--text-muted)]">{al.message}</div>
                      </div>
                      <div className="mono-num text-xl font-bold text-red-400 shrink-0">
                        {al.timestamp}
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {tvSlideIdx === 2 && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Plant OEE', value: `${plantAgg.oee}%`, sub: 'Target: 85.0%' },
                  { label: 'Shift Production', value: `${plantAgg.actualOutput} / ${plantAgg.plannedOutput}`, sub: 'Pieces Produced' },
                  { label: 'Total Downtime', value: `${plantAgg.downtimeMinutes} min`, sub: `${plantAgg.statusCounts.downtime} Cells Down` },
                  { label: 'Energy Load', value: `${plantAgg.energyKWh} kWh`, sub: 'Shift Cumulative' },
                ].map((item) => (
                  <div key={item.label} className="glass-card p-8 text-center space-y-3">
                    <div className="text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {item.label}
                    </div>
                    <div className="kpi-value text-5xl font-bold text-[var(--brand-bright)]">
                      {item.value}
                    </div>
                    <div className="text-base text-[var(--text-secondary)]">{item.sub}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
