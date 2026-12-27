import React, { useState } from 'react';
import {
  ArrowRight,
  Clock,
  Cog,
  Flame,
  Layers,
  LayoutGrid,
  Columns2,
  Rows3,
  Printer,
  Search,
  Shirt,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMPATIBILITY_MATRIX, IMAGES, MachineItem, MachineJobSummary } from '../data/siteData';
import {
  ORDER_PRIORITY_META,
  computeMachineQueueState,
  formatDueDateTR,
  resolveMachineOperationalStatus,
} from '../utils/productionWorkflow';
import { SafeImage } from '../components/SafeImage';

const MACHINE_IMAGES: Record<string, string> = {
  'm-flatbed': IMAGES.heroRealFlatbed,
  'm-roll-uv': IMAGES.heroRealUvPress,
  'm-cnc-laser': IMAGES.heroRealLaser,
  'm-fiber-laser': IMAGES.catPromo,
  'm-dtf': IMAGES.catTextile,
  'm-sublimation': IMAGES.catGifts,
  'm-lamination': IMAGES.catDigital,
  'm-router': IMAGES.catSignage,
};

type LayoutVariant = 'grid' | 'split' | 'compact';

const MachineIcon: React.FC<{ icon: string; className?: string }> = ({
  icon,
  className = 'w-6 h-6',
}) => {
  switch (icon) {
    case 'layers':
      return <Layers className={className} />;
    case 'printer':
      return <Printer className={className} />;
    case 'cog':
      return <Cog className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'shirt':
      return <Shirt className={className} />;
    case 'flame':
      return <Flame className={className} />;
    default:
      return <Layers className={className} />;
  }
};

export const MachinesPage: React.FC = () => {
  const { navigate, machines, orders, isStaff } = useApp();
  const [filter, setFilter] = useState<'all' | 'uv' | 'laser' | 'textile'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'running' | 'idle' | 'maintenance'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [layout, setLayout] = useState<LayoutVariant>('grid');

  const orderList = isStaff ? Object.values(orders) : [];

  const getMachineLiveState = (m: MachineItem): {
    opStatus: NonNullable<MachineItem['operationalStatus']>;
    activeJob: MachineJobSummary | null;
    nextJob: MachineJobSummary | null;
    queuedCount: number;
  } => {
    if (isStaff && orderList.length > 0) {
      const computed = computeMachineQueueState(m, orderList);
      return {
        opStatus: computed.operationalStatus,
        activeJob: computed.activeJob,
        nextJob: computed.nextJob,
        queuedCount: computed.queuedCount,
      };
    }
    return {
      opStatus: resolveMachineOperationalStatus(m),
      activeJob: m.activeJob ?? null,
      nextJob: m.nextJob ?? null,
      queuedCount: m.queuedCount ?? (m.nextJob ? 1 : 0),
    };
  };

  const liveStates = machines.map((m) => ({ m, live: getMachineLiveState(m) }));
  const activeCount = machines.filter((m) => (m.status || 'active') === 'active').length;
  const runningCount = liveStates.filter((x) => x.live.opStatus === 'running').length;
  const idleCount = liveStates.filter((x) => x.live.opStatus === 'idle').length;
  const maintenanceCount = liveStates.filter((x) => x.live.opStatus === 'maintenance').length;

  const q = searchQuery.trim().toLowerCase();
  const visibleMachines = liveStates.filter(({ m, live }) => {
    if (filter !== 'all' && m.category !== filter) return false;
    if (statusFilter === 'running' && live.opStatus !== 'running') return false;
    if (statusFilter === 'idle' && live.opStatus !== 'idle') return false;
    if (statusFilter === 'maintenance' && live.opStatus !== 'maintenance') return false;
    if (
      q &&
      !`${m.title} ${m.description} ${m.spec1Value} ${m.spec2Value} ${live.activeJob?.title || ''} ${live.activeJob?.orderCode || ''}`
        .toLowerCase()
        .includes(q)
    )
      return false;
    return true;
  });
  const visibleMatrix = COMPATIBILITY_MATRIX.filter((row) =>
    !q || `${row.surface} ${row.line} ${row.maxThickness} ${row.lifespan}`.toLowerCase().includes(q)
  );

  const metricsBlock = (
    <>
      {[
        {
          label: 'MAX TABLA ALANI',
          value: '250 × 130 cm',
          sub: 'Flatbed UV Baskı',
          image: IMAGES.heroRealFlatbed,
          icon: <Layers className="w-4 h-4 text-primary card-icon-motion" />,
        },
        {
          label: 'OPTİK HASSASİYET',
          value: '0.05 mm',
          sub: 'CNC & Fiber Lazer',
          image: IMAGES.heroRealLaser,
          icon: <Cog className="w-4 h-4 text-primary card-icon-gear" />,
        },
        {
          label: 'BASKI ÇÖZÜNÜRLÜĞÜ',
          value: '2400 DPI',
          sub: 'Beyaz + Lak Katmanlı',
          image: IMAGES.heroRealUvPress,
          icon: <Sparkles className="w-4 h-4 text-primary card-icon-motion" />,
        },
        {
          label: 'GÜNLÜK KAPASİTE',
          value: '1.450 m²',
          sub: 'Kesintisiz Seri Üretim',
          image: IMAGES.parkurBackdrop,
          icon: <Zap className="w-4 h-4 text-primary card-icon-motion" />,
        },
      ].map((m) => (
        <div
          key={m.label}
          className={`showcase-card group relative overflow-hidden bg-white/95 dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary ${
            layout === 'compact'
              ? 'p-5 flex flex-col items-center gap-1'
              : 'rounded-xl p-4 flex flex-col gap-1'
          }`}
        >
          <SafeImage
            src={m.image}
            alt={m.label}
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.06] dark:opacity-25 group-hover:opacity-[0.12] dark:group-hover:opacity-45 group-hover:scale-110 transition-all duration-500"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/95 via-white/90 to-sky-50/50 dark:from-black/80 dark:via-black/65 dark:to-black/55" />
          <div className="relative z-10 flex items-center gap-1.5">
            {m.icon}
            <span className="font-mono text-label-sm text-primary font-semibold">{m.label}</span>
          </div>
          <span className="relative z-10 font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {m.value}
          </span>
          <span className="relative z-10 text-body-sm text-light-on-surface-variant dark:text-zinc-200/85">{m.sub}</span>
        </div>
      ))}
    </>
  );

  const compatibilityTable = (
    <div className="rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden shadow-sm">
      <div className="p-6 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h3 className="font-headline text-title-lg font-bold text-brand-navy dark:text-white">
            Malzeme &amp; Yüzey Uyumluluk Tablosu
          </h3>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            {visibleMatrix.length} yüzey kaydı gösteriliyor
          </p>
        </div>
        <span className="text-xs font-semibold text-[#0098E5]">Teknik Standart</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <th className="py-3.5 px-5">Yüzey / Malzeme</th>
              <th className="py-3.5 px-5">Önerilen Hat</th>
              <th className="py-3.5 px-5">Max Kalınlık</th>
              <th className="py-3.5 px-5">Dış Mekan Ömrü</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60 text-body-sm">
            {visibleMatrix.map((row) => (
              <tr key={row.surface} className="hover:bg-sky-50/50 dark:hover:bg-white/5 transition-colors">
                <td className="py-3.5 px-5 font-semibold text-brand-navy dark:text-white">
                  {row.surface}
                </td>
                <td className="py-3.5 px-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {row.line}
                </td>
                <td className="py-3.5 px-5 font-mono tabular-nums text-brand-navy dark:text-slate-100">
                  {row.maxThickness}
                </td>
                <td className="py-3.5 px-5 font-semibold text-success">{row.lifespan}</td>
              </tr>
            ))}
            {visibleMatrix.length === 0 && (
              <tr>
                <td colSpan={4} className="py-8 px-5 text-center text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Aramanızla eşleşen malzeme bulunamadı.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderMachineCard = ({
    m,
    live,
  }: {
    m: MachineItem;
    live: ReturnType<typeof getMachineLiveState>;
  }) => {
    const bgImage = m.image || MACHINE_IMAGES[m.id] || IMAGES.heroRealFlatbed;
    const isGear = m.icon === 'cog';
    const statusBadge =
      live.opStatus === 'running'
        ? {
            label: 'Çalışıyor',
            textCls: 'text-emerald-600 dark:text-emerald-400',
            pillCls: 'bg-emerald-500/12 border-emerald-500/35',
            dot: 'bg-emerald-500 animate-pulse',
          }
        : live.opStatus === 'maintenance'
          ? {
              label: 'Bakımda',
              textCls: 'text-amber-600 dark:text-amber-400',
              pillCls: 'bg-amber-500/12 border-amber-500/35',
              dot: 'bg-amber-500',
            }
          : live.opStatus === 'offline'
            ? {
                label: 'Devre Dışı',
                textCls: 'text-red-600 dark:text-red-400',
                pillCls: 'bg-red-500/12 border-red-500/35',
                dot: 'bg-red-500',
              }
            : {
                label: 'Boşta',
                textCls: 'text-sky-600 dark:text-sky-400',
                pillCls: 'bg-sky-500/12 border-sky-500/30',
                dot: 'bg-sky-500',
              };

    const extraQueued = live.queuedCount > 1 ? live.queuedCount - 1 : 0;

    return (
      <article
        key={m.id}
        className="store-card group relative overflow-hidden h-full rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary/70 p-6 flex flex-col justify-between gap-4"
      >
        <SafeImage
          src={bgImage}
          alt={m.title}
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.07] dark:opacity-28 group-hover:opacity-[0.14] dark:group-hover:opacity-45 group-hover:scale-110 transition-all duration-500"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white via-white/95 to-white/82 dark:from-black/90 dark:via-black/72 dark:to-black/50 transition-colors duration-300" />

        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-dark-surface/85 backdrop-blur-md border border-sky-200 dark:border-primary/40 text-[#0098E5] group-hover:bg-[#0098E5] group-hover:text-white flex items-center justify-center transition-colors duration-300 shadow-sm">
              <MachineIcon
                icon={m.icon}
                className={`w-6 h-6 ${isGear ? 'card-icon-gear' : ''}`}
              />
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold ${statusBadge.pillCls} ${statusBadge.textCls}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusBadge.dot}`} />
              {statusBadge.label}
            </span>
          </div>
          <div>
            <h3 className="font-headline text-title-lg font-bold text-brand-navy dark:text-white">{m.title}</h3>
            <p className="text-body-sm text-light-on-surface-variant dark:text-zinc-200/90 mt-1">{m.description}</p>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-light-outline-variant dark:border-white/15 text-body-sm">
            <div>
              <span className="text-xs text-light-on-surface-variant dark:text-zinc-300/80 block">{m.spec1Label}</span>
              <span className="font-mono tabular-nums font-semibold text-brand-navy dark:text-white">
                {m.spec1Value}
              </span>
            </div>
            <div>
              <span className="text-xs text-light-on-surface-variant dark:text-zinc-300/80 block">{m.spec2Label}</span>
              <span className="font-mono tabular-nums font-semibold text-brand-navy dark:text-white">
                {m.spec2Value}
              </span>
            </div>
          </div>

          {/* LIVE WORKFLOW PANEL: Basılan İş & Sıradaki İş (KVKK-safe masked client) */}
          <div className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant dark:border-white/15">
            {/* Active Printing Job */}
            <div className="rounded-xl p-3 bg-slate-50/95 dark:bg-black/45 border border-light-outline-variant/80 dark:border-white/12">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Basılan İş
                </span>
                {live.activeJob && live.activeJob.priority !== 'normal' && (
                  <span
                    className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${ORDER_PRIORITY_META[live.activeJob.priority].pillClass}`}
                  >
                    {ORDER_PRIORITY_META[live.activeJob.priority].badgeText}
                  </span>
                )}
              </div>
              {live.activeJob ? (
                <div className="flex flex-col gap-0.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-primary text-[11px]">
                      {live.activeJob.orderCode}
                    </span>
                    <span className="font-mono text-[10px] text-light-on-surface-variant dark:text-zinc-300">
                      {live.activeJob.quantity} ad.
                    </span>
                  </div>
                  <p className="font-semibold text-brand-navy dark:text-white truncate">
                    {live.activeJob.title}
                  </p>
                  <p className="text-[11px] text-light-on-surface-variant dark:text-zinc-300/85 truncate">
                    Müşteri: {live.activeJob.maskedClient}
                    {live.activeJob.dueDate ? ` · ${formatDueDateTR(live.activeJob.dueDate)}` : ''}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-light-on-surface-variant dark:text-zinc-400">
                  {live.opStatus === 'maintenance'
                    ? 'Planlı bakım çalışması devam ediyor.'
                    : live.opStatus === 'offline'
                      ? 'Hat geçici olarak kapalı.'
                      : 'Şu an boşta — Yeni iş için hazır.'}
                </p>
              )}
            </div>

            {/* Next Queued Job */}
            <div className="rounded-xl p-2.5 bg-sky-50/60 dark:bg-white/[0.04] border border-dashed border-sky-200 dark:border-white/15">
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                  <Clock className="w-3 h-3" />
                  Sıradaki İş
                </span>
                {extraQueued > 0 && (
                  <span className="font-mono text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                    +{extraQueued} iş sırada
                  </span>
                )}
              </div>
              {live.nextJob ? (
                <div className="text-xs">
                  <p className="font-semibold text-brand-navy dark:text-white truncate">
                    <span className="font-mono text-primary mr-1">{live.nextJob.orderCode}</span>
                    {live.nextJob.title}
                  </p>
                  <p className="text-[11px] text-light-on-surface-variant dark:text-zinc-300/80 truncate">
                    {live.nextJob.maskedClient} · {live.nextJob.quantity} ad.
                  </p>
                </div>
              ) : (
                <p className="text-[11px] text-light-on-surface-variant dark:text-zinc-400">
                  Kuyrukta bekleyen iş yok
                </p>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(m.targetPage, undefined, m.calcId)}
          className="btn-fluid relative z-10 inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-sky-50 dark:bg-dark-surface/85 border border-sky-200 dark:border-primary/35 hover:bg-primary hover:text-on-primary hover:border-primary text-label-sm font-semibold text-[#0098E5] cursor-pointer"
        >
          <span className="relative z-10">{m.ctaLabel}</span>
          <ArrowRight className="w-4 h-4 relative z-10 transition-transform group-hover:translate-x-1" />
        </button>
      </article>
    );
  };

  return (
    <main className="flex-1">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#00122A] border-b border-light-outline-variant dark:border-dark-outline-variant">
        <SafeImage
          src={IMAGES.heroRealFlatbed}
          alt="Trabzon Baskı Merkezi endüstriyel makine parkuru"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#00122A]/95 via-[#001C3E]/82 to-[#00122A]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#00122A]/85 via-transparent to-[#00122A]/25" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-14 md:py-20 flex flex-col gap-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-3 text-xs md:text-[13px] font-semibold text-white/90">
                <span className="font-mono font-bold text-[#38BDF8] tabular-nums">{activeCount} Aktif Hat</span>
                <span className="font-mono text-emerald-300 tabular-nums">{runningCount} Çalışıyor</span>
                <span className="font-mono text-sky-200 tabular-nums">{idleCount} Boşta</span>
                {maintenanceCount > 0 && (
                  <span className="font-mono text-amber-300 tabular-nums">{maintenanceCount} Bakımda</span>
                )}
                <span aria-hidden="true" className="w-6 h-0.5 bg-gradient-to-r from-[#0098E5] via-[#F4006B] to-[#FCD400]" />
                <span>Trabzon Merkez Üretim Parkuru</span>
              </div>
              <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-white text-balance">
                Üretim Parkuru ve Makine Envanteri
              </h1>
              <p className="text-body-md text-slate-200 text-pretty">
                Fason aracı olmadan doğrudan kendi bünyemizde çalıştırdığımız yüksek hızlı UV, CNC
                lazer, DTF ve sonlandırma makinelerinin teknik kapasitelerini inceleyin.
              </p>
            </div>

            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 text-sky-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Makine veya malzeme ara (pleksi, cam...)"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/95 text-brand-navy placeholder:text-slate-500 text-sm shadow-lg focus:outline-none focus:ring-2 focus:ring-[#0098E5]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{metricsBlock}</div>
        </div>
      </section>

      {/* INVENTORY & TABLE */}
      <section className="relative overflow-hidden bg-slate-50/70 dark:bg-transparent">
        <SafeImage
          src={IMAGES.parkurBackdrop}
          alt="Üretim parkuru arkaplanı"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-[0.06] dark:opacity-30"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/90 via-slate-50/85 to-white/95 dark:from-dark-surface/85 dark:via-dark-surface/70 dark:to-dark-surface/90" />
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-12 md:py-16">
        {/* View Variant Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-5 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `Tümü (${machines.length})` },
                { id: 'uv', label: 'UV Baskı' },
                { id: 'laser', label: 'Lazer & CNC' },
                { id: 'textile', label: 'Tekstil & DTF' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  filter === f.id
                    ? 'bg-brand-navy dark:bg-primary text-white shadow-sm'
                    : 'bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-brand-navy dark:text-slate-200 hover:border-primary'
                }`}
              >
                {f.label}
              </button>
            ))}

            <select
              aria-label="Durum Filtresi"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | 'running' | 'idle' | 'maintenance')
              }
              className="px-3 py-2 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-brand-navy dark:text-white cursor-pointer"
            >
              <option value="all">Tüm Durumlar ({machines.length})</option>
              <option value="running">Çalışıyor ({runningCount})</option>
              <option value="idle">Sadece Boşta ({idleCount})</option>
              <option value="maintenance">Bakımda ({maintenanceCount})</option>
            </select>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            <button
              type="button"
              onClick={() => setLayout('grid')}
              aria-label="Izgara Görünümü"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-label-sm transition-colors cursor-pointer ${
                layout === 'grid'
                  ? 'bg-primary text-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-primary'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden sm:inline">Izgara</span>
            </button>
            <button
              type="button"
              onClick={() => setLayout('split')}
              aria-label="Bölünmüş Panel Görünümü"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-label-sm transition-colors cursor-pointer ${
                layout === 'split'
                  ? 'bg-primary text-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-primary'
              }`}
            >
              <Columns2 className="w-4 h-4" />
              <span className="hidden sm:inline">Bölünmüş</span>
            </button>
            <button
              type="button"
              onClick={() => setLayout('compact')}
              aria-label="Kompakt Katalog Görünümü"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-label-sm transition-colors cursor-pointer ${
                layout === 'compact'
                  ? 'bg-primary text-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-primary'
              }`}
            >
              <Rows3 className="w-4 h-4" />
              <span className="hidden sm:inline">Kompakt</span>
            </button>
          </div>
        </div>

        {layout === 'split' ? (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            <div className="xl:col-span-7 flex flex-col gap-6">
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Aktif Makine Envanteri
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
                {visibleMachines.map(renderMachineCard)}
              </div>
            </div>
            <div className="xl:col-span-5 xl:sticky xl:top-24">{compatibilityTable}</div>
          </div>
        ) : layout === 'compact' ? (
          <div className="flex flex-col gap-8">
            {compatibilityTable}
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Aktif Makine Envanteri
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              {visibleMachines.map(renderMachineCard)}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Aktif Makine Envanteri
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {visibleMachines.map(renderMachineCard)}
            </div>
            {compatibilityTable}
          </div>
        )}
        </div>
      </section>
    </main>
  );
};
