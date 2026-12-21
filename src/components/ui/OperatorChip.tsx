import React from 'react';
import { HardHat, Clock } from 'lucide-react';
import { getInitials } from '../../utils/status';

interface OperatorChipProps {
  name: string;
  role: 'Operator' | 'Supervisor';
  shift?: string;
  compact?: boolean;
}

export const OperatorChip: React.FC<OperatorChipProps> = ({
  name,
  role,
  shift,
  compact = false,
}) => {
  const initials = getInitials(name);
  const isSupervisor = role === 'Supervisor';

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1">
      <span
        className={[
          'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white',
          isSupervisor ? 'bg-amber-600' : 'bg-[var(--brand)]',
        ].join(' ')}
      >
        {initials}
      </span>
      <div className="min-w-0 leading-tight">
        <div className="flex items-center gap-1 text-xs font-semibold text-[var(--text-primary)] truncate">
          <HardHat className="h-3 w-3 shrink-0 text-[var(--brand-light)]" strokeWidth={1.75} />
          <span className="truncate">{name}</span>
        </div>
        {!compact && (
          <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)]">
            <span>{role}</span>
            {shift && (
              <>
                <span>•</span>
                <span className="inline-flex items-center gap-0.5">
                  <Clock className="h-2.5 w-2.5" strokeWidth={1.75} />
                  {shift}
                </span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
