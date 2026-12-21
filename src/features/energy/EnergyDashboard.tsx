import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cpu, Flame, IndianRupee, Lightbulb, Zap } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppStore } from '../../store/useAppStore';
import {
  ENERGY_HEATMAP_DAYS,
  ENERGY_HEATMAP_MATRIX,
  ENERGY_HEATMAP_SLOTS,
  PLANT_INFO,
  ZONES,
} from '../../data/mockData';
import { aggregateMachines, filterMachinesByZone } from '../../utils/oee';
import { TRANSLATIONS } from '../../utils/i18n';
import { KpiTile } from '../../components/ui/KpiTile';
import { GlassCard } from '../../components/ui/GlassCard';
import { ChartTooltip } from '../../components/charts/ChartTooltip';

export const EnergyDashboard: React.FC = () => {
  const navigate = useNavigate();
  const machines = useAppStore((s) => s.machines);
  const language = useAppStore((s) => s.language);
  const labels = TRANSLATIONS[language];

  const [hoveredCell, setHoveredCell] = useState<{
    day: string;
    slot: string;
    kw: number;
  } | null>(null);

  const plantAgg = useMemo(() => aggregateMachines(machines), [machines]);
  const estimatedCost = Math.round(plantAgg.energyKWh * PLANT_INFO.tariffPerKWh);
  const energyPerPart =
    plantAgg.actualOutput > 0
      ? Math.round((plantAgg.energyKWh / plantAgg.actualOutput) * 100) / 100
      : 0;
  const peakDemandKw = 795;

  const zoneEnergyComparison = useMemo(
    () =>
      ZONES.map((z) => {
        const zm = filterMachinesByZone(machines, z.id);
        const agg = aggregateMachines(zm);
        return {
          zoneId: z.id,
          name: z.shortName,
          actualKWh: agg.energyKWh,
          targetKWh: z.targetKWh,
        };
      }),
    [machines]
  );

  const getHeatColor = (kw: number): string => {
    if (kw >= 740) return 'rgba(239, 68, 68, 0.85)';
    if (kw >= 640) return 'rgba(245, 158, 11, 0.8)';
    if (kw >= 480) return 'rgba(20, 184, 166, 0.72)';
    return 'rgba(0, 125, 121, 0.35)';
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          {labels.energyTitle}
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-muted)]">
          Real-time shopfloor kWh intensity, peak demand heatmap & tariff optimization
        </p>
      </div>

      {/* KPI Row */}
      <section className="flex gap-3 overflow-x-auto pb-1 snap-x snap-mandatory no-scrollbar sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible">
        <div className="snap-start shrink-0 sm:shrink">
          <KpiTile
            title="Total Energy"
            value={plantAgg.energyKWh}
            suffix=" kWh"
            trendPct={-2.1}
            trendInverse
            subtext="Current shift draw"
            icon={Zap}
            accentColor="#14b8a6"
          />
        </div>
        <div className="snap-start shrink-0 sm:shrink">
          <KpiTile
            title="Cost Estimate"
            value={estimatedCost}
            prefix="₹"
            trendPct={-2.1}
            trendInverse
            subtext={`@ ₹${PLANT_INFO.tariffPerKWh}/kWh tariff`}
            icon={IndianRupee}
            accentColor="#38bdf8"
          />
        </div>
        <div className="snap-start shrink-0 sm:shrink">
          <KpiTile
            title="Energy / Part"
            value={energyPerPart}
            decimals={2}
            suffix=" kWh"
            trendPct={-3.8}
            trendInverse
            subtext={`Across ${plantAgg.actualOutput} parts`}
            icon={Cpu}
            accentColor="#22c55e"
          />
        </div>
        <div className="snap-start shrink-0 sm:shrink">
          <KpiTile
            title="Peak Demand"
            value={peakDemandKw}
            suffix=" kW"
            trendPct={1.4}
            trendInverse
            subtext="Thu 12:00–16:00 window"
            icon={Flame}
            accentColor="#f59e0b"
          />
        </div>
      </section>

      {/* Zone Comparison + Peak Hour Heatmap */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <GlassCard className="lg:col-span-6 space-y-3">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Zone Energy Comparison (Actual vs Target kWh)
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Click any zone bar to inspect cell-level energy draw
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={zoneEnergyComparison} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--chart-axis)', fontSize: 11 }} />
                <Tooltip content={<ChartTooltip unitMap={{ actualKWh: 'kWh', targetKWh: 'kWh' }} />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar
                  dataKey="actualKWh"
                  name="Actual kWh"
                  fill="#14b8a6"
                  radius={[6, 6, 0, 0]}
                  className="cursor-pointer"
                  onClick={(entry: { zoneId?: string; payload?: { zoneId?: string } }) => {
                    const zId = entry?.zoneId ?? entry?.payload?.zoneId;
                    if (zId) navigate(`/zone/${zId}`);
                  }}
                />
                <Bar dataKey="targetKWh" name="Budget Target kWh" fill="#38bdf8" fillOpacity={0.55} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Peak-Hour Heatmap */}
        <GlassCard className="lg:col-span-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Peak-Hour Demand Heatmap (kW)
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {hoveredCell
                  ? `${hoveredCell.day} (${hoveredCell.slot}): ${hoveredCell.kw} kW demand`
                  : 'Hover or tap any cell to inspect 4-hour average load'}
              </p>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-[#007d79]/50" />Low</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-teal-500/80" />Med</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-amber-500/85" />High</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-red-500/85" />Peak</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[420px] space-y-1.5">
              <div className="grid grid-cols-[48px_repeat(6,1fr)] gap-1.5 text-center text-[10px] font-semibold text-[var(--text-muted)]">
                <div />
                {ENERGY_HEATMAP_SLOTS.map((slot) => (
                  <div key={slot}>{slot}</div>
                ))}
              </div>
              {ENERGY_HEATMAP_DAYS.map((day, dIdx) => (
                <div key={day} className="grid grid-cols-[48px_repeat(6,1fr)] items-center gap-1.5">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">{day}</span>
                  {ENERGY_HEATMAP_MATRIX[dIdx].map((kw, sIdx) => (
                    <button
                      key={`${day}-${sIdx}`}
                      type="button"
                      onMouseEnter={() =>
                        setHoveredCell({ day, slot: ENERGY_HEATMAP_SLOTS[sIdx], kw })
                      }
                      onFocus={() =>
                        setHoveredCell({ day, slot: ENERGY_HEATMAP_SLOTS[sIdx], kw })
                      }
                      className="mono-num flex h-9 items-center justify-center rounded-lg text-[11px] font-bold text-white transition hover:scale-[1.04]"
                      style={{ backgroundColor: getHeatColor(kw) }}
                      title={`${day} ${ENERGY_HEATMAP_SLOTS[sIdx]}: ${kw} kW`}
                    >
                      {kw}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </GlassCard>
      </section>

      {/* Savings Insight Card */}
      <GlassCard className="border-[var(--brand)]/40">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-bright)]">
              <Lightbulb className="h-6 w-6" strokeWidth={1.75} />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                AI Energy Savings Insights — Estimated ₹42,800 / month Potential
              </h2>
              <ul className="space-y-1 text-xs text-[var(--text-secondary)] list-disc list-inside">
                <li>
                  <strong>Shift Induction Hardening (IH-01) batch pre-heat</strong> from 12:00–16:00 peak tariff to off-peak 22:00–05:00 window (est. −9% demand surcharge).
                </li>
                <li>
                  <strong>Enable auto-sleep on Idle hydraulic pumps</strong> for Worm Grinding Machine E & Milling Machine E when idle &gt; 10 min (saves ~38 kWh/shift).
                </li>
                <li>
                  <strong>PA Molding B</strong> thermal barrel stabilization during material starvation wasted 18 kWh — link hopper level alarm to heater setback.
                </li>
              </ul>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/zone/induction')}
            className="min-h-[44px] shrink-0 rounded-xl bg-[var(--brand)] px-4 py-2 text-xs font-bold text-white hover:opacity-90"
          >
            Inspect Induction Zone
          </button>
        </div>
      </GlassCard>
    </div>
  );
};
