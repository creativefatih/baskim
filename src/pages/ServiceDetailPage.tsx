import React, { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Coffee,
  Cog,
  Image as ImageIcon,
  Layers,
  Printer,
  QrCode,
  Shield,
  ShieldCheck,
  Shirt,
  ShoppingCart,
  Sparkles,
  Truck,
  Wand2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SERVICE_PAGES_LIST, ServicePageConfig } from '../data/servicePages';
import { SafeImage } from '../components/SafeImage';

const ServiceIcon: React.FC<{ icon: ServicePageConfig['icon']; className?: string }> = ({
  icon,
  className = 'w-5 h-5',
}) => {
  switch (icon) {
    case 'layers':
      return <Layers className={className} />;
    case 'printer':
      return <Printer className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'shirt':
      return <Shirt className={className} />;
    case 'image':
      return <ImageIcon className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    case 'cog':
      return <Cog className={className} />;
    case 'qr':
      return <QrCode className={className} />;
  }
};

export const ServiceDetailPage: React.FC<{ config: ServicePageConfig }> = ({ config }) => {
  const { navigate, addToCart } = useApp();
  const [qty, setQty] = useState(config.priceMode === 'area' ? 10 : 50);
  const [widthCm, setWidthCm] = useState(120);
  const [heightCm, setHeightCm] = useState(80);
  const [openFaq, setOpenFaq] = useState(0);

  const safeQty = Math.max(1, Number(qty) || 1);
  const area = (Math.max(10, Number(widthCm) || 10) * Math.max(10, Number(heightCm) || 10)) / 10000;

  let disc = 0;
  if (safeQty >= 250) disc = 0.22;
  else if (safeQty >= 50) disc = 0.15;
  else if (safeQty >= 10) disc = 0.08;

  const estTotal = Math.round(
    (config.priceMode === 'area' ? area * config.baseRate : config.baseRate) * safeQty * (1 - disc)
  );

  const isGear = config.icon === 'cog';

  return (
    <main className="flex-1">
      {/* QUICK SUBMENU SWITCHER */}
      <div className="bg-dark-surface-container border-b border-dark-outline-variant">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {SERVICE_PAGES_LIST.map((srv) => {
            const active = srv.slug === config.slug;
            return (
              <button
                key={srv.slug}
                type="button"
                onClick={() => navigate(srv.pageId)}
                className={`shrink-0 px-3.5 py-1.5 rounded-lg text-label-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-dark-surface border border-dark-outline-variant text-zinc-200 hover:border-primary hover:text-primary'
                }`}
              >
                {srv.shortLabel}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => navigate('calculator', undefined, config.calcId)}
            className="shrink-0 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-dark-surface border border-primary/40 text-primary text-label-sm font-semibold hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Fiyat Hesaplama</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('tracking')}
            className="shrink-0 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-dark-surface border border-dark-outline-variant text-zinc-200 hover:border-primary text-label-sm font-semibold cursor-pointer"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Sipariş Takip</span>
          </button>
        </div>
      </div>

      {/* HERO */}
      <section className="relative overflow-hidden bg-dark-surface border-b border-dark-outline-variant py-14 md:py-20">
        <SafeImage
          src={config.heroImage}
          alt={config.title}
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-65"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-dark-surface via-dark-surface/82 to-dark-surface/45" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <span className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-dark-surface/80 border border-primary/40 font-mono text-label-sm text-primary">
              <ServiceIcon
                icon={config.icon}
                className={`w-4 h-4 ${isGear ? 'card-icon-gear' : 'card-icon-motion'}`}
              />
              {config.badge}
            </span>
            <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-dark-on-surface text-balance drop-shadow-md">
              {config.title}
            </h1>
            <p className="text-body-lg text-zinc-100/90 max-w-2xl text-pretty">
              {config.subtitle}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('calculator', undefined, config.calcId)}
                className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover shadow-lg shadow-primary/25 cursor-pointer"
              >
                <Calculator className="w-5 h-5" />
                <span>Detaylı Fiyat Hesapla</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('studio')}
                className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-dark-surface-container/85 border border-dark-on-surface/20 text-dark-on-surface text-label-lg hover:border-primary cursor-pointer"
              >
                <Wand2 className="w-5 h-5 text-primary card-icon-motion" />
                <span>3D Stüdyoda Tasarla</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            {config.kpis.map((kpi) => (
              <div
                key={kpi.label}
                className="showcase-card group relative overflow-hidden rounded-2xl bg-dark-surface-container border border-dark-outline-variant hover:border-primary p-5 flex flex-col gap-1"
              >
                <SafeImage
                  src={config.secondaryImage}
                  alt={kpi.label}
                  className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-45 group-hover:scale-110 transition-all duration-500"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/84 via-black/70 to-black/58" />
                <span className="relative z-10 font-mono text-[10px] text-primary">{kpi.label}</span>
                <span className="relative z-10 font-headline text-headline-md text-dark-on-surface tabular-nums">
                  {kpi.value}
                </span>
                <span className="relative z-10 text-body-sm text-zinc-200/85">{kpi.sub}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ADVANTAGES */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-14 md:py-16">
        <div className="mb-8">
          <span className="font-mono text-mono-md text-primary">NEDEN BU HAT?</span>
          <h2 className="mt-1 font-headline text-headline-md md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Teknik Avantajlar ve Üretim Kalitesi
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {config.advantages.map((adv) => (
            <article
              key={adv.title}
              className="showcase-card group relative overflow-hidden rounded-2xl bg-dark-surface-container border border-dark-outline-variant hover:border-primary p-6 flex flex-col gap-3"
            >
              <SafeImage
                src={config.heroImage}
                alt={adv.title}
                className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-45 group-hover:scale-110 transition-all duration-500"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/92 via-black/74 to-black/55" />
              <span className="relative z-10 w-10 h-10 rounded-xl bg-dark-surface/85 border border-primary/40 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-primary card-icon-motion" />
              </span>
              <h3 className="relative z-10 font-headline text-title-md text-dark-on-surface">
                {adv.title}
              </h3>
              <p className="relative z-10 text-body-sm text-zinc-200/85 leading-relaxed">
                {adv.desc}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* SURFACE TABLE + LIVE MINI ESTIMATOR */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 pb-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 rounded-2xl bg-dark-surface-container border border-dark-outline-variant shadow-[0_14px_34px_rgba(0,0,0,0.34)] overflow-hidden">
          <div className="p-6 border-b border-dark-outline-variant flex items-center justify-between gap-2">
            <div>
              <span className="font-mono text-label-sm text-primary">UYUMLU YÜZEYLER</span>
              <h3 className="font-headline text-title-lg text-dark-on-surface">
                Malzeme ve Dayanıklılık Tablosu
              </h3>
            </div>
            <ShieldCheck className="w-6 h-6 text-primary card-icon-motion" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-dark-surface border-b border-dark-outline-variant font-mono text-label-sm text-zinc-300">
                  <th className="py-3.5 px-5">Malzeme</th>
                  <th className="py-3.5 px-5">Kalınlık / Ölçü</th>
                  <th className="py-3.5 px-5">Yüzey / Bitiş</th>
                  <th className="py-3.5 px-5">Dayanım</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-body-sm text-dark-on-surface">
                {config.specs.map((row) => (
                  <tr key={row.material}>
                    <td className="py-3.5 px-5 font-medium">{row.material}</td>
                    <td className="py-3.5 px-5 font-mono text-zinc-200">{row.thickness}</td>
                    <td className="py-3.5 px-5 text-zinc-200">{row.finish}</td>
                    <td className="py-3.5 px-5 font-mono text-success">{row.durability}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mini Price Estimator */}
        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl bg-dark-surface-container border border-primary/40 shadow-[0_14px_34px_rgba(0,0,0,0.4)] p-6 flex flex-col gap-4">
          <SafeImage
            src={config.secondaryImage}
            alt=""
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-20"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-dark-surface/92 via-dark-surface-container/90 to-dark-surface/95" />

          <div className="relative z-10 flex items-center justify-between border-b border-white/15 pb-3">
            <div>
              <span className="font-mono text-label-sm text-primary">HIZLI MALİYET ÖNİZLEME</span>
              <h3 className="font-headline text-title-lg text-dark-on-surface">
                {config.shortLabel} Hesapla
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-primary/20 text-primary font-mono text-label-sm">
              {config.baseRate} {config.unitLabel}
            </span>
          </div>

          {config.priceMode === 'area' && (
            <div className="relative z-10 grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-zinc-200">Genişlik (cm)</span>
                <input
                  type="number"
                  min={10}
                  max={500}
                  value={widthCm}
                  onChange={(e) => setWidthCm(Number(e.target.value) || 10)}
                  className="rounded-xl bg-dark-surface border border-dark-outline-variant px-3.5 py-2.5 text-dark-on-surface font-mono focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-zinc-200">Yükseklik (cm)</span>
                <input
                  type="number"
                  min={10}
                  max={500}
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value) || 10)}
                  className="rounded-xl bg-dark-surface border border-dark-outline-variant px-3.5 py-2.5 text-dark-on-surface font-mono focus:outline-none focus:border-primary"
                />
              </label>
            </div>
          )}

          <label className="relative z-10 flex flex-col gap-1">
            <span className="text-label-sm text-zinc-200">
              Adet {disc > 0 ? `(Otomatik -%${Math.round(disc * 100)} B2B İskonto!)` : ''}
            </span>
            <input
              type="number"
              min={1}
              max={10000}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
              className="rounded-xl bg-dark-surface border border-dark-outline-variant px-3.5 py-2.5 text-dark-on-surface font-mono focus:outline-none focus:border-primary"
            />
          </label>

          <div className="relative z-10 rounded-xl bg-dark-surface border border-dark-outline-variant p-4 flex items-baseline justify-between">
            <span className="text-body-sm text-zinc-300">Tahmini Tutar (KDV Hariç)</span>
            <span className="font-headline text-headline-md text-primary tabular-nums">
              {estTotal.toLocaleString('tr-TR')} ₺
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              addToCart(
                config.shortLabel,
                config.priceMode === 'area'
                  ? `${widthCm}×${heightCm} cm • ${safeQty} Adet`
                  : `${safeQty} Adet`,
                estTotal
              )
            }
            className="relative z-10 w-full py-3 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Sepete Ekle</span>
          </button>
        </div>
      </section>

      {/* PROCESS STEPS */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 pb-14">
        <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-6">
          4 Adımda Üretim Süreci
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {config.steps.map((step, i) => (
            <div
              key={step.title}
              className="showcase-card group relative overflow-hidden rounded-2xl bg-dark-surface-container border border-dark-outline-variant hover:border-primary p-5 flex flex-col gap-3"
            >
              <SafeImage
                src={config.secondaryImage}
                alt={step.title}
                className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-20 group-hover:opacity-38 group-hover:scale-110 transition-all duration-500"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/88 via-black/78 to-black/70" />
              <span className="relative z-10 w-9 h-9 rounded-full bg-primary text-on-primary font-mono font-bold text-label-lg flex items-center justify-center card-icon-motion">
                {i + 1}
              </span>
              <h3 className="relative z-10 font-headline text-title-md text-dark-on-surface">
                {step.title}
              </h3>
              <p className="relative z-10 text-body-sm text-zinc-200/85">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ + CTA */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 flex flex-col gap-3">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-2">
            Sıkça Sorulan Sorular
          </h2>
          {config.faqs.map((f, idx) => {
            const open = openFaq === idx;
            return (
              <button
                key={f.q}
                type="button"
                onClick={() => setOpenFaq(open ? -1 : idx)}
                className={`showcase-card relative overflow-hidden text-left rounded-2xl bg-dark-surface-container border p-5 cursor-pointer ${
                  open ? 'border-primary' : 'border-dark-outline-variant hover:border-primary'
                }`}
              >
                <SafeImage
                  src={config.heroImage}
                  alt=""
                  className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-15"
                />
                <div className="pointer-events-none absolute inset-0 bg-black/82" />
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <span className="font-headline text-title-md text-dark-on-surface">{f.q}</span>
                  <span className="font-mono text-primary text-lg font-bold">{open ? '−' : '+'}</span>
                </div>
                {open && (
                  <p className="relative z-10 mt-2.5 text-body-sm text-zinc-200/85">{f.a}</p>
                )}
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-5 showcase-card group relative overflow-hidden rounded-2xl bg-dark-surface-container border border-primary/40 p-7 flex flex-col gap-4">
          <SafeImage
            src={config.heroImage}
            alt=""
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-28 group-hover:opacity-45 group-hover:scale-110 transition-all duration-500"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/92 via-black/75 to-black/60" />
          <Sparkles className="relative z-10 w-8 h-8 text-primary card-icon-motion" />
          <h3 className="relative z-10 font-headline text-title-lg text-dark-on-surface">
            Projeniz İçin Özel Teklif Alın
          </h3>
          <p className="relative z-10 text-body-sm text-zinc-200/90">
            Özel ölçü, yüksek adet veya ajans/bayi indirimi için ekibimiz aynı gün dönüş yapar.
          </p>
          <button
            type="button"
            onClick={() => navigate('contact')}
            className="relative z-10 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover cursor-pointer"
          >
            <span>İletişime Geç</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </main>
  );
};
