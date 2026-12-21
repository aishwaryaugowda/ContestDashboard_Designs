import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, Activity, AlertOctagon, PauseCircle, WifiOff } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { AlertTicker } from './AlertTicker';
import { AlertDrawer } from './AlertDrawer';
import { MobileTabBar } from './MobileTabBar';
import { SplashScreen } from './SplashScreen';
import { ToastContainer } from '../ui/Toast';
import { Drawer } from '../ui/Drawer';
import { DashboardSkeleton } from '../ui/Skeleton';
import { useLiveData } from '../../hooks/useLiveData';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  useLiveData();

  const [helpOpen, setHelpOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const t = window.setTimeout(() => setInitialLoading(false), 380);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 360);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="app-backdrop industrial-grid-bg relative flex min-h-screen w-full text-[var(--text-primary)]">
      <SplashScreen />

      <Sidebar onOpenHelp={() => setHelpOpen(true)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenHelp={() => setHelpOpen(true)} />
        <AlertTicker />

        <main className="mx-auto w-full max-w-[1720px] flex-1 px-3 py-4 pb-24 sm:px-5 sm:py-5 sm:pb-8">
          {initialLoading ? (
            <DashboardSkeleton />
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              {children}
            </motion.div>
          )}
        </main>
      </div>

      <MobileTabBar onOpenHelp={() => setHelpOpen(true)} />
      <AlertDrawer />
      <ToastContainer />

      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="fixed bottom-20 left-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--brand-bright)] shadow-xl backdrop-blur-xl transition hover:-translate-y-0.5 sm:bottom-6 sm:left-auto sm:right-6"
        >
          <ArrowUp className="h-5 w-5" strokeWidth={1.75} />
        </button>
      )}

      <Drawer
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Wimera IIoT — System Legend & Guide"
        subtitle="PT2 CNC Plant • Status Semantics & OEE Formula"
      >
        <div className="space-y-5 text-xs text-[var(--text-secondary)]">
          <section className="space-y-2">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Machine Status Semantics</h3>
            <div className="grid grid-cols-1 gap-2">
              {[
                { icon: Activity, color: '#22c55e', label: 'Running', desc: 'Actively machining within nominal cycle time.' },
                { icon: PauseCircle, color: '#f59e0b', label: 'Idle', desc: 'Spindle ready, waiting on part load or setup.' },
                { icon: AlertOctagon, color: '#ef4444', label: 'Downtime / Breakdown', desc: 'Unplanned stop, alarm interlock, or maintenance.' },
                { icon: WifiOff, color: '#94a3b8', label: 'No Data / Offline', desc: 'Edge PLC telemetry heartbeat lost.' },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <div
                    key={s.label}
                    className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-2.5"
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0" style={{ color: s.color }} strokeWidth={1.75} />
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">{s.label}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">{s.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">OEE & Health Bands</h3>
            <p className="mono-num font-semibold text-[var(--brand-bright)]">
              OEE = Availability × Performance × Quality
            </p>
            <p>Health Score Bands: ≥ 80 Good (Green), 60–79 Warning (Amber), &lt; 60 Critical (Red).</p>
          </section>

          <section className="space-y-1">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Live Telemetry Simulation</h3>
            <p>
              Edge telemetry updates every 4 seconds automatically. Use the LIVE / PAUSED button in the topbar to freeze values for inspection.
            </p>
          </section>
        </div>
      </Drawer>
    </div>
  );
};
