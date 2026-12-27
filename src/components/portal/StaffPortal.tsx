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

type StaffTab = 'mine' | 'machines' | 'all';

export const StaffPortal: React.FC = () => {
  const {
    firebaseUser,
    userProfile,
    isAdmin,
    machines,
    orders,
    updateOrderAdmin,
    advanceMachineJob,
  } = useApp();

  const [tab, setTab] = useState<StaffTab>('mine');
  const [search, setSearch] = useState('');
  const [showNewOrder, setShowNewOrder] = useState(false);
  const [busyMachineId, setBusyMachineId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const notify = (text: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3500);
  };

  const orderList = useMemo(() => Object.values(orders), [orders]);

  const myOrders = useMemo(() => {
    const uid = firebaseUser?.uid;
    return orderList.filter(
      (o) =>
        o.assignedStaffUid === uid &&
        o.status !== 'completed' &&
        o.status !== 'cancelled'
    );
  }, [orderList, firebaseUser?.uid]);

  const activeAllOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orderList
      .filter((o) => o.status !== 'cancelled')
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
  }, [orderList, search]);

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
      if (action === 'start') notify(`${machineTitle}: iş üretime başlatıldı.`);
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
        className="rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3"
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
                  Üretimde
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
              Müşteri: <strong className="text-brand-navy dark:text-white">{ord.customerName || 'Genel'}</strong>
              {ord.assignedMachineName ? ` · Makine: ${ord.assignedMachineName}` : ''}
              {ord.assignedStaffName ? ` · Sorumlu: ${ord.assignedStaffName}` : ''}
              {ord.dueDate ? ` · Teslim: ${formatDueDateTR(ord.dueDate)}` : ''}
            </p>
            {ord.notes && (
              <p className="text-xs text-primary mt-1.5">Not: {ord.notes}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              disabled={!ord.id}
              value={ord.status || 'open'}
              onChange={async (e) => {
                const next = e.target.value as NonNullable<OrderRecord['status']>;
                await updateOrderAdmin(ord, {
                  status: next,
                  stage: next === 'completed' ? 7 : next === 'in_production' ? Math.max(3, ord.stage) : ord.stage,
                });
                notify(`${ord.code} durumu güncellendi.`);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <option value="open">Sırada / Açık</option>
              <option value="in_production">Üretimde</option>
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
              {isAdmin ? 'Yönetici / Operatör' : userProfile?.staffTitle || 'Üretim Personeli'}
            </span>
          </div>
          <h2 className="font-headline text-headline-md text-white mt-1">
            Üretim İş Akışı &amp; Makine Kuyruk Paneli
          </h2>
          <p className="text-body-sm text-slate-300 mt-0.5">
            Sipariş oluşturun, operatör ve makine atayın, makinelerdeki aktif ve sıradaki işleri canlı yönetin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewOrder(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-[#031912] text-sm font-extrabold shadow-lg transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" strokeWidth={3} />
          <span>Yeni Sipariş Oluştur</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Bana Atanan İş', value: myOrders.length, icon: ClipboardList, accent: 'text-primary' },
          { label: 'Çalışan Makine', value: `${runningMachinesCount}/${machines.length}`, icon: Cpu, accent: 'text-emerald-500' },
          { label: 'Sırada Bekleyen', value: totalQueuedJobs, icon: Clock, accent: 'text-amber-500' },
          { label: 'Tamamlanan', value: completedCount, icon: CheckCircle2, accent: 'text-sky-500' },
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
                <span className="font-headline text-2xl font-bold text-brand-navy dark:text-white tabular-nums">
                  {kpi.value}
                </span>
              </div>
              <span className={`w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center ${kpi.accent}`}>
                <Icon className="w-5 h-5" />
              </span>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="inline-flex flex-wrap p-1 rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant gap-1">
          {(
            [
              { id: 'mine', label: `Bana Atananlar (${myOrders.length})` },
              { id: 'machines', label: `Makine Kuyruk Panosu (${machines.length})` },
              { id: 'all', label: `Tüm Siparişler (${activeAllOrders.length})` },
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

        {tab === 'all' && (
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Kod, müşteri, makine ara..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs"
            />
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
                onClick={() => setShowNewOrder(true)}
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

      {tab === 'machines' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {machineQueues.map(({ machine, state }) => {
            const busy = busyMachineId === machine.id;
            const statusMeta =
              state.operationalStatus === 'running'
                ? { label: 'Çalışıyor', cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/35', dot: 'bg-emerald-500 animate-pulse' }
                : state.operationalStatus === 'maintenance'
                  ? { label: 'Bakımda', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/35', dot: 'bg-amber-500' }
                  : state.operationalStatus === 'offline'
                    ? { label: 'Devre Dışı', cls: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/35', dot: 'bg-red-500' }
                    : { label: 'Boşta', cls: 'bg-sky-500/12 text-sky-600 dark:text-sky-400 border-sky-500/30', dot: 'bg-sky-500' };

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
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold shrink-0 ${statusMeta.cls}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                    {statusMeta.label}
                  </span>
                </div>

                {/* Active Job */}
                <div className="rounded-xl p-3.5 bg-slate-50 dark:bg-dark-surface border border-light-outline-variant/80 dark:border-white/10">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block mb-1">
                    Basılan İş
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
                        {state.activeOrder.assignedStaffName ? ` · Operatör: ${state.activeOrder.assignedStaffName}` : ''}
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">Şu an boşta — yeni iş için hazır.</p>
                  )}
                </div>

                {/* Next Job */}
                <div className="rounded-xl p-3.5 bg-slate-50/70 dark:bg-dark-surface/60 border border-dashed border-light-outline-variant dark:border-white/15">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                      Sıradaki İş
                    </span>
                    {state.queuedCount > 1 && (
                      <span className="font-mono text-[10px] text-slate-500">
                        +{state.queuedCount - 1} iş daha
                      </span>
                    )}
                  </div>
                  {state.nextOrder ? (
                    <div className="text-xs">
                      <span className="font-mono font-bold text-primary mr-1.5">
                        {state.nextOrder.code}
                      </span>
                      <span className="font-semibold text-brand-navy dark:text-white">
                        {state.nextOrder.title}
                      </span>
                      <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                        {state.nextOrder.customerName} · {state.nextOrder.quantity || 1} ad.
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">Kuyrukta bekleyen iş yok.</p>
                  )}
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                  {state.operationalStatus === 'maintenance' || state.operationalStatus === 'offline' ? (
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
                        onClick={() => handleMachineAction(machine.id, machine.title, 'complete_next')}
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
          {activeAllOrders.length === 0 ? (
            <div className="rounded-2xl p-10 bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-center text-xs text-slate-400">
              Aramanızla eşleşen sipariş bulunamadı.
            </div>
          ) : (
            activeAllOrders.map(renderOrderCard)
          )}
        </div>
      )}

      <NewOrderModal
        open={showNewOrder}
        onClose={() => setShowNewOrder(false)}
        onCreated={(created) =>
          notify(`${created.code} oluşturuldu ve ${created.assignedMachineName || 'makine'} kuyruğuna gönderildi.`)
        }
      />
    </div>
  );
};
