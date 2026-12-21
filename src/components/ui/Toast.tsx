import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info, XCircle, X, RotateCcw } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export const ToastContainer: React.FC = () => {
  const toasts = useAppStore((s) => s.toasts);
  const dismissToast = useAppStore((s) => s.dismissToast);

  return (
    <div
      className="pointer-events-none fixed bottom-20 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 sm:bottom-5"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon =
            t.variant === 'success'
              ? CheckCircle2
              : t.variant === 'warning'
              ? AlertTriangle
              : t.variant === 'error'
              ? XCircle
              : Info;
          const color =
            t.variant === 'success'
              ? '#22c55e'
              : t.variant === 'warning'
              ? '#f59e0b'
              : t.variant === 'error'
              ? '#ef4444'
              : '#14b8a6';

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="glass-surface pointer-events-auto flex items-start gap-3 rounded-2xl p-3.5 shadow-xl"
              style={{ borderColor: `${color}55` }}
            >
              <Icon className="mt-0.5 h-5 w-5 shrink-0" style={{ color }} strokeWidth={1.75} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{t.title}</p>
                {t.description && (
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">{t.description}</p>
                )}
                {t.onUndo && (
                  <button
                    type="button"
                    onClick={() => {
                      t.onUndo?.();
                      dismissToast(t.id);
                    }}
                    className="mt-2 inline-flex items-center gap-1 rounded-lg bg-[var(--brand-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--brand-bright)] hover:opacity-90"
                  >
                    <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
                    {t.undoLabel ?? 'Undo'}
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                aria-label="Dismiss notification"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
