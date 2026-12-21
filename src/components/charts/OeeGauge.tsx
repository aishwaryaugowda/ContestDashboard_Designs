import React from 'react';
import { motion } from 'framer-motion';
import { HealthRing } from '../ui/HealthRing';
import { CountUpNumber } from '../ui/CountUpNumber';
import { getHealthColor } from '../../utils/oee';

interface OeeGaugeProps {
  oee: number;
  availability: number;
  performance: number;
  quality: number;
  title?: string;
  compact?: boolean;
}

export const OeeGauge: React.FC<OeeGaugeProps> = ({
  oee,
  availability,
  performance,
  quality,
  title = 'Overall Equipment Effectiveness',
  compact = false,
}) => {
  const clamped = Math.max(0, Math.min(100, oee));
  // Semi-circle gauge from -90 deg (left) to +90 deg (right)
  const needleAngle = -90 + (clamped / 100) * 180;
  const color = getHealthColor(clamped);

  const cx = 120;
  const cy = 112;
  const r = 84;
  const arcLen = Math.PI * r;
  const dashOffset = arcLen * (1 - clamped / 100);

  return (
    <div className="flex flex-col items-center">
      {title && (
        <div className="mb-1 flex w-full items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
          <span>{title}</span>
          <span className="mono-num rounded-md bg-[var(--brand-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--brand-bright)]">
            A × P × Q
          </span>
        </div>
      )}

      <div className="relative w-full max-w-[260px]">
        <svg viewBox="0 0 240 136" className="w-full overflow-visible" aria-label={`OEE ${clamped}%`}>
          <defs>
            <linearGradient id="oeeArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="55%" stopColor="#f59e0b" />
              <stop offset="82%" stopColor="#14b8a6" />
              <stop offset="100%" stopColor="#22c55e" />
            </linearGradient>
          </defs>

          {/* Background track */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke="var(--ring-track)"
            strokeWidth="15"
            strokeLinecap="round"
          />

          {/* Active arc */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke="url(#oeeArcGrad)"
            strokeWidth="15"
            strokeLinecap="round"
            strokeDasharray={arcLen}
            strokeDashoffset={dashOffset}
            style={{
              transition: 'stroke-dashoffset 0.75s cubic-bezier(0.22, 1, 0.36, 1)',
              filter: `drop-shadow(0 0 8px ${color}44)`,
            }}
          />

          {/* Scale ticks */}
          {[0, 25, 50, 75, 100].map((tick) => {
            const rad = ((-180 + (tick / 100) * 180) * Math.PI) / 180;
            const tx = cx + (r + 16) * Math.cos(rad);
            const ty = cy + (r + 16) * Math.sin(rad);
            return (
              <text
                key={tick}
                x={tx}
                y={ty}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="9"
                fill="var(--text-muted)"
                className="mono-num"
              >
                {tick}
              </text>
            );
          })}

          {/* Animated Needle */}
          <motion.g
            initial={{ rotate: -90 }}
            animate={{ rotate: needleAngle }}
            transition={{ type: 'spring', stiffness: 90, damping: 16 }}
            style={{ transformOrigin: `${cx}px ${cy}px` }}
          >
            <polygon
              points={`${cx - 3.5},${cy} ${cx + 3.5},${cy} ${cx},${cy - r + 10}`}
              fill={color}
            />
            <circle cx={cx} cy={cy} r="7.5" fill="var(--surface-elevated)" stroke={color} strokeWidth="3" />
          </motion.g>
        </svg>

        <div className="-mt-3 text-center">
          <div className="kpi-value text-3xl font-bold leading-none text-[var(--text-primary)]">
            <CountUpNumber value={clamped} decimals={1} suffix="%" />
          </div>
          <div className="mt-1 text-[11px] font-medium text-[var(--text-muted)]">
            Target Benchmark: 85.0%
          </div>
        </div>
      </div>

      {/* Three linked A / P / Q mini-rings */}
      <div
        className={[
          'mt-4 grid w-full grid-cols-3 gap-2 border-t border-[var(--border)] pt-3.5',
          compact ? 'pt-2.5' : '',
        ].join(' ')}
      >
        {[
          { label: 'Availability', short: 'AVAIL', val: availability, color: '#14b8a6' },
          { label: 'Performance', short: 'PERF', val: performance, color: '#38bdf8' },
          { label: 'Quality', short: 'QUAL', val: quality, color: '#22c55e' },
        ].map((item) => (
          <div
            key={item.label}
            className="flex flex-col items-center rounded-xl bg-[var(--surface-subtle)] px-2 py-2 text-center"
          >
            <HealthRing
              score={item.val}
              size={50}
              strokeWidth={5}
              colorOverride={item.color}
              sublabel="%"
            />
            <span className="mt-1.5 text-[11px] font-semibold text-[var(--text-secondary)]">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
