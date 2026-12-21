import React from 'react';
import { Activity, AlertOctagon, PauseCircle, WifiOff } from 'lucide-react';
import { MachineStatus } from '../../types';
import { STATUS_META } from '../../utils/status';

interface StatusBadgeProps {
  status: MachineStatus;
  compact?: boolean;
  pulse?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  compact = false,
  pulse = false,
  className = '',
}) => {
  const meta = STATUS_META[status];

  const Icon =
    status === 'running'
      ? Activity
      : status === 'idle'
      ? PauseCircle
      : status === 'downtime'
      ? AlertOctagon
      : WifiOff;

  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight whitespace-nowrap',
        meta.bgClass,
        meta.textClass,
        meta.borderClass,
        className,
      ].join(' ')}
    >
      <span className="relative flex h-2 w-2 items-center justify-center">
        {pulse && (status === 'downtime' || status === 'running') && (
          <span
            className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
            style={{ backgroundColor: meta.color }}
          />
        )}
        <span
          className="relative inline-flex h-2 w-2 rounded-full"
          style={{ backgroundColor: meta.color }}
        />
      </span>
      <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
};
