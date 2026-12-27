import type { MachineItem, OrderRecord } from '../data/siteData';

export type ScheduleSlotState = 'production' | 'maintenance' | 'idle' | 'offline';

export interface ScheduleSlot {
  dayKey: string;
  dayLabel: string;
  state: ScheduleSlotState;
  hours: number;
  label: string;
}

export interface MachineUtilizationMetric {
  machine: MachineItem;
  status: NonNullable<MachineItem['status']>;
  utilizationPercent: number;
  uptimePercent: number;
  queuedJobs: number;
  queuedOrderCodes: string[];
  weeklyRunHours: number;
  weeklyCapacityHours: number;
  nextMaintenanceLabel: string;
  maintenanceUrgency: 'ok' | 'upcoming' | 'active' | 'paused';
  schedule: ScheduleSlot[];
}

export interface FleetAnalyticsSummary {
  metrics: MachineUtilizationMetric[];
  avgUtilization: number;
  avgUptime: number;
  totalQueuedJobs: number;
  activeCount: number;
  maintenanceCount: number;
  offlineCount: number;
}

export const WEEK_DAYS: { key: string; label: string }[] = [
  { key: 'mon', label: 'Pzt' },
  { key: 'tue', label: 'Sal' },
  { key: 'wed', label: 'Çar' },
  { key: 'thu', label: 'Per' },
  { key: 'fri', label: 'Cum' },
  { key: 'sat', label: 'Cmt' },
  { key: 'sun', label: 'Paz' },
];

const WEEKLY_CAPACITY_HOURS = 56;

const CATEGORY_KEYWORDS: Record<MachineItem['category'], string[]> = {
  uv: ['uv', 'pleksi', 'tabela', 'branda', 'vinil', 'afiş', 'folyo', 'laminasyon', 'dekota', 'rulo', 'flatbed', 'kompozit'],
  laser: ['lazer', 'laser', 'cnc', 'fiber', 'markalama', 'kazıma', 'kalem', 'plaket', 'termos', 'metal', 'mdf', 'ahşap', 'kesim'],
  textile: ['dtf', 'tekstil', 'mont', 'tişört', 'forma', 'kupa', 'süblimasyon', 'baskı', 'bez', 'çanta', 'okul', 'kolej', 'sweatshirt'],
};

const BASE_UTILIZATION_BY_ID: Record<string, number> = {
  'm-flatbed': 78,
  'm-roll-uv': 66,
  'm-cnc-laser': 72,
  'm-fiber-laser': 58,
  'm-dtf': 82,
  'm-sublimation': 61,
  'm-lamination': 48,
  'm-router': 63,
};

const BASE_UPTIME_BY_ID: Record<string, number> = {
  'm-flatbed': 98.4,
  'm-roll-uv': 96.8,
  'm-cnc-laser': 97.6,
  'm-fiber-laser': 99.1,
  'm-dtf': 95.9,
  'm-sublimation': 97.2,
  'm-lamination': 98.7,
  'm-router': 96.2,
};

const NEXT_MAINTENANCE_BY_ID: Record<string, { label: string; dayIndex: number; urgency: 'ok' | 'upcoming' }> = {
  'm-flatbed': { label: 'Per 08:00 — Kafa Kalibrasyonu', dayIndex: 3, urgency: 'upcoming' },
  'm-roll-uv': { label: 'Cmt 14:00 — LED Kürleme Kontrolü', dayIndex: 5, urgency: 'ok' },
  'm-cnc-laser': { label: 'Cum 09:00 — Optik Ayna Temizliği', dayIndex: 4, urgency: 'upcoming' },
  'm-fiber-laser': { label: 'Paz 10:00 — Mercek & Fan Bakımı', dayIndex: 6, urgency: 'ok' },
  'm-dtf': { label: 'Çar 08:30 — Beyaz Mürekkep Sirkülasyonu', dayIndex: 2, urgency: 'upcoming' },
  'm-sublimation': { label: 'Cmt 16:00 — Isı Plaka Kalibrasyonu', dayIndex: 5, urgency: 'ok' },
  'm-lamination': { label: 'Paz 11:00 — Merdane Basınç Ayarı', dayIndex: 6, urgency: 'ok' },
  'm-router': { label: 'Per 17:30 — Rulo Gergi Bakımı', dayIndex: 3, urgency: 'ok' },
};

function stableHash(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function isOrderActiveInQueue(order: OrderRecord): boolean {
  if (order.status === 'completed' || order.status === 'cancelled') return false;
  if (order.stage >= 7) return false;
  return true;
}

function orderMatchesMachine(order: OrderRecord, machine: MachineItem): boolean {
  const haystack = `${order.title} ${order.estimate || ''} ${order.notes || ''}`.toLocaleLowerCase('tr-TR');
  const titleWords = machine.title
    .toLocaleLowerCase('tr-TR')
    .split(/[^a-zçğıöşü0-9]+/i)
    .filter((w) => w.length >= 4);

  if (titleWords.some((word) => haystack.includes(word))) {
    return true;
  }

  return CATEGORY_KEYWORDS[machine.category].some((kw) => haystack.includes(kw));
}

export function computeMachineAnalytics(
  machines: MachineItem[],
  orders: OrderRecord[]
): FleetAnalyticsSummary {
  if (machines.length === 0) {
    return {
      metrics: [],
      avgUtilization: 0,
      avgUptime: 0,
      totalQueuedJobs: 0,
      activeCount: 0,
      maintenanceCount: 0,
      offlineCount: 0,
    };
  }

  const activeOrders = orders.filter(isOrderActiveInQueue);

  let activeCount = 0;
  let maintenanceCount = 0;
  let offlineCount = 0;
  let sumUtil = 0;
  let sumUptime = 0;
  let totalQueuedJobs = 0;

  const metrics: MachineUtilizationMetric[] = machines.map((machine, idx) => {
    const status: NonNullable<MachineItem['status']> = machine.status || 'active';
    const hash = stableHash(machine.id || machine.title || `m-${idx}`);

    const matchedOrders = activeOrders.filter((ord) => orderMatchesMachine(ord, machine));
    const queuedOrderCodes = matchedOrders.map((o) => o.code);
    const queuedJobs = matchedOrders.length;

    const baseUtil = BASE_UTILIZATION_BY_ID[machine.id] ?? (50 + (hash % 32));
    const baseUptime = BASE_UPTIME_BY_ID[machine.id] ?? Number((94 + (hash % 55) / 10).toFixed(1));
    const maintInfo = NEXT_MAINTENANCE_BY_ID[machine.id] ?? {
      label: `${WEEK_DAYS[(hash % 5) + 1].label} 09:00 — Periyodik Bakım`,
      dayIndex: (hash % 5) + 1,
      urgency: (hash % 2 === 0 ? 'upcoming' : 'ok') as 'ok' | 'upcoming',
    };

    let utilizationPercent: number;
    let uptimePercent: number;
    let nextMaintenanceLabel: string;
    let maintenanceUrgency: MachineUtilizationMetric['maintenanceUrgency'];

    if (status === 'active') {
      activeCount += 1;
      utilizationPercent = clamp(Math.round(baseUtil + queuedJobs * 6), 15, 98);
      uptimePercent = clamp(Number((baseUptime - Math.min(queuedJobs, 4) * 0.15).toFixed(1)), 88, 99.9);
      nextMaintenanceLabel = maintInfo.label;
      maintenanceUrgency = maintInfo.urgency;
    } else if (status === 'maintenance') {
      maintenanceCount += 1;
      utilizationPercent = clamp(Math.round(baseUtil * 0.25), 0, 28);
      uptimePercent = clamp(Number((baseUptime - 14.5).toFixed(1)), 68, 86);
      nextMaintenanceLabel = 'Aktif Bakım Sürüyor';
      maintenanceUrgency = 'active';
    } else {
      offlineCount += 1;
      utilizationPercent = 0;
      uptimePercent = 0;
      nextMaintenanceLabel = 'Hat Devre Dışı — Yeniden Başlatma Bekleniyor';
      maintenanceUrgency = 'paused';
    }

    const weeklyRunHours = Math.round((WEEKLY_CAPACITY_HOURS * utilizationPercent) / 100);

    const schedule: ScheduleSlot[] = WEEK_DAYS.map((day, dayIdx) => {
      if (status === 'offline') {
        return {
          dayKey: day.key,
          dayLabel: day.label,
          state: 'offline',
          hours: 0,
          label: 'Devre dışı',
        };
      }

      if (status === 'maintenance') {
        if (dayIdx <= 2) {
          return {
            dayKey: day.key,
            dayLabel: day.label,
            state: 'maintenance',
            hours: 4,
            label: 'Servis / parça kalibrasyonu',
          };
        }
        return {
          dayKey: day.key,
          dayLabel: day.label,
          state: dayIdx === 6 ? 'idle' : 'idle',
          hours: 0,
          label: 'Bakım sonrası bekleme',
        };
      }

      if (dayIdx === maintInfo.dayIndex) {
        return {
          dayKey: day.key,
          dayLabel: day.label,
          state: 'maintenance',
          hours: 3,
          label: maintInfo.label,
        };
      }

      if (dayIdx === 6) {
        return {
          dayKey: day.key,
          dayLabel: day.label,
          state: queuedJobs >= 2 ? 'production' : 'idle',
          hours: queuedJobs >= 2 ? 4 : 0,
          label: queuedJobs >= 2 ? 'Ek vardiya üretim kuyruğu' : 'Hafta sonu bekleme',
        };
      }

      const dayLoad = clamp(Math.round((utilizationPercent / 100) * 9 - ((hash + dayIdx) % 2)), 3, 9);
      return {
        dayKey: day.key,
        dayLabel: day.label,
        state: dayLoad >= 4 ? 'production' : 'idle',
        hours: dayLoad,
        label: queuedJobs > 0 ? `${dayLoad}s planlı üretim • ${queuedJobs} iş kuyrukta` : `${dayLoad}s rutin üretim`,
      };
    });

    sumUtil += utilizationPercent;
    sumUptime += uptimePercent;
    totalQueuedJobs += queuedJobs;

    return {
      machine,
      status,
      utilizationPercent,
      uptimePercent,
      queuedJobs,
      queuedOrderCodes,
      weeklyRunHours,
      weeklyCapacityHours: WEEKLY_CAPACITY_HOURS,
      nextMaintenanceLabel,
      maintenanceUrgency,
      schedule,
    };
  });

  return {
    metrics,
    avgUtilization: Math.round(sumUtil / machines.length),
    avgUptime: Number((sumUptime / machines.length).toFixed(1)),
    totalQueuedJobs,
    activeCount,
    maintenanceCount,
    offlineCount,
  };
}
