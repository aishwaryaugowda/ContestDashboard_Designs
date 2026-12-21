import React from 'react';
import { getHealthColor } from '../../utils/oee';

interface HealthRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  colorOverride?: string;
  className?: string;
}

export const HealthRing: React.FC<HealthRingProps> = ({
  score,
  size = 64,
  strokeWidth = 6,
  label,
  sublabel,
  colorOverride,
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const color = colorOverride ?? getHealthColor(clamped);

  return (
    <div
      className={`relative inline-flex shrink-0 flex-col items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      aria-label={label ? `${label}: ${Math.round(clamped)}%` : `Health score ${Math.round(clamped)}%`}
    >
      <svg width={size} height={size} className="-rotate-90 transform">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--ring-track)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 0.65s cubic-bezier(0.22, 1, 0.36, 1), stroke 0.3s ease',
            filter: `drop-shadow(0 0 6px ${color}55)`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
        <span
          className="kpi-value font-bold text-[var(--text-primary)]"
          style={{ fontSize: size >= 76 ? '1.1rem' : size >= 56 ? '0.85rem' : '0.72rem' }}
        >
          {Math.round(clamped)}
        </span>
        {sublabel && (
          <span className="mt-0.5 text-[9px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
};
