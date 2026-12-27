import React, { useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Clock,
  PauseCircle,
  Wrench,
} from 'lucide-react';
import type { MachineItem, OrderRecord } from '../../data/siteData';
import {
  WEEK_DAYS,
  computeMachineAnalytics,
  type MachineUtilizationMetric,
  type ScheduleSlotState,
} from '../../utils/machineSchedule';

type ChartViewMode = 'utilization' | 'schedule';
type CategoryFilter = 'all' | MachineItem['category'];

interface MachineUtilizationChartProps {
  machines: MachineItem[];
  orders: OrderRecord[];
  onStatusChange?: (machine: MachineItem, next: NonNullable<MachineItem['status']>) => Promise<void>;
  onOpenMachinesTab?: () => void;
  compact?: boolean;
}

const CATEGORY_LABELS: Record<CategoryFilter, string> = {
  all: 'Tümü',
  uv: 'UV Baskı',
  laser: 'Lazer & CNC',
  textile: 'Tekstil & DTF',
};

const STATUS_META: Record<
  NonNullable<MachineItem['status']>,
  { label: string; dotClass: string; badgeClass: string }
> = {
  active: {
    label: 'Aktif Hat',
    dotClass: 'bg-success',
    badgeClass: 'bg-success/10 text-success border-success/30',
  },
  maintenance: {
    label: 'Bakımda',
    dotClass: 'bg-warning',
    badgeClass: 'bg-warning/10 text-warning border-warning/30',
  },
  offline: {
    label: 'Devre Dışı',
    dotClass: 'bg-error',
    badgeClass: 'bg-error/10 text-error border-error/30',
  },
};

const SLOT_STYLE: Record<ScheduleSlotState, string> = {
  production:
    'bg-primary/85 text-on-primary border-primary hover:bg-industrial-orange-hover',
  maintenance:
    'bg-warning/20 text-warning border-warning/50 hover:bg-warning/30',
  idle:
    'bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant',
  offline:
    'bg-error/10 text-error border-error/30',
};

export const MachineUtilizationChart: React.FC<MachineUtilizationChartProps> = ({
  machines,
  orders,
  onStatusChange,
  onOpenMachinesTab,
  compact = false,
}) => {
  const [viewMode, setViewMode] = useState<ChartViewMode>('utilization');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const summary = useMemo(
    () => computeMachineAnalytics(machines, orders),
    [machines, orders]
  );

  const filteredMetrics = useMemo(() => {
    if (categoryFilter === 'all') return summary.metrics;
    return summary.metrics.filter((m) => m.machine.category === categoryFilter);
  }, [summary.metrics, categoryFilter]);

  const selectedMetric: MachineUtilizationMetric | null = useMemo(() => {
    if (filteredMetrics.length === 0) return null;
    return filteredMetrics.find((m) => m.machine.id === selectedId) || filteredMetrics[0];
  }, [filteredMetrics, selectedId]);

  const handleStatusSelect = async (
    metric: MachineUtilizationMetric,
    next: NonNullable<MachineItem['status']>
  ) => {
    if (!onStatusChange || next === metric.status) return;
    setUpdatingId(metric.machine.id);
    try {
      await onStatusChange(metric.machine, next);
    } finally {
      setUpdatingId(null);
    }
  };

  if (machines.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Makine Kullanım ve Bakım Takvimi"
      className="rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden"
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary shrink-0" />
            <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Makine Kullanım &amp; Bakım Takvimi
            </h3>
          </div>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Çalışma süresi (uptime), aktif iş kuyrukları ve haftalık planlı bakım pencereleri.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Grafik görünümü"
            className="inline-flex rounded-xl p-1 bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'utilization'}
              onClick={() => setViewMode('utilization')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-label-sm font-medium transition-colors cursor-pointer ${
                viewMode === 'utilization'
                  ? 'bg-primary text-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Kullanım &amp; Kuyruk</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'schedule'}
              onClick={() => setViewMode('schedule')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-label-sm font-medium transition-colors cursor-pointer ${
                viewMode === 'schedule'
                  ? 'bg-primary text-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <CalendarClock className="w-3.5 h-3.5" />
              <span>Bakım Takvimi</span>
            </button>
          </div>

          {compact && onOpenMachinesTab && (
            <button
              type="button"
              onClick={onOpenMachinesTab}
              className="px-3 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary text-label-sm text-primary cursor-pointer"
            >
              Parkuru Yönet
            </button>
          )}
        </div>
      </div>

      {/* Fleet KPIs + Category Filter */}
      <div className="px-5 py-3.5 border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/60 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Ort. Kullanım
            </span>
            <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              %{summary.avgUtilization}
            </span>
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Ort. Uptime
            </span>
            <span className="font-headline text-title-md text-success tabular-nums">
              %{summary.avgUptime}
            </span>
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Kuyruktaki İş
            </span>
            <span className="font-headline text-title-md text-primary tabular-nums">
              {summary.totalQueuedJobs}
            </span>
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Bakım / Duruş
            </span>
            <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {summary.maintenanceCount} / {summary.offlineCount}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'uv', 'laser', 'textile'] as CategoryFilter[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-2.5 py-1 rounded-lg text-label-sm border transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-primary/15 border-primary text-primary font-semibold'
                  : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-primary/50'
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Main Visualization Area */}
      <div className="p-5">
        {filteredMetrics.length === 0 ? (
          <div className="py-8 text-center text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Bu kategoride kayıtlı makine bulunmuyor.
          </div>
        ) : viewMode === 'utilization' ? (
          <div className="flex flex-col gap-3">
            {/* Axis hint / Legend */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant pb-1">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-primary inline-block" />
                  Kapasite Kullanımı (%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-success inline-block" />
                  Uptime (%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-warning inline-block" />
                  Bakımda
                </span>
              </div>
              <span className="hidden sm:inline">0% ————— 50% ————— 100%</span>
            </div>

            {filteredMetrics.map((metric) => {
              const isSelected = selectedMetric?.machine.id === metric.machine.id;
              const statusMeta = STATUS_META[metric.status];
              const utilBarClass =
                metric.status === 'maintenance'
                  ? 'bg-warning'
                  : metric.status === 'offline'
                  ? 'bg-error/50'
                  : metric.utilizationPercent >= 85
                  ? 'bg-error'
                  : 'bg-primary';

              return (
                <button
                  key={metric.machine.id}
                  type="button"
                  onClick={() => setSelectedId(metric.machine.id)}
                  className={`w-full text-left rounded-xl p-3 border transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-primary bg-primary/5'
                      : 'border-light-outline-variant/70 dark:border-dark-outline-variant/70 hover:border-primary/50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${statusMeta.dotClass}`} />
                      <span className="text-label-lg font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                        {metric.machine.title}
                      </span>
                      <span className="hidden md:inline font-mono text-[10px] uppercase px-2 py-0.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {CATEGORY_LABELS[metric.machine.category]}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums shrink-0">
                      <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Kuyruk:{' '}
                        <strong className="text-light-on-surface dark:text-dark-on-surface">
                          {metric.queuedJobs} iş
                        </strong>
                      </span>
                      <span className="text-light-on-surface dark:text-dark-on-surface font-semibold">
                        %{metric.utilizationPercent}
                      </span>
                      <span className="text-success font-semibold w-14 text-right">
                        {metric.uptimePercent}% up
                      </span>
                    </div>
                  </div>

                  {/* Dual SVG bar track: Utilization (top) & Uptime (bottom) */}
                  <div className="relative h-5 w-full flex flex-col gap-1">
                    <div className="relative h-2.5 w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${utilBarClass}`}
                        style={{ width: `${metric.utilizationPercent}%` }}
                      />
                    </div>
                    <div className="relative h-1.5 w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden">
                      <div
                        className="h-full rounded-full bg-success/85 transition-all duration-300"
                        style={{ width: `${metric.uptimePercent}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          /* 7-day Maintenance & Production Gantt Schedule */
          <div className="overflow-x-auto">
            <div className="min-w-[640px]">
              <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant pb-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-primary/85 inline-block" />
                  Planlı Üretim
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-warning/40 border border-warning/60 inline-block" />
                  Bakım Penceresi
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant inline-block" />
                  Bekleme
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-error/25 border border-error/50 inline-block" />
                  Devre Dışı
                </span>
              </div>

              {/* Column Header */}
              <div className="grid grid-cols-[minmax(170px,1.5fr)_repeat(7,minmax(58px,1fr))] gap-1.5 pb-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <span className="font-mono text-[10px] uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant px-2">
                  Makine / Hat
                </span>
                {WEEK_DAYS.map((day) => (
                  <span
                    key={day.key}
                    className="font-mono text-[11px] text-center font-semibold text-light-on-surface dark:text-dark-on-surface"
                  >
                    {day.label}
                  </span>
                ))}
              </div>

              {/* Rows */}
              <div className="flex flex-col gap-1.5 pt-2">
                {filteredMetrics.map((metric) => {
                  const isSelected = selectedMetric?.machine.id === metric.machine.id;
                  const statusMeta = STATUS_META[metric.status];

                  return (
                    <div
                      key={metric.machine.id}
                      onClick={() => setSelectedId(metric.machine.id)}
                      className={`grid grid-cols-[minmax(170px,1.5fr)_repeat(7,minmax(58px,1fr))] gap-1.5 items-center rounded-xl p-1.5 border transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-primary bg-primary/5'
                          : 'border-transparent hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-low/60'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0 px-1.5">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${statusMeta.dotClass}`} />
                        <div className="min-w-0">
                          <span className="block text-label-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                            {metric.machine.title}
                          </span>
                          <span className="block font-mono text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                            {metric.weeklyRunHours}/{metric.weeklyCapacityHours}s • {metric.queuedJobs} iş
                          </span>
                        </div>
                      </div>

                      {metric.schedule.map((slot) => (
                        <div
                          key={slot.dayKey}
                          title={`${metric.machine.title} • ${slot.dayLabel}: ${slot.label}`}
                          className={`h-9 rounded-lg border flex flex-col items-center justify-center font-mono text-[10px] font-semibold transition-colors ${SLOT_STYLE[slot.state]}`}
                        >
                          {slot.state === 'production' && <span>{slot.hours}s</span>}
                          {slot.state === 'maintenance' && (
                            <span className="inline-flex items-center gap-0.5">
                              <Wrench className="w-3 h-3" />
                              {slot.hours}s
                            </span>
                          )}
                          {slot.state === 'idle' && <span>—</span>}
                          {slot.state === 'offline' && <PauseCircle className="w-3.5 h-3.5" />}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Selected Machine Detail Inspector */}
        {selectedMetric && (
          <div className="mt-5 rounded-xl p-4 bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-headline text-title-sm text-light-on-surface dark:text-dark-on-surface">
                  {selectedMetric.machine.title}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-mono ${STATUS_META[selectedMetric.status].badgeClass}`}
                >
                  {STATUS_META[selectedMetric.status].label}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-warning shrink-0" />
                  <span>{selectedMetric.nextMaintenanceLabel}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[12px] tabular-nums">
                  <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" />
                  <span>
                    Haftalık {selectedMetric.weeklyRunHours}/{selectedMetric.weeklyCapacityHours} saat
                  </span>
                </span>
              </div>

              {selectedMetric.queuedOrderCodes.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Kuyruk:
                  </span>
                  {selectedMetric.queuedOrderCodes.map((code) => (
                    <span
                      key={code}
                      className="px-2 py-0.5 rounded-md bg-primary/10 border border-primary/30 font-mono text-[11px] text-primary font-semibold"
                    >
                      {code}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {onStatusChange && (
              <div className="flex flex-col gap-1 shrink-0">
                <label
                  htmlFor="chart-machine-status"
                  className="font-mono text-[10px] uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Hızlı Durum
                </label>
                <select
                  id="chart-machine-status"
                  value={selectedMetric.status}
                  disabled={updatingId === selectedMetric.machine.id}
                  onChange={(e) =>
                    handleStatusSelect(
                      selectedMetric,
                      e.target.value as NonNullable<MachineItem['status']>
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-on-surface dark:text-dark-on-surface cursor-pointer disabled:opacity-50"
                >
                  <option value="active">Aktif Hat</option>
                  <option value="maintenance">Bakımda</option>
                  <option value="offline">Devre Dışı</option>
                </select>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
