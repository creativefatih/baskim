import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BellOff,
  CheckCircle2,
  Cpu,
  Plus,
  RefreshCw,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ORDER_STAGES, OrderRecord } from '../../data/siteData';
import {
  NotificationPrefs,
  ProductionAlertKind,
  getBrowserNotificationPermission,
  loadNotificationPrefs,
  playProductionAlertSound,
  requestBrowserNotificationPermission,
  saveNotificationPrefs,
  sendBrowserNotification,
} from '../../utils/notificationSound';

export interface ProductionAlertItem {
  id: string;
  kind: ProductionAlertKind;
  title: string;
  message: string;
  code?: string;
  timestamp: string;
}

type AlertListener = (items: ProductionAlertItem[]) => void;
type PrefsListener = (prefs: NotificationPrefs) => void;

const MAX_HISTORY = 25;
const MAX_VISIBLE_TOASTS = 4;

let alertHistory: ProductionAlertItem[] = [];
let currentPrefs: NotificationPrefs = loadNotificationPrefs();
let activeStaffAlertSubscribers = 0;
const alertListeners = new Set<AlertListener>();
const prefsListeners = new Set<PrefsListener>();
const toastCallbacks = new Set<(item: ProductionAlertItem) => void>();

function notifyHistoryListeners() {
  const snapshot = [...alertHistory];
  alertListeners.forEach((cb) => cb(snapshot));
}

function notifyPrefsListeners() {
  const snapshot = { ...currentPrefs };
  prefsListeners.forEach((cb) => cb(snapshot));
}

export function getNotificationPrefs(): NotificationPrefs {
  return { ...currentPrefs };
}

export function updateNotificationPrefs(patch: Partial<NotificationPrefs>): NotificationPrefs {
  currentPrefs = { ...currentPrefs, ...patch };
  saveNotificationPrefs(currentPrefs);
  notifyPrefsListeners();
  return { ...currentPrefs };
}

export function clearAlertHistory(): void {
  alertHistory = [];
  notifyHistoryListeners();
}

export function emitProductionAlert(input: {
  kind: ProductionAlertKind;
  title: string;
  message: string;
  code?: string;
}): ProductionAlertItem | null {
  // Never emit, record, chime, or show OS notifications when no authorized Admin/Staff is active
  if (activeStaffAlertSubscribers <= 0) {
    return null;
  }

  const item: ProductionAlertItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kind: input.kind,
    title: input.title,
    message: input.message,
    code: input.code,
    timestamp: new Date().toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
  };

  alertHistory = [item, ...alertHistory].slice(0, MAX_HISTORY);
  notifyHistoryListeners();

  if (currentPrefs.soundEnabled) {
    playProductionAlertSound(item.kind);
  }
  if (currentPrefs.toastsEnabled) {
    toastCallbacks.forEach((cb) => cb(item));
  }
  if (currentPrefs.desktopEnabled) {
    sendBrowserNotification(item.title, item.message, item.code || item.id);
  }

  return item;
}

const ORDER_STATUS_TR: Record<NonNullable<OrderRecord['status']>, string> = {
  open: 'Sırada / Açık',
  in_production: 'Baskıda',
  completed: 'Tamamlandı',
  cancelled: 'İptal Edildi',
};

function getAlertVisual(kind: ProductionAlertKind) {
  if (kind === 'complete') {
    return {
      icon: CheckCircle2,
      border: 'border-emerald-500/45',
      badge: 'bg-emerald-500/20 text-emerald-300',
      accentBar: 'bg-emerald-400',
    };
  }
  if (kind === 'urgent') {
    return {
      icon: AlertTriangle,
      border: 'border-amber-500/50',
      badge: 'bg-amber-500/20 text-amber-300',
      accentBar: 'bg-amber-400',
    };
  }
  if (kind === 'new') {
    return {
      icon: Plus,
      border: 'border-sky-500/45',
      badge: 'bg-sky-500/20 text-sky-300',
      accentBar: 'bg-sky-400',
    };
  }
  return {
    icon: RefreshCw,
    border: 'border-cyan-500/40',
    badge: 'bg-cyan-500/20 text-cyan-300',
    accentBar: 'bg-cyan-400',
  };
}

function checkCanReceiveAlerts(
  authReady: boolean,
  firebaseUser: { emailVerified?: boolean } | null,
  isAdmin: boolean,
  isStaff: boolean,
  role?: string,
  staffActive?: boolean
): boolean {
  if (!authReady || !firebaseUser || !firebaseUser.emailVerified) return false;
  if (isAdmin) return true;
  return isStaff && role === 'staff' && staffActive !== false;
}

/**
 * Global real-time production alert monitor & toast stack.
 * Active ONLY for signed-in, email-verified staff and admin users.
 */
export const LiveNotificationCenter: React.FC = () => {
  const { authReady, firebaseUser, userProfile, isAdmin, isStaff, orders, machines } = useApp();
  const canReceiveAlerts = checkCanReceiveAlerts(
    authReady,
    firebaseUser,
    isAdmin,
    isStaff,
    userProfile?.role,
    userProfile?.staffActive
  );
  const [toasts, setToasts] = useState<ProductionAlertItem[]>([]);

  const ordersHydratedRef = useRef(false);
  const machinesHydratedRef = useRef(false);
  const toastTimersRef = useRef<Map<string, number>>(new Map());
  const prevOrdersRef = useRef<
    Map<string, { status?: string; stage?: number; machineId?: string; staffUid?: string; priority?: string }>
  >(new Map());
  const prevMachinesRef = useRef<
    Map<string, { activeCode?: string; status?: string; opStatus?: string; title: string }>
  >(new Map());

  // Subscribe to toast display events ONLY while authorized as verified Admin or active Staff
  useEffect(() => {
    if (!canReceiveAlerts) {
      return;
    }

    activeStaffAlertSubscribers += 1;
    const timers = toastTimersRef.current;

    const onToast = (item: ProductionAlertItem) => {
      setToasts((prev) => [item, ...prev].slice(0, MAX_VISIBLE_TOASTS));
      const timerId = window.setTimeout(() => {
        timers.delete(item.id);
        setToasts((prev) => prev.filter((t) => t.id !== item.id));
      }, 6500);
      timers.set(item.id, timerId);
    };

    toastCallbacks.add(onToast);
    return () => {
      activeStaffAlertSubscribers = Math.max(0, activeStaffAlertSubscribers - 1);
      toastCallbacks.delete(onToast);
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, [canReceiveAlerts]);

  // Reset baselines, pending timers, toasts, and global alert history whenever unauthorized
  useEffect(() => {
    if (!canReceiveAlerts) {
      ordersHydratedRef.current = false;
      machinesHydratedRef.current = false;
      prevOrdersRef.current.clear();
      prevMachinesRef.current.clear();
      toastTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
      toastTimersRef.current.clear();
      setToasts([]);
      clearAlertHistory();
    }
  }, [canReceiveAlerts]);

  // Watch live order snapshot diffs
  useEffect(() => {
    if (!canReceiveAlerts) return;
    const entries = Object.values(orders);

    if (!ordersHydratedRef.current) {
      const next = new Map<
        string,
        { status?: string; stage?: number; machineId?: string; staffUid?: string; priority?: string }
      >();
      entries.forEach((o) => {
        next.set(o.code, {
          status: o.status,
          stage: o.stage,
          machineId: o.assignedMachineId,
          staffUid: o.assignedStaffUid,
          priority: o.priority,
        });
      });
      prevOrdersRef.current = next;
      if (entries.length > 0) {
        ordersHydratedRef.current = true;
      }
      return;
    }

    const prevMap = prevOrdersRef.current;
    const nextMap = new Map<
      string,
      { status?: string; stage?: number; machineId?: string; staffUid?: string; priority?: string }
    >();

    entries.forEach((o) => {
      nextMap.set(o.code, {
        status: o.status,
        stage: o.stage,
        machineId: o.assignedMachineId,
        staffUid: o.assignedStaffUid,
        priority: o.priority,
      });

      const prev = prevMap.get(o.code);
      if (!prev) {
        const isUrgent = o.priority === 'urgent';
        emitProductionAlert({
          kind: isUrgent ? 'urgent' : 'new',
          code: o.code,
          title: isUrgent ? `Acil Sipariş: ${o.code}` : `Yeni Sipariş: ${o.code}`,
          message: `${o.title}${o.assignedMachineName ? ` · ${o.assignedMachineName}` : ''}`,
        });
        return;
      }

      if (prev.status !== o.status && o.status) {
        const label = ORDER_STATUS_TR[o.status] || o.status;
        emitProductionAlert({
          kind: o.status === 'completed' ? 'complete' : 'status',
          code: o.code,
          title:
            o.status === 'completed'
              ? `İş Tamamlandı: ${o.code}`
              : `Durum Güncellendi: ${o.code}`,
          message: `${o.title} → ${label}${o.assignedMachineName ? ` (${o.assignedMachineName})` : ''}`,
        });
        return;
      }

      if (prev.stage !== o.stage && typeof o.stage === 'number') {
        const stageLabel = ORDER_STAGES[Math.max(0, Math.min(ORDER_STAGES.length - 1, o.stage - 1))];
        emitProductionAlert({
          kind: o.stage >= ORDER_STAGES.length ? 'complete' : 'status',
          code: o.code,
          title: `Aşama İlerledi: ${o.code}`,
          message: `${o.title} → ${stageLabel || `Aşama ${o.stage}`}`,
        });
        return;
      }

      if (prev.machineId !== o.assignedMachineId && o.assignedMachineName) {
        emitProductionAlert({
          kind: o.priority === 'urgent' ? 'urgent' : 'status',
          code: o.code,
          title: `Makine Atandı: ${o.code}`,
          message: `${o.title} → ${o.assignedMachineName}`,
        });
      }
    });

    prevOrdersRef.current = nextMap;
  }, [canReceiveAlerts, orders]);

  // Watch live machine activeJob & operationalStatus diffs
  useEffect(() => {
    if (!canReceiveAlerts) return;

    if (!machinesHydratedRef.current) {
      const next = new Map<
        string,
        { activeCode?: string; status?: string; opStatus?: string; title: string }
      >();
      machines.forEach((m) => {
        next.set(m.id, {
          activeCode: m.activeJob?.orderCode,
          status: m.status,
          opStatus: m.operationalStatus,
          title: m.title,
        });
      });
      prevMachinesRef.current = next;
      if (machines.length > 0) {
        machinesHydratedRef.current = true;
      }
      return;
    }

    const prevMap = prevMachinesRef.current;
    const nextMap = new Map<
      string,
      { activeCode?: string; status?: string; opStatus?: string; title: string }
    >();

    machines.forEach((m) => {
      const activeCode = m.activeJob?.orderCode;
      nextMap.set(m.id, {
        activeCode,
        status: m.status,
        opStatus: m.operationalStatus,
        title: m.title,
      });

      const prev = prevMap.get(m.id);
      if (!prev) return;

      if (prev.activeCode && prev.activeCode !== activeCode) {
        emitProductionAlert({
          kind: 'complete',
          code: prev.activeCode,
          title: `${m.title} — İş Geçişi`,
          message: activeCode
            ? `${prev.activeCode} tamamlandı, sıradaki iş: ${activeCode}`
            : `${prev.activeCode} tamamlandı, makine boşta bekliyor.`,
        });
        return;
      }

      if (prev.status !== m.status && m.status === 'maintenance') {
        emitProductionAlert({
          kind: 'urgent',
          title: `${m.title} Bakımda`,
          message: 'Makine bakım moduna alındı. Sıradaki işler bekletiliyor.',
        });
      }
    });

    prevMachinesRef.current = nextMap;
  }, [canReceiveAlerts, machines]);

  if (!canReceiveAlerts || toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Canlı Üretim Bildirimleri"
      className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-[85] flex flex-col gap-2.5 w-[min(360px,calc(100vw-2rem))] pointer-events-none"
    >
      {toasts.map((toast) => {
        const visual = getAlertVisual(toast.kind);
        const Icon = visual.icon;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto relative overflow-hidden rounded-2xl bg-[#0B1628]/95 backdrop-blur-md text-white border ${visual.border} shadow-2xl p-3.5 flex items-start gap-3 transition-all`}
          >
            <span className={`absolute left-0 top-0 bottom-0 w-1 ${visual.accentBar}`} />
            <div
              className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center ${visual.badge}`}
            >
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-white truncate">{toast.title}</p>
                <span className="font-mono text-[10px] text-slate-400 shrink-0 tabular-nums">
                  {toast.timestamp}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-snug line-clamp-2">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              aria-label="Bildirimi kapat"
              className="text-slate-400 hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

interface NotificationBellControlsProps {
  variant?: 'light' | 'dark';
}

/**
 * Compact settings & live alert history popover for AdminPortal & StaffPortal headers.
 */
export const NotificationBellControls: React.FC<NotificationBellControlsProps> = ({
  variant = 'light',
}) => {
  const { authReady, firebaseUser, userProfile, isAdmin, isStaff } = useApp();
  const canReceiveAlerts = checkCanReceiveAlerts(
    authReady,
    firebaseUser,
    isAdmin,
    isStaff,
    userProfile?.role,
    userProfile?.staffActive
  );
  const [open, setOpen] = useState(false);
  const [prefs, setPrefs] = useState<NotificationPrefs>(() => getNotificationPrefs());
  const [history, setHistory] = useState<ProductionAlertItem[]>(() => [...alertHistory]);
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    getBrowserNotificationPermission()
  );
  const [permFeedback, setPermFeedback] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onHistory = (items: ProductionAlertItem[]) => setHistory(items);
    const onPrefs = (next: NotificationPrefs) => setPrefs(next);
    alertListeners.add(onHistory);
    prefsListeners.add(onPrefs);
    return () => {
      alertListeners.delete(onHistory);
      prefsListeners.delete(onPrefs);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const handleToggleDesktop = async () => {
    setPermFeedback(null);
    if (prefs.desktopEnabled) {
      updateNotificationPrefs({ desktopEnabled: false });
      return;
    }
    const result = await requestBrowserNotificationPermission();
    setPermission(result);
    if (result === 'granted') {
      updateNotificationPrefs({ desktopEnabled: true });
      setPermFeedback('Masaüstü bildirimleri etkinleştirildi.');
    } else if (result === 'unsupported') {
      setPermFeedback('Bu tarayıcı masaüstü bildirimlerini desteklemiyor.');
    } else {
      setPermFeedback('Tarayıcı bildirim izni reddedildi. Tarayıcı ayarlarından izin verebilirsiniz.');
    }
  };

  const handleTestAlert = () => {
    emitProductionAlert({
      kind: 'complete',
      code: '#TEST',
      title: 'Test Uyarısı: UV Baskı Tamamlandı',
      message: 'Canlı bildirim ve sesli uyarı sistemi aktif olarak çalışıyor.',
    });
  };

  const buttonClass =
    variant === 'dark'
      ? 'inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap'
      : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-brand-navy dark:text-white hover:border-primary transition-colors cursor-pointer whitespace-nowrap';

  if (!canReceiveAlerts) return null;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Anlık Bildirim ve Ses Ayarları"
        className={buttonClass}
      >
        {prefs.soundEnabled ? (
          <Volume2 className={`w-3.5 h-3.5 ${variant === 'dark' ? 'text-emerald-400' : 'text-emerald-500'}`} />
        ) : (
          <VolumeX className="w-3.5 h-3.5 text-slate-400" />
        )}
        <span className="hidden sm:inline">Canlı Uyarı</span>
        {history.length > 0 && (
          <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 font-mono text-[10px] tabular-nums">
            {history.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-w-[90vw] z-50 rounded-2xl bg-white dark:bg-[#0D1A2D] text-brand-navy dark:text-white border border-light-outline-variant dark:border-white/15 shadow-2xl p-3.5 flex flex-col gap-3">
          <div className="flex items-center justify-between pb-2 border-b border-light-outline-variant dark:border-white/10">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-primary" />
              <span className="text-xs font-extrabold">Anlık Üretim Bildirimleri</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Kapat"
              className="text-slate-400 hover:text-brand-navy dark:hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => updateNotificationPrefs({ soundEnabled: !prefs.soundEnabled })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 flex items-center justify-between text-xs cursor-pointer transition-colors"
            >
              <span className="inline-flex items-center gap-2 font-semibold">
                {prefs.soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                )}
                Sesli Uyarı (Web Audio)
              </span>
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                  prefs.soundEnabled
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                    : 'bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-slate-400'
                }`}
              >
                {prefs.soundEnabled ? 'Açık' : 'Kapalı'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => updateNotificationPrefs({ toastsEnabled: !prefs.toastsEnabled })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 flex items-center justify-between text-xs cursor-pointer transition-colors"
            >
              <span className="inline-flex items-center gap-2 font-semibold">
                {prefs.toastsEnabled ? (
                  <Bell className="w-3.5 h-3.5 text-primary" />
                ) : (
                  <BellOff className="w-3.5 h-3.5 text-slate-400" />
                )}
                Ekran İçi Toast Uyarıları
              </span>
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                  prefs.toastsEnabled
                    ? 'bg-primary/15 text-primary'
                    : 'bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-slate-400'
                }`}
              >
                {prefs.toastsEnabled ? 'Açık' : 'Kapalı'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleDesktop}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 flex items-center justify-between text-xs cursor-pointer transition-colors"
            >
              <span className="inline-flex items-center gap-2 font-semibold">
                <Cpu className="w-3.5 h-3.5 text-sky-500" />
                Tarayıcı Bildirimi
              </span>
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                  prefs.desktopEnabled && permission === 'granted'
                    ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
                    : 'bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-slate-400'
                }`}
              >
                {prefs.desktopEnabled && permission === 'granted' ? 'Aktif' : 'Kapalı'}
              </span>
            </button>

            {permFeedback && (
              <p className="text-[11px] text-amber-600 dark:text-amber-300 px-1 leading-snug">
                {permFeedback}
              </p>
            )}

            <button
              type="button"
              onClick={handleTestAlert}
              className="w-full px-3 py-2 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold transition-colors cursor-pointer"
            >
              Test Bildirimi ve Ses Çal
            </button>
          </div>

          <div className="pt-2 border-t border-light-outline-variant dark:border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Son Canlı Olaylar
              </span>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={clearAlertHistory}
                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400 hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  Temizle
                </button>
              )}
            </div>
            {history.length === 0 ? (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 py-3 text-center">
                Henüz yeni bir üretim olayı yakalanmadı.
              </p>
            ) : (
              <div className="max-h-48 overflow-y-auto flex flex-col gap-1.5 pr-1">
                {history.slice(0, 10).map((item) => {
                  const visual = getAlertVisual(item.kind);
                  const Icon = visual.icon;
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl p-2 bg-slate-50 dark:bg-white/5 flex items-start gap-2"
                    >
                      <Icon className="w-3.5 h-3.5 mt-0.5 text-primary shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold truncate">{item.title}</span>
                          <span className="font-mono text-[9px] text-slate-400 shrink-0 tabular-nums">
                            {item.timestamp}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          {item.message}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
