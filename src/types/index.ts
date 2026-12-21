export type ThemeMode = 'dark' | 'light';
export type ShiftId = 'Shift 1' | 'Shift 2' | 'Shift 3';
export type LanguageCode = 'en' | 'hi' | 'kn';

export type MachineStatus = 'running' | 'idle' | 'downtime' | 'nodata';
export type MachineType = 'milling' | 'grinding' | 'induction' | 'washing' | 'crack' | 'moulding';

export type ZoneId =
  | 'grinding'
  | 'milling'
  | 'induction'
  | 'washing'
  | 'crack-testing'
  | 'moulding';

export type DowntimeReason =
  | 'Tool change'
  | 'No manpower'
  | 'Maintenance'
  | 'Setting'
  | 'Power failure'
  | 'Material shortage';

export type RejectionReason =
  | 'Surface finish'
  | 'Dimension out of spec'
  | 'Burr / Edge defect'
  | 'Thermal crack'
  | 'Short shot / Flash';

export type PMStatus = 'done' | 'due' | 'overdue';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
export type AlertSeverity = 'critical' | 'warning' | 'info';

export interface HourlySlot {
  hour: string;
  planned: number;
  actual: number;
  energyKWh: number;
}

export interface PartInfo {
  partNo: string;
  partName: string;
  programName: string;
  cycleTimeSec: number;
}

export interface NextPart {
  orderNo: string;
  itemCode: string;
  itemName: string;
  planQty: number;
  startDate: string;
  fixtureNo: string;
  programName: string;
}

export interface PMTask {
  id: string;
  machineId: string;
  machineName: string;
  zoneId: ZoneId;
  task: string;
  dueDate: string;
  status: PMStatus;
  frequency: string;
  assignee: string;
}

export interface MachineDoc {
  id: string;
  code: 'PFC' | 'Stage Wise DRG' | 'Tool Layout' | 'Process Sheet' | 'Control Plan' | 'SOP';
  title: string;
  revision: string;
  updatedAt: string;
  summary: string;
}

export interface Machine {
  id: string;
  code: string;
  name: string;
  zoneId: ZoneId;
  zoneName: string;
  type: MachineType;
  status: MachineStatus;
  availability: number; // % 0-100
  performance: number;  // % 0-100
  quality: number;      // % 0-100
  oee: number;          // % 0-100 = A*P*Q / 10000
  healthScore: number;  // % 0-100
  plannedOutput: number;
  actualOutput: number;
  hourlyOutput: HourlySlot[];
  targetPerHour: number;
  rejectionCount: number;
  rejectionReasons: Partial<Record<RejectionReason, number>>;
  downtimeMinutes: number;
  downtimeReasons: Partial<Record<DowntimeReason, number>>;
  plannedMinutes: number;
  actualRunMinutes: number;
  currentPart: PartInfo;
  nextParts: NextPart[];
  operator: string;
  supervisor: string;
  energyKWh: number;
  temperatureC: number;
  spindleLoadPct: number;
  pmTasks: PMTask[];
  docs: MachineDoc[];
  actionNeeded?: string[];
  floorPos: { x: number; y: number }; // relative position inside zone on floor map
}

export interface Zone {
  id: ZoneId;
  name: string;
  shortName: string;
  supervisor: string;
  machineType: MachineType;
  description: string;
  targetKWh: number;
  floorRect: { x: number; y: number; w: number; h: number };
}

export interface Plant {
  id: string;
  name: string;
  location: string;
  targetDailyOutput: number;
  tariffPerKWh: number; // INR / USD equivalent or INR
}

export interface Alert {
  id: string;
  timestamp: string;
  machineId: string;
  machineName: string;
  zoneId: ZoneId;
  zoneName: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  acknowledged: boolean;
  resolved: boolean;
  read: boolean;
}

export interface DowntimeEntry {
  id: string;
  entryType: 'downtime' | 'rejection';
  machineId: string;
  machineName: string;
  zoneId: ZoneId;
  reason: DowntimeReason | RejectionReason;
  value: number; // minutes for downtime, qty for rejection
  unit: 'min' | 'pcs';
  operator: string;
  timestamp: string;
  remarks: string;
  status: ApprovalStatus;
}
