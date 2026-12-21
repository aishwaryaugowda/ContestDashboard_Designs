import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertOctagon,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Gauge,
  Package,
  PlusCircle,
  Square,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppStore } from '../../store/useAppStore';
import { DowntimeReason, MachineDoc, NextPart, RejectionReason } from '../../types';
import { filterMachinesByZone } from '../../utils/oee';
import { GlassCard } from '../../components/ui/GlassCard';
import { MachineIcon } from '../../components/ui/MachineIcon';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { OperatorChip } from '../../components/ui/OperatorChip';
import { HealthRing } from '../../components/ui/HealthRing';
import { KpiTile } from '../../components/ui/KpiTile';
import { OeeGauge } from '../../components/charts/OeeGauge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { DataTable, DataTableColumn } from '../../components/ui/DataTable';
import { Drawer } from '../../components/ui/Drawer';
import { ChartTooltip } from '../../components/charts/ChartTooltip';

const DOWNTIME_REASONS: DowntimeReason[] = [
  'Tool change',
  'No manpower',
  'Maintenance',
  'Setting',
  'Power failure',
  'Material shortage',
];

const REJECTION_REASONS: RejectionReason[] = [
  'Surface finish',
  'Dimension out of spec',
  'Burr / Edge defect',
  'Thermal crack',
  'Short shot / Flash',
];

export const MachineDashboard: React.FC = () => {
  const { machineId } = useParams<{ machineId: string }>();
  const navigate = useNavigate();

  const machines = useAppStore((s) => s.machines);
  const shift = useAppStore((s) => s.shift);
  const approvalEntries = useAppStore((s) => s.approvalEntries);
  const submitOperatorEntry = useAppStore((s) => s.submitOperatorEntry);
  const togglePmTask = useAppStore((s) => s.togglePmTask);

  const machine = useMemo(
    () => machines.find((m) => m.id === machineId) ?? machines[0],
    [machines, machineId]
  );

  const zoneSiblings = useMemo(
    () => filterMachinesByZone(machines, machine.zoneId),
    [machines, machine.zoneId]
  );
  const currentIdx = zoneSiblings.findIndex((m) => m.id === machine.id);
  const prevMachine =
    zoneSiblings.length > 1
      ? zoneSiblings[(currentIdx - 1 + zoneSiblings.length) % zoneSiblings.length]
      : null;
  const nextMachine =
    zoneSiblings.length > 1
      ? zoneSiblings[(currentIdx + 1) % zoneSiblings.length]
      : null;

  // Forms state
  const [dtReason, setDtReason] = useState<DowntimeReason>('Tool change');
  const [dtMinutes, setDtMinutes] = useState<string>('15');
  const [dtRemarks, setDtRemarks] = useState<string>('');
  const [dtError, setDtError] = useState<string>('');

  const [rejReason, setRejReason] = useState<RejectionReason>('Surface finish');
  const [rejQty, setRejQty] = useState<string>('1');
  const [rejRemarks, setRejRemarks] = useState<string>('');
  const [rejError, setRejError] = useState<string>('');

  const [activeDoc, setActiveDoc] = useState<MachineDoc | null>(null);

  const machineEntries = useMemo(
    () => approvalEntries.filter((e) => e.machineId === machine.id),
    [approvalEntries, machine.id]
  );

  const shiftAvgPerHour = Math.round((machine.actualOutput / 8) * 10) / 10;
  const rejectionPct =
    machine.actualOutput > 0
      ? Math.round((machine.rejectionCount / machine.actualOutput) * 1000) / 10
      : 0;

  const handleDowntimeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Number(dtMinutes);
    if (!Number.isFinite(mins) || mins <= 0 || mins > 480) {
      setDtError('Enter valid downtime minutes between 1 and 480.');
      return;
    }
    setDtError('');
    submitOperatorEntry({
      entryType: 'downtime',
      machineId: machine.id,
      reason: dtReason,
      value: Math.round(mins),
      remarks: dtRemarks,
    });
    setDtRemarks('');
  };

  const handleRejectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(rejQty);
    if (!Number.isFinite(qty) || qty <= 0 || qty > 500) {
      setRejError('Enter valid rejection quantity between 1 and 500.');
      return;
    }
    setRejError('');
    submitOperatorEntry({
      entryType: 'rejection',
      machineId: machine.id,
      reason: rejReason,
      value: Math.round(qty),
      remarks: rejRemarks,
    });
    setRejRemarks('');
  };

  const nextPartsColumns: DataTableColumn<NextPart>[] = [
    {
      key: 'orderNo',
      header: 'Order No',
      render: (r) => <span className="mono-num font-semibold text-[var(--brand-bright)]">{r.orderNo}</span>,
    },
    {
      key: 'itemCode',
      header: 'Item Code',
      render: (r) => <span className="mono-num font-medium">{r.itemCode}</span>,
    },
    {
      key: 'itemName',
      header: 'Item Name',
      render: (r) => <span className="font-medium text-[var(--text-primary)]">{r.itemName}</span>,
    },
    {
      key: 'planQty',
      header: 'Plan Qty',
      align: 'right',
      render: (r) => <span className="mono-num font-bold">{r.planQty} pcs</span>,
    },
    {
      key: 'startDate',
      header: 'Start Date',
      render: (r) => <span className="mono-num text-xs text-[var(--text-muted)]">{r.startDate}</span>,
    },
    {
      key: 'fixtureNo',
      header: 'Fixture No',
      render: (r) => <span className="mono-num text-xs">{r.fixtureNo}</span>,
    },
    {
      key: 'programName',
      header: 'Program Name',
      render: (r) => (
        <span className="mono-num rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 text-xs">
          {r.programName}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header Card with Prev/Next Machine Navigation */}
      <GlassCard className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-4">
          <MachineIcon type={machine.type} status={machine.status} size="lg" />
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {machine.name}
              </h1>
              <StatusBadge status={machine.status} pulse={machine.status === 'downtime'} />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface-subtle)] px-2 py-1 font-medium">
                <Package className="h-3.5 w-3.5 text-[var(--brand-bright)]" strokeWidth={1.75} />
                <strong className="mono-num">{machine.currentPart.partNo}</strong> — {machine.currentPart.partName}
              </span>
              <span className="mono-num rounded-lg border border-[var(--border)] px-2 py-1 text-[11px] text-[var(--text-muted)]">
                PGM: {machine.currentPart.programName}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <OperatorChip name={machine.operator} role="Operator" shift={shift} compact />
              <OperatorChip name={machine.supervisor} role="Supervisor" compact />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 lg:justify-end">
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Machine Health
              </div>
              <div className="mono-num text-xs text-[var(--text-secondary)]">
                Temp {machine.temperatureC}°C • Load {machine.spindleLoadPct}%
              </div>
            </div>
            <HealthRing score={machine.healthScore} size={68} strokeWidth={6} sublabel="SCORE" />
          </div>

          {/* Prev/Next same-zone machine arrows */}
          {prevMachine && nextMachine && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => navigate(`/machine/${prevMachine.id}`)}
                title={`Previous: ${prevMachine.name}`}
                aria-label={`Previous machine in ${machine.zoneName}: ${prevMachine.name}`}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand)]"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
                <span className="hidden sm:inline">{prevMachine.code}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate(`/machine/${nextMachine.id}`)}
                title={`Next: ${nextMachine.name}`}
                aria-label={`Next machine in ${machine.zoneName}: ${nextMachine.name}`}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand)]"
              >
                <span className="hidden sm:inline">{nextMachine.code}</span>
                <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          )}
        </div>
      </GlassCard>

      {/* Big Touch-Friendly KPI Tiles (6 tiles) */}
      <section className="flex gap-3 overflow-x-auto pb-1 snap-x snap-mandatory no-scrollbar sm:grid sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 sm:overflow-visible">
        <div className="snap-start shrink-0 sm:shrink">
          <KpiTile
            title="Shift Average"
            value={shiftAvgPerHour}
            decimals={1}
            suffix=" /hr"
            subtext={`Target: ${machine.targetPerHour}/hr`}
            icon={TrendingUp}
            accentColor="#14b8a6"
          />
        </div>
        <div className="snap-start shrink-0 sm:shrink">
          <KpiTile
            title="PF % (Perf)"
            value={machine.performance}
            decimals={1}
            suffix="%"
            subtext={`${machine.actualOutput}/${machine.plannedOutput} pcs`}
            icon={Gauge}
            accentColor="#38bdf8"
          />
        </div>
        <div className="snap-start shrink-0 sm:shrink">
          <KpiTile
            title="UF % (Avail)"
            value={machine.availability}
            decimals={1}
            suffix="%"
            subtext={`${machine.actualRunMinutes}/${machine.plannedMinutes} min`}
            icon={Clock}
            accentColor="#22c55e"
          />
        </div>
        <div className="snap-start shrink-0 sm:shrink">
          <KpiTile
            title="QF % (Quality)"
            value={machine.quality}
            decimals={1}
            suffix="%"
            subtext="First-pass yield"
            icon={CheckSquare}
            accentColor="#10b981"
          />
        </div>
        <div className="snap-start shrink-0 sm:shrink">
          <KpiTile
            title="Rejection %"
            value={rejectionPct}
            decimals={1}
            suffix="%"
            subtext={`${machine.rejectionCount} rejected pcs`}
            icon={AlertOctagon}
            accentColor="#f59e0b"
          />
        </div>
        <div className="snap-start shrink-0 sm:shrink">
          <KpiTile
            title="Down Time"
            value={machine.downtimeMinutes}
            suffix=" min"
            subtext="Shift accumulated"
            icon={Clock}
            accentColor="#ef4444"
          />
        </div>
      </section>

      {/* OEE Gauge + PF/AF Factor Bars + Target vs Actual Hourly Chart */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <GlassCard className="lg:col-span-4 space-y-4">
          <OeeGauge
            oee={machine.oee}
            availability={machine.availability}
            performance={machine.performance}
            quality={machine.quality}
            title="Machine OEE Breakdown"
            compact
          />

          <div className="space-y-2.5 border-t border-[var(--border)] pt-3">
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium text-[var(--text-secondary)]">
                  Performance Factor (Output)
                </span>
                <span className="mono-num font-bold text-[var(--text-primary)]">
                  {machine.actualOutput} / {machine.plannedOutput} pcs
                </span>
              </div>
              <ProgressBar
                value={machine.actualOutput}
                max={machine.plannedOutput}
                color="#38bdf8"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium text-[var(--text-secondary)]">
                  Availability Factor (Runtime)
                </span>
                <span className="mono-num font-bold text-[var(--text-primary)]">
                  {machine.actualRunMinutes} / {machine.plannedMinutes} min
                </span>
              </div>
              <ProgressBar
                value={machine.actualRunMinutes}
                max={machine.plannedMinutes}
                color="#14b8a6"
              />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-8 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Target vs Actual (Hourly Output)
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Green bars meet or exceed hourly target ({machine.targetPerHour} pcs/hr); amber bars indicate shortfall
              </p>
            </div>
            <span className="mono-num rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1 text-xs font-semibold">
              Cycle Time: {machine.currentPart.cycleTimeSec}s
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={machine.hourlyOutput} margin={{ top: 12, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                <XAxis dataKey="hour" tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} />
                <Tooltip content={<ChartTooltip unitMap={{ actual: 'pcs', planned: 'pcs' }} />} />
                <ReferenceLine
                  y={machine.targetPerHour}
                  stroke="#38bdf8"
                  strokeDasharray="4 4"
                  label={{
                    value: `Target (${machine.targetPerHour})`,
                    position: 'insideTopRight',
                    fill: '#38bdf8',
                    fontSize: 11,
                  }}
                />
                <Bar dataKey="actual" name="Actual" radius={[6, 6, 0, 0]} maxBarSize={36}>
                  {machine.hourlyOutput.map((slot, idx) => (
                    <Cell
                      key={slot.hour + idx}
                      fill={slot.actual >= machine.targetPerHour ? '#22c55e' : '#f59e0b'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* IoT Docs Quick Links */}
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
            <span className="text-xs font-semibold text-[var(--text-muted)] mr-1">
              IoT Work Instructions:
            </span>
            {machine.docs.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => setActiveDoc(doc)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand)] hover:text-[var(--brand-bright)]"
              >
                <FileText className="h-3.5 w-3.5 text-[var(--brand-bright)]" strokeWidth={1.75} />
                {doc.code}
              </button>
            ))}
          </div>
        </GlassCard>
      </section>

      {/* Operator Forms (Downtime + Rejection) & PM Checklist */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Downtime Entry Form */}
        <GlassCard className="lg:col-span-4 space-y-3">
          <div className="flex items-center gap-2">
            <PlusCircle className="h-4 w-4 text-red-400" strokeWidth={1.75} />
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Log Downtime Entry
            </h2>
          </div>
          <form onSubmit={handleDowntimeSubmit} className="space-y-3 text-xs">
            <div>
              <label htmlFor="dt-reason" className="mb-1 block font-semibold text-[var(--text-secondary)]">
                Reason
              </label>
              <select
                id="dt-reason"
                value={dtReason}
                onChange={(e) => setDtReason(e.target.value as DowntimeReason)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-sm text-[var(--text-primary)]"
              >
                {DOWNTIME_REASONS.map((r) => (
                  <option key={r} value={r} className="bg-slate-900 text-white">
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="dt-min" className="mb-1 block font-semibold text-[var(--text-secondary)]">
                Duration (Minutes)
              </label>
              <input
                id="dt-min"
                type="number"
                min={1}
                max={480}
                value={dtMinutes}
                onChange={(e) => setDtMinutes(e.target.value)}
                className="mono-num min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-sm text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label htmlFor="dt-remarks" className="mb-1 block font-semibold text-[var(--text-secondary)]">
                Remarks
              </label>
              <textarea
                id="dt-remarks"
                rows={2}
                value={dtRemarks}
                onChange={(e) => setDtRemarks(e.target.value)}
                placeholder="Optional root-cause note for supervisor..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>
            {dtError && <p className="text-xs font-semibold text-red-600 dark:text-red-400">{dtError}</p>}
            <button
              type="submit"
              className="min-h-[44px] w-full rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-500"
            >
              Submit Downtime for Approval
            </button>
          </form>
        </GlassCard>

        {/* Rejection Entry Form */}
        <GlassCard className="lg:col-span-4 space-y-3">
          <div className="flex items-center gap-2">
            <AlertOctagon className="h-4 w-4 text-amber-400" strokeWidth={1.75} />
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Log Rejection Entry
            </h2>
          </div>
          <form onSubmit={handleRejectionSubmit} className="space-y-3 text-xs">
            <div>
              <label htmlFor="rej-reason" className="mb-1 block font-semibold text-[var(--text-secondary)]">
                Defect Reason
              </label>
              <select
                id="rej-reason"
                value={rejReason}
                onChange={(e) => setRejReason(e.target.value as RejectionReason)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-sm text-[var(--text-primary)]"
              >
                {REJECTION_REASONS.map((r) => (
                  <option key={r} value={r} className="bg-slate-900 text-white">
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="rej-qty" className="mb-1 block font-semibold text-[var(--text-secondary)]">
                Rejected Quantity (pcs)
              </label>
              <input
                id="rej-qty"
                type="number"
                min={1}
                max={500}
                value={rejQty}
                onChange={(e) => setRejQty(e.target.value)}
                className="mono-num min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-sm text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label htmlFor="rej-remarks" className="mb-1 block font-semibold text-[var(--text-secondary)]">
                Remarks
              </label>
              <textarea
                id="rej-remarks"
                rows={2}
                value={rejRemarks}
                onChange={(e) => setRejRemarks(e.target.value)}
                placeholder="Gauge reading or defect location..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>
            {rejError && <p className="text-xs font-semibold text-red-600 dark:text-red-400">{rejError}</p>}
            <button
              type="submit"
              className="min-h-[44px] w-full rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-amber-500"
            >
              Submit Rejection for Approval
            </button>
          </form>
        </GlassCard>

        {/* PM Checklist */}
        <GlassCard className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-[var(--brand-bright)]" strokeWidth={1.75} />
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Preventive Maintenance
              </h2>
            </div>
            <span className="mono-num text-xs text-[var(--text-muted)]">
              {machine.pmTasks.filter((t) => t.status === 'done').length}/{machine.pmTasks.length} Done
            </span>
          </div>

          <div className="space-y-2.5">
            {machine.pmTasks.map((task) => {
              const isDone = task.status === 'done';
              const isOverdue = task.status === 'overdue';
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => togglePmTask(machine.id, task.id)}
                  className={[
                    'flex min-h-[54px] w-full items-start gap-3 rounded-xl border p-3 text-left transition',
                    isOverdue
                      ? 'border-red-500/45 bg-red-500/10'
                      : isDone
                      ? 'border-emerald-500/35 bg-emerald-500/10'
                      : 'border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--brand)]',
                  ].join(' ')}
                >
                  {isDone ? (
                    <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" strokeWidth={1.75} />
                  ) : (
                    <Square className="mt-0.5 h-5 w-5 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
                  )}
                  <div className="min-w-0 flex-1">
                    <p
                      className={[
                        'text-xs font-semibold',
                        isDone ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]',
                      ].join(' ')}
                    >
                      {task.task}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px]">
                      <span className="mono-num text-[var(--text-muted)]">Due: {task.dueDate}</span>
                      <span className="text-[var(--text-muted)]">• {task.frequency}</span>
                      {isOverdue && (
                        <span className="rounded bg-red-500/20 px-1.5 py-0.5 font-bold uppercase text-red-700 dark:text-red-400">
                          Overdue
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </GlassCard>
      </section>

      {/* Recent Machine Entries + Next Part Production Plan Table */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <GlassCard className="xl:col-span-4 space-y-3">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Recent Logged Entries
          </h2>
          {machineEntries.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--text-muted)]">
              No downtime or rejection entries logged yet for {machine.code}.
            </p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {machineEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[var(--text-primary)]">
                      {entry.entryType === 'downtime' ? 'Downtime' : 'Rejection'}: {entry.reason}
                    </span>
                    <span
                      className={[
                        'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase',
                        entry.status === 'approved'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                          : entry.status === 'rejected'
                          ? 'bg-red-500/15 text-red-700 dark:text-red-400'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
                      ].join(' ')}
                    >
                      {entry.status}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span className="mono-num font-semibold text-[var(--text-secondary)]">
                      {entry.value} {entry.unit}
                    </span>
                    <span>{entry.timestamp}</span>
                  </div>
                  {entry.remarks && (
                    <p className="mt-1 text-[11px] text-[var(--text-muted)]">{entry.remarks}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard className="xl:col-span-8 space-y-3">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Production Plan — Next Part to be Loaded
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Scheduled work orders queued for {machine.name}
            </p>
          </div>
          <DataTable
            data={machine.nextParts}
            columns={nextPartsColumns}
            keyExtractor={(r) => r.orderNo}
          />
        </GlassCard>
      </section>

      {/* IoT Docs Side Drawer */}
      <Drawer
        open={Boolean(activeDoc)}
        onClose={() => setActiveDoc(null)}
        title={activeDoc ? `${activeDoc.code} — ${activeDoc.title}` : ''}
        subtitle={activeDoc ? `${activeDoc.revision} • Updated ${activeDoc.updatedAt}` : ''}
      >
        {activeDoc && (
          <div className="space-y-4 text-xs text-[var(--text-secondary)]">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--brand-bright)]">
                Controlled Document Summary
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-primary)]">
                {activeDoc.summary}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 space-y-2">
              <div className="font-bold text-[var(--text-primary)]">
                Shopfloor Parameter Snapshot ({machine.code})
              </div>
              <div className="grid grid-cols-2 gap-2 mono-num">
                <div className="rounded-lg bg-[var(--surface)] p-2.5">
                  <span className="block text-[10px] text-[var(--text-muted)]">Part Number</span>
                  <strong className="text-[var(--text-primary)]">{machine.currentPart.partNo}</strong>
                </div>
                <div className="rounded-lg bg-[var(--surface)] p-2.5">
                  <span className="block text-[10px] text-[var(--text-muted)]">NC Program</span>
                  <strong className="text-[var(--text-primary)]">{machine.currentPart.programName}</strong>
                </div>
                <div className="rounded-lg bg-[var(--surface)] p-2.5">
                  <span className="block text-[10px] text-[var(--text-muted)]">Nominal Cycle</span>
                  <strong className="text-[var(--text-primary)]">{machine.currentPart.cycleTimeSec} sec</strong>
                </div>
                <div className="rounded-lg bg-[var(--surface)] p-2.5">
                  <span className="block text-[10px] text-[var(--text-muted)]">Target Output</span>
                  <strong className="text-[var(--text-primary)]">{machine.targetPerHour} pcs/hr</strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
