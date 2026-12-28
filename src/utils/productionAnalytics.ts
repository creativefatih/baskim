import { MachineItem, OrderRecord, UserProfileRecord } from '../data/siteData';
import { computeMachineQueueState } from './productionWorkflow';

/**
 * Deterministic linear meter conversion factors per unit based on product type.
 * Used when an order does not specify an explicit printed meter measurement.
 */
export const METERS_PER_UNIT_BY_TYPE: Record<string, number> = {
  'dtf-transfer': 1.0,
  'uv-baski': 0.65,
  'matbaa-poster': 0.85,
  'lazer-kesim': 0.45,
  'lazer-gravur': 0.25,
  'tisort-dtf': 0.35,
  'kupa-baski': 0.22,
  diger: 0.5,
};

export function estimateOrderMeters(order: OrderRecord): number {
  const qty = Math.max(1, Number(order.quantity) || 1);
  const key = (order.productType || '').trim().toLowerCase();
  const factor = METERS_PER_UNIT_BY_TYPE[key];
  if (factor !== undefined) {
    return Number((qty * factor).toFixed(1));
  }
  const titleLower = `${order.title || ''} ${order.itemsSummary || ''}`.toLowerCase();
  if (titleLower.includes('branda') || titleLower.includes('vinil') || titleLower.includes('afiş')) {
    return Number((qty * 1.2).toFixed(1));
  }
  if (titleLower.includes('dtf') || titleLower.includes('transfer')) {
    return Number((qty * 0.9).toFixed(1));
  }
  if (titleLower.includes('uv') || titleLower.includes('tabela') || titleLower.includes('pleksi')) {
    return Number((qty * 0.6).toFixed(1));
  }
  if (titleLower.includes('lazer')) {
    return Number((qty * 0.4).toFixed(1));
  }
  if (titleLower.includes('kupa') || titleLower.includes('bardak')) {
    return Number((qty * 0.22).toFixed(1));
  }
  // Fallback for general online store orders using quantity or approximate order value scale
  return Number(Math.max(0.5, qty * 0.45).toFixed(1));
}

export function parseOrderDate(raw?: string): Date | null {
  if (!raw) return null;
  const s = raw.trim();
  if (!s) return null;

  // ISO format YYYY-MM-DD
  const isoMatch = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    const d = new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
    return Number.isNaN(d.getTime()) ? null : d;
  }

  // Turkish format DD.MM.YYYY
  const trMatch = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  if (trMatch) {
    const d = new Date(Number(trMatch[3]), Number(trMatch[2]) - 1, Number(trMatch[1]));
    return Number.isNaN(d.getTime()) ? null : d;
  }

  const parsed = new Date(s);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function toDayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function shortMachineName(title: string): string {
  const cleaned = title
    .replace(/Endüstriyel|Makinesi|Sistemi|Ünitesi|Profesyonel/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.length > 18 ? `${cleaned.slice(0, 16)}…` : cleaned || title;
}

export interface MachineEfficiencyDatum {
  id: string;
  name: string;
  fullName: string;
  category: MachineItem['category'];
  operationalStatus: NonNullable<MachineItem['operationalStatus']>;
  efficiencyPct: number;
  uptimePct: number;
  activeJobs: number;
  queuedJobs: number;
  completedJobs: number;
  totalMeters: number;
}

export function computeMachineEfficiencySeries(
  machines: MachineItem[],
  orders: OrderRecord[],
  categoryFilter: 'all' | MachineItem['category'] = 'all'
): MachineEfficiencyDatum[] {
  const filtered =
    categoryFilter === 'all' ? machines : machines.filter((m) => m.category === categoryFilter);

  return filtered.map((machine) => {
    const queue = computeMachineQueueState(machine, orders);
    const machineOrders = orders.filter(
      (o) => o.assignedMachineId === machine.id && o.status !== 'cancelled'
    );
    const completedJobs = machineOrders.filter((o) => o.status === 'completed').length;
    const activeJobs = queue.activeOrder ? 1 : 0;
    const queuedJobs = queue.queuedCount;
    const totalMeters = Number(
      machineOrders.reduce((sum, o) => sum + estimateOrderMeters(o), 0).toFixed(1)
    );

    const status = queue.operationalStatus;
    let uptimePct = 96;
    if (status === 'offline') uptimePct = 0;
    else if (status === 'maintenance') uptimePct = 42;
    else if (status === 'running') uptimePct = 98;
    else uptimePct = 92;

    // Efficiency reflects active production load + queue momentum + completed throughput
    let efficiencyPct = 0;
    if (status === 'offline') {
      efficiencyPct = 0;
    } else if (status === 'maintenance') {
      efficiencyPct = Math.min(35, completedJobs * 8);
    } else {
      const loadScore = activeJobs * 48 + Math.min(28, queuedJobs * 12) + Math.min(24, completedJobs * 6);
      efficiencyPct = Math.max(0, Math.min(100, loadScore > 0 ? loadScore : 12));
    }

    return {
      id: machine.id,
      name: shortMachineName(machine.title),
      fullName: machine.title,
      category: machine.category,
      operationalStatus: status,
      efficiencyPct,
      uptimePct,
      activeJobs,
      queuedJobs,
      completedJobs,
      totalMeters,
    };
  });
}

export interface DailyPrintMetersDatum {
  dayKey: string;
  label: string;
  meters: number;
  completedMeters: number;
  ordersCount: number;
}

export function computeDailyPrintMetersSeries(
  orders: OrderRecord[],
  days: 7 | 14 = 7,
  anchorDate: Date = new Date()
): DailyPrintMetersDatum[] {
  const buckets = new Map<string, DailyPrintMetersDatum>();
  const start = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate());
  start.setDate(start.getDate() - (days - 1));

  const monthNames = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = toDayKey(d);
    buckets.set(key, {
      dayKey: key,
      label: `${d.getDate()} ${monthNames[d.getMonth()]}`,
      meters: 0,
      completedMeters: 0,
      ordersCount: 0,
    });
  }

  const validOrders = orders.filter((o) => o.status !== 'cancelled');
  validOrders.forEach((order) => {
    const meters = estimateOrderMeters(order);
    const parsed = parseOrderDate(order.createdAtLabel) || parseOrderDate(order.dueDate);
    let targetKey: string | null = null;

    if (parsed) {
      const k = toDayKey(parsed);
      if (buckets.has(k)) targetKey = k;
    }

    // If an order has no date inside the window, attribute active/open work to today so live throughput is visible
    if (!targetKey && order.status !== 'completed') {
      const todayKey = toDayKey(anchorDate);
      if (buckets.has(todayKey)) targetKey = todayKey;
    }

    if (!targetKey) return;
    const bucket = buckets.get(targetKey);
    if (!bucket) return;

    bucket.meters = Number((bucket.meters + meters).toFixed(1));
    if (order.status === 'completed') {
      bucket.completedMeters = Number((bucket.completedMeters + meters).toFixed(1));
    }
    bucket.ordersCount += 1;
  });

  return Array.from(buckets.values());
}

export interface StaffPerformanceDatum {
  uid: string;
  name: string;
  fullName: string;
  title: string;
  completed: number;
  inProduction: number;
  queued: number;
  urgent: number;
  total: number;
  completionRate: number;
  metersHandled: number;
}

export function computeStaffPerformanceSeries(
  users: UserProfileRecord[],
  orders: OrderRecord[]
): StaffPerformanceDatum[] {
  const validOrders = orders.filter((o) => o.status !== 'cancelled');
  const map = new Map<string, StaffPerformanceDatum>();

  // Seed eligible active staff and admins first
  users
    .filter((u) => (u.role === 'staff' && u.staffActive !== false) || u.role === 'admin')
    .forEach((u) => {
      const fullName = (u.displayName || u.email || 'Personel').trim();
      map.set(u.uid, {
        uid: u.uid,
        name: fullName.split(/\s+/)[0] || fullName,
        fullName,
        title: u.staffTitle || (u.role === 'admin' ? 'Yönetici' : 'Operatör'),
        completed: 0,
        inProduction: 0,
        queued: 0,
        urgent: 0,
        total: 0,
        completionRate: 0,
        metersHandled: 0,
      });
    });

  // Accumulate order metrics per assigned staff
  validOrders.forEach((order) => {
    const uid = order.assignedStaffUid || 'unassigned';
    const rawName = (order.assignedStaffName || (uid === 'unassigned' ? 'Atanmamış' : 'Personel')).trim();
    if (!map.has(uid)) {
      if (uid === 'unassigned' && map.size > 0) {
        // Only add unassigned bucket if there really are unassigned orders
      }
      map.set(uid, {
        uid,
        name: uid === 'unassigned' ? 'Atanmamış' : rawName.split(/\s+/)[0] || rawName,
        fullName: rawName,
        title: uid === 'unassigned' ? 'Havuz' : 'Operatör',
        completed: 0,
        inProduction: 0,
        queued: 0,
        urgent: 0,
        total: 0,
        completionRate: 0,
        metersHandled: 0,
      });
    }

    const row = map.get(uid)!;
    row.total += 1;
    row.metersHandled = Number((row.metersHandled + estimateOrderMeters(order)).toFixed(1));
    if (order.priority === 'urgent' && order.status !== 'completed') {
      row.urgent += 1;
    }
    if (order.status === 'completed') row.completed += 1;
    else if (order.status === 'in_production') row.inProduction += 1;
    else row.queued += 1;
  });

  return Array.from(map.values())
    .filter((row) => row.uid !== 'unassigned' || row.total > 0)
    .map((row) => ({
      ...row,
      completionRate: row.total > 0 ? Math.round((row.completed / row.total) * 100) : 0,
    }))
    .sort((a, b) => b.completed - a.completed || b.inProduction - a.inProduction || b.total - a.total);
}
