import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  BellRing,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Factory,
  HelpCircle,
  Layers,
  Zap,
} from 'lucide-react';
import wimeraLogo from '../../assets/wimera-logo.jpg';
import { useAppStore } from '../../store/useAppStore';
import { TRANSLATIONS } from '../../utils/i18n';

interface SidebarProps {
  onOpenHelp: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onOpenHelp }) => {
  const location = useLocation();
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const selectedZoneId = useAppStore((s) => s.selectedZoneId);
  const machines = useAppStore((s) => s.machines);
  const alerts = useAppStore((s) => s.alerts);
  const language = useAppStore((s) => s.language);

  const labels = TRANSLATIONS[language];
  const activeAlertCount = alerts.filter((a) => !a.resolved).length;
  const defaultMachineId =
    machines.find((m) => m.zoneId === selectedZoneId)?.id ?? machines[0]?.id ?? 'mm-a';

  const navItems = [
    {
      to: '/plant',
      label: labels.navPlant,
      icon: Factory,
      isActive: location.pathname === '/plant' || location.pathname === '/',
    },
    {
      to: `/zone/${selectedZoneId}`,
      label: labels.navZones,
      icon: Layers,
      isActive: location.pathname.startsWith('/zone'),
    },
    {
      to: `/machine/${defaultMachineId}`,
      label: labels.navMachines,
      icon: Cpu,
      isActive: location.pathname.startsWith('/machine'),
    },
    {
      to: '/alerts',
      label: labels.navAlerts,
      icon: BellRing,
      badge: activeAlertCount > 0 ? activeAlertCount : undefined,
      isActive: location.pathname.startsWith('/alerts'),
    },
    {
      to: '/energy',
      label: labels.navEnergy,
      icon: Zap,
      isActive: location.pathname.startsWith('/energy'),
    },
  ];

  return (
    <aside
      aria-label="Primary navigation"
      className={[
        'hidden sm:flex flex-col shrink-0 border-r border-[var(--border)] bg-[var(--surface-elevated)] backdrop-blur-2xl transition-all duration-300 z-30',
        sidebarCollapsed ? 'w-[76px]' : 'w-[76px] lg:w-[244px]',
      ].join(' ')}
    >
      {/* Header with Wimera logo tile */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-3 py-3.5">
        <NavLink
          to="/plant"
          className="flex items-center gap-2.5 min-w-0 rounded-xl focus-visible:ring-2"
          title="Wimera Systems — PT2 CNC Plant"
        >
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/20 p-1 shadow-md"
            style={{ backgroundColor: '#007D79' }}
          >
            <img
              src={wimeraLogo}
              alt="Wimera Systems"
              className="h-full w-full object-contain"
            />
          </div>
          {!sidebarCollapsed && (
            <div className="hidden lg:block min-w-0 leading-tight">
              <div className="truncate text-sm font-bold tracking-tight text-[var(--text-primary)]">
                WIMERA IIoT
              </div>
              <div className="truncate text-[10px] font-medium text-[var(--brand-bright)]">
                Connect, Optimize, Grow
              </div>
            </div>
          )}
        </NavLink>

        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 space-y-1.5 px-2.5 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              title={item.label}
              className={[
                'group relative flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                item.isActive
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-bright)] border border-[var(--brand)]/45'
                  : 'text-[var(--text-secondary)] border border-transparent hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]',
              ].join(' ')}
              style={
                item.isActive
                  ? { boxShadow: '0 0 20px -6px rgba(0, 125, 121, 0.7)' }
                  : undefined
              }
            >
              <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              {!sidebarCollapsed && (
                <span className="hidden lg:inline truncate flex-1">{item.label}</span>
              )}
              {item.badge !== undefined && (
                <span
                  className={[
                    'mono-num inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white',
                    sidebarCollapsed ? 'absolute right-1.5 top-1.5' : 'lg:static absolute right-1.5 top-1.5',
                  ].join(' ')}
                >
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer: User Card + Help */}
      <div className="border-t border-[var(--border)] p-2.5 space-y-2">
        <button
          type="button"
          onClick={onOpenHelp}
          className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
          title={labels.helpLabel}
        >
          <HelpCircle className="h-4.5 w-4.5 shrink-0" strokeWidth={1.75} />
          {!sidebarCollapsed && <span className="hidden lg:inline">{labels.helpLabel}</span>}
        </button>

        <div className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--brand)] text-xs font-bold text-white">
            AM
          </div>
          {!sidebarCollapsed && (
            <div className="hidden lg:block min-w-0 leading-tight">
              <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                Arvind Menon
              </p>
              <p className="truncate text-[10px] text-[var(--text-muted)]">
                Plant Operations Lead
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
