import React, { useState } from 'react';
import {
  ArrowRight,
  Cog,
  Flame,
  Layers,
  LayoutGrid,
  Columns2,
  Rows3,
  Printer,
  Shirt,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMPATIBILITY_MATRIX, IMAGES, MachineItem } from '../data/siteData';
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
  const { navigate, machines } = useApp();
  const [filter, setFilter] = useState<'all' | 'uv' | 'laser' | 'textile'>('all');
  const [layout, setLayout] = useState<LayoutVariant>('grid');

  const activeCount = machines.filter((m) => (m.status || 'active') === 'active').length;
  const visibleMachines =
    filter === 'all' ? machines : machines.filter((m) => m.category === filter);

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
          className={`showcase-card group relative overflow-hidden bg-dark-surface-container border border-dark-outline-variant hover:border-primary ${
            layout === 'compact'
              ? 'p-5 flex flex-col items-center gap-1'
              : 'rounded-xl p-4 flex flex-col gap-1'
          }`}
        >
          <SafeImage
            src={m.image}
            alt={m.label}
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-45 group-hover:scale-110 transition-all duration-500"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/80 via-black/65 to-black/55" />
          <div className="relative z-10 flex items-center gap-1.5">
            {m.icon}
            <span className="font-mono text-label-sm text-primary">{m.label}</span>
          </div>
          <span className="relative z-10 font-headline text-headline-md text-dark-on-surface tabular-nums">
            {m.value}
          </span>
          <span className="relative z-10 text-body-sm text-zinc-200/85">{m.sub}</span>
        </div>
      ))}
    </>
  );

  const compatibilityTable = (
    <div className="rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
      <div className="p-6 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2 flex-wrap">
        <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
          Malzeme &amp; Yüzey Uyumluluk Tablosu
        </h3>
        <span className="font-mono text-label-sm text-primary">TEKNİK STANDART</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant text-label-sm font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <th className="py-3.5 px-5">Yüzey / Malzeme</th>
              <th className="py-3.5 px-5">Önerilen Hat</th>
              <th className="py-3.5 px-5">Max Kalınlık</th>
              <th className="py-3.5 px-5">Dış Mekan Ömrü</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60 text-body-sm">
            {COMPATIBILITY_MATRIX.map((row) => (
              <tr key={row.surface}>
                <td className="py-3.5 px-5 font-medium text-light-on-surface dark:text-dark-on-surface">
                  {row.surface}
                </td>
                <td className="py-3.5 px-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {row.line}
                </td>
                <td className="py-3.5 px-5 font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface">
                  {row.maxThickness}
                </td>
                <td className="py-3.5 px-5 font-mono text-success">{row.lifespan}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderMachineCard = (m: MachineItem) => {
    const bgImage = m.image || MACHINE_IMAGES[m.id] || IMAGES.heroRealFlatbed;
    const isGear = m.icon === 'cog';
    const status = m.status || 'active';
    const statusBadge =
      status === 'maintenance'
        ? {
            label: 'Bakımda',
            cls: 'border-warning/45 text-warning',
            dot: 'bg-warning',
          }
        : status === 'offline'
          ? {
              label: 'Devre Dışı',
              cls: 'border-error/45 text-error',
              dot: 'bg-error',
            }
          : {
              label: 'Aktif Hat',
              cls: 'border-success/40 text-success',
              dot: 'bg-success animate-pulse',
            };
    return (
      <article
        key={m.id}
        className="showcase-card group relative overflow-hidden h-full rounded-2xl bg-dark-surface-container border border-dark-outline-variant hover:border-primary p-6 flex flex-col justify-between gap-5"
      >
        <SafeImage
          src={bgImage}
          alt={m.title}
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-50 group-hover:scale-110 transition-all duration-500"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/72 to-black/50 group-hover:from-black/85 group-hover:via-black/62 group-hover:to-black/35 transition-colors duration-300" />

        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="w-12 h-12 rounded-xl bg-dark-surface/85 backdrop-blur-md border border-primary/40 text-primary group-hover:bg-primary group-hover:text-on-primary flex items-center justify-center transition-colors duration-300 shadow-lg">
              <MachineIcon
                icon={m.icon}
                className={`w-6 h-6 ${isGear ? 'card-icon-gear' : 'card-icon-motion'}`}
              />
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-dark-surface/80 backdrop-blur-md border font-mono text-label-sm ${statusBadge.cls}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusBadge.dot}`} />
              {statusBadge.label}
            </span>
          </div>
          <div>
            <h3 className="font-headline text-title-lg text-dark-on-surface">{m.title}</h3>
            <p className="text-body-sm text-zinc-200/90 mt-1">{m.description}</p>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/15 text-body-sm">
            <div>
              <span className="text-zinc-300/80 block">{m.spec1Label}</span>
              <span className="font-mono tabular-nums font-medium text-dark-on-surface">
                {m.spec1Value}
              </span>
            </div>
            <div>
              <span className="text-zinc-300/80 block">{m.spec2Label}</span>
              <span className="font-mono tabular-nums font-medium text-dark-on-surface">
                {m.spec2Value}
              </span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate(m.targetPage, undefined, m.calcId)}
          className="relative z-10 inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-dark-surface/85 border border-primary/40 hover:bg-primary hover:text-on-primary text-label-lg text-primary transition-colors cursor-pointer"
        >
          <span>{m.ctaLabel}</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </button>
      </article>
    );
  };

  return (
    <main className="flex-1">
      {/* HERO */}
      <section className="relative overflow-hidden bg-dark-surface border-b border-dark-outline-variant">
        <SafeImage
          src={IMAGES.heroRealFlatbed}
          alt="Yöresel Dijital Baskı endüstriyel makine parkuru"
          className="absolute inset-0 w-full h-full object-cover opacity-70"
        />
        <div
          className={`absolute inset-0 ${
            layout === 'compact'
              ? 'bg-gradient-to-b from-dark-surface/75 via-dark-surface/80 to-dark-surface'
              : 'bg-gradient-to-r from-dark-surface via-dark-surface/85 to-dark-surface/40'
          }`}
        />

        {layout === 'split' ? (
          <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-14 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 flex flex-col gap-3">
              <span className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-success/15 border border-success/35 font-mono text-label-sm text-success">
                <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                {activeCount} ENDÜSTRİYEL HAT AKTİF
              </span>
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-dark-on-surface text-balance">
                Üretim Parkuru ve Makine Detayları
              </h1>
              <p className="text-body-md text-dark-on-surface-variant text-pretty max-w-2xl">
                Trabzon merkez tesisimizde fason aracı olmadan doğrudan kendi bünyemizde
                çalıştırdığımız yüksek hızlı UV, CNC lazer, DTF ve sonlandırma makinelerinin teknik
                kapasiteleri.
              </p>
            </div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">{metricsBlock}</div>
          </div>
        ) : layout === 'compact' ? (
          <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-14 md:py-20 flex flex-col items-center text-center gap-8">
            <div className="max-w-3xl flex flex-col items-center gap-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-success/15 border border-success/35 font-mono text-label-sm text-success">
                <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                {activeCount} ENDÜSTRİYEL HAT AKTİF
              </span>
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-dark-on-surface text-balance">
                Üretim Parkuru ve Makine Detayları
              </h1>
              <p className="text-body-md text-dark-on-surface-variant text-pretty">
                Trabzon merkez tesisimizde fason aracı olmadan doğrudan kendi bünyemizde
                çalıştırdığımız yüksek hızlı UV, CNC lazer, DTF ve sonlandırma makinelerinin teknik
                kapasiteleri.
              </p>
            </div>
            <div className="w-full grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-dark-outline-variant rounded-2xl bg-dark-surface-container/85 backdrop-blur-md border border-dark-outline-variant overflow-hidden">
              {metricsBlock}
            </div>
          </div>
        ) : (
          <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-14 md:py-20 flex flex-col gap-8">
            <div className="max-w-2xl flex flex-col gap-3">
              <span className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-success/15 border border-success/35 font-mono text-label-sm text-success">
                <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                {activeCount} ENDÜSTRİYEL HAT AKTİF
              </span>
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-dark-on-surface text-balance">
                Üretim Parkuru ve Makine Detayları
              </h1>
              <p className="text-body-md text-dark-on-surface-variant text-pretty">
                Trabzon merkez tesisimizde fason aracı olmadan doğrudan kendi bünyemizde
                çalıştırdığımız yüksek hızlı UV, CNC lazer, DTF ve sonlandırma makinelerinin teknik
                kapasiteleri.
              </p>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{metricsBlock}</div>
          </div>
        )}
      </section>

      {/* INVENTORY & TABLE */}
      <section className="relative overflow-hidden">
        <SafeImage
          src={IMAGES.parkurBackdrop}
          alt="Üretim parkuru arkaplanı"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-20 dark:opacity-30"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-light-surface/85 via-light-surface/75 to-light-surface/90 dark:from-dark-surface/85 dark:via-dark-surface/70 dark:to-dark-surface/90" />
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-12 md:py-16">
        {/* View Variant Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-5 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div className="flex flex-wrap gap-2">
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
                className={`px-4 py-2 rounded-xl text-label-lg transition-colors cursor-pointer ${
                  filter === f.id
                    ? 'bg-primary text-on-primary'
                    : 'bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-primary'
                }`}
              >
                {f.label}
              </button>
            ))}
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
