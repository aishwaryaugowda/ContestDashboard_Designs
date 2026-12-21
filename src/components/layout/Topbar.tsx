import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
  Clock,
  Globe,
  Menu,
  Moon,
  Pause,
  Play,
  Sun,
  Tv,
} from 'lucide-react';
import wimeraLogo from '../../assets/wimera-logo.jpg';
import { useAppStore } from '../../store/useAppStore';
import { ZONES } from '../../data/mockData';
import { LanguageCode, ShiftId } from '../../types';
import { TRANSLATIONS } from '../../utils/i18n';

interface TopbarProps {
  onOpenHelp: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenHelp }) => {
  const location = useLocation();
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const shift = useAppStore((s) => s.shift);
  const setShift = useAppStore((s) => s.setShift);
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const isLive = useAppStore((s) => s.isLive);
  const toggleLive = useAppStore((s) => s.toggleLive);
  const lastUpdated = useAppStore((s) => s.lastUpdated);
  const alerts = useAppStore((s) => s.alerts);
  const setAlertDrawerOpen = useAppStore((s) => s.setAlertDrawerOpen);
  const machines = useAppStore((s) => s.machines);
  const tvMode = useAppStore((s) => s.tvMode);
  const setTvMode = useAppStore((s) => s.setTvMode);

  const [now, setNow] = useState<Date>(() => new Date());
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const unreadCount = alerts.filter((a) => !a.read && !a.resolved).length;
  const labels = TRANSLATIONS[language];

  // Build Breadcrumbs dynamically from route
  const crumbs: { label: string; to?: string }[] = [{ label: 'PT2 CNC Plant', to: '/plant' }];
  if (location.pathname.startsWith('/zone/')) {
    const zoneId = location.pathname.split('/')[2];
    const zone = ZONES.find((z) => z.id === zoneId);
    crumbs.push({ label: zone ? zone.name : 'Zone' });
  } else if (location.pathname.startsWith('/machine/')) {
    const machineId = location.pathname.split('/')[2];
    const machine = machines.find((m) => m.id === machineId);
    if (machine) {
      crumbs.push({ label: machine.zoneName, to: `/zone/${machine.zoneId}` });
      crumbs.push({ label: machine.name });
    } else {
      crumbs.push({ label: 'Machine' });
    }
  } else if (location.pathname.startsWith('/alerts')) {
    crumbs.push({ label: labels.navAlerts });
  } else if (location.pathname.startsWith('/energy')) {
    crumbs.push({ label: labels.navEnergy });
  } else {
    crumbs.push({ label: labels.navPlant });
  }

  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateStr = now.toLocaleDateString([], { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface-elevated)] backdrop-blur-2xl">
      <div className="flex min-h-[60px] flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-5">
        {/* Left: Mobile Logo + Breadcrumbs */}
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            to="/plant"
            className="flex sm:hidden h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/20 p-0.5"
            style={{ backgroundColor: '#007D79' }}
            aria-label="Wimera Home"
          >
            <img src={wimeraLogo} alt="Wimera" className="h-full w-full object-contain" />
          </Link>

          <nav aria-label="Breadcrumb" className="flex items-center gap-1 min-w-0 text-xs sm:text-sm">
            {crumbs.map((c, idx) => (
              <React.Fragment key={c.label + idx}>
                {idx > 0 && (
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
                )}
                {c.to && idx < crumbs.length - 1 ? (
                  <Link
                    to={c.to}
                    className="truncate font-medium text-[var(--text-muted)] hover:text-[var(--brand-bright)]"
                  >
                    {c.label}
                  </Link>
                ) : (
                  <span className="truncate font-semibold text-[var(--text-primary)]">{c.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* LIVE badge + pause/resume */}
          <button
            type="button"
            onClick={toggleLive}
            title={isLive ? `Live ticking (last: ${lastUpdated}). Click to pause.` : 'Live simulation paused. Click to resume.'}
            className={[
              'inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-semibold transition',
              isLive
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400',
            ].join(' ')}
          >
            <span className="relative flex h-2 w-2">
              {isLive && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              )}
              <span
                className="relative inline-flex h-2 w-2 rounded-full"
                style={{ backgroundColor: isLive ? '#22c55e' : '#f59e0b' }}
              />
            </span>
            <span className="hidden xs:inline">{isLive ? labels.liveLabel : labels.pausedLabel}</span>
            <span className="hidden xl:inline mono-num text-[10px] opacity-80">{lastUpdated}</span>
            {isLive ? (
              <Pause className="h-3 w-3" strokeWidth={2} />
            ) : (
              <Play className="h-3 w-3" strokeWidth={2} />
            )}
          </button>

          {/* Shift Selector */}
          <label className="sr-only" htmlFor="shift-select">
            Select Shift
          </label>
          <select
            id="shift-select"
            value={shift}
            onChange={(e) => setShift(e.target.value as ShiftId)}
            className="hidden sm:block min-h-[38px] rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand)] cursor-pointer"
          >
            <option value="Shift 1">Shift 1 (06-14)</option>
            <option value="Shift 2">Shift 2 (14-22)</option>
            <option value="Shift 3">Shift 3 (22-06)</option>
          </select>

          {/* Live Clock & Date */}
          <div className="hidden lg:flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs">
            <Clock className="h-3.5 w-3.5 text-[var(--brand-bright)]" strokeWidth={1.75} />
            <div className="leading-tight">
              <div className="mono-num font-bold text-[var(--text-primary)]">{timeStr}</div>
              <div className="text-[10px] text-[var(--text-muted)]">{dateStr}</div>
            </div>
          </div>

          {/* Language Switcher */}
          <div className="hidden md:flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-2 min-h-[38px]">
            <Globe className="mr-1 h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="bg-transparent text-xs font-semibold text-[var(--text-primary)] focus:outline-none cursor-pointer"
            >
              <option value="en">EN</option>
              <option value="hi">HI</option>
              <option value="kn">KN</option>
            </select>
          </div>

          {/* TV Mode Quick Toggle (on Alerts or anywhere) */}
          <Link
            to="/alerts"
            onClick={() => setTvMode(!tvMode)}
            title="Andon TV Wallboard Mode"
            className={[
              'hidden xl:inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition',
              tvMode
                ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-bright)]'
                : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
            ].join(' ')}
          >
            <Tv className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>TV</span>
          </Link>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} glass theme`}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Glass`}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-primary)] transition hover:border-[var(--brand)] hover:bg-[var(--surface-hover)]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4.5 w-4.5 text-amber-400" strokeWidth={1.75} />
            ) : (
              <Moon className="h-4.5 w-4.5 text-slate-700" strokeWidth={1.75} />
            )}
          </button>

          {/* Notification Bell */}
          <button
            type="button"
            onClick={() => setAlertDrawerOpen(true)}
            aria-label={`Open alerts drawer (${unreadCount} unread)`}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-primary)] transition hover:border-[var(--brand)] hover:bg-[var(--surface-hover)]"
          >
            <Bell className="h-4.5 w-4.5" strokeWidth={1.75} />
            {unreadCount > 0 && (
              <span className="mono-num absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow">
                {unreadCount}
              </span>
            )}
          </button>

          {/* User Avatar Menu */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setUserMenuOpen((v) => !v)}
              aria-label="User menu"
              className="flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand)]"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--brand)] text-[10px] font-bold text-white">
                AM
              </span>
              <Menu className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
            </button>

            {userMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setUserMenuOpen(false)}
                />
                <div className="glass-surface absolute right-0 top-12 z-50 w-56 rounded-2xl p-2 shadow-2xl">
                  <div className="border-b border-[var(--border)] px-3 py-2">
                    <p className="text-xs font-bold text-[var(--text-primary)]">Arvind Menon</p>
                    <p className="text-[11px] text-[var(--text-muted)]">PT2 CNC Plant • Admin</p>
                  </div>
                  <div className="pt-1 space-y-0.5 text-xs">
                    <Link
                      to="/plant"
                      onClick={() => setUserMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                    >
                      Executive Plant View
                    </Link>
                    <Link
                      to="/alerts"
                      onClick={() => setUserMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                    >
                      Andon Control Room
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onOpenHelp();
                      }}
                      className="block w-full rounded-lg px-3 py-2 text-left text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                    >
                      System Help & Legend
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
