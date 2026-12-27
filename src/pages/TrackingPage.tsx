import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  Package,
  Printer,
  Search,
  ShieldCheck,
  Truck,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { IMAGES, ORDER_STAGES } from '../data/siteData';
import { SafeImage } from '../components/SafeImage';

type StageFilter = 'all' | 'prep' | 'prod' | 'done';

export const TrackingPage: React.FC = () => {
  const { orders, navigate, siteSettings } = useApp();
  const orderList = useMemo(() => Object.values(orders), [orders]);

  const [inputCode, setInputCode] = useState(orderList[0]?.code || '#YDB-1048');
  const [selectedCode, setSelectedCode] = useState(orderList[0]?.code || '#YDB-1048');
  const [stageFilter, setStageFilter] = useState<StageFilter>('all');
  const [notFound, setNotFound] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const activeOrder = orders[selectedCode] || orderList[0];

  const cleanTel = siteSettings.phone.replace(/\D/g, '').replace(/^0/, '+90');
  const cleanWhatsapp = siteSettings.whatsapp.replace(/\D/g, '').replace(/^0/, '90');

  const filteredOrders = useMemo(() => {
    return orderList.filter((o) => {
      if (stageFilter === 'prep') return o.stage <= 2;
      if (stageFilter === 'prod') return o.stage >= 3 && o.stage <= 5;
      if (stageFilter === 'done') return o.stage >= 6;
      return true;
    });
  }, [orderList, stageFilter]);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputCode.trim().toUpperCase();
    const normalized = cleaned.startsWith('#') ? cleaned : `#${cleaned}`;
    if (orders[normalized]) {
      setSelectedCode(normalized);
      setNotFound(false);
    } else {
      setNotFound(true);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => undefined);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1600);
  };

  const progressPct = activeOrder ? Math.round((activeOrder.stage / 7) * 100) : 0;

  return (
    <main className="flex-1 bg-light-surface-container-low dark:bg-dark-surface">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#00122A] border-b border-light-outline-variant dark:border-dark-outline-variant py-14 md:py-20">
        <SafeImage
          src={IMAGES.parkurBackdrop}
          alt="Canlı sipariş takip ve üretim merkezi"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-52"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#00122A]/95 via-[#001C3E]/82 to-[#00122A]/45" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#00122A]/85 via-transparent to-[#00122A]/25" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs md:text-[13px] font-semibold text-white/90">
              <span className="font-mono font-bold text-[#38BDF8]">7 Aşamalı Süreç</span>
              <span aria-hidden="true" className="w-6 h-0.5 bg-gradient-to-r from-[#0098E5] via-[#F4006B] to-[#FCD400]" />
              <span>Canlı Üretim &amp; Kargo Takibi</span>
            </div>
            <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-white text-balance">
              Sipariş Takip Merkezi
            </h1>
            <p className="text-body-md text-slate-200">
              Sipariş kodunuzu girerek tasarım onayından kargo teslimatına kadar tüm üretim
              adımlarını anlık olarak takip edin.
            </p>
          </div>

          <form onSubmit={handleLookup} className="w-full lg:w-[460px] flex flex-col gap-2">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-sky-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={inputCode}
                  onChange={(e) => {
                    setInputCode(e.target.value);
                    setNotFound(false);
                  }}
                  placeholder="#YDB-1048"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/95 text-brand-navy placeholder:text-slate-500 font-mono text-sm shadow-lg focus:outline-none focus:ring-2 focus:ring-[#0098E5]"
                />
              </div>
              <button
                type="submit"
                className="btn-fluid px-6 py-3 rounded-xl bg-primary text-on-primary text-sm font-semibold hover:bg-industrial-orange-hover shadow-lg shadow-primary/30 cursor-pointer shrink-0"
              >
                <span className="relative z-10">Sorgula</span>
              </button>
            </div>
            {notFound && (
              <p className="text-xs text-amber-300 font-medium">
                Kod bulunamadı. Aktif örnek kodlar: {orderList.slice(0, 3).map((o) => o.code).join(', ')}
              </p>
            )}
          </form>
        </div>
      </section>

      {/* ACTIVE ORDER */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-12 md:py-16 flex flex-col gap-10">
        {activeOrder && (
          <div className="rounded-3xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-sm p-6 md:p-8 flex flex-col gap-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-light-outline-variant dark:border-dark-outline-variant pb-5">
              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleCopyCode(activeOrder.code)}
                    className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-[#0098E5] hover:underline cursor-pointer"
                  >
                    <span>{activeOrder.code}</span>
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-xs font-semibold text-success tabular-nums">
                    Aşama {activeOrder.stage} / 7 ({progressPct}%)
                  </span>
                </div>
                <h2 className="mt-1.5 font-headline text-headline-md font-bold text-brand-navy dark:text-white">
                  {activeOrder.title}
                </h2>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  {activeOrder.estimate}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 print:hidden">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-fluid inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-brand-navy dark:text-white hover:border-primary cursor-pointer"
                >
                  <Printer className="w-4 h-4 relative z-10" />
                  <span className="relative z-10">Özeti Yazdır</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="btn-fluid inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-navy dark:bg-primary text-white text-xs font-semibold cursor-pointer"
                >
                  <span className="relative z-10">Destek Al</span>
                  <ArrowRight className="w-4 h-4 relative z-10" />
                </button>
              </div>
            </div>

            {/* Progress bar */}
            <div className="h-2 rounded-full bg-slate-100 dark:bg-dark-surface overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0098E5] via-[#F4006B] to-[#FCD400] transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
              {ORDER_STAGES.map((stageLabel, idx) => {
                const stepNum = idx + 1;
                const isCompleted = stepNum < activeOrder.stage;
                const isCurrent = stepNum === activeOrder.stage;
                return (
                  <li
                    key={stageLabel}
                    className={`rounded-xl border p-4 flex lg:flex-col items-center lg:items-start gap-3 transition-colors ${
                      isCurrent
                        ? 'bg-sky-50 dark:bg-sky-500/15 border-[#0098E5] ring-1 ring-[#0098E5]/40'
                        : isCompleted
                          ? 'bg-white dark:bg-dark-surface border-sky-200 dark:border-sky-500/35'
                          : 'bg-slate-50 dark:bg-dark-surface/60 border-light-outline-variant dark:border-dark-outline-variant opacity-75'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 tabular-nums ${
                        isCompleted || isCurrent
                          ? 'bg-[#0098E5] text-white'
                          : 'bg-white dark:bg-dark-surface-container border border-slate-200 dark:border-dark-outline-variant text-slate-500'
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : stepNum}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        isCurrent
                          ? 'text-[#0098E5]'
                          : isCompleted
                            ? 'text-brand-navy dark:text-white'
                            : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {stageLabel}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {/* FILTERABLE ORDERS LIST */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="font-headline text-title-lg font-bold text-brand-navy dark:text-white">
              Kayıtlı Siparişler ({filteredOrders.length})
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'Tümü' },
                  { id: 'prep', label: 'Hazırlık' },
                  { id: 'prod', label: 'Üretimde' },
                  { id: 'done', label: 'Kargo / Teslim' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setStageFilter(t.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    stageFilter === t.id
                      ? 'bg-brand-navy dark:bg-primary text-white'
                      : 'bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-slate-600 dark:text-slate-300 hover:border-primary'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {filteredOrders.map((order) => {
              const active = order.code === activeOrder?.code;
              const pct = Math.round((order.stage / 7) * 100);
              return (
                <button
                  key={order.code}
                  type="button"
                  onClick={() => {
                    setSelectedCode(order.code);
                    setInputCode(order.code);
                    setNotFound(false);
                  }}
                  className={`store-card text-left p-5 rounded-2xl border flex flex-col gap-2.5 cursor-pointer ${
                    active
                      ? 'bg-sky-50/70 dark:bg-dark-surface-container border-[#0098E5] ring-1 ring-[#0098E5]/35'
                      : 'bg-white dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant hover:border-primary'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-[#0098E5]">{order.code}</span>
                    <Package className="w-4 h-4 text-[#0098E5]" />
                  </div>
                  <p className="font-headline text-title-md font-bold text-brand-navy dark:text-white">
                    {order.title}
                  </p>
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {order.estimate}
                  </p>
                  <div className="pt-2 flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-white/15 overflow-hidden">
                      <div className="h-full bg-[#0098E5] rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#0098E5] tabular-nums">
                      {order.stage}/7
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* SUPPORT CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { title: 'Baskı Öncesi Onay', desc: 'Üretime alınmadan önce tarafınıza 3D görsel ve ölçü onayı iletilir.', icon: ClipboardCheck },
            { title: 'Planlı & Ekspres Çıkış', desc: 'Acil kurumsal işlerde saat 14:00’e kadar onaylanan siparişler hızla hazırlanır.', icon: Zap },
            { title: 'Sigortalı Ambalaj', desc: 'Pleksi, cam ve seramik ürünler darbe emici koruyucu kutularla gönderilir.', icon: ShieldCheck },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.title}
                className="store-card rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex items-start gap-3.5"
              >
                <span className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 text-[#0098E5] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </span>
                <div>
                  <h4 className="font-headline text-sm font-bold text-brand-navy dark:text-white">{c.title}</h4>
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">{c.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <Clock className="w-4 h-4 text-[#0098E5]" />
          <span>
            Canlı destek:{' '}
            <a href={`tel:${cleanTel}`} className="font-mono font-semibold text-brand-navy dark:text-white hover:text-primary">
              {siteSettings.phone}
            </a>{' '}
            ·{' '}
            <a
              href={`https://wa.me/${cleanWhatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono font-semibold text-success hover:underline"
            >
              WhatsApp: {siteSettings.whatsapp}
            </a>
          </span>
        </div>
      </section>
    </main>
  );
};
