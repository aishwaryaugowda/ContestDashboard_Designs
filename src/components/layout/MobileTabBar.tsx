import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { BellRing, Cpu, Factory, HelpCircle, Layers, MoreHorizontal, Moon, Sun, Zap } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { Drawer } from '../ui/Drawer';
import { LanguageCode, ShiftId } from '../../types';
import { TRANSLATIONS } from '../../utils/i18n';

interface MobileTabBarProps {
  onOpenHelp: () => void;
}

export const MobileTabBar: React.FC<MobileTabBarProps> = ({ onOpenHelp }) => {
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);

  const selectedZoneId = useAppStore((s) => s.selectedZoneId);
  const machines = useAppStore((s) => s.machines);
  const alerts = useAppStore((s) => s.alerts);
  const shift = useAppStore((s) => s.shift);
  const setShift = useAppStore((s) => s.setShift);
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);

  const labels = TRANSLATIONS[language];
  const unreadAlerts = alerts.filter((a) => !a.resolved).length;
  const defaultMachineId =
    machines.find((m) => m.zoneId === selectedZoneId)?.id ?? machines[0]?.id ?? 'mm-a';

  const tabs = [
    { to: '/plant', label: labels.navPlant, icon: Factory, active: location.pathname === '/plant' },
    {
      to: `/zone/${selectedZoneId}`,
      label: labels.navZones,
      icon: Layers,
      active: location.pathname.startsWith('/zone'),
    },
    {
      to: `/machine/${defaultMachineId}`,
      label: labels.navMachines,
      icon: Cpu,
      active: location.pathname.startsWith('/machine'),
    },
    {
      to: '/alerts',
      label: 'Alerts',
      icon: BellRing,
      badge: unreadAlerts,
      active: location.pathname.startsWith('/alerts'),
    },
  ];

  return (
    <>
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 border-t border-[var(--border)] bg-[var(--surface-elevated)] backdrop-blur-2xl sm:hidden"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={[
                'relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-semibold',
                tab.active ? 'text-[var(--brand-bright)]' : 'text-[var(--text-muted)]',
              ].join(' ')}
            >
              <Icon className="h-5 w-5" strokeWidth={1.75} />
              <span className="truncate max-w-full">{tab.label}</span>
              {tab.badge ? (
                <span className="mono-num absolute right-3 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
                  {tab.badge}
                </span>
              ) : null}
            </NavLink>
          );
        })}

        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className={[
            'flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-semibold',
            location.pathname.startsWith('/energy')
              ? 'text-[var(--brand-bright)]'
              : 'text-[var(--text-muted)]',
          ].join(' ')}
        >
          <MoreHorizontal className="h-5 w-5" strokeWidth={1.75} />
          <span>{labels.moreLabel}</span>
        </button>
      </nav>

      <Drawer
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        title="Plant Controls & More"
        subtitle="Energy dashboard, shift & preferences"
      >
        <div className="space-y-4">
          <NavLink
            to="/energy"
            onClick={() => setMoreOpen(false)}
            className="flex min-h-[48px] items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)]"
          >
            <Zap className="h-5 w-5 text-[var(--brand-bright)]" strokeWidth={1.75} />
            <span>{labels.navEnergy} Dashboard</span>
          </NavLink>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--text-muted)]" htmlFor="mobile-shift">
              Active Shift
            </label>
            <select
              id="mobile-shift"
              value={shift}
              onChange={(e) => setShift(e.target.value as ShiftId)}
              className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-sm font-semibold text-[var(--text-primary)]"
            >
              <option value="Shift 1" className="bg-slate-900 text-white">Shift 1 (06:00 - 14:00)</option>
              <option value="Shift 2" className="bg-slate-900 text-white">Shift 2 (14:00 - 22:00)</option>
              <option value="Shift 3" className="bg-slate-900 text-white">Shift 3 (22:00 - 06:00)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--text-muted)]" htmlFor="mobile-lang">
              Language
            </label>
            <select
              id="mobile-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-sm font-semibold text-[var(--text-primary)]"
            >
              <option value="en" className="bg-slate-900 text-white">English</option>
              <option value="hi" className="bg-slate-900 text-white">हिन्दी (Hindi)</option>
              <option value="kn" className="bg-slate-900 text-white">ಕನ್ನಡ (Kannada)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
              <span>{theme === 'dark' ? 'Light Glass' : 'Dark Glass'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMoreOpen(false);
                onOpenHelp();
              }}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)]"
            >
              <HelpCircle className="h-4 w-4 text-[var(--brand-bright)]" />
              <span>{labels.helpLabel}</span>
            </button>
          </div>
        </div>
      </Drawer>
    </>
  );
};
