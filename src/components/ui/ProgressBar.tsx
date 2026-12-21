import React from 'react';

interface ProgressBarProps {
  value: number;
  max?: number;
  color?: string;
  heightClass?: string;
  label?: string;
  showValue?: boolean;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  color = 'var(--brand-light)',
  heightClass = 'h-2',
  label,
  showValue = false,
  className = '',
}) => {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;

  return (
    <div className={`w-full ${className}`}>
      {(label || showValue) && (
        <div className="mb-1 flex items-center justify-between text-xs">
          {label && <span className="text-[var(--text-secondary)] font-medium">{label}</span>}
          {showValue && (
            <span className="mono-num font-semibold text-[var(--text-primary)]">
              {Math.round(pct * 10) / 10}%
            </span>
          )}
        </div>
      )}
      <div
        className={`w-full overflow-hidden rounded-full bg-[var(--ring-track)] ${heightClass}`}
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
};
