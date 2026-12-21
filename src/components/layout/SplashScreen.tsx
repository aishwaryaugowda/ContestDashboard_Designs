import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Cpu } from 'lucide-react';
import wimeraLogo from '../../assets/wimera-logo.jpg';
import { useAppStore } from '../../store/useAppStore';

export const SplashScreen: React.FC = () => {
  const splashVisible = useAppStore((s) => s.splashVisible);
  const dismissSplash = useAppStore((s) => s.dismissSplash);

  useEffect(() => {
    if (!splashVisible) return;
    const timer = window.setTimeout(() => {
      dismissSplash();
    }, 1700);
    return () => window.clearTimeout(timer);
  }, [splashVisible, dismissSplash]);

  useEffect(() => {
    if (!splashVisible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        dismissSplash();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [splashVisible, dismissSplash]);

  return (
    <AnimatePresence>
      {splashVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35 } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center app-backdrop industrial-grid-bg px-6"
          role="dialog"
          aria-label="Wimera Systems splash screen"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-80 w-80 rounded-full blur-3xl opacity-35"
            style={{ backgroundColor: '#007D79' }}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col items-center text-center"
          >
            {/* Brand logo inside rounded #007D79 teal tile without stretching */}
            <div
              className="flex h-36 w-36 items-center justify-center overflow-hidden rounded-3xl border border-white/25 p-2 shadow-2xl"
              style={{
                backgroundColor: '#007D79',
                boxShadow: '0 0 48px -6px rgba(0, 125, 121, 0.75)',
              }}
            >
              <img
                src={wimeraLogo}
                alt="Wimera Systems — Connect, Optimize, Grow"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="mt-6 flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 backdrop-blur-xl">
              <Cpu className="h-4 w-4 text-[var(--brand-bright)]" strokeWidth={1.75} />
              <span className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
                PT2 CNC Plant • IIoT Manufacturing Suite
              </span>
            </div>

            <p className="mt-3 text-sm font-medium text-[var(--text-muted)]">
              Connect, Optimize, Grow
            </p>

            {/* Progress bar */}
            <div className="mt-5 h-1 w-48 overflow-hidden rounded-full bg-[var(--ring-track)]">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.5, ease: 'easeInOut' }}
                className="h-full rounded-full"
                style={{ backgroundColor: '#14b8a6' }}
              />
            </div>

            <button
              type="button"
              onClick={dismissSplash}
              className="mt-6 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--brand)] hover:text-[var(--text-primary)]"
            >
              Enter Dashboard
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
