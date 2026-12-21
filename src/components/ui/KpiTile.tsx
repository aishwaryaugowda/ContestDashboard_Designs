import React from 'react';
import { ArrowDownRight, ArrowUpRight, LucideIcon } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { CountUpNumber } from './CountUpNumber';

interface KpiTileProps {
  title: string;
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  subtext?: string;
  trendPct?: number;
  trendInverse?: boolean; // true when lower is better (e.g. Downtime, Rejection)
  icon: LucideIcon;
  accentColor?: string;
  rightSlot?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export const KpiTile: React.FC<KpiTileProps> = ({
  title,
  value,
  decimals = 0,
  suffix = '',
  prefix = '',
  subtext,
  trendPct,
  trendInverse = false,
  icon: Icon,
  accentColor = 'var(--brand-light)',
  rightSlot,
  onClick,
  className = '',
}) => {
  const isPositiveTrend = trendPct !== undefined ? trendPct >= 0 : true;
  const isGood = trendInverse ? !isPositiveTrend : isPositiveTrend;

  return (
    <GlassCard
      interactive={Boolean(onClick)}
      onClick={onClick}
      className={`flex flex-col justify-between gap-2.5 min-w-[210px] sm:min-w-0 ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--border)]"
            style={{ backgroundColor: `${accentColor}1a`, color: accentColor }}
          >
            <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <span className="truncate text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {title}
          </span>
        </div>
        {trendPct !== undefined && (
          <span
            className={[
              'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums',
              isGood
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                : 'bg-red-500/15 text-red-700 dark:text-red-400',
            ].join(' ')}
            title="vs yesterday"
          >
            {isPositiveTrend ? (
              <ArrowUpRight className="h-3 w-3" strokeWidth={2} />
            ) : (
              <ArrowDownRight className="h-3 w-3" strokeWidth={2} />
            )}
            {Math.abs(trendPct).toFixed(1)}%
          </span>
        )}
      </div>

      <div className="flex items-end justify-between gap-2">
        <div className="min-w-0">
          <div className="kpi-value text-2xl sm:text-[1.7rem] font-bold leading-none text-[var(--text-primary)]">
            <CountUpNumber
              value={value}
              decimals={decimals}
              prefix={prefix}
              suffix={suffix}
            />
          </div>
          {subtext && (
            <p className="mt-1.5 truncate text-xs text-[var(--text-muted)]">{subtext}</p>
          )}
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </GlassCard>
  );
};
