import React from 'react';
import { ArrowLeft, ArrowRight, Calculator, Printer, ShoppingCart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PROJECT_PAGES_LIST, ProjectCaseConfig } from '../data/projectPages';
import { SafeImage } from '../components/SafeImage';

export const ProjectDetailPage: React.FC<{ config: ProjectCaseConfig }> = ({ config }) => {
  const { navigate, addToCart } = useApp();

  return (
    <main className="flex-1 bg-light-surface dark:bg-dark-surface">
      {/* Sub-navigation switcher */}
      <div className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => navigate('home', 'projeler')}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-label-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Tüm Projeler</span>
          </button>
          <span className="h-4 w-px bg-light-outline-variant dark:bg-dark-outline-variant shrink-0" />
          {PROJECT_PAGES_LIST.map((proj) => {
            const active = proj.pageId === config.pageId;
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => navigate(proj.pageId)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-label-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {proj.client}
              </button>
            );
          })}
        </div>
      </div>

      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-light-outline-variant dark:border-dark-outline-variant bg-[#00122A]">
        <SafeImage
          src={config.heroImage}
          alt={config.title}
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-50 scale-[1.01]"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(0,18,42,0.94) 0%, rgba(0,24,54,0.82) 56%, rgba(0,18,42,0.5) 100%)',
          }}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0098E5] via-[#F4006B] to-[#FCD400]" />
        <div className="pointer-events-none absolute inset-4 hidden sm:block">
          <span className="hero-reg-corner is-tl" />
          <span className="hero-reg-corner is-tr" />
          <span className="hero-reg-corner is-bl" />
          <span className="hero-reg-corner is-br" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 flex flex-col justify-center gap-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-200">
              <span className="h-[2px] w-7 bg-gradient-to-r from-[#0098E5] via-[#F4006B] to-[#FCD400]" />
              <span className="text-sky-300 font-semibold">{config.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{config.location}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{config.year}</span>
              <span aria-hidden="true">·</span>
              <span>{config.duration}</span>
            </div>
            <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-white text-balance [text-shadow:0_2px_18px_rgba(0,0,0,0.4)]">
              {config.title}
            </h1>
            <p className="text-body-lg text-slate-200 max-w-2xl leading-relaxed">
              {config.summary}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('calculator', undefined, config.calcId)}
                className="btn-fluid inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover shadow-lg shadow-primary/30 cursor-pointer whitespace-nowrap"
              >
                <Calculator className="w-4 h-4 relative z-10" />
                <span className="relative z-10">Benzer Proje Hesapla</span>
              </button>
              <button
                type="button"
                onClick={() => navigate(config.relatedServicePage)}
                className="btn-fluid inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/18 border border-white/25 text-white backdrop-blur-sm text-label-lg cursor-pointer whitespace-nowrap"
              >
                <span className="relative z-10">{config.relatedServiceLabel}</span>
                <ArrowRight className="w-4 h-4 relative z-10" />
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-fluid inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/[0.06] hover:bg-white/15 border border-white/20 text-slate-100 text-label-sm font-semibold cursor-pointer whitespace-nowrap print:hidden"
              >
                <Printer className="w-4 h-4 relative z-10" />
                <span className="relative z-10">Özeti Yazdır</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-md p-5 grid grid-cols-2 gap-4">
            {config.metrics.slice(0, 4).map((m) => (
              <div key={m.label} className="flex flex-col gap-0.5">
                <span className="text-[11px] font-medium text-sky-200/90">{m.label}</span>
                <span className="font-headline text-xl font-extrabold text-white tabular-nums">
                  {m.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Challenge & Solution */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-6 flex flex-col gap-3">
          <span className="text-body-sm font-medium text-primary">01. Proje İhtiyacı</span>
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Karşılaşılan Gereksinim
          </h2>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
            {config.challenge}
          </p>
        </div>

        <div className="lg:col-span-6 flex flex-col gap-3">
          <span className="text-body-sm font-medium text-primary">02. Üretim Yaklaşımı</span>
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Uygulanan Teknik Çözüm
          </h2>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
            {config.solution}
          </p>
        </div>
      </section>

      {/* Deliverables table & gallery image */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 pb-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
          <div className="px-6 py-5 bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
            <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Teslim Edilen Kalemler ve Teknik Detay
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="py-3.5 px-6 font-medium">Üretim Kalemi</th>
                  <th className="py-3.5 px-6 font-medium">Miktar</th>
                  <th className="py-3.5 px-6 font-medium">Teknik Özellik</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-body-sm">
                {config.deliverables.map((d) => (
                  <tr key={d.item}>
                    <td className="py-4 px-6 font-medium text-light-on-surface dark:text-dark-on-surface">
                      {d.item}
                    </td>
                    <td className="py-4 px-6 font-mono text-primary tabular-nums whitespace-nowrap">
                      {d.qty}
                    </td>
                    <td className="py-4 px-6 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {d.spec}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-5">
          <div className="h-56 rounded-2xl overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant">
            <SafeImage
              src={config.secondaryImage}
              alt={`${config.title} üretim detayı`}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-5 flex flex-col gap-3">
            <h4 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Kullanılan Malzemeler
            </h4>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
              {config.materials.join(' · ')}
            </p>
            <button
              type="button"
              onClick={() =>
                addToCart(
                  `Benzer Proje: ${config.title}`,
                  `Referans paket · ${config.badge}`,
                  config.estimatePrice
                )
              }
              className="mt-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary text-on-primary text-label-sm font-medium hover:bg-industrial-orange-hover cursor-pointer tabular-nums"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Referans Paketi Sepete Ekle · {config.estimatePrice.toLocaleString('tr-TR')} ₺</span>
            </button>
          </div>
        </div>
      </section>

      {/* Production Timeline */}
      <section className="border-y border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low py-14">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-8">
            Üretim Takvimi
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {config.timeline.map((step) => (
              <div key={step.phase} className="pt-4 border-t border-primary/50 flex flex-col gap-1.5">
                <span className="font-mono text-body-sm text-primary tabular-nums">{step.day}</span>
                <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {step.phase}
                </h3>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Client Testimonial & CTA */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-14 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col gap-3">
          <blockquote className="font-headline text-title-lg md:text-headline-md text-light-on-surface dark:text-dark-on-surface leading-snug text-balance">
            “{config.testimonial.quote}”
          </blockquote>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <strong className="text-light-on-surface dark:text-dark-on-surface font-medium">
              {config.testimonial.author}
            </strong>{' '}
            · {config.testimonial.role}
          </p>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-7 flex flex-col gap-4">
          <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Kendi Projenizi Planlayalım
          </h3>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Ölçü, malzeme ve teslim tarihi için mühendislik ve baskı ekibimizden ücretsiz ön teklif
            alın.
          </p>
          <button
            type="button"
            onClick={() => navigate('contact')}
            className="inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-on-primary text-label-sm font-medium hover:bg-industrial-orange-hover cursor-pointer"
          >
            <span>Özel Teklif Talep Et</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </main>
  );
};
