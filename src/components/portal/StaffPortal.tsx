import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Cpu,
  Pause,
  Play,
  Plus,
  Search,
  SkipForward,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ORDER_STAGES, OrderRecord } from '../../data/siteData';
import {
  ORDER_PRIORITY_META,
  computeMachineQueueState,
  formatDueDateTR,
  getProductTypeLabel,
} from '../../utils/productionWorkflow';
import { NewOrderModal } from './NewOrderModal';
import { NotificationBellControls } from './LiveNotificationCenter';

type StaffTab = 'mine' | 'machines' | 'all' | 'team';

interface StaffPortalProps {
  embeddedInAdmin?: boolean;
  onOrderCreated?: (order: OrderRecord) => void;
  onOpenUsersModule?: () => void;
}

export const StaffPortal: React.FC<StaffPortalProps> = ({
  embeddedInAdmin = false,
  onOrderCreated,
  onOpenUsersModule,
}) => {
  const {
    firebaseUser,
    userProfile,
    isAdmin,
    machines,
    orders,
    allUsers,
    updateOrderAdmin,
    advanceMachineJob,
  } = useApp();

  const [tab, setTab] = useState<StaffTab>(embeddedInAdmin ? 'machines' : 'mine');
  const [search, setSearch] = useState('');
  const [machineFilter, setMachineFilter] = useState<string>('all');
  const [staffFilter, setStaffFilter] = useState<string>('all');
  const [showNewOrder, setShowNewOrder] = useState(false);
  const [modalDefaults, setModalDefaults] = useState<{
    staffUid?: string;
    machineId?: string;
  }>({});
  const [busyMachineId, setBusyMachineId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const notify = (text: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3500);
  };

  const openNewOrderWith = (defaults?: { staffUid?: string; machineId?: string }) => {
    setModalDefaults(defaults || {});
    setShowNewOrder(true);
  };

  const orderList = useMemo(() => Object.values(orders), [orders]);

  // Assignable staff roster (active staff + admins)
  const teamRoster = useMemo(() => {
    const eligible = allUsers.filter(
      (u) => (u.role === 'staff' && u.staffActive !== false) || u.role === 'admin'
    );
    const list = eligible.map((u) => {
      const assigned = orderList.filter(
        (o) =>
          o.assignedStaffUid === u.uid &&
          o.status !== 'completed' &&
          o.status !== 'cancelled'
      );
      const running = assigned.filter((o) => o.status === 'in_production').length;
      const urgent = assigned.filter((o) => o.priority === 'urgent').length;
      const completed = orderList.filter(
        (o) => o.assignedStaffUid === u.uid && o.status === 'completed'
      ).length;
      return {
        uid: u.uid,
        name: u.displayName || u.email,
        email: u.email,
        role: u.role,
        title: u.staffTitle || (u.role === 'admin' ? 'Yönetici / Süpervizör' : 'Üretim Operatörü'),
        activeCount: assigned.length,
        runningCount: running,
        urgentCount: urgent,
        completedCount: completed,
      };
    });
    if (firebaseUser && !list.some((s) => s.uid === firebaseUser.uid)) {
      list.unshift({
        uid: firebaseUser.uid,
        name: userProfile?.displayName || firebaseUser.displayName || firebaseUser.email || 'Aktif Operatör',
        email: firebaseUser.email || '',
        role: isAdmin ? 'admin' : 'staff',
        title: userProfile?.staffTitle || (isAdmin ? 'Yönetici' : 'Operatör'),
        activeCount: orderList.filter(
          (o) =>
            o.assignedStaffUid === firebaseUser.uid &&
            o.status !== 'completed' &&
            o.status !== 'cancelled'
        ).length,
        runningCount: orderList.filter(
          (o) =>
            o.assignedStaffUid === firebaseUser.uid &&
            o.status === 'in_production'
        ).length,
        urgentCount: orderList.filter(
          (o) =>
            o.assignedStaffUid === firebaseUser.uid &&
            o.priority === 'urgent' &&
            o.status !== 'completed'
        ).length,
        completedCount: orderList.filter(
          (o) =>
            o.assignedStaffUid === firebaseUser.uid &&
            o.status === 'completed'
        ).length,
      });
    }
    return list;
  }, [allUsers, orderList, firebaseUser, userProfile, isAdmin]);

  const myOrders = useMemo(() => {
    const uid = firebaseUser?.uid;
    return orderList.filter(
      (o) =>
        o.assignedStaffUid === uid &&
        o.status !== 'completed' &&
        o.status !== 'cancelled'
    );
  }, [orderList, firebaseUser?.uid]);

  const filteredAllOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orderList
      .filter((o) => o.status !== 'cancelled')
      .filter((o) => (machineFilter === 'all' ? true : o.assignedMachineId === machineFilter))
      .filter((o) => (staffFilter === 'all' ? true : o.assignedStaffUid === staffFilter))
      .filter((o) => {
        if (!q) return true;
        return `${o.code} ${o.title} ${o.customerName || ''} ${o.assignedMachineName || ''} ${o.assignedStaffName || ''}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => {
        const aDone = a.status === 'completed' ? 1 : 0;
        const bDone = b.status === 'completed' ? 1 : 0;
        if (aDone !== bDone) return aDone - bDone;
        const aRank = ORDER_PRIORITY_META[a.priority || 'normal']?.rank ?? 2;
        const bRank = ORDER_PRIORITY_META[b.priority || 'normal']?.rank ?? 2;
        return aRank - bRank;
      });
  }, [orderList, search, machineFilter, staffFilter]);

  const machineQueues = useMemo(
    () =>
      machines.map((m) => ({
        machine: m,
        state: computeMachineQueueState(m, orderList),
      })),
    [machines, orderList]
  );

  const runningMachinesCount = machineQueues.filter(
    (mq) => mq.state.operationalStatus === 'running'
  ).length;
  const idleMachinesCount = machineQueues.filter(
    (mq) => mq.state.operationalStatus === 'idle'
  ).length;
  const totalQueuedJobs = machineQueues.reduce((sum, mq) => sum + mq.state.queuedCount, 0);
  const completedCount = orderList.filter((o) => o.status === 'completed').length;

  const handleMachineAction = async (
    machineId: string,
    machineTitle: string,
    action: 'start' | 'pause' | 'complete_next'
  ) => {
    setBusyMachineId(machineId);
    try {
      await advanceMachineJob(machineId, action);
      if (action === 'start') notify(`${machineTitle}: iş baskıya alındı.`);
      else if (action === 'pause') notify(`${machineTitle}: iş beklemeye alındı.`);
      else notify(`${machineTitle}: aktif iş tamamlandı ve sıradaki işe geçildi.`);
    } catch {
      notify(`${machineTitle} durumu güncellenemedi.`, 'err');
    } finally {
      setBusyMachineId(null);
    }
  };

  const renderOrderCard = (ord: OrderRecord) => {
    const priority = ORDER_PRIORITY_META[ord.priority || 'normal'];
    const isCompleted = ord.status === 'completed';
    const isRunning = ord.status === 'in_production';
    return (
      <div
        key={ord.code}
        className="rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3.5 shadow-2xs"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold text-primary">{ord.code}</span>
              <span
                className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${priority.pillClass}`}
              >
                {priority.badgeText}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/10 text-[11px] font-medium text-brand-navy dark:text-slate-200">
                {getProductTypeLabel(ord.productType)} · {ord.quantity || 1} ad.
              </span>
              {isRunning && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Baskıda
                </span>
              )}
              {isCompleted && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-600 dark:text-sky-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Tamamlandı
                </span>
              )}
            </div>
            <h3 className="font-headline text-title-md text-brand-navy dark:text-white mt-1.5">
              {ord.title}
            </h3>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Müşteri:{' '}
              <strong className="text-brand-navy dark:text-white">
                {ord.customerName || 'Genel'}
              </strong>
              {ord.dueDate ? ` · Teslim: ${formatDueDateTR(ord.dueDate)}` : ''}
            </p>
            {ord.notes && <p className="text-xs text-primary mt-1.5">Not: {ord.notes}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              disabled={!ord.id}
              value={ord.status || 'open'}
              onChange={async (e) => {
                const next = e.target.value as NonNullable<OrderRecord['status']>;
                await updateOrderAdmin(ord, {
                  status: next,
                  stage:
                    next === 'completed'
                      ? 7
                      : next === 'in_production'
                        ? Math.max(3, ord.stage)
                        : ord.stage,
                });
                notify(`${ord.code} durumu güncellendi.`);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <option value="open">Sırada / Açık</option>
              <option value="in_production">Baskıda</option>
              <option value="completed">Tamamlandı</option>
            </select>
            {ord.id && !isCompleted && ord.stage < 7 && (
              <button
                type="button"
                onClick={async () => {
                  const nextStage = ord.stage + 1;
                  await updateOrderAdmin(ord, {
                    stage: nextStage,
                    status: nextStage === 7 ? 'completed' : 'in_production',
                  });
                  notify(`${ord.code} → ${ORDER_STAGES[nextStage - 1]}`);
                }}
                className="px-3 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-industrial-orange-hover cursor-pointer"
              >
                İlerlet →
              </button>
            )}
          </div>
        </div>

        {/* Inline Machine / Staff / Priority Assignment Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant/70 dark:border-white/10 text-xs">
          <div>
            <label className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              <Cpu className="w-3 h-3 text-primary" />
              <span>Üretim Makinesi</span>
            </label>
            <select
              disabled={!ord.id}
              value={ord.assignedMachineId || ''}
              onChange={async (e) => {
                const mid = e.target.value;
                const found = machines.find((m) => m.id === mid);
                await updateOrderAdmin(ord, {
                  assignedMachineId: mid || '',
                  assignedMachineName: found?.title || '',
                });
                notify(
                  found
                    ? `${ord.code} → ${found.title} makinesine atandı.`
                    : `${ord.code} makine ataması kaldırıldı.`
                );
              }}
              className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium cursor-pointer disabled:opacity-50"
            >
              <option value="">Makine Atanmadı</option>
              {machines.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              <UserCheck className="w-3 h-3 text-emerald-500" />
              <span>Sorumlu Personel</span>
            </label>
            <select
              disabled={!ord.id}
              value={ord.assignedStaffUid || ''}
              onChange={async (e) => {
                const uid = e.target.value;
                const found = teamRoster.find((s) => s.uid === uid);
                await updateOrderAdmin(ord, {
                  assignedStaffUid: uid || '',
                  assignedStaffName: found?.name || '',
                });
                notify(
                  found
                    ? `${ord.code} → ${found.name} sorumluluğuna atandı.`
                    : `${ord.code} personel ataması kaldırıldı.`
                );
              }}
              className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium cursor-pointer disabled:opacity-50"
            >
              <option value="">Personel Atanmadı</option>
              {teamRoster.map((s) => (
                <option key={s.uid} value={s.uid}>
                  {s.name} ({s.title})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Öncelik Seviyesi
            </label>
            <select
              disabled={!ord.id}
              value={ord.priority || 'normal'}
              onChange={async (e) => {
                const nextPrio = e.target.value as 'normal' | 'high' | 'urgent';
                await updateOrderAdmin(ord, { priority: nextPrio });
                notify(`${ord.code} önceliği: ${ORDER_PRIORITY_META[nextPrio].label}`);
              }}
              className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium cursor-pointer disabled:opacity-50"
            >
              <option value="normal">{ORDER_PRIORITY_META.normal.label}</option>
              <option value="high">{ORDER_PRIORITY_META.high.label}</option>
              <option value="urgent">{ORDER_PRIORITY_META.urgent.label}</option>
            </select>
          </div>
        </div>

        {/* 7-Stage Pipeline */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
          {ORDER_STAGES.map((st, idx) => {
            const num = idx + 1;
            const active = ord.stage === num;
            const done = ord.stage > num;
            return (
              <button
                key={st}
                type="button"
                disabled={!ord.id}
                onClick={async () => {
                  await updateOrderAdmin(ord, {
                    stage: num,
                    status: num === 7 ? 'completed' : num >= 2 ? 'in_production' : 'open',
                  });
                  notify(`${ord.code} → ${st}`);
                }}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
                  active
                    ? 'bg-primary text-on-primary border-primary'
                    : done
                      ? 'bg-primary/15 text-primary border-primary/35'
                      : 'bg-slate-50 dark:bg-dark-surface text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant hover:border-primary'
                }`}
              >
                {num}. {st}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-[80] px-4 py-3 rounded-xl shadow-xl border text-xs font-bold ${
            toast.type === 'err'
              ? 'bg-red-950 text-red-100 border-red-500/40'
              : 'bg-emerald-950 text-emerald-100 border-emerald-500/40'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Top Action Header */}
      <div className="rounded-2xl p-5 md:p-6 bg-gradient-to-br from-[#00122A] via-[#001E42] to-[#0B2942] text-white border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-emerald-400">
            <UserCheck className="w-3.5 h-3.5" />
            <span>
              {embeddedInAdmin
                ? 'YÖNETİCİ PANELİ • PERSONEL & ÜRETİM MODÜLÜ'
                : isAdmin
                  ? 'Yönetici / Operatör'
                  : userProfile?.staffTitle || 'Üretim Personeli'}
            </span>
          </div>
          <h2 className="font-headline text-headline-md text-white mt-1">
            {embeddedInAdmin
              ? 'Personel Giriş & Sipariş Atama Merkezi'
              : 'Üretim İş Akışı & Makine Kuyruk Paneli'}
          </h2>
          <p className="text-body-sm text-slate-300 mt-0.5 max-w-2xl">
            Yeni sipariş ekleyin, sorumlu personel ve baskı makinesini anında atayın; makinelerdeki{' '}
            <strong className="text-white">Baskıda</strong>, <strong className="text-white">Boşta</strong> ve{' '}
            <strong className="text-white">Bakımda</strong> durumlarını canlı yönetin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <NotificationBellControls variant="dark" />
          {embeddedInAdmin && onOpenUsersModule && (
            <button
              type="button"
              onClick={onOpenUsersModule}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <Users className="w-4 h-4 text-sky-300" />
              <span>Personel Yetkilendir</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => openNewOrderWith()}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-[#031912] text-sm font-extrabold shadow-lg transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={3} />
            <span>Yeni Sipariş Oluştur</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Baskıdaki Makine', value: `${runningMachinesCount}/${machines.length}`, icon: Cpu, accent: 'text-emerald-500' },
          { label: 'Boşta / Hazır Hat', value: idleMachinesCount, icon: Clock, accent: 'text-sky-500' },
          { label: 'Sırada Bekleyen İş', value: totalQueuedJobs, icon: ClipboardList, accent: 'text-amber-500' },
          { label: 'Aktif Personel', value: `${teamRoster.length} · ${completedCount} biten`, icon: Users, accent: 'text-primary' },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl p-4 bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-3"
            >
              <div>
                <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                  {kpi.label}
                </span>
                <span className="font-headline text-xl font-bold text-brand-navy dark:text-white tabular-nums">
                  {kpi.value}
                </span>
              </div>
              <span
                className={`w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center shrink-0 ${kpi.accent}`}
              >
                <Icon className="w-5 h-5" />
              </span>
            </div>
          );
        })}
      </div>

      {/* Tabs + Filters */}
      <div className="flex flex-col gap-3 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap p-1 rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant gap-1">
            {(
              [
                { id: 'machines', label: `Makine Kuyruk Panosu (${machines.length})` },
                { id: 'all', label: `Sipariş Atama (${filteredAllOrders.length})` },
                { id: 'team', label: `Personel Kadrosu (${teamRoster.length})` },
                { id: 'mine', label: `Bana Atananlar (${myOrders.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  tab === t.id
                    ? 'bg-primary text-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-brand-navy dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {tab === 'all' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Sipariş kodu, müşteri, makine veya personel ara..."
                className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs"
              />
            </div>
            <select
              value={machineFilter}
              onChange={(e) => setMachineFilter(e.target.value)}
              className="md:col-span-3 px-3 py-2 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium cursor-pointer"
            >
              <option value="all">Tüm Makineler</option>
              {machines.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
            <select
              value={staffFilter}
              onChange={(e) => setStaffFilter(e.target.value)}
              className="md:col-span-3 px-3 py-2 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium cursor-pointer"
            >
              <option value="all">Tüm Personeller</option>
              {teamRoster.map((s) => (
                <option key={s.uid} value={s.uid}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Tab Content */}
      {tab === 'mine' && (
        <div className="flex flex-col gap-4">
          {myOrders.length === 0 ? (
            <div className="rounded-2xl p-10 bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-center flex flex-col items-center gap-3">
              <ClipboardList className="w-8 h-8 text-slate-400" />
              <p className="text-sm font-semibold text-brand-navy dark:text-white">
                Şu an üzerinize atanmış aktif iş bulunmuyor.
              </p>
              <button
                type="button"
                onClick={() => openNewOrderWith({ staffUid: firebaseUser?.uid })}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold cursor-pointer"
              >
                Yeni Sipariş Ekle
              </button>
            </div>
          ) : (
            myOrders.map(renderOrderCard)
          )}
        </div>
      )}

      {tab === 'team' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {teamRoster.map((member) => {
            const loadPct = Math.min(100, member.activeCount * 20);
            return (
              <div
                key={member.uid}
                className="rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>{member.role === 'admin' ? 'Yönetici' : 'Aktif Personel'}</span>
                    </div>
                    <h3 className="font-headline text-title-md font-bold text-brand-navy dark:text-white mt-0.5 truncate">
                      {member.name}
                    </h3>
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {member.title}
                    </p>
                  </div>
                  <span className="w-10 h-10 rounded-xl bg-primary/12 text-primary font-headline font-bold flex items-center justify-center shrink-0">
                    {member.name.slice(0, 1).toUpperCase()}
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Aktif İş Yükü
                    </span>
                    <span className="font-mono text-brand-navy dark:text-white tabular-nums">
                      {member.activeCount} açık · {member.runningCount} baskıda
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        loadPct >= 80
                          ? 'bg-red-500'
                          : loadPct >= 50
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.max(8, loadPct)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span>Acil: {member.urgentCount}</span>
                    <span>Tamamlanan: {member.completedCount}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                  <button
                    type="button"
                    onClick={() => {
                      setStaffFilter(member.uid);
                      setTab('all');
                    }}
                    className="flex-1 py-2 px-3 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary text-xs font-semibold cursor-pointer"
                  >
                    İşlerini Gör
                  </button>
                  <button
                    type="button"
                    onClick={() => openNewOrderWith({ staffUid: member.uid })}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 text-emerald-700 dark:text-emerald-300 hover:text-white border border-emerald-500/35 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>İş Ata</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'machines' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {machineQueues.map(({ machine, state }) => {
            const busy = busyMachineId === machine.id;
            const statusMeta =
              state.operationalStatus === 'running'
                ? {
                    label: 'Baskıda',
                    cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/35',
                    dot: 'bg-emerald-500 animate-pulse',
                  }
                : state.operationalStatus === 'maintenance'
                  ? {
                      label: 'Bakımda',
                      cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/35',
                      dot: 'bg-amber-500',
                    }
                  : state.operationalStatus === 'offline'
                    ? {
                        label: 'Devre Dışı',
                        cls: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/35',
                        dot: 'bg-red-500',
                      }
                    : {
                        label: 'Boşta',
                        cls: 'bg-sky-500/12 text-sky-600 dark:text-sky-400 border-sky-500/30',
                        dot: 'bg-sky-500',
                      };

            return (
              <div
                key={machine.id}
                className="rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-headline text-title-md font-bold text-brand-navy dark:text-white">
                      {machine.title}
                    </h3>
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                      {machine.spec1Value} · {machine.spec2Value}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold ${statusMeta.cls}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                      {statusMeta.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => openNewOrderWith({ machineId: machine.id })}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/12 hover:bg-emerald-500 text-emerald-700 dark:text-emerald-300 hover:text-white border border-emerald-500/30 text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>İş Ekle</span>
                    </button>
                  </div>
                </div>

                {/* Active Job */}
                <div className="rounded-xl p-3.5 bg-slate-50 dark:bg-dark-surface border border-light-outline-variant/80 dark:border-white/10">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block mb-1">
                    O An Basılan İş
                  </span>
                  {state.activeOrder ? (
                    <div className="flex flex-col gap-1 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-primary">
                          {state.activeOrder.code}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">
                          {state.activeOrder.quantity || 1} ad.
                        </span>
                      </div>
                      <p className="font-semibold text-brand-navy dark:text-white">
                        {state.activeOrder.title}
                      </p>
                      <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {state.activeOrder.customerName}
                        {state.activeOrder.assignedStaffName
                          ? ` · Sorumlu: ${state.activeOrder.assignedStaffName}`
                          : ''}
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">Şu an boşta — yeni iş için hazır.</p>
                  )}
                </div>

                {/* Next Job + Pending Queue List */}
                <div className="rounded-xl p-3.5 bg-slate-50/70 dark:bg-dark-surface/60 border border-dashed border-light-outline-variant dark:border-white/15 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                      Sıradaki İş Kuyruğu
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {state.queuedOrders.length} bekleyen
                    </span>
                  </div>
                  {state.queuedOrders.length > 0 ? (
                    <div className="flex flex-col gap-1.5">
                      {state.queuedOrders.slice(0, 3).map((qOrd, idx) => (
                        <div
                          key={qOrd.code}
                          className="flex items-center justify-between gap-2 text-xs px-2.5 py-1.5 rounded-lg bg-white dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-white/10"
                        >
                          <div className="min-w-0 truncate">
                            <span className="font-mono text-[10px] text-slate-400 mr-1.5">
                              #{idx + 1}
                            </span>
                            <span className="font-mono font-bold text-primary mr-1.5">
                              {qOrd.code}
                            </span>
                            <span className="font-medium text-brand-navy dark:text-white">
                              {qOrd.title}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] text-slate-500 shrink-0">
                            {qOrd.quantity || 1} ad.
                          </span>
                        </div>
                      ))}
                      {state.queuedOrders.length > 3 && (
                        <span className="text-[11px] text-sky-600 dark:text-sky-400 font-semibold px-1">
                          +{state.queuedOrders.length - 3} iş daha kuyrukta
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">Kuyrukta bekleyen iş yok.</p>
                  )}
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                  {state.operationalStatus === 'maintenance' ||
                  state.operationalStatus === 'offline' ? (
                    <span className="inline-flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                      <Wrench className="w-3.5 h-3.5" />
                      Bakım/Devre dışı modunda
                    </span>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={busy || !state.activeOrder}
                        onClick={() => handleMachineAction(machine.id, machine.title, 'start')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500 text-emerald-700 dark:text-emerald-300 hover:text-white border border-emerald-500/35 text-xs font-bold transition-colors cursor-pointer disabled:opacity-40"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Başlat</span>
                      </button>
                      <button
                        type="button"
                        disabled={busy || !state.activeOrder}
                        onClick={() => handleMachineAction(machine.id, machine.title, 'pause')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500 text-amber-700 dark:text-amber-300 hover:text-white border border-amber-500/35 text-xs font-bold transition-colors cursor-pointer disabled:opacity-40"
                      >
                        <Pause className="w-3.5 h-3.5" />
                        <span>Beklet</span>
                      </button>
                      <button
                        type="button"
                        disabled={busy || !state.activeOrder}
                        onClick={() =>
                          handleMachineAction(machine.id, machine.title, 'complete_next')
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/15 hover:bg-primary text-primary hover:text-on-primary border border-primary/35 text-xs font-bold transition-colors cursor-pointer disabled:opacity-40 ml-auto"
                      >
                        <SkipForward className="w-3.5 h-3.5" />
                        <span>Tamamla &amp; Sıradakine Geç</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'all' && (
        <div className="flex flex-col gap-4">
          {filteredAllOrders.length === 0 ? (
            <div className="rounded-2xl p-10 bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-center text-xs text-slate-400">
              Seçili filtrelerle eşleşen sipariş bulunamadı.
            </div>
          ) : (
            filteredAllOrders.map(renderOrderCard)
          )}
        </div>
      )}

      <NewOrderModal
        open={showNewOrder}
        onClose={() => setShowNewOrder(false)}
        defaultStaffUid={modalDefaults.staffUid}
        defaultMachineId={modalDefaults.machineId}
        onCreated={(created) => {
          onOrderCreated?.(created);
          notify(
            `${created.code} oluşturuldu ve ${created.assignedMachineName || 'makine'} kuyruğuna gönderildi.`
          );
        }}
      />
    </div>
  );
};
