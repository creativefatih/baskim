import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Package,
  Search,
  ShieldCheck,
  Truck,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { IMAGES, ORDER_STAGES } from '../data/siteData';
import { SafeImage } from '../components/SafeImage';

export const TrackingPage: React.FC = () => {
  const { orders, navigate } = useApp();
  const orderList = useMemo(() => Object.values(orders), [orders]);

  const [inputCode, setInputCode] = useState('#YDB-1048');
  const [selectedCode, setSelectedCode] = useState('#YDB-1048');
  const [notFound, setNotFound] = useState(false);

  const activeOrder = orders[selectedCode] || orderList[0];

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

  const stepImages = [
    IMAGES.catDigital,
    IMAGES.heroRealFlatbed,
    IMAGES.heroRealUvPress,
    IMAGES.heroRealLaser,
    IMAGES.catPromo,
    IMAGES.catSignage,
    IMAGES.parkurBackdrop,
  ];

  return (
    <main className="flex-1">
      {/* HERO */}
      <section className="relative overflow-hidden bg-dark-surface border-b border-dark-outline-variant py-14 md:py-20">
        <SafeImage
          src={IMAGES.parkurBackdrop}
          alt="Canlı sipariş takip ve üretim merkezi"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-dark-surface via-dark-surface/85 to-dark-surface/60" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl flex flex-col gap-3">
            <span className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-primary/15 border border-primary/35 font-mono text-label-sm text-primary">
              <Truck className="w-4 h-4 card-icon-motion" />
              7 AŞAMALI CANLI ÜRETİM TAKİBİ
            </span>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-dark-on-surface text-balance">
              Sipariş Takip Merkezi
            </h1>
            <p className="text-body-md text-zinc-200/90">
              Sipariş kodunuzu girerek tasarım onayından kargo teslimatına kadar tüm üretim
              adımlarını anlık olarak takip edin.
            </p>
          </div>

          <form onSubmit={handleLookup} className="w-full lg:w-[440px] flex flex-col gap-2">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-primary absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={inputCode}
                  onChange={(e) => {
                    setInputCode(e.target.value);
                    setNotFound(false);
                  }}
                  placeholder="#YDB-1048"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-dark-surface-container border border-dark-outline-variant font-mono text-body-md text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover cursor-pointer shrink-0"
              >
                Sorgula
              </button>
            </div>
            {notFound && (
              <p className="text-body-sm text-warning">
                Kod bulunamadı. Aktif örnek kodlar: {orderList.slice(0, 3).map((o) => o.code).join(', ')}
              </p>
            )}
          </form>
        </div>
      </section>

      {/* ACTIVE ORDER STAGE */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-12 md:py-16 flex flex-col gap-10">
        {activeOrder && (
          <div className="relative overflow-hidden rounded-2xl bg-dark-surface-container border border-dark-outline-variant shadow-[0_14px_34px_rgba(0,0,0,0.34)] p-6 md:p-8 flex flex-col gap-6">
            <SafeImage
              src={IMAGES.heroCreativeCmyk}
              alt=""
              className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-15"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-dark-surface/92 via-dark-surface-container/88 to-dark-surface/95" />

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-dark-outline-variant pb-5">
              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="px-3 py-1 rounded-full bg-primary/20 border border-primary/40 text-primary font-mono text-mono-md font-bold">
                    {activeOrder.code}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success/15 border border-success/40 text-success text-label-sm font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                    Aşama {activeOrder.stage} / 7
                  </span>
                </div>
                <h2 className="mt-2 font-headline text-headline-md text-dark-on-surface">
                  {activeOrder.title}
                </h2>
                <p className="text-body-sm text-zinc-200/85 mt-0.5">{activeOrder.estimate}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-dark-surface border border-primary/40 text-dark-on-surface hover:bg-primary hover:text-on-primary text-label-lg transition-colors cursor-pointer shrink-0"
              >
                <span>Sipariş Desteği Al</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <ol className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
              {ORDER_STAGES.map((stageLabel, idx) => {
                const stepNum = idx + 1;
                const isCompleted = stepNum < activeOrder.stage;
                const isCurrent = stepNum === activeOrder.stage;
                return (
                  <li
                    key={stageLabel}
                    className={`showcase-card group relative overflow-hidden flex lg:flex-col items-center lg:items-start gap-3 p-4 rounded-xl border ${
                      isCurrent
                        ? 'bg-dark-surface border-primary ring-1 ring-primary/50'
                        : isCompleted
                        ? 'bg-dark-surface border-primary/50'
                        : 'bg-dark-surface border-dark-outline-variant'
                    }`}
                  >
                    <SafeImage
                      src={stepImages[idx % stepImages.length]}
                      alt=""
                      className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-22 group-hover:opacity-40 group-hover:scale-110 transition-all duration-500"
                    />
                    <div
                      className={`pointer-events-none absolute inset-0 ${
                        isCurrent
                          ? 'bg-gradient-to-br from-primary/35 via-black/70 to-black/80'
                          : 'bg-gradient-to-br from-black/82 via-black/75 to-black/85'
                      }`}
                    />
                    <span
                      className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-label-sm font-bold shrink-0 card-icon-motion ${
                        isCompleted || isCurrent
                          ? 'bg-primary text-on-primary'
                          : 'bg-dark-surface-container border border-dark-outline-variant text-zinc-200'
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : stepNum}
                    </span>
                    <span
                      className={`relative z-10 text-label-sm ${
                        isCurrent
                          ? 'text-primary font-bold'
                          : isCompleted
                          ? 'text-dark-on-surface'
                          : 'text-zinc-200/80'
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

        {/* ALL ORDERS LIST */}
        <div className="flex flex-col gap-4">
          <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Kayıtlı Siparişleriniz ({orderList.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {orderList.map((order) => {
              const active = order.code === activeOrder?.code;
              return (
                <button
                  key={order.code}
                  type="button"
                  onClick={() => {
                    setSelectedCode(order.code);
                    setInputCode(order.code);
                    setNotFound(false);
                  }}
                  className={`showcase-card group relative overflow-hidden text-left p-5 rounded-2xl border flex flex-col gap-2 cursor-pointer ${
                    active
                      ? 'bg-dark-surface-container border-primary ring-1 ring-primary/50'
                      : 'bg-dark-surface-container border-dark-outline-variant hover:border-primary'
                  }`}
                >
                  <SafeImage
                    src={IMAGES.catPromo}
                    alt=""
                    className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-20 group-hover:opacity-38 group-hover:scale-110 transition-all duration-500"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/88 via-black/78 to-black/70" />
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="font-mono text-mono-md text-primary font-bold">
                      {order.code}
                    </span>
                    <Package className="w-4 h-4 text-primary card-icon-motion" />
                  </div>
                  <p className="relative z-10 font-headline text-title-md text-dark-on-surface">
                    {order.title}
                  </p>
                  <p className="relative z-10 text-body-sm text-zinc-200/80">{order.estimate}</p>
                  <div className="relative z-10 pt-2 flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${Math.round((order.stage / 7) * 100)}%` }}
                      />
                    </div>
                    <span className="font-mono text-[11px] text-primary">{order.stage}/7</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* SUPPORT CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { title: 'Baskı Öncesi Onay', desc: 'Üretime alınmadan önce tarafınıza 3D görsel ve ölçü onayı iletilir.', icon: <ClipboardCheck className="w-5 h-5 text-primary card-icon-motion" />, img: IMAGES.heroRealFlatbed },
            { title: 'Aynı Gün Ekspres Çıkış', desc: 'Acil kurumsal işlerde saat 14:00’e kadar onaylanan siparişler aynı gün kargoda.', icon: <Zap className="w-5 h-5 text-primary card-icon-motion" />, img: IMAGES.heroRealUvPress },
            { title: 'Sigortalı Ambalaj', desc: 'Pleksi, cam ve seramik ürünler özel köpüklü darbe emici kutularla gönderilir.', icon: <ShieldCheck className="w-5 h-5 text-primary card-icon-motion" />, img: IMAGES.catDigital },
          ].map((c) => (
            <div
              key={c.title}
              className="showcase-card group relative overflow-hidden rounded-2xl bg-dark-surface-container border border-dark-outline-variant hover:border-primary p-5 flex items-start gap-3.5"
            >
              <SafeImage
                src={c.img}
                alt={c.title}
                className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-22 group-hover:opacity-40 group-hover:scale-110 transition-all duration-500"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/88 via-black/76 to-black/68" />
              <span className="relative z-10 w-10 h-10 rounded-xl bg-dark-surface/85 border border-primary/35 flex items-center justify-center shrink-0">
                {c.icon}
              </span>
              <div className="relative z-10">
                <h4 className="font-headline text-title-md text-dark-on-surface">{c.title}</h4>
                <p className="text-body-sm text-zinc-200/85 mt-1">{c.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <Clock className="w-4 h-4 text-primary" />
          <span>
            Canlı destek ve kargo numarası sorgulama:{' '}
            <a href="tel:+904623223554" className="font-mono hover:text-primary transition-colors">
              0462 322 35 54
            </a>{' '}
            •{' '}
            <a
              href="https://wa.me/905342210567"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-success hover:underline"
            >
              WhatsApp: 0534 221 05 67
            </a>
          </span>
        </div>
      </section>
    </main>
  );
};
