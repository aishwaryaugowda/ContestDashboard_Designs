import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  Search,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppStore } from '../../store/useAppStore';
import { ZONES } from '../../data/mockData';
import { DowntimeEntry, MachineStatus, ZoneId } from '../../types';
import { aggregateMachines, filterMachinesByZone } from '../../utils/oee';
import { TRANSLATIONS } from '../../utils/i18n';
import { GlassCard } from '../../components/ui/GlassCard';
import { HealthRing } from '../../components/ui/HealthRing';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { OperatorChip } from '../../components/ui/OperatorChip';
import { MachineIcon } from '../../components/ui/MachineIcon';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { DataTable, DataTableColumn } from '../../components/ui/DataTable';
import { ChartTooltip } from '../../components/charts/ChartTooltip';

export const ZoneDashboard: React.FC = () => {
  const { zoneId } = useParams<{ zoneId: string }>();
  const navigate = useNavigate();

  const machines = useAppStore((s) => s.machines);
  const shift = useAppStore((s) => s.shift);
  const language = useAppStore((s) => s.language);
  const approvalEntries = useAppStore((s) => s.approvalEntries);
  const setEntryApprovalStatus = useAppStore((s) => s.setEntryApprovalStatus);
  const setSelectedZone = useAppStore((s) => s.setSelectedZone);

  const activeZone = useMemo(
    () => ZONES.find((z) => z.id === zoneId) ?? ZONES[0],
    [zoneId]
  );

  useEffect(() => {
    setSelectedZone(activeZone.id);
  }, [activeZone.id, setSelectedZone]);

  const [statusFilter, setStatusFilter] = useState<'all' | MachineStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [paretoMode, setParetoMode] = useState<'downtime' | 'rejection'>('downtime');

  const zoneMachines = useMemo(
    () => filterMachinesByZone(machines, activeZone.id),
    [machines, activeZone.id]
  );
  const agg = useMemo(() => aggregateMachines(zoneMachines), [zoneMachines]);

  const filteredMachines = useMemo(() => {
    return zoneMachines.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          m.name.toLowerCase().includes(q) ||
          m.code.toLowerCase().includes(q) ||
          m.operator.toLowerCase().includes(q) ||
          m.currentPart.partNo.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [zoneMachines, statusFilter, searchQuery]);

  // Hourly production aggregated across zone machines
  const hourlyProduction = useMemo(() => {
    if (zoneMachines.length === 0) return [];
    const len = zoneMachines[0].hourlyOutput.length;
    return Array.from({ length: len }).map((_, idx) => {
      const hour = zoneMachines[0].hourlyOutput[idx]?.hour ?? '';
      let planned = 0;
      let actual = 0;
      let energyKWh = 0;
      for (const m of zoneMachines) {
        const slot = m.hourlyOutput[idx];
        if (slot) {
          planned += slot.planned;
          actual += slot.actual;
          energyKWh += slot.energyKWh;
        }
      }
      return { hour, planned, actual, energyKWh };
    });
  }, [zoneMachines]);

  // PM Summary & tasks
  const allPmTasks = useMemo(
    () => zoneMachines.flatMap((m) => m.pmTasks),
    [zoneMachines]
  );
  const pmCounts = useMemo(() => {
    const done = allPmTasks.filter((t) => t.status === 'done').length;
    const due = allPmTasks.filter((t) => t.status === 'due').length;
    const overdue = allPmTasks.filter((t) => t.status === 'overdue').length;
    return { done, due, overdue, total: Math.max(1, allPmTasks.length) };
  }, [allPmTasks]);

  // Pareto calculation
  const paretoData = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of zoneMachines) {
      const source = paretoMode === 'downtime' ? m.downtimeReasons : m.rejectionReasons;
      for (const [reason, val] of Object.entries(source)) {
        if (typeof val === 'number' && val > 0) {
          map.set(reason, (map.get(reason) ?? 0) + val);
        }
      }
    }
    const sorted = Array.from(map.entries())
      .map(([reason, value]) => ({ reason, value }))
      .sort((a, b) => b.value - a.value);
    const total = sorted.reduce((acc, s) => acc + s.value, 0) || 1;
    let runningSum = 0;
    return sorted.map((item) => {
      runningSum += item.value;
      return {
        reason: item.reason,
        value: item.value,
        cumPct: Math.round((runningSum / total) * 100),
      };
    });
  }, [zoneMachines, paretoMode]);

  // Approval entries for this zone (plus pending indicator on machine cards)
  const zoneApprovals = useMemo(
    () => approvalEntries.filter((e) => e.zoneId === activeZone.id),
    [approvalEntries, activeZone.id]
  );
  const pendingCount = zoneApprovals.filter((e) => e.status === 'pending').length;

  const labels = TRANSLATIONS[language];
  const totalMachines = agg.totalMachines || 1;

  const approvalColumns: DataTableColumn<DowntimeEntry>[] = [
    {
      key: 'machine',
      header: 'Machine',
      render: (row) => (
        <div>
          <p className="font-semibold text-[var(--text-primary)]">{row.machineName}</p>
          <p className="text-[11px] text-[var(--text-muted)]">{row.operator} • {row.timestamp}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type / Reason',
      render: (row) => (
        <div>
          <span
            className={[
              'inline-block rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase mr-1.5',
              row.entryType === 'downtime'
                ? 'bg-red-500/15 text-red-500 dark:text-red-400'
                : 'bg-amber-500/15 text-amber-500 dark:text-amber-400',
            ].join(' ')}
          >
            {row.entryType}
          </span>
          <span className="font-medium text-[var(--text-primary)]">{row.reason}</span>
          <p className="mt-0.5 text-[11px] text-[var(--text-muted)] line-clamp-1">{row.remarks}</p>
        </div>
      ),
    },
    {
      key: 'qty',
      header: 'Qty / Min',
      align: 'right',
      render: (row) => (
        <span className="mono-num font-bold text-[var(--text-primary)]">
          {row.value} {row.unit}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status / Action',
      align: 'right',
      render: (row) =>
        row.status === 'pending' ? (
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setEntryApprovalStatus(row.id, 'approved')}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              <Check className="h-3.5 w-3.5" strokeWidth={2} />
              Approve
            </button>
            <button
              type="button"
              onClick={() => setEntryApprovalStatus(row.id, 'rejected')}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-red-500/40 bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-500 dark:text-red-400 hover:bg-red-500/20"
            >
              <X className="h-3.5 w-3.5" strokeWidth={2} />
              Reject
            </button>
          </div>
        ) : (
          <span
            className={[
              'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize',
              row.status === 'approved'
                ? 'bg-emerald-500/15 text-emerald-500 dark:text-emerald-400'
                : 'bg-red-500/15 text-red-500 dark:text-red-400',
            ].join(' ')}
          >
            {row.status}
          </span>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Zone Tabs */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {labels.zoneTitle} — {activeZone.name}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">{activeZone.description}</p>
          </div>
          <OperatorChip name={activeZone.supervisor} role="Supervisor" shift={shift} />
        </div>

        <div
          role="tablist"
          aria-label="Plant manufacturing zones"
          className="flex gap-2 overflow-x-auto pb-1 no-scrollbar"
        >
          {ZONES.map((z) => {
            const isSelected = z.id === activeZone.id;
            const zm = filterMachinesByZone(machines, z.id);
            const hasDown = zm.some((m) => m.status === 'downtime');
            return (
              <button
                key={z.id}
                role="tab"
                aria-selected={isSelected}
                type="button"
                onClick={() => navigate(`/zone/${z.id as ZoneId}`)}
                className={[
                  'inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition',
                  isSelected
                    ? 'border-[var(--brand)] bg-[var(--brand)] text-white shadow-lg'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--brand)]/50 hover:text-[var(--text-primary)]',
                ].join(' ')}
              >
                <span>{z.name}</span>
                <span
                  className={[
                    'mono-num rounded-full px-1.5 py-0.5 text-[10px]',
                    isSelected ? 'bg-white/20 text-white' : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]',
                  ].join(' ')}
                >
                  {zm.length}
                </span>
                {hasDown && (
                  <span
                    className="h-2 w-2 rounded-full bg-red-400"
                    title="Active downtime in zone"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Zone Health Header */}
      <GlassCard className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-center">
        <div className="flex items-center gap-4 lg:col-span-4">
          <HealthRing score={agg.healthScore} size={86} strokeWidth={8} sublabel="HEALTH" />
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Zone Performance
            </div>
            <div className="kpi-value text-2xl font-bold text-[var(--text-primary)]">
              OEE {agg.oee}%
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Output: <strong className="mono-num">{agg.actualOutput}</strong> / {agg.plannedOutput} pcs •{' '}
              <span className="text-red-700 dark:text-red-400 mono-num">{agg.downtimeMinutes}m down</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 lg:col-span-5">
          <ProgressBar label="Availability" value={agg.availability} color="#14b8a6" showValue />
          <ProgressBar label="Performance" value={agg.performance} color="#38bdf8" showValue />
          <ProgressBar label="Quality" value={agg.quality} color="#22c55e" showValue />
          <ProgressBar label="OEE" value={agg.oee} color="#a855f7" showValue />
        </div>

        <div className="lg:col-span-3 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
            <span>Status Breakdown</span>
            <span className="mono-num">{agg.totalMachines} Machines</span>
          </div>
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-[var(--ring-track)]">
            <div
              style={{ width: `${(agg.statusCounts.running / totalMachines) * 100}%`, backgroundColor: '#22c55e' }}
            />
            <div
              style={{ width: `${(agg.statusCounts.idle / totalMachines) * 100}%`, backgroundColor: '#f59e0b' }}
            />
            <div
              style={{ width: `${(agg.statusCounts.downtime / totalMachines) * 100}%`, backgroundColor: '#ef4444' }}
            />
            <div
              style={{ width: `${(agg.statusCounts.nodata / totalMachines) * 100}%`, backgroundColor: '#94a3b8' }}
            />
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[var(--text-muted)] mono-num">
            <span className="text-emerald-700 dark:text-emerald-400">Run {Math.round((agg.statusCounts.running / totalMachines) * 100)}%</span>
            <span className="text-amber-700 dark:text-amber-400">Idle {Math.round((agg.statusCounts.idle / totalMachines) * 100)}%</span>
            <span className="text-red-700 dark:text-red-400">Down {Math.round((agg.statusCounts.downtime / totalMachines) * 100)}%</span>
            <span>Off {Math.round((agg.statusCounts.nodata / totalMachines) * 100)}%</span>
          </div>
        </div>
      </GlassCard>

      {/* Production Analysis & Zone Energy */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <GlassCard className="lg:col-span-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Hourly Production Analysis (Plan vs Actual)
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {shift} achievement:{' '}
                <strong className="mono-num text-[var(--brand-bright)]">
                  {agg.plannedOutput > 0 ? Math.round((agg.actualOutput / agg.plannedOutput) * 100) : 0}%
                </strong>{' '}
                ({agg.actualOutput}/{agg.plannedOutput} pcs)
              </p>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={hourlyProduction} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                <XAxis dataKey="hour" tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} />
                <Tooltip content={<ChartTooltip unitMap={{ planned: 'pcs', actual: 'pcs' }} />} />
                <Bar dataKey="actual" name="Actual" fill="#14b8a6" radius={[6, 6, 0, 0]} maxBarSize={28} />
                <Line type="monotone" dataKey="planned" name="Plan" stroke="#38bdf8" strokeWidth={2.2} strokeDasharray="4 4" dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-purple-400" strokeWidth={1.75} />
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Zone Energy Profile
              </h2>
            </div>
            <span className="mono-num text-xs font-bold text-[var(--brand-bright)]">
              {agg.energyKWh} kWh
            </span>
          </div>
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={hourlyProduction} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                <XAxis dataKey="hour" tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} />
                <Tooltip content={<ChartTooltip unitMap={{ energyKWh: 'kWh' }} />} />
                <Area type="monotone" dataKey="energyKWh" stroke="#a855f7" fill="#a855f733" />
                <Line type="monotone" dataKey="energyKWh" name="Energy" stroke="#a855f7" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {zoneMachines.slice(0, 6).map((m) => (
              <span
                key={m.id}
                className="mono-num rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-1 text-[11px] text-[var(--text-secondary)]"
              >
                {m.code}: <strong>{m.energyKWh} kWh</strong>
              </span>
            ))}
          </div>
        </GlassCard>
      </section>

      {/* Machine Grid with Filters & Search */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Zone Machine Cells ({filteredMachines.length})
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 'running', 'idle', 'downtime', 'nodata'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={[
                    'min-h-[36px] rounded-xl border px-3 py-1 text-xs font-semibold capitalize transition',
                    statusFilter === st
                      ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-bright)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                  ].join(' ')}
                >
                  {st === 'nodata' ? 'No Data' : st}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search machine, part..."
                aria-label="Search machines in zone"
                className="min-h-[36px] w-48 rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand)]"
              />
            </div>
          </div>
        </div>

        {filteredMachines.length === 0 ? (
          <GlassCard className="py-10 text-center text-sm text-[var(--text-muted)]">
            No machines match the selected filter or search query.
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
            {filteredMachines.map((m) => {
              const hasPendingApproval = zoneApprovals.some(
                (a) => a.machineId === m.id && a.status === 'pending'
              );
              const chips = [...(m.actionNeeded ?? [])];
              if (hasPendingApproval && !chips.includes('Awaiting approval')) {
                chips.push('Awaiting approval');
              }

              return (
                <GlassCard
                  key={m.id}
                  interactive
                  onClick={() => navigate(`/machine/${m.id}`)}
                  className="flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <MachineIcon type={m.type} status={m.status} size="md" />
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-[var(--text-primary)]">
                          {m.name}
                        </h3>
                        <p className="truncate text-[11px] text-[var(--text-muted)]">
                          {m.currentPart.partNo} • {m.operator}
                        </p>
                        <div className="mt-1">
                          <StatusBadge status={m.status} compact pulse={m.status === 'downtime'} />
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="mono-num text-sm font-bold text-[var(--text-primary)]">
                        {m.actualOutput}/{m.plannedOutput}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)]">Actual / Plan</div>
                    </div>
                  </div>

                  {/* A/P/Q/OEE mini progress bars */}
                  <div className="grid grid-cols-4 gap-2 pt-1">
                    <ProgressBar label="A" value={m.availability} color="#14b8a6" heightClass="h-1.5" showValue />
                    <ProgressBar label="P" value={m.performance} color="#38bdf8" heightClass="h-1.5" showValue />
                    <ProgressBar label="Q" value={m.quality} color="#22c55e" heightClass="h-1.5" showValue />
                    <ProgressBar label="OEE" value={m.oee} color="#a855f7" heightClass="h-1.5" showValue />
                  </div>

                  {chips.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-2.5">
                      {chips.map((chip) => (
                        <span
                          key={chip}
                          className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300"
                        >
                          <AlertCircle className="h-3 w-3" strokeWidth={1.75} />
                          {chip}
                        </span>
                      ))}
                    </div>
                  )}
                </GlassCard>
              );
            })}
          </div>
        )}
      </section>

      {/* PM Status + Pareto Analysis */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <GlassCard className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-[var(--brand-bright)]" strokeWidth={1.75} />
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Preventive Maintenance Status
              </h2>
            </div>
            <span className="mono-num text-xs text-[var(--text-muted)]">
              {pmCounts.done}/{allPmTasks.length} Done
            </span>
          </div>

          {/* Stacked progress bar */}
          <div className="space-y-1.5">
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-[var(--ring-track)]">
              <div
                style={{ width: `${(pmCounts.done / pmCounts.total) * 100}%`, backgroundColor: '#22c55e' }}
                title={`Done: ${pmCounts.done}`}
              />
              <div
                style={{ width: `${(pmCounts.due / pmCounts.total) * 100}%`, backgroundColor: '#f59e0b' }}
                title={`Due: ${pmCounts.due}`}
              />
              <div
                style={{ width: `${(pmCounts.overdue / pmCounts.total) * 100}%`, backgroundColor: '#ef4444' }}
                title={`Overdue: ${pmCounts.overdue}`}
              />
            </div>
            <div className="flex justify-between text-[11px] font-semibold">
              <span className="text-emerald-700 dark:text-emerald-400">Done ({pmCounts.done})</span>
              <span className="text-amber-700 dark:text-amber-400">Due ({pmCounts.due})</span>
              <span className="text-red-700 dark:text-red-400">Overdue ({pmCounts.overdue})</span>
            </div>
          </div>

          <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
            {allPmTasks
              .filter((t) => t.status !== 'done')
              .slice(0, 6)
              .map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => navigate(`/machine/${task.machineId}`)}
                  className="flex w-full items-start justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-2.5 text-left hover:border-[var(--brand)]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                      {task.machineName}
                    </p>
                    <p className="truncate text-[11px] text-[var(--text-muted)]">{task.task}</p>
                  </div>
                  <span
                    className={[
                      'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase',
                      task.status === 'overdue'
                        ? 'bg-red-500/15 text-red-700 dark:text-red-400'
                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
                    ].join(' ')}
                  >
                    {task.status}
                  </span>
                </button>
              ))}
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Downtime & Rejection Pareto Analysis
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Root-cause ranking with cumulative impact %
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-0.5 text-xs">
              {(['downtime', 'rejection'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setParetoMode(mode)}
                  className={[
                    'rounded-lg px-2.5 py-1 font-semibold capitalize transition',
                    paretoMode === mode
                      ? 'bg-[var(--brand)] text-white'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                  ].join(' ')}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {paretoData.length === 0 ? (
            <div className="flex h-52 items-center justify-center text-xs text-[var(--text-muted)]">
              Zero {paretoMode} events recorded in this zone.
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={paretoData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                  <XAxis dataKey="reason" tick={{ fill: 'var(--chart-axis)', fontSize: 10 }} />
                  <YAxis yAxisId="left" tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} />
                  <Tooltip
                    content={
                      <ChartTooltip
                        unitMap={{
                          value: paretoMode === 'downtime' ? 'min' : 'pcs',
                          cumPct: '%',
                        }}
                      />
                    }
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="value"
                    name={paretoMode === 'downtime' ? 'Downtime' : 'Rejections'}
                    fill={paretoMode === 'downtime' ? '#ef4444' : '#f59e0b'}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={38}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="cumPct"
                    name="Cumulative %"
                    stroke="#14b8a6"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: '#14b8a6' }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}
        </GlassCard>
      </section>

      {/* Supervisor Approval Queue */}
      <GlassCard className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Downtime & Rejection Approval Panel
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Review operator logs for {activeZone.name} • Instant decision with undo support
            </p>
          </div>
          <span className="mono-num rounded-full border border-amber-500/35 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
            {pendingCount} Pending
          </span>
        </div>

        <DataTable
          data={zoneApprovals}
          columns={approvalColumns}
          keyExtractor={(r) => r.id}
          emptyTitle="No pending approval entries"
          emptyDescription="Operator downtime and rejection submissions for this zone will appear here."
        />
      </GlassCard>
    </div>
  );
};
