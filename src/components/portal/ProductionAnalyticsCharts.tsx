import React, { useMemo, useState } from 'react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, Cpu, Ruler, Users } from 'lucide-react';
import { MachineItem, OrderRecord, UserProfileRecord } from '../../data/siteData';
import {
  computeDailyPrintMetersSeries,
  computeMachineEfficiencySeries,
  computeStaffPerformanceSeries,
} from '../../utils/productionAnalytics';

interface ProductionAnalyticsChartsProps {
  machines: MachineItem[];
  orders: OrderRecord[];
  users: UserProfileRecord[];
  compact?: boolean;
}

const STATUS_COLORS: Record<string, string> = {
  running: '#10B981',
  idle: '#0098E5',
  maintenance: '#F59E0B',
  offline: '#EF4444',
};

const STATUS_LABELS: Record<string, string> = {
  running: 'Baskıda',
  idle: 'Boşta',
  maintenance: 'Bakımda',
  offline: 'Devre Dışı',
};

export const ProductionAnalyticsCharts: React.FC<ProductionAnalyticsChartsProps> = ({
  machines,
  orders,
  users,
  compact = false,
}) => {
  const [dayRange, setDayRange] = useState<7 | 14>(7);
  const [machineCategory, setMachineCategory] = useState<'all' | MachineItem['category']>('all');

  const efficiencyData = useMemo(
    () => computeMachineEfficiencySeries(machines, orders, machineCategory),
    [machines, orders, machineCategory]
  );

  const dailyMetersData = useMemo(
    () => computeDailyPrintMetersSeries(orders, dayRange),
    [orders, dayRange]
  );

  const staffPerfData = useMemo(
    () => computeStaffPerformanceSeries(users, orders),
    [users, orders]
  );

  const summary = useMemo(() => {
    const avgEfficiency =
      efficiencyData.length > 0
        ? Math.round(
            efficiencyData.reduce((sum, m) => sum + m.efficiencyPct, 0) / efficiencyData.length
          )
        : 0;
    const totalMetersWindow = Number(
      dailyMetersData.reduce((sum, d) => sum + d.meters, 0).toFixed(1)
    );
    const totalCompletedStaff = staffPerfData.reduce((sum, s) => sum + s.completed, 0);
    const totalAssignedStaff = staffPerfData.reduce((sum, s) => sum + s.total, 0);
    const completionPct =
      totalAssignedStaff > 0 ? Math.round((totalCompletedStaff / totalAssignedStaff) * 100) : 0;

    return {
      avgEfficiency,
      totalMetersWindow,
      totalCompletedStaff,
      completionPct,
    };
  }, [efficiencyData, dailyMetersData, staffPerfData]);

  return (
    <section className="flex flex-col gap-5">
      {/* Section Header + Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-headline text-title-lg font-bold text-light-on-surface dark:text-dark-on-surface flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            Canlı Üretim Analitiği (Recharts)
          </h3>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Makine verimliliği, günlük baskı metreleri ve personel iş tamamlama performansı.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl p-1 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            {(
              [
                { id: 'all', label: 'Tümü' },
                { id: 'uv', label: 'UV Baskı' },
                { id: 'laser', label: 'Lazer & CNC' },
                { id: 'textile', label: 'Tekstil & DTF' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMachineCategory(opt.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  machineCategory === opt.id
                    ? 'bg-primary text-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl p-1 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            {([7, 14] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setDayRange(days)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  dayRange === days
                    ? 'bg-brand-navy text-white dark:bg-white dark:text-brand-navy'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {days} Gün
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Compact Metric Strip */}
      {!compact && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl p-4 bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Ort. Makine Verimliliği
              </p>
              <p className="font-headline text-headline-sm font-bold tabular-nums text-light-on-surface dark:text-dark-on-surface mt-0.5">
                %{summary.avgEfficiency}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
          </div>

          <div className="rounded-2xl p-4 bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Son {dayRange} Gün Baskı Metresi
              </p>
              <p className="font-headline text-headline-sm font-bold tabular-nums text-light-on-surface dark:text-dark-on-surface mt-0.5">
                {summary.totalMetersWindow.toLocaleString('tr-TR')} m
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-sky-500/12 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <Ruler className="w-5 h-5" />
            </div>
          </div>

          <div className="rounded-2xl p-4 bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Ekip Tamamlama Oranı
              </p>
              <p className="font-headline text-headline-sm font-bold tabular-nums text-light-on-surface dark:text-dark-on-surface mt-0.5">
                %{summary.completionPct}{' '}
                <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  ({summary.totalCompletedStaff} iş)
                </span>
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-pink-500/12 text-[#F4006B] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* 1. Machine Efficiency & Uptime */}
        <div className="rounded-2xl p-5 bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="font-headline text-title-md font-bold text-light-on-surface dark:text-dark-on-surface">
                Makine Verimliliği &amp; Uptime (%)
              </h4>
              <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Aktif iş yükü, sıra ve tamamlanan üretim adedine göre canlı oranlar.
              </p>
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/10 text-light-on-surface-variant dark:text-slate-300">
              {efficiencyData.length} hat
            </span>
          </div>

          <div className="h-[300px] w-full">
            {efficiencyData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Bu kategoride kayıtlı makine bulunmuyor.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={efficiencyData}
                  margin={{ top: 10, right: 12, left: -12, bottom: 24 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    angle={-22}
                    textAnchor="end"
                    height={52}
                    interval={0}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    unit="%"
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const d = payload[0].payload as (typeof efficiencyData)[number];
                      return (
                        <div className="rounded-xl bg-[#0B1628] text-white border border-white/15 shadow-xl px-3.5 py-2.5 text-xs">
                          <p className="font-bold text-white">{d.fullName}</p>
                          <p className="text-[11px] text-slate-300 mt-0.5">
                            Durum:{' '}
                            <strong style={{ color: STATUS_COLORS[d.operationalStatus] }}>
                              {STATUS_LABELS[d.operationalStatus]}
                            </strong>
                          </p>
                          <div className="mt-1.5 flex flex-col gap-0.5 font-mono text-[11px]">
                            <span className="text-emerald-400">Verimlilik: %{d.efficiencyPct}</span>
                            <span className="text-sky-400">Uptime: %{d.uptimePct}</span>
                            <span className="text-slate-300">
                              Aktif: {d.activeJobs} · Sırada: {d.queuedJobs} · Biten: {d.completedJobs}
                            </span>
                            <span className="text-amber-300">Toplam: {d.totalMeters} m</span>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, paddingTop: 4 }} />
                  <Bar
                    dataKey="efficiencyPct"
                    name="Verimlilik (%)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={32}
                  >
                    {efficiencyData.map((entry) => (
                      <Cell
                        key={entry.id}
                        fill={STATUS_COLORS[entry.operationalStatus] || '#0098E5'}
                      />
                    ))}
                  </Bar>
                  <Bar
                    dataKey="uptimePct"
                    name="Uptime (%)"
                    fill="#001C3E"
                    fillOpacity={0.35}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* 2. Daily Total Printed Meters */}
        <div className="rounded-2xl p-5 bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="font-headline text-title-md font-bold text-light-on-surface dark:text-dark-on-surface">
                Günlük Toplam Baskı Metreleri (m)
              </h4>
              <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Sipariş ürün tipi ve adedinden hesaplanan günlük tahmini metraj &amp; iş sayısı.
              </p>
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-sky-500/12 text-sky-600 dark:text-sky-300">
              {summary.totalMetersWindow} m
            </span>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={dailyMetersData}
                margin={{ top: 10, right: 12, left: -12, bottom: 12 }}
              >
                <defs>
                  <linearGradient id="tbmMetersGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0098E5" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#0098E5" stopOpacity={0.03} />
                  </linearGradient>
                  <linearGradient id="tbmCompletedMetersGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  unit=" m"
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload as (typeof dailyMetersData)[number];
                    return (
                      <div className="rounded-xl bg-[#0B1628] text-white border border-white/15 shadow-xl px-3.5 py-2.5 text-xs">
                        <p className="font-bold text-white">{d.label}</p>
                        <div className="mt-1.5 flex flex-col gap-0.5 font-mono text-[11px]">
                          <span className="text-sky-400">Toplam Metraj: {d.meters} m</span>
                          <span className="text-emerald-400">Tamamlanan: {d.completedMeters} m</span>
                          <span className="text-pink-400">Sipariş Sayısı: {d.ordersCount} iş</span>
                        </div>
                      </div>
                    );
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="meters"
                  name="Toplam Baskı (m)"
                  stroke="#0098E5"
                  strokeWidth={2.5}
                  fill="url(#tbmMetersGradient)"
                />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="completedMeters"
                  name="Tamamlanan (m)"
                  stroke="#10B981"
                  strokeWidth={2}
                  fill="url(#tbmCompletedMetersGrad)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="ordersCount"
                  name="Sipariş Adedi"
                  stroke="#F4006B"
                  strokeWidth={2}
                  dot={{ r: 3.5, fill: '#F4006B' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3. Staff Completion Performance */}
      {!compact && (
        <div className="rounded-2xl p-5 bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-headline text-title-md font-bold text-light-on-surface dark:text-dark-on-surface">
                Personel Bazlı İş Tamamlama Performansı
              </h4>
              <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Her operatörün tamamlanan, baskıdaki ve sırada bekleyen iş dağılımı.
              </p>
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/12 text-emerald-600 dark:text-emerald-300">
              {staffPerfData.length} kayıt
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 h-[300px] w-full">
              {staffPerfData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Henüz personele atanmış sipariş verisi bulunmuyor.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={staffPerfData}
                    margin={{ top: 10, right: 12, left: -12, bottom: 12 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload as (typeof staffPerfData)[number];
                        return (
                          <div className="rounded-xl bg-[#0B1628] text-white border border-white/15 shadow-xl px-3.5 py-2.5 text-xs">
                            <p className="font-bold text-white">{d.fullName}</p>
                            <p className="text-[10px] text-slate-400">{d.title}</p>
                            <div className="mt-1.5 flex flex-col gap-0.5 font-mono text-[11px]">
                              <span className="text-emerald-400">Tamamlanan: {d.completed}</span>
                              <span className="text-sky-400">Baskıda: {d.inProduction}</span>
                              <span className="text-amber-400">Sırada: {d.queued}</span>
                              <span className="text-slate-300">
                                Tamamlama: %{d.completionRate} · {d.metersHandled} m
                              </span>
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar
                      dataKey="completed"
                      name="Tamamlanan"
                      stackId="a"
                      fill="#10B981"
                      radius={[0, 0, 0, 0]}
                      maxBarSize={42}
                    />
                    <Bar
                      dataKey="inProduction"
                      name="Baskıda"
                      stackId="a"
                      fill="#0098E5"
                      maxBarSize={42}
                    />
                    <Bar
                      dataKey="queued"
                      name="Sırada"
                      stackId="a"
                      fill="#F59E0B"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={42}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="lg:col-span-4 flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1">
              {staffPerfData.map((row) => (
                <div
                  key={row.uid}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant/60 dark:border-dark-outline-variant/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-light-on-surface dark:text-dark-on-surface truncate">
                        {row.fullName}
                      </p>
                      <p className="text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {row.title} · {row.metersHandled} m
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono text-[11px] font-bold shrink-0">
                      %{row.completionRate}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden flex">
                    <div
                      className="h-full bg-emerald-500"
                      style={{
                        width: `${row.total > 0 ? (row.completed / row.total) * 100 : 0}%`,
                      }}
                    />
                    <div
                      className="h-full bg-[#0098E5]"
                      style={{
                        width: `${row.total > 0 ? (row.inProduction / row.total) * 100 : 0}%`,
                      }}
                    />
                    <div
                      className="h-full bg-amber-500"
                      style={{
                        width: `${row.total > 0 ? (row.queued / row.total) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span>Biten: {row.completed}</span>
                    <span>Aktif: {row.inProduction}</span>
                    <span>Sırada: {row.queued}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant pt-1 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
            Not: Açık metraj alanı bulunmayan siparişlerde günlük baskı metreleri, ürün tipi ve sipariş adedinden sabit endüstriyel katsayılarla (örn. DTF 1,0 m/ad., UV 0,65 m/ad., poster 0,85 m/ad.) hesaplanır.
          </p>
        </div>
      )}
    </section>
  );
};
