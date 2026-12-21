import { MachineStatus } from '../types';

export interface StatusMeta {
  label: string;
  shortLabel: string;
  color: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  ringColor: string;
}

export const STATUS_META: Record<MachineStatus, StatusMeta> = {
  running: {
    label: 'Running',
    shortLabel: 'RUN',
    color: '#22c55e',
    bgClass: 'bg-emerald-500/15',
    textClass: 'text-emerald-700 dark:text-emerald-400',
    borderClass: 'border-emerald-500/35',
    ringColor: 'rgba(34, 197, 94, 0.45)',
  },
  idle: {
    label: 'Idle',
    shortLabel: 'IDLE',
    color: '#f59e0b',
    bgClass: 'bg-amber-500/15',
    textClass: 'text-amber-700 dark:text-amber-400',
    borderClass: 'border-amber-500/35',
    ringColor: 'rgba(245, 158, 11, 0.45)',
  },
  downtime: {
    label: 'Downtime',
    shortLabel: 'DOWN',
    color: '#ef4444',
    bgClass: 'bg-red-500/15',
    textClass: 'text-red-700 dark:text-red-400',
    borderClass: 'border-red-500/35',
    ringColor: 'rgba(239, 68, 68, 0.45)',
  },
  nodata: {
    label: 'No Data',
    shortLabel: 'OFF',
    color: '#94a3b8',
    bgClass: 'bg-slate-500/15',
    textClass: 'text-slate-700 dark:text-slate-300',
    borderClass: 'border-slate-400/35',
    ringColor: 'rgba(148, 163, 184, 0.4)',
  },
};

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
