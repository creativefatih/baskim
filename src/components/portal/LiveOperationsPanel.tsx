import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  Plus,
  SkipForward,
} from 'lucide-react';
import { MachineItem, OrderRecord } from '../../data/siteData';
import {
  ORDER_PRIORITY_META,
  computeMachineQueueState,
  formatDueDateTR,
} from '../../utils/productionWorkflow';

interface LiveOperationsPanelProps {
  machines: MachineItem[];
  orders: OrderRecord[];
  onAdvanceJob: (machineId: string, action: 'start' | 'pause' | 'complete_next') => Promise<void>;
  onAssignJob: (machineId: string) => void;
  onOpenStaffTab?: () => void;
}

export const LiveOperationsPanel: React.FC<LiveOperationsPanelProps> = ({
  machines,
  orders,
  onAdvanceJob,
  onAssignJob,
  onOpenStaffTab,
}) => {
  const [opsOpen, setOpsOpen] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'running' | 'idle' | 'maintenance'>('all');
  const [busyMachineId, setBusyMachineId] = useState<string | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState(() =>
    new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );

  useEffect(() => {
    setLastSyncTime(
      new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    );
  }, [machines, orders]);

  const liveStates = useMemo(
    () =>
      machines.map((m) => ({
        m,
        live: computeMachineQueueState(m, orders),
      })),
    [machines, orders]
  );

  const runningCount = liveStates.filter((x) => x.live.operationalStatus === 'running').length;
  const idleCount = liveStates.filter((x) => x.live.operationalStatus === 'idle').length;
  const maintenanceCount = liveStates.filter((x) => x.live.operationalStatus === 'maintenance').length;
  const totalQueuedAll = liveStates.reduce((sum, x) => sum + x.live.queuedCount, 0);

  const filteredStates = useMemo(() => {
    if (statusFilter === 'all') return liveStates;
    return liveStates.filter((x) => x.live.operationalStatus === statusFilter);
  }, [liveStates, statusFilter]);

  return (
    <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-[#00122A] via-[#041B38] to-[#082447] text-white border border-sky-400/20 shadow-[0_20px_50px_rgba(0,18,42,0.22)]">
      <div className="p-5 md:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-mono uppercase tracking-wider">
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Canlı Operasyon Paneli</span>
            </span>
            <span className="text-white/30">•</span>
            <span className="text-sky-200/80">Son Senkron: {lastSyncTime}</span>
          </div>
          <h3 className="font-headline text-xl md:text-2xl font-bold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#38BDF8]" />
            <span>Anlık Makine Durumu &amp; İş Kuyruğu</span>
          </h3>
          <p className="text-xs text-slate-300">
            Her makinenin Boşta, Baskıda veya Bakımda durumunu, o an basılan işi ve sıradaki iş kuyruğunu tek ekrandan canlı izleyin. Doğrudan iş başlatabilir veya makineye yeni sipariş atayabilirsiniz.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenStaffTab && (
            <button
              type="button"
              onClick={onOpenStaffTab}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
            >
              Personel Paneline Git
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpsOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/35 text-xs font-bold text-sky-100 cursor-pointer whitespace-nowrap"
          >
            <span>{opsOpen ? 'Tabloyu Gizle' : 'Tabloyu Göster'}</span>
            {opsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 4 Interactive Status KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 p-5 md:px-6 bg-black/20">
        {(
          [
            {
              id: 'running',
              label: 'Baskıda',
              value: runningCount,
              sub: 'Aktif üretimdeki hat',
              dot: 'bg-emerald-400 animate-pulse',
              ring: 'border-emerald-400/50 bg-emerald-500/15',
            },
            {
              id: 'idle',
              label: 'Boşta',
              value: idleCount,
              sub: 'Yeni işe hazır hat',
              dot: 'bg-sky-400',
              ring: 'border-sky-400/50 bg-sky-500/15',
            },
            {
              id: 'maintenance',
              label: 'Bakımda',
              value: maintenanceCount,
              sub: 'Planlı kontrol/bakım',
              dot: 'bg-amber-400',
              ring: 'border-amber-400/50 bg-amber-500/15',
            },
            {
              id: 'all',
              label: 'Kuyruktaki İşler',
              value: totalQueuedAll,
              sub: 'Sıradaki toplam sipariş',
              dot: 'bg-pink-400',
              ring: 'border-sky-400/40 bg-white/10',
            },
          ] as const
        ).map((kpi) => {
          const selected = kpi.id !== 'all' && statusFilter === kpi.id;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() =>
                setStatusFilter((prev) =>
                  kpi.id === 'all' ? 'all' : prev === kpi.id ? 'all' : kpi.id
                )
              }
              className={`text-left rounded-xl p-3.5 border transition-all cursor-pointer ${
                selected
                  ? kpi.ring
                  : 'border-white/10 bg-white/[0.04] hover:bg-white/[0.08] hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-200">
                  <span className={`w-2 h-2 rounded-full ${kpi.dot}`} />
                  {kpi.label}
                </span>
                <span className="font-mono text-2xl font-bold text-white tabular-nums">
                  {kpi.value}
                </span>
              </div>
              <span className="text-[11px] text-slate-300/80 block mt-1">{kpi.sub}</span>
            </button>
          );
        })}
      </div>

      {/* Live Machine Queue Table */}
      {opsOpen && (
        <div className="overflow-x-auto border-t border-white/10">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="bg-black/30 text-[10px] font-mono uppercase tracking-wider text-sky-200/80 border-b border-white/10">
                <th className="py-3 px-5">Makine / Hat</th>
                <th className="py-3 px-4">Anlık Durum</th>
                <th className="py-3 px-4">O An Basılan İş</th>
                <th className="py-3 px-4">Sıradaki İş Kuyruğu</th>
                <th className="py-3 px-5 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07] text-xs">
              {filteredStates.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 px-5 text-center text-slate-300/80">
                    Seçili filtreye uygun makine bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredStates.map(({ m, live }) => {
                  const isBusy = busyMachineId === m.id;
                  const pill =
                    live.operationalStatus === 'running'
                      ? {
                          label: 'Baskıda',
                          cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
                          dot: 'bg-emerald-400 animate-pulse',
                        }
                      : live.operationalStatus === 'maintenance'
                        ? {
                            label: 'Bakımda',
                            cls: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
                            dot: 'bg-amber-400',
                          }
                        : live.operationalStatus === 'offline'
                          ? {
                              label: 'Devre Dışı',
                              cls: 'bg-red-500/20 text-red-300 border-red-400/40',
                              dot: 'bg-red-400',
                            }
                          : {
                              label: 'Boşta',
                              cls: 'bg-sky-500/20 text-sky-200 border-sky-400/35',
                              dot: 'bg-sky-400',
                            };
                  return (
                    <tr key={m.id} className="hover:bg-white/[0.04] transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-white">{m.title}</div>
                        <div className="text-[11px] font-mono text-slate-300/75">
                          {m.spec1Value} · {m.spec2Value}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold ${pill.cls}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${pill.dot}`} />
                          {pill.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 max-w-[260px]">
                        {live.activeJob ? (
                          <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold text-[#38BDF8] text-[11px]">
                                {live.activeJob.orderCode}
                              </span>
                              <span className="font-mono text-[10px] text-slate-300">
                                {live.activeJob.quantity} ad.
                              </span>
                              {live.activeJob.priority !== 'normal' && (
                                <span className="px-1.5 py-0.5 rounded bg-red-500/25 text-red-200 text-[9px] font-bold">
                                  {ORDER_PRIORITY_META[live.activeJob.priority].badgeText}
                                </span>
                              )}
                            </div>
                            <div className="font-semibold text-white truncate">
                              {live.activeJob.title}
                            </div>
                            <div className="text-[11px] text-slate-300/80 truncate">
                              {live.activeOrder?.customerName || live.activeJob.maskedClient}
                              {live.activeJob.dueDate
                                ? ` · ${formatDueDateTR(live.activeJob.dueDate)}`
                                : ''}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">
                            {live.operationalStatus === 'maintenance'
                              ? 'Planlı bakımda'
                              : live.operationalStatus === 'offline'
                                ? 'Hat kapalı'
                                : 'Boşta — Yeni işe hazır'}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 max-w-[240px]">
                        {live.nextJob ? (
                          <div className="flex flex-col gap-0.5">
                            <div className="truncate font-semibold text-slate-100">
                              <span className="font-mono text-sky-300 mr-1.5">
                                {live.nextJob.orderCode}
                              </span>
                              {live.nextJob.title}
                            </div>
                            <div className="text-[11px] text-slate-300/75">
                              {live.nextOrder?.customerName || live.nextJob.maskedClient} ·{' '}
                              {live.nextJob.quantity} ad.
                              {live.queuedCount > 1 ? ` · +${live.queuedCount - 1} iş` : ''}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">Bekleyen iş yok</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {live.activeJob &&
                            live.operationalStatus !== 'maintenance' &&
                            live.operationalStatus !== 'offline' && (
                              <>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  title="Başlat"
                                  onClick={async () => {
                                    setBusyMachineId(m.id);
                                    try {
                                      await onAdvanceJob(m.id, 'start');
                                    } finally {
                                      setBusyMachineId(null);
                                    }
                                  }}
                                  className="p-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-white border border-emerald-400/35 cursor-pointer disabled:opacity-40"
                                >
                                  <Play className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  title="Beklet"
                                  onClick={async () => {
                                    setBusyMachineId(m.id);
                                    try {
                                      await onAdvanceJob(m.id, 'pause');
                                    } finally {
                                      setBusyMachineId(null);
                                    }
                                  }}
                                  className="p-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-white border border-amber-400/35 cursor-pointer disabled:opacity-40"
                                >
                                  <Pause className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  title="Tamamla ve Sıradakine Geç"
                                  onClick={async () => {
                                    setBusyMachineId(m.id);
                                    try {
                                      await onAdvanceJob(m.id, 'complete_next');
                                    } finally {
                                      setBusyMachineId(null);
                                    }
                                  }}
                                  className="p-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500 text-sky-200 hover:text-white border border-sky-400/35 cursor-pointer disabled:opacity-40"
                                >
                                  <SkipForward className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          <button
                            type="button"
                            onClick={() => onAssignJob(m.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#031912] text-[11px] font-extrabold cursor-pointer whitespace-nowrap"
                          >
                            <Plus className="w-3 h-3" strokeWidth={3} />
                            <span>İş Ata</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
