import { create } from 'zustand';
import {
  Alert,
  ApprovalStatus,
  DowntimeEntry,
  DowntimeReason,
  LanguageCode,
  Machine,
  MachineStatus,
  RejectionReason,
  ShiftId,
  ThemeMode,
  ZoneId,
} from '../types';
import {
  createInitialMachines,
  getShiftHours,
  INITIAL_ALERTS,
  INITIAL_APPROVAL_ENTRIES,
  ZONES,
} from '../data/mockData';
import { clampPct, computeMachineHealth, computeOee } from '../utils/oee';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'warning' | 'error' | 'info';
  undoLabel?: string;
  onUndo?: () => void;
}

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem('wimera-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

function formatTimeNow(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

interface AppState {
  theme: ThemeMode;
  shift: ShiftId;
  language: LanguageCode;
  selectedZoneId: ZoneId;
  machines: Machine[];
  alerts: Alert[];
  approvalEntries: DowntimeEntry[];
  isLive: boolean;
  lastUpdated: string;
  tickCount: number;
  sidebarCollapsed: boolean;
  alertDrawerOpen: boolean;
  splashVisible: boolean;
  tvMode: boolean;
  toasts: ToastItem[];

  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  setShift: (shift: ShiftId) => void;
  setLanguage: (lang: LanguageCode) => void;
  setSelectedZone: (zoneId: ZoneId) => void;
  toggleLive: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  setAlertDrawerOpen: (open: boolean) => void;
  dismissSplash: () => void;
  setTvMode: (on: boolean) => void;

  tickLiveData: () => void;
  acknowledgeAlert: (id: string) => void;
  resolveAlert: (id: string) => void;
  markAllAlertsRead: () => void;

  setEntryApprovalStatus: (id: string, status: ApprovalStatus, enableUndo?: boolean) => void;
  submitOperatorEntry: (payload: {
    entryType: 'downtime' | 'rejection';
    machineId: string;
    reason: DowntimeReason | RejectionReason;
    value: number;
    remarks: string;
  }) => void;
  togglePmTask: (machineId: string, taskId: string) => void;

  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  theme: getInitialTheme(),
  shift: 'Shift 2',
  language: 'en',
  selectedZoneId: 'grinding',
  machines: createInitialMachines('Shift 2'),
  alerts: INITIAL_ALERTS,
  approvalEntries: INITIAL_APPROVAL_ENTRIES,
  isLive: true,
  lastUpdated: formatTimeNow(),
  tickCount: 0,
  sidebarCollapsed: false,
  alertDrawerOpen: false,
  splashVisible: true,
  tvMode: false,
  toasts: [],

  toggleTheme: () => {
    const next: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('wimera-theme', next);
    } catch {
      // ignore
    }
    set({ theme: next });
  },

  setTheme: (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('wimera-theme', theme);
    } catch {
      // ignore
    }
    set({ theme });
  },

  setShift: (shift) => {
    const hours = getShiftHours(shift);
    const factor = shift === 'Shift 1' ? 1.04 : shift === 'Shift 2' ? 1.0 : 0.92;
    const baseMachines = createInitialMachines(shift);
    const shifted = baseMachines.map((m) => {
      const actualOutput = Math.min(
        m.plannedOutput,
        Math.max(0, Math.round(m.actualOutput * factor))
      );
      const availability = clampPct(m.availability * (shift === 'Shift 1' ? 1.01 : shift === 'Shift 3' ? 0.97 : 1));
      const performance = clampPct(m.performance * (shift === 'Shift 1' ? 1.01 : shift === 'Shift 3' ? 0.98 : 1));
      const oee = computeOee(availability, performance, m.quality);
      const hourlyOutput = m.hourlyOutput.map((slot, idx) => ({
        ...slot,
        hour: hours[idx] ?? slot.hour,
        actual: Math.max(0, Math.round(slot.actual * factor)),
      }));
      return {
        ...m,
        availability,
        performance,
        oee,
        actualOutput,
        hourlyOutput,
      };
    });
    set({ shift, machines: shifted, lastUpdated: formatTimeNow() });
    get().addToast({
      title: `Switched to ${shift}`,
      description: 'Shift telemetry and hourly slots updated.',
      variant: 'info',
    });
  },

  setLanguage: (language) => set({ language }),
  setSelectedZone: (selectedZoneId) => set({ selectedZoneId }),
  toggleLive: () => set((s) => ({ isLive: !s.isLive })),
  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setAlertDrawerOpen: (alertDrawerOpen) => set({ alertDrawerOpen }),
  dismissSplash: () => set({ splashVisible: false }),
  setTvMode: (tvMode) => set({ tvMode }),

  tickLiveData: () => {
    const state = get();
    if (!state.isLive) return;

    const nextTick = state.tickCount + 1;
    const nowStr = formatTimeNow();
    let newAlert: Alert | null = null;

    // Every 5th tick (~20s), occasionally flip a single machine's status realistically
    const shouldFlipStatus = nextTick % 5 === 0;
    const flipCandidates = state.machines.filter(
      (m) => m.status === 'idle' || m.status === 'running'
    );
    const chosenFlipId =
      shouldFlipStatus && flipCandidates.length > 0
        ? flipCandidates[(nextTick * 7) % flipCandidates.length].id
        : null;

    const updatedMachines = state.machines.map((m, idx) => {
      if (m.status === 'nodata') {
        return m;
      }

      let nextStatus: MachineStatus = m.status;
      if (m.id === chosenFlipId) {
        if (m.status === 'idle') {
          nextStatus = 'running';
          newAlert = {
            id: `al-live-${Date.now()}`,
            timestamp: nowStr,
            machineId: m.id,
            machineName: m.name,
            zoneId: m.zoneId,
            zoneName: m.zoneName,
            severity: 'info',
            title: 'Production Cycle Resumed',
            message: `${m.name} transitioned from Idle to Running automatically.`,
            acknowledged: false,
            resolved: false,
            read: false,
          };
        } else if (m.status === 'running' && (nextTick + idx) % 3 === 0) {
          nextStatus = 'idle';
          newAlert = {
            id: `al-live-${Date.now()}`,
            timestamp: nowStr,
            machineId: m.id,
            machineName: m.name,
            zoneId: m.zoneId,
            zoneName: m.zoneName,
            severity: 'warning',
            title: 'Short Cycle Pause Detected',
            message: `${m.name} entered Idle state awaiting part load.`,
            acknowledged: false,
            resolved: false,
            read: false,
          };
        }
      }

      const deltaSign = (nextTick + idx) % 2 === 0 ? 1 : -1;
      const availability = clampPct(m.availability + deltaSign * 0.2);
      const performance = clampPct(m.performance + ((nextTick + idx) % 3 === 0 ? 0.3 : -0.1));
      const quality = m.quality;
      const oee = computeOee(availability, performance, quality);

      const outputBump = nextStatus === 'running' && (nextTick + idx) % 4 === 0 ? 1 : 0;
      const nextActual = Math.min(m.plannedOutput + 6, m.actualOutput + outputBump);
      const nextEnergy = Math.max(
        20,
        m.energyKWh + (nextStatus === 'running' ? ((nextTick + idx) % 3 === 0 ? 1 : 0) : 0)
      );
      const nextTemp = Math.max(
        38,
        Math.min(76, Math.round((m.temperatureC + deltaSign * 0.4) * 10) / 10)
      );
      const nextLoad =
        nextStatus === 'running'
          ? Math.max(58, Math.min(88, m.spindleLoadPct + deltaSign * 2))
          : nextStatus === 'idle'
          ? 12
          : 0;

      const hourlyOutput = m.hourlyOutput.map((slot, sIdx) =>
        sIdx === m.hourlyOutput.length - 1 && outputBump > 0
          ? { ...slot, actual: slot.actual + outputBump }
          : slot
      );

      const overdueCount = m.pmTasks.filter((t) => t.status === 'overdue').length;
      const healthScore = computeMachineHealth(oee, nextStatus, overdueCount, nextTemp);

      return {
        ...m,
        status: nextStatus,
        availability,
        performance,
        oee,
        healthScore,
        actualOutput: nextActual,
        energyKWh: nextEnergy,
        temperatureC: nextTemp,
        spindleLoadPct: nextLoad,
        hourlyOutput,
      };
    });

    set((s) => ({
      machines: updatedMachines,
      tickCount: nextTick,
      lastUpdated: nowStr,
      alerts: newAlert ? [newAlert, ...s.alerts].slice(0, 40) : s.alerts,
    }));
  },

  acknowledgeAlert: (id) => {
    set((s) => ({
      alerts: s.alerts.map((a) =>
        a.id === id ? { ...a, acknowledged: true, read: true } : a
      ),
    }));
  },

  resolveAlert: (id) => {
    set((s) => ({
      alerts: s.alerts.map((a) =>
        a.id === id ? { ...a, acknowledged: true, resolved: true, read: true } : a
      ),
    }));
    get().addToast({
      title: 'Alert marked as resolved',
      variant: 'success',
    });
  },

  markAllAlertsRead: () => {
    set((s) => ({
      alerts: s.alerts.map((a) => ({ ...a, read: true })),
    }));
  },

  setEntryApprovalStatus: (id, status, enableUndo = true) => {
    const existing = get().approvalEntries.find((e) => e.id === id);
    if (!existing) return;
    const prevStatus = existing.status;

    set((s) => ({
      approvalEntries: s.approvalEntries.map((e) =>
        e.id === id ? { ...e, status } : e
      ),
    }));

    if (enableUndo) {
      get().addToast({
        title: `${existing.entryType === 'downtime' ? 'Downtime' : 'Rejection'} ${status}`,
        description: `${existing.machineName} • ${existing.reason} (${existing.value} ${existing.unit})`,
        variant: status === 'approved' ? 'success' : 'warning',
        undoLabel: 'Undo',
        onUndo: () => {
          get().setEntryApprovalStatus(id, prevStatus, false);
        },
      });
    }
  },

  submitOperatorEntry: ({ entryType, machineId, reason, value, remarks }) => {
    const machine = get().machines.find((m) => m.id === machineId);
    if (!machine) return;

    const nowTime = new Date().toTimeString().slice(0, 5);
    const unit = entryType === 'downtime' ? 'min' : 'pcs';
    const newEntry: DowntimeEntry = {
      id: `ent-${Date.now()}`,
      entryType,
      machineId: machine.id,
      machineName: machine.name,
      zoneId: machine.zoneId,
      reason,
      value,
      unit,
      operator: machine.operator,
      timestamp: nowTime,
      remarks: remarks.trim() || `${entryType === 'downtime' ? 'Downtime' : 'Rejection'} logged by operator.`,
      status: 'pending',
    };

    set((s) => ({
      approvalEntries: [newEntry, ...s.approvalEntries],
      machines: s.machines.map((m) => {
        if (m.id !== machineId) return m;
        if (entryType === 'downtime') {
          const dtReason = reason as DowntimeReason;
          const prevReasonVal = m.downtimeReasons[dtReason] ?? 0;
          const nextDowntime = m.downtimeMinutes + value;
          const nextAvail = clampPct(((m.plannedMinutes - nextDowntime) / m.plannedMinutes) * 100);
          const oee = computeOee(nextAvail, m.performance, m.quality);
          const overdueCount = m.pmTasks.filter((t) => t.status === 'overdue').length;
          return {
            ...m,
            downtimeMinutes: nextDowntime,
            actualRunMinutes: Math.max(0, m.plannedMinutes - nextDowntime),
            availability: nextAvail,
            oee,
            healthScore: computeMachineHealth(oee, m.status, overdueCount, m.temperatureC),
            downtimeReasons: {
              ...m.downtimeReasons,
              [dtReason]: prevReasonVal + value,
            },
          };
        } else {
          const rejReason = reason as RejectionReason;
          const prevRejVal = m.rejectionReasons[rejReason] ?? 0;
          const nextRej = m.rejectionCount + value;
          const nextQuality =
            m.actualOutput > 0
              ? clampPct(((m.actualOutput - nextRej) / m.actualOutput) * 100)
              : m.quality;
          const oee = computeOee(m.availability, m.performance, nextQuality);
          const overdueCount = m.pmTasks.filter((t) => t.status === 'overdue').length;
          return {
            ...m,
            rejectionCount: nextRej,
            quality: nextQuality,
            oee,
            healthScore: computeMachineHealth(oee, m.status, overdueCount, m.temperatureC),
            rejectionReasons: {
              ...m.rejectionReasons,
              [rejReason]: prevRejVal + value,
            },
          };
        }
      }),
    }));

    get().addToast({
      title: `${entryType === 'downtime' ? 'Downtime' : 'Rejection'} entry submitted`,
      description: `${value} ${unit} (${reason}) queued for ${ZONES.find((z) => z.id === machine.zoneId)?.supervisor ?? 'Supervisor'} approval.`,
      variant: 'success',
    });
  },

  togglePmTask: (machineId, taskId) => {
    set((s) => ({
      machines: s.machines.map((m) => {
        if (m.id !== machineId) return m;
        const nextTasks = m.pmTasks.map((t) => {
          if (t.id !== taskId) return t;
          const nextStatus = t.status === 'done' ? 'due' : 'done';
          return { ...t, status: nextStatus as 'done' | 'due' };
        });
        const overdueCount = nextTasks.filter((t) => t.status === 'overdue').length;
        const healthScore = computeMachineHealth(
          m.oee,
          m.status,
          overdueCount,
          m.temperatureC
        );
        return {
          ...m,
          pmTasks: nextTasks,
          healthScore,
        };
      }),
    }));
    get().addToast({
      title: 'PM checklist updated',
      variant: 'success',
    });
  },

  addToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((s) => ({
      toasts: [...s.toasts.slice(-3), { ...toast, id }],
    }));
    setTimeout(() => {
      get().dismissToast(id);
    }, 5200);
  },

  dismissToast: (id) => {
    set((s) => ({
      toasts: s.toasts.filter((t) => t.id !== id),
    }));
  },
}));
