import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertOctagon,
  Clock,
  Gauge,
  HeartPulse,
  PackageCheck,
  Zap,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppStore } from '../../store/useAppStore';
import { PLANT_TREND_SERIES, ZONES } from '../../data/mockData';
import { aggregateMachines, filterMachinesByZone } from '../../utils/oee';
import { TRANSLATIONS } from '../../utils/i18n';
import { KpiTile } from '../../components/ui/KpiTile';
import { HealthRing } from '../../components/ui/HealthRing';
import { GlassCard } from '../../components/ui/GlassCard';
import { OeeGauge } from '../../components/charts/OeeGauge';
import { StatusDonut } from '../../components/charts/StatusDonut';
import { ChartTooltip } from '../../components/charts/ChartTooltip';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { PlantFloorMap } from './PlantFloorMap';

type TrendRange = 'shift' | 'day' | 'week';

export const PlantDashboard: React.FC = () => {
  const navigate = useNavigate();
  const machines = useAppStore((s) => s.machines);
  const shift = useAppStore((s) => s.shift);
  const language = useAppStore((s) => s.language);
  const [trendRange, setTrendRange] = useState<TrendRange>('shift');

  const labels = TRANSLATIONS[language];
  const plantAgg = useMemo(() => aggregateMachines(machines), [machines]);

  const zoneSummaries = useMemo(
    () =>
      ZONES.map((z) => {
        const zm = filterMachinesByZone(machines, z.id);
        return {
          zone: z,
          machines: zm,
          agg: aggregateMachines(zm),
        };
      }),
    [machines]
  );

  const energyByZone = useMemo(
    () =>
      zoneSummaries.map((zs) => ({
        name: zs.zone.shortName,
        zoneId: zs.zone.id,
        energyKWh: zs.agg.energyKWh,
        targetKWh: zs.zone.targetKWh,
      })),
    [zoneSummaries]
  );

  const topIssues = useMemo(
    () =>
      [...machines]
        .sort((a, b) => a.healthScore - b.healthScore)
        .slice(0, 5),
    [machines]
  );

  const productionPct =
    plantAgg.plannedOutput > 0
      ? Math.round((plantAgg.actualOutput / plantAgg.plannedOutput) * 100)
      : 0;

  const trendData = PLANT_TREND_SERIES[trendRange];

  return (
    <div className="space-y-5">
      {/* Page Title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {labels.plantTitle}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            {labels.plantSubtitle} • <span className="font-semibold text-[var(--brand-bright)]">{shift}</span>
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-medium text-[var(--text-secondary)]">
            Active Cells: <strong className="mono-num text-[var(--text-primary)]">{plantAgg.statusCounts.running}/{plantAgg.totalMachines}</strong>
          </span>
        </div>
      </div>

      {/* 6 KPI Tiles (snap-scroll row on mobile <640px) */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        aria-label="Key plant performance indicators"
        className="flex gap-3 overflow-x-auto pb-1 snap-x snap-mandatory no-scrollbar sm:grid sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 sm:overflow-visible"
      >
        <div className="snap-start shrink-0 sm:shrink">
          <KpiTile
            title="Plant Health"
            value={plantAgg.healthScore}
            suffix="%"
            trendPct={2.4}
            subtext="Band: Good (≥80)"
            icon={HeartPulse}
            accentColor="#22c55e"
            rightSlot={<HealthRing score={plantAgg.healthScore} size={46} strokeWidth={5} />}
          />
        </div>
        <div className="snap-start shrink-0 sm:shrink">
          <KpiTile
            title="Plant OEE"
            value={plantAgg.oee}
            decimals={1}
            suffix="%"
            trendPct={1.8}
            subtext={`A ${plantAgg.availability}% • P ${plantAgg.performance}%`}
            icon={Gauge}
            accentColor="#14b8a6"
          />
        </div>
        <div className="snap-start shrink-0 sm:shrink">
          <KpiTile
            title="Production"
            value={plantAgg.actualOutput}
            trendPct={3.1}
            subtext={`Plan: ${plantAgg.plannedOutput} pcs`}
            icon={PackageCheck}
            accentColor="#38bdf8"
            rightSlot={<HealthRing score={productionPct} size={46} strokeWidth={5} colorOverride="#38bdf8" sublabel="%" />}
          />
        </div>
        <div className="snap-start shrink-0 sm:shrink">
          <KpiTile
            title="Downtime"
            value={plantAgg.downtimeMinutes}
            suffix=" min"
            trendPct={-6.5}
            trendInverse
            subtext={`${plantAgg.statusCounts.downtime} machines down`}
            icon={Clock}
            accentColor="#ef4444"
            onClick={() => navigate('/alerts')}
          />
        </div>
        <div className="snap-start shrink-0 sm:shrink">
          <KpiTile
            title="Rejection"
            value={plantAgg.rejectionPct}
            decimals={1}
            suffix="%"
            trendPct={-0.4}
            trendInverse
            subtext={`${plantAgg.rejectionCount} scrap pcs`}
            icon={AlertOctagon}
            accentColor="#f59e0b"
          />
        </div>
        <div className="snap-start shrink-0 sm:shrink">
          <KpiTile
            title="Energy Load"
            value={plantAgg.energyKWh}
            suffix=" kWh"
            trendPct={-1.9}
            trendInverse
            subtext="Shift cumulative"
            icon={Zap}
            accentColor="#a855f7"
            onClick={() => navigate('/energy')}
          />
        </div>
      </motion.section>

      {/* Row 2: OEE Gauge + Production Trend + Status Donut */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <GlassCard className="lg:col-span-4">
          <OeeGauge
            oee={plantAgg.oee}
            availability={plantAgg.availability}
            performance={plantAgg.performance}
            quality={plantAgg.quality}
          />
        </GlassCard>

        <GlassCard className="lg:col-span-5 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Production Trend (Plan vs Actual)
              </h2>
              <p className="text-xs text-[var(--text-muted)]">Output pieces across selected horizon</p>
            </div>
            <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-0.5 text-xs">
              {(['shift', 'day', 'week'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setTrendRange(r)}
                  className={[
                    'rounded-lg px-2.5 py-1 font-semibold capitalize transition',
                    trendRange === r
                      ? 'bg-[var(--brand)] text-white'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                  ].join(' ')}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="actualAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="planAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                <XAxis dataKey="label" tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} />
                <Tooltip content={<ChartTooltip unitMap={{ planned: 'pcs', actual: 'pcs' }} />} />
                <Area
                  type="monotone"
                  dataKey="planned"
                  name="Plan"
                  stroke="#38bdf8"
                  strokeDasharray="4 4"
                  strokeWidth={2}
                  fill="url(#planAreaGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="actual"
                  name="Actual"
                  stroke="#14b8a6"
                  strokeWidth={2.5}
                  fill="url(#actualAreaGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-3 flex flex-col justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Machine Utilization
            </h2>
            <p className="text-xs text-[var(--text-muted)]">Real-time operational status</p>
          </div>
          <StatusDonut
            counts={plantAgg.statusCounts}
            onSelectStatus={() => navigate(`/zone/${ZONES[0].id}`)}
          />
        </GlassCard>
      </section>

      {/* Row 3: Downtime & Rejection Combo + Energy Consumption by Zone */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <GlassCard className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Downtime & Rejection Trend
              </h2>
              <p className="text-xs text-[var(--text-muted)]">Downtime (bars, min) vs Rejection rate (line, %)</p>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={trendData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                <XAxis dataKey="label" tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} />
                <YAxis yAxisId="left" tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} />
                <Tooltip content={<ChartTooltip unitMap={{ downtime: 'min', rejectionPct: '%' }} />} />
                <Bar yAxisId="left" dataKey="downtime" name="Downtime" fill="#ef4444" radius={[6, 6, 0, 0]} maxBarSize={30} />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="rejectionPct"
                  name="Rejection %"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: '#f59e0b' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Energy Consumption by Zone
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Shift Total: <strong className="mono-num text-[var(--brand-bright)]">{plantAgg.energyKWh} kWh</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/energy')}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--brand-bright)] hover:bg-[var(--surface-hover)]"
            >
              Energy Details
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={energyByZone} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} />
                <Tooltip content={<ChartTooltip unitMap={{ energyKWh: 'kWh', targetKWh: 'kWh' }} />} />
                <Bar
                  dataKey="energyKWh"
                  name="Actual kWh"
                  fill="#14b8a6"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                  className="cursor-pointer"
                  onClick={(entry: { zoneId?: string; payload?: { zoneId?: string } }) => {
                    const zId = entry?.zoneId ?? entry?.payload?.zoneId;
                    if (zId) navigate(`/zone/${zId}`);
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </section>

      {/* Row 4: Zone Health Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Zone Health Overview
          </h2>
          <span className="text-xs text-[var(--text-muted)]">Click any zone to open Supervisor Console</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {zoneSummaries.map(({ zone, agg }) => {
            const total = agg.totalMachines || 1;
            return (
              <GlassCard
                key={zone.id}
                interactive
                onClick={() => navigate(`/zone/${zone.id}`)}
                className="flex flex-col justify-between gap-3 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-[var(--text-primary)]">
                      {zone.name}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)] truncate">
                      Sup: {zone.supervisor}
                    </p>
                  </div>
                  <HealthRing score={agg.healthScore} size={48} strokeWidth={5} />
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">
                    OEE: <strong className="mono-num text-[var(--brand-bright)]">{agg.oee}%</strong>
                  </span>
                  <span className="mono-num font-semibold text-[var(--text-primary)]">
                    {agg.statusCounts.running}/{agg.totalMachines} Run
                  </span>
                </div>

                {/* Mini status strip */}
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-[var(--ring-track)]">
                  <div
                    style={{ width: `${(agg.statusCounts.running / total) * 100}%`, backgroundColor: '#22c55e' }}
                    title={`Running: ${agg.statusCounts.running}`}
                  />
                  <div
                    style={{ width: `${(agg.statusCounts.idle / total) * 100}%`, backgroundColor: '#f59e0b' }}
                    title={`Idle: ${agg.statusCounts.idle}`}
                  />
                  <div
                    style={{ width: `${(agg.statusCounts.downtime / total) * 100}%`, backgroundColor: '#ef4444' }}
                    title={`Downtime: ${agg.statusCounts.downtime}`}
                  />
                  <div
                    style={{ width: `${(agg.statusCounts.nodata / total) * 100}%`, backgroundColor: '#94a3b8' }}
                    title={`No Data: ${agg.statusCounts.nodata}`}
                  />
                </div>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* Row 5: Interactive SVG Floor Map + Top 5 Issues */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <PlantFloorMap machines={machines} />
        </div>

        <GlassCard className="xl:col-span-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" strokeWidth={1.75} />
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Top 5 Machine Issues
              </h2>
            </div>
            <span className="text-[11px] font-medium text-[var(--text-muted)]">Lowest Health</span>
          </div>

          <div className="space-y-2.5 flex-1">
            {topIssues.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => navigate(`/machine/${m.id}`)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3 text-left transition hover:border-[var(--brand)] hover:bg-[var(--surface-hover)]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-xs font-bold text-[var(--text-primary)]">
                      {m.name}
                    </span>
                    <StatusBadge status={m.status} compact />
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                    <span>{m.zoneName}</span>
                    <span>•</span>
                    <span className="mono-num">Down: {m.downtimeMinutes}m</span>
                    <span>•</span>
                    <span className="mono-num">OEE: {m.oee}%</span>
                  </div>
                </div>
                <HealthRing score={m.healthScore} size={42} strokeWidth={4} />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate('/alerts')}
            className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--brand-bright)] hover:bg-[var(--surface-hover)]"
          >
            <Activity className="h-4 w-4" strokeWidth={1.75} />
            Open Full Andon & Alerts Queue
          </button>
        </GlassCard>
      </section>
    </div>
  );
};
