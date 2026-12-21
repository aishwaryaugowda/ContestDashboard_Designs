import { Machine, MachineStatus, ZoneId } from '../types';

/**
 * Computes OEE (%) from Availability (%), Performance (%), and Quality (%).
 * OEE = (A / 100) * (P / 100) * (Q / 100) * 100
 */
export function computeOee(availability: number, performance: number, quality: number): number {
  const a = clampPct(availability) / 100;
  const p = clampPct(performance) / 100;
  const q = clampPct(quality) / 100;
  return Math.round(a * p * q * 1000) / 10;
}

export function clampPct(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(100, Math.round(val * 10) / 10));
}

/**
 * Computes a machine's health score (0-100) weighted across OEE, runtime status,
 * overdue PM tasks, and thermal/spindle load stability.
 */
export function computeMachineHealth(
  oee: number,
  status: MachineStatus,
  overduePmCount: number,
  temperatureC: number
): number {
  let score = oee * 0.72 + 25;
  if (status === 'downtime') score -= 22;
  else if (status === 'idle') score -= 8;
  else if (status === 'nodata') score -= 30;

  score -= overduePmCount * 7;
  if (temperatureC > 68) score -= (temperatureC - 68) * 1.2;

  return Math.round(Math.max(18, Math.min(99, score)));
}

export interface AggregateMetrics {
  totalMachines: number;
  statusCounts: Record<MachineStatus, number>;
  availability: number;
  performance: number;
  quality: number;
  oee: number;
  healthScore: number;
  plannedOutput: number;
  actualOutput: number;
  downtimeMinutes: number;
  rejectionCount: number;
  rejectionPct: number;
  energyKWh: number;
}

/**
 * Aggregates KPI metrics across a list of machines (for a zone or entire plant).
 */
export function aggregateMachines(machines: Machine[]): AggregateMetrics {
  const statusCounts: Record<MachineStatus, number> = {
    running: 0,
    idle: 0,
    downtime: 0,
    nodata: 0,
  };

  if (machines.length === 0) {
    return {
      totalMachines: 0,
      statusCounts,
      availability: 0,
      performance: 0,
      quality: 0,
      oee: 0,
      healthScore: 0,
      plannedOutput: 0,
      actualOutput: 0,
      downtimeMinutes: 0,
      rejectionCount: 0,
      rejectionPct: 0,
      energyKWh: 0,
    };
  }

  let plannedOutput = 0;
  let actualOutput = 0;
  let downtimeMinutes = 0;
  let rejectionCount = 0;
  let energyKWh = 0;
  let sumA = 0;
  let sumP = 0;
  let sumQ = 0;
  let sumHealth = 0;
  let activeCount = 0;

  for (const m of machines) {
    statusCounts[m.status] += 1;
    plannedOutput += m.plannedOutput;
    actualOutput += m.actualOutput;
    downtimeMinutes += m.downtimeMinutes;
    rejectionCount += m.rejectionCount;
    energyKWh += m.energyKWh;
    sumHealth += m.healthScore;

    if (m.status !== 'nodata') {
      sumA += m.availability;
      sumP += m.performance;
      sumQ += m.quality;
      activeCount += 1;
    }
  }

  const denom = activeCount > 0 ? activeCount : machines.length;
  const availability = Math.round((sumA / denom) * 10) / 10;
  const performance = Math.round((sumP / denom) * 10) / 10;
  const quality = Math.round((sumQ / denom) * 10) / 10;
  const oee = computeOee(availability, performance, quality);
  const healthScore = Math.round(sumHealth / machines.length);
  const rejectionPct =
    actualOutput > 0 ? Math.round((rejectionCount / actualOutput) * 1000) / 10 : 0;

  return {
    totalMachines: machines.length,
    statusCounts,
    availability,
    performance,
    quality,
    oee,
    healthScore,
    plannedOutput: Math.round(plannedOutput),
    actualOutput: Math.round(actualOutput),
    downtimeMinutes: Math.round(downtimeMinutes),
    rejectionCount: Math.round(rejectionCount),
    rejectionPct,
    energyKWh: Math.round(energyKWh),
  };
}

export function getHealthBand(score: number): 'good' | 'warning' | 'critical' {
  if (score >= 80) return 'good';
  if (score >= 60) return 'warning';
  return 'critical';
}

export function getHealthColor(score: number): string {
  const band = getHealthBand(score);
  if (band === 'good') return '#22c55e';
  if (band === 'warning') return '#f59e0b';
  return '#ef4444';
}

export function filterMachinesByZone(machines: Machine[], zoneId: ZoneId): Machine[] {
  return machines.filter((m) => m.zoneId === zoneId);
}
