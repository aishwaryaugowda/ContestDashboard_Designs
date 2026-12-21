import React from 'react';
import { Inbox } from 'lucide-react';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  render: (row: T) => React.ReactNode;
  mobileLabel?: string;
  hideOnMobile?: boolean;
}

interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  keyExtractor: (row: T) => string;
  emptyTitle?: string;
  emptyDescription?: string;
  onRowClick?: (row: T) => void;
  className?: string;
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  emptyTitle = 'No records available',
  emptyDescription = 'Items will appear here when telemetry or entries arrive.',
  onRowClick,
  className = '',
}: DataTableProps<T>) {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] py-10 px-4 text-center">
        <Inbox className="mb-2 h-8 w-8 text-[var(--text-muted)]" strokeWidth={1.75} />
        <p className="text-sm font-semibold text-[var(--text-primary)]">{emptyTitle}</p>
        <p className="mt-1 text-xs text-[var(--text-muted)]">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className={className}>
      {/* Desktop / Tablet Table */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={[
                    'px-3 py-2.5 whitespace-nowrap',
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                      ? 'text-center'
                      : 'text-left',
                  ].join(' ')}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {data.map((row) => (
              <tr
                key={keyExtractor(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={[
                  'transition-colors hover:bg-[var(--surface-subtle)]',
                  onRowClick ? 'cursor-pointer' : '',
                ].join(' ')}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={[
                      'px-3 py-3 text-xs sm:text-sm text-[var(--text-primary)]',
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                        ? 'text-center'
                        : 'text-left',
                    ].join(' ')}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Cards (<640px) */}
      <div className="flex flex-col gap-2.5 sm:hidden">
        {data.map((row) => (
          <div
            key={keyExtractor(row)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={[
              'rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3 space-y-2',
              onRowClick ? 'cursor-pointer active:scale-[0.99]' : '',
            ].join(' ')}
          >
            {columns
              .filter((c) => !c.hideOnMobile)
              .map((col) => (
                <div key={col.key} className="flex items-start justify-between gap-3 text-xs">
                  <span className="shrink-0 font-medium text-[var(--text-muted)]">
                    {col.mobileLabel ?? col.header}
                  </span>
                  <div className="text-right font-medium text-[var(--text-primary)]">
                    {col.render(row)}
                  </div>
                </div>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}
