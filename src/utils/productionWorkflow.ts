import { MachineItem, MachineJobSummary, OrderRecord } from '../data/siteData';

export type OrderProductTypeId =
  | 'kupa-baski'
  | 'tisort-dtf'
  | 'uv-baski'
  | 'dtf-transfer'
  | 'lazer-kesim'
  | 'lazer-gravur'
  | 'matbaa-poster'
  | 'diger';

export interface OrderProductTypeDef {
  id: OrderProductTypeId;
  label: string;
  shortLabel: string;
  recommendedMachineIds: string[];
  defaultUnit: string;
  accent: string;
}

export const ORDER_PRODUCT_TYPES: OrderProductTypeDef[] = [
  {
    id: 'kupa-baski',
    label: 'KUPA BASKI',
    shortLabel: 'Kupa Baskı',
    recommendedMachineIds: ['m-sublimation'],
    defaultUnit: 'adet',
    accent: '#0098E5',
  },
  {
    id: 'tisort-dtf',
    label: 'TİŞÖRT DTF',
    shortLabel: 'Tişört DTF',
    recommendedMachineIds: ['m-dtf'],
    defaultUnit: 'adet',
    accent: '#10B981',
  },
  {
    id: 'uv-baski',
    label: 'UV BASKI',
    shortLabel: 'UV Baskı',
    recommendedMachineIds: ['m-flatbed', 'm-roll-uv'],
    defaultUnit: 'adet',
    accent: '#38BDF8',
  },
  {
    id: 'dtf-transfer',
    label: 'DTF TRANSFER',
    shortLabel: 'DTF Transfer',
    recommendedMachineIds: ['m-dtf'],
    defaultUnit: 'metre',
    accent: '#14B8A6',
  },
  {
    id: 'lazer-kesim',
    label: 'LAZER KESİM',
    shortLabel: 'Lazer Kesim',
    recommendedMachineIds: ['m-cnc-laser'],
    defaultUnit: 'adet',
    accent: '#F59E0B',
  },
  {
    id: 'lazer-gravur',
    label: 'LAZER GRAVÜR',
    shortLabel: 'Lazer Gravür',
    recommendedMachineIds: ['m-fiber-laser', 'm-cnc-laser'],
    defaultUnit: 'adet',
    accent: '#A855F7',
  },
  {
    id: 'matbaa-poster',
    label: 'MATBAA / POSTER',
    shortLabel: 'Matbaa / Poster',
    recommendedMachineIds: ['m-router', 'm-roll-uv', 'm-lamination'],
    defaultUnit: 'adet',
    accent: '#F4006B',
  },
  {
    id: 'diger',
    label: 'DİĞER',
    shortLabel: 'Diğer',
    recommendedMachineIds: [],
    defaultUnit: 'adet',
    accent: '#64748B',
  },
];

export const ORDER_PRIORITY_META: Record<
  NonNullable<OrderRecord['priority']>,
  { label: string; rank: number; pillClass: string; badgeText: string }
> = {
  urgent: {
    label: 'Acil / Ekspres',
    rank: 0,
    pillClass: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/35',
    badgeText: 'Acil',
  },
  high: {
    label: 'Yüksek',
    rank: 1,
    pillClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35',
    badgeText: 'Yüksek',
  },
  normal: {
    label: 'Normal',
    rank: 2,
    pillClass: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30',
    badgeText: 'Normal',
  },
};

export function getProductTypeLabel(typeId?: string): string {
  const found = ORDER_PRODUCT_TYPES.find((p) => p.id === typeId);
  return found ? found.shortLabel : typeId ? typeId : 'Genel Baskı';
}

/**
 * KVKK-safe masking for public Machine Park display.
 * Keeps corporate brand names recognizable while hiding personal names & contact details.
 * Example: "Ahmet Yılmaz" -> "A. Y***"
 * Example: "Karadeniz Teknoloji A.Ş." -> "Karadeniz Tek."
 */
export function maskCustomerName(raw?: string): string {
  const clean = (raw || '').trim();
  if (!clean) return 'Kurumsal Müşteri';
  const corporateTokens = /(a\.ş\.?|ltd\.?|şti\.?|san\.?|tic\.?|kolej|lisesi|okul|otel|ajans|belediye|lojistik|holding|grup|teknoloji|yapı)/i;
  const words = clean.split(/\s+/).filter(Boolean);
  if (corporateTokens.test(clean) && words.length >= 2) {
    return `${words[0]} ${words[1].slice(0, 4)}${words[1].length > 4 ? '.' : ''}`;
  }
  if (words.length === 1) {
    const w = words[0];
    return w.length <= 2 ? `${w}*` : `${w.slice(0, 2)}***`;
  }
  return `${words[0][0].toUpperCase()}. ${words[words.length - 1].slice(0, 2)}***`;
}

export function buildJobSummary(order: OrderRecord): MachineJobSummary {
  const summary: MachineJobSummary = {
    orderCode: String(order.code || '#YDB').slice(0, 32),
    title: String(order.title || 'Baskı İşi').slice(0, 120),
    maskedClient: String(order.customerLabelMasked || maskCustomerName(order.customerName)).slice(0, 64),
    productType: String(getProductTypeLabel(order.productType)).slice(0, 48),
    quantity: Math.max(1, Math.min(1000000, Math.round(Number(order.quantity) || 1))),
    priority: order.priority || 'normal',
  };
  if (order.dueDate && order.dueDate.trim()) {
    summary.dueDate = order.dueDate.trim().slice(0, 20);
  }
  if (order.assignedStaffName && order.assignedStaffName.trim()) {
    summary.assignedStaffName = order.assignedStaffName.trim().slice(0, 60);
  }
  if (order.status === 'in_production') {
    summary.startedAt = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  }
  return summary;
}

export function sortMachineQueue(orders: OrderRecord[]): OrderRecord[] {
  return [...orders].sort((a, b) => {
    // Active in-production jobs stay first
    const aRunning = a.status === 'in_production' ? 0 : 1;
    const bRunning = b.status === 'in_production' ? 0 : 1;
    if (aRunning !== bRunning) return aRunning - bRunning;

    // Then manual queueOrder if set
    const aOrder = a.queueOrder ?? Number.MAX_SAFE_INTEGER;
    const bOrder = b.queueOrder ?? Number.MAX_SAFE_INTEGER;
    if (aOrder !== bOrder) return aOrder - bOrder;

    // Then priority (urgent -> high -> normal)
    const aRank = ORDER_PRIORITY_META[a.priority || 'normal']?.rank ?? 2;
    const bRank = ORDER_PRIORITY_META[b.priority || 'normal']?.rank ?? 2;
    if (aRank !== bRank) return aRank - bRank;

    // Then earliest due date
    if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;
    return String(a.code).localeCompare(String(b.code));
  });
}

export interface ComputedMachineQueueState {
  operationalStatus: NonNullable<MachineItem['operationalStatus']>;
  activeJob: MachineJobSummary | null;
  nextJob: MachineJobSummary | null;
  queuedCount: number;
  activeOrder: OrderRecord | null;
  nextOrder: OrderRecord | null;
  queuedOrders: OrderRecord[];
}

export function computeMachineQueueState(
  machine: MachineItem,
  allOrders: OrderRecord[]
): ComputedMachineQueueState {
  const pending = sortMachineQueue(
    allOrders.filter(
      (o) =>
        o.assignedMachineId === machine.id &&
        o.status !== 'completed' &&
        o.status !== 'cancelled'
    )
  );

  const activeOrder = pending[0] ?? null;
  const nextOrder = pending[1] ?? null;
  const queuedOrders = pending.slice(1);

  let operationalStatus: NonNullable<MachineItem['operationalStatus']> = 'idle';
  if (machine.status === 'offline') operationalStatus = 'offline';
  else if (machine.status === 'maintenance') operationalStatus = 'maintenance';
  else if (activeOrder && activeOrder.status === 'in_production') operationalStatus = 'running';
  else if (activeOrder) operationalStatus = 'running';
  else operationalStatus = 'idle';

  return {
    operationalStatus,
    activeJob: activeOrder ? buildJobSummary(activeOrder) : null,
    nextJob: nextOrder ? buildJobSummary(nextOrder) : null,
    queuedCount: queuedOrders.length,
    activeOrder,
    nextOrder,
    queuedOrders,
  };
}

export function resolveMachineOperationalStatus(
  machine: MachineItem
): NonNullable<MachineItem['operationalStatus']> {
  if (machine.status === 'offline' || machine.operationalStatus === 'offline') return 'offline';
  if (machine.status === 'maintenance' || machine.operationalStatus === 'maintenance') return 'maintenance';
  if (machine.operationalStatus === 'running' || Boolean(machine.activeJob)) return 'running';
  return 'idle';
}

export function formatDueDateTR(iso?: string): string {
  if (!iso) return 'Belirtilmedi';
  const parts = iso.split('-');
  if (parts.length === 3) return `${parts[2]}.${parts[1]}.${parts[0]}`;
  return iso;
}
