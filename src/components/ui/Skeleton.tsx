import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => (
  <div
    className={`animate-pulse rounded-xl bg-[var(--surface-hover)] ${className}`}
    aria-hidden="true"
  />
);

export const DashboardSkeleton: React.FC = () => (
  <div className="space-y-5" aria-label="Loading dashboard telemetry">
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div key={idx} className="glass-card p-4 space-y-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-7 w-16" />
          <Skeleton className="h-3 w-20" />
        </div>
      ))}
    </div>
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="glass-card p-5 lg:col-span-4 space-y-4">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-44 w-full" />
      </div>
      <div className="glass-card p-5 lg:col-span-8 space-y-4">
        <Skeleton className="h-5 w-44" />
        <Skeleton className="h-44 w-full" />
      </div>
    </div>
  </div>
);
