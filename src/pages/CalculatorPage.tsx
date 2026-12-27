import React, { useEffect, useState } from 'react';
import {
  Coffee,
  Cog,
  Layers,
  Megaphone,
  Percent,
  Printer,
  Send,
  Shirt,
  ShoppingCart,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CALC_TECHNOLOGIES, IMAGES } from '../data/siteData';
import { SafeImage } from '../components/SafeImage';

const TECH_IMAGES: Record<string, string> = {
  'flatbed-uv': IMAGES.heroRealFlatbed,
  'roll-uv': IMAGES.heroRealUvPress,
  laser: IMAGES.heroRealLaser,
  banner: IMAGES.catSignage,
  dtf: IMAGES.catTextile,
  promo: IMAGES.catGifts,
};

const TechIcon: React.FC<{ icon: string; className?: string }> = ({
  icon,
  className = 'w-5 h-5',
}) => {
  switch (icon) {
    case 'layers':
      return <Layers className={className} />;
    case 'printer':
      return <Printer className={className} />;
    case 'cog':
      return <Cog className={className} />;
    case 'megaphone':
      return <Megaphone className={className} />;
    case 'shirt':
      return <Shirt className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    default:
      return <Layers className={className} />;
  }
};

const MATERIALS = [
  { value: 0, label: 'Standart Malzeme (Dahil)', display: 'Standart Malzeme (Dahil)' },
  { value: 140, label: '3 mm Şeffaf / Siyah Pleksi', display: '3 mm Şeffaf / Siyah Pleksi (+140 ₺/m²)' },
  { value: 220, label: '4 mm Alüminyum Kompozit', display: '4 mm Alüminyum Kompozit (+220 ₺/m²)' },
  { value: 95, label: '5 mm Dekota (Foreks)', display: '5 mm Dekota / Foreks (+95 ₺/m²)' },
];

const SPEEDS = [
  { value: 1, label: 'Standart Üretim (2-3 İş Günü)', display: 'Standart Üretim (2-3 İş Günü)' },
  { value: 1.2, label: 'Ekspres Aynı Gün Çıkış (+%20)', display: 'Ekspres Aynı Gün Çıkış (+%20)' },
];

export const CalculatorPage: React.FC = () => {
  const { navigate, addToCart, preselectedCalcId, clearPreselectedCalcId, saveQuote, quotes } =
    useApp();

  const [selectedTechId, setSelectedTechId] = useState('flatbed-uv');
  const [width, setWidth] = useState(120);
  const [height, setHeight] = useState(80);
  const [qty, setQty] = useState(25);
  const [materialIdx, setMaterialIdx] = useState(0);
  const [speedIdx, setSpeedIdx] = useState(0);
  const [uvLam, setUvLam] = useState(true);
  const [cncCut, setCncCut] = useState(false);

  const [firmName, setFirmName] = useState('');
  const [firmPhone, setFirmPhone] = useState('');
  const [firmNote, setFirmNote] = useState('');
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedCalcId && CALC_TECHNOLOGIES.some((t) => t.id === preselectedCalcId)) {
      setSelectedTechId(preselectedCalcId);
      clearPreselectedCalcId();
    }
  }, [preselectedCalcId, clearPreselectedCalcId]);

  const activeTech =
    CALC_TECHNOLOGIES.find((t) => t.id === selectedTechId) || CALC_TECHNOLOGIES[0];
  const material = MATERIALS[materialIdx] || MATERIALS[0];
  const speed = SPEEDS[speedIdx] || SPEEDS[0];

  const safeW = Math.max(10, Number(width) || 10);
  const safeH = Math.max(10, Number(height) || 10);
  const safeQty = Math.max(1, Number(qty) || 1);
  const area = (safeW * safeH) / 10000;

  let discRate = 0;
  if (safeQty >= 250) discRate = 0.22;
  else if (safeQty >= 50) discRate = 0.15;
  else if (safeQty >= 10) discRate = 0.08;

  const lamAdd = uvLam ? 85 : 0;
  const cncAdd = cncCut ? 65 : 0;

  const unitBase =
    activeTech.mode === 'area'
      ? area * (activeTech.rate + material.value + lamAdd + cncAdd)
      : activeTech.rate + (uvLam ? 15 : 0) + (cncCut ? 20 : 0);

  const subtotal = Math.round(unitBase * safeQty * (1 - discRate) * speed.value);
  const vat = Math.round(subtotal * 0.2);
  const grandTotal = subtotal + vat;

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firmName.trim() || !firmPhone.trim()) return;
    const saved = saveQuote({
      firmName: firmName.trim(),
      phone: firmPhone.trim(),
      note: firmNote.trim(),
      technology: activeTech.name,
      summary:
        activeTech.mode === 'area'
          ? `${area.toFixed(2)} m² × ${safeQty} Adet`
          : `${safeQty} Adet`,
      total: grandTotal,
    });
    setSubmittedCode(saved.code);
    setFirmName('');
    setFirmPhone('');
    setFirmNote('');
  };

  return (
    <main className="flex-1 bg-light-surface-container-low dark:bg-dark-surface">
      {/* HEADER STRIP */}
      <section className="relative overflow-hidden bg-[#00122A] border-b border-light-outline-variant dark:border-dark-outline-variant py-14 md:py-16">
        <SafeImage
          src={IMAGES.heroCreativeCmyk}
          alt="Trabzon Baskı Merkezi fiyat hesaplama ve teklif motoru"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-48"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#00122A]/95 via-[#001C3E]/85 to-[#00122A]/50" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#00122A]/85 via-transparent to-[#00122A]/25" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-3 text-xs md:text-[13px] font-semibold text-white/90">
              <span className="font-mono font-bold text-[#38BDF8]">Anlık Maliyet</span>
              <span aria-hidden="true" className="w-6 h-0.5 bg-gradient-to-r from-[#0098E5] via-[#F4006B] to-[#FCD400]" />
              <span>B2B &amp; Perakende Teklif Motoru</span>
            </div>
            <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-white text-balance">
              Akıllı Fiyat Hesaplama ve Detaylı Teklif
            </h1>
            <p className="text-body-md text-slate-200 text-pretty">
              Ölçü, malzeme kalınlığı, adet ve sonlandırma katmanlarını seçin; kademeli B2B
              iskontolarıyla anlık birim maliyetinizi hesaplayıp resmi teklif talebi oluşturun.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-3 rounded-2xl bg-white/12 backdrop-blur-md border border-white/20 text-white flex items-center gap-3">
              <Percent className="w-5 h-5 text-[#38BDF8] shrink-0" />
              <div className="flex flex-col">
                <span className="font-mono text-xs font-bold tabular-nums">%22’ye Varan</span>
                <span className="text-[11px] text-slate-200">Toplu Adet İskontosu</span>
              </div>
            </div>
            <div className="px-4 py-3 rounded-2xl bg-white/12 backdrop-blur-md border border-white/20 text-white flex items-center gap-3">
              <Zap className="w-5 h-5 text-emerald-300 shrink-0" />
              <div className="flex flex-col">
                <span className="font-mono text-xs font-bold">Ekspres Çıkış</span>
                <span className="text-[11px] text-slate-200">Planlı Hızlı Üretim</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CALCULATOR & QUOTE */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 columns */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* 1. Technology Selector */}
            <div className="rounded-2xl bg-white dark:bg-dark-surface-container border border-slate-200 dark:border-dark-outline-variant shadow-[0_8px_28px_rgba(15,23,42,0.05)] dark:shadow-none p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-title-lg text-brand-navy dark:text-dark-on-surface">
                  1. Baskı &amp; Üretim Teknolojisi
                </h2>
                <span className="font-mono text-label-sm text-primary">6 AKTİF HAT</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {CALC_TECHNOLOGIES.map((tech) => {
                  const active = tech.id === activeTech.id;
                  const isGear = tech.icon === 'cog';
                  return (
                    <button
                      key={tech.id}
                      type="button"
                      onClick={() => setSelectedTechId(tech.id)}
                      className={`showcase-card group relative overflow-hidden text-left p-4 rounded-xl border flex flex-col gap-1.5 cursor-pointer ${
                        active
                          ? 'bg-sky-50/90 dark:bg-dark-surface-container border-primary ring-1 ring-primary/50'
                          : 'bg-white dark:bg-dark-surface-container border-slate-200 dark:border-dark-outline-variant hover:border-primary'
                      }`}
                    >
                      <SafeImage
                        src={TECH_IMAGES[tech.id] || IMAGES.heroRealFlatbed}
                        alt={tech.shortName}
                        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.07] group-hover:opacity-[0.14] dark:opacity-30 dark:group-hover:opacity-50 group-hover:scale-110 transition-all duration-500"
                      />
                      <div
                        className={`pointer-events-none absolute inset-0 transition-colors duration-300 ${
                          active
                            ? 'bg-gradient-to-br from-sky-50/85 via-white/75 to-sky-100/70 dark:from-primary/35 dark:via-black/70 dark:to-black/80'
                            : 'bg-gradient-to-br from-white/92 via-white/85 to-white/78 dark:from-black/82 dark:via-black/72 dark:to-black/62 group-hover:from-white/84 dark:group-hover:from-black/72 dark:group-hover:to-black/50'
                        }`}
                      />
                      <div className="relative z-10 flex items-center justify-between w-full">
                        <span className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-dark-surface/85 border border-sky-200 dark:border-primary/35 flex items-center justify-center">
                          <TechIcon
                            icon={tech.icon}
                            className={`w-4 h-4 text-primary ${
                              isGear ? 'card-icon-gear' : 'card-icon-motion'
                            }`}
                          />
                        </span>
                        <span className="font-mono text-label-sm text-primary tabular-nums">
                          {tech.unitLabel}
                        </span>
                      </div>
                      <span className="relative z-10 text-label-lg font-semibold text-brand-navy dark:text-dark-on-surface">
                        {tech.shortName}
                      </span>
                      <span className="relative z-10 text-body-sm text-slate-600 dark:text-zinc-200/85">
                        {tech.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Dimensions & Material */}
            <div className="rounded-2xl bg-white dark:bg-dark-surface-container border border-slate-200 dark:border-dark-outline-variant shadow-[0_8px_28px_rgba(15,23,42,0.05)] dark:shadow-none p-6 flex flex-col gap-5">
              <h2 className="font-headline text-title-lg text-brand-navy dark:text-dark-on-surface">
                2. Ölçü, Malzeme ve Adet
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-label-lg text-brand-navy dark:text-dark-on-surface">
                    Genişlik (cm)
                  </span>
                  <input
                    type="number"
                    min={10}
                    max={500}
                    value={width}
                    onChange={(e) => setWidth(Number(e.target.value) || 10)}
                    className="w-full rounded-xl bg-slate-50 dark:bg-dark-surface-container-low border border-slate-200 dark:border-dark-outline-variant px-4 py-3 text-body-md text-brand-navy dark:text-dark-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-label-lg text-brand-navy dark:text-dark-on-surface">
                    Yükseklik (cm)
                  </span>
                  <input
                    type="number"
                    min={10}
                    max={500}
                    value={height}
                    onChange={(e) => setHeight(Number(e.target.value) || 10)}
                    className="w-full rounded-xl bg-slate-50 dark:bg-dark-surface-container-low border border-slate-200 dark:border-dark-outline-variant px-4 py-3 text-body-md text-brand-navy dark:text-dark-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-label-lg text-brand-navy dark:text-dark-on-surface">
                    Adet (İskontolu)
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={10000}
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-xl bg-slate-50 dark:bg-dark-surface-container-low border border-slate-200 dark:border-dark-outline-variant px-4 py-3 text-body-md text-brand-navy dark:text-dark-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-label-lg text-brand-navy dark:text-dark-on-surface">
                    Zemin Malzemesi
                  </span>
                  <select
                    value={materialIdx}
                    onChange={(e) => setMaterialIdx(Number(e.target.value))}
                    className="w-full rounded-xl bg-slate-50 dark:bg-dark-surface-container-low border border-slate-200 dark:border-dark-outline-variant px-4 py-3 text-body-md text-brand-navy dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    {MATERIALS.map((m, idx) => (
                      <option key={m.label} value={idx}>
                        {m.display}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-label-lg text-brand-navy dark:text-dark-on-surface">
                    Teslimat Hızı
                  </span>
                  <select
                    value={speedIdx}
                    onChange={(e) => setSpeedIdx(Number(e.target.value))}
                    className="w-full rounded-xl bg-slate-50 dark:bg-dark-surface-container-low border border-slate-200 dark:border-dark-outline-variant px-4 py-3 text-body-md text-brand-navy dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    {SPEEDS.map((s, idx) => (
                      <option key={s.label} value={idx}>
                        {s.display}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {/* 3. Finishing */}
            <div className="rounded-2xl bg-white dark:bg-dark-surface-container border border-slate-200 dark:border-dark-outline-variant shadow-[0_8px_28px_rgba(15,23,42,0.05)] dark:shadow-none p-6 flex flex-col gap-4">
              <h2 className="font-headline text-title-lg text-brand-navy dark:text-dark-on-surface">
                3. Sonlandırma ve Koruma Katmanları
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className={`showcase-card group relative overflow-hidden flex items-center justify-between gap-3 p-4 rounded-xl border cursor-pointer hover:border-primary ${
                  uvLam
                    ? 'bg-sky-50/70 dark:bg-dark-surface-container border-primary/60'
                    : 'bg-white dark:bg-dark-surface-container border-slate-200 dark:border-dark-outline-variant'
                }`}>
                  <SafeImage
                    src={IMAGES.catDigital}
                    alt=""
                    className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.06] group-hover:opacity-[0.12] dark:opacity-25 dark:group-hover:opacity-45 group-hover:scale-110 transition-all duration-500"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/92 via-white/84 to-white/75 dark:from-black/85 dark:via-black/70 dark:to-black/60" />
                  <div className="relative z-10 flex items-center gap-3">
                    <span className="w-9 h-9 rounded-lg bg-sky-50 dark:bg-dark-surface/85 border border-sky-200 dark:border-primary/35 flex items-center justify-center shrink-0">
                      <Layers className="w-4 h-4 text-primary card-icon-motion" />
                    </span>
                    <div className="flex flex-col">
                      <span className="text-label-lg text-brand-navy dark:text-dark-on-surface">
                        UV Koruma Laminasyonu
                      </span>
                      <span className="text-body-sm text-slate-600 dark:text-zinc-200/85">
                        {activeTech.mode === 'area'
                          ? '+85 ₺/m² dış mekan dayanımı'
                          : '+15 ₺/adet koruma kaplama'}
                      </span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={uvLam}
                    onChange={(e) => setUvLam(e.target.checked)}
                    className="relative z-10 w-5 h-5 rounded accent-primary cursor-pointer"
                  />
                </label>
                <label className={`showcase-card group relative overflow-hidden flex items-center justify-between gap-3 p-4 rounded-xl border cursor-pointer hover:border-primary ${
                  cncCut
                    ? 'bg-sky-50/70 dark:bg-dark-surface-container border-primary/60'
                    : 'bg-white dark:bg-dark-surface-container border-slate-200 dark:border-dark-outline-variant'
                }`}>
                  <SafeImage
                    src={IMAGES.heroRealLaser}
                    alt=""
                    className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.06] group-hover:opacity-[0.12] dark:opacity-25 dark:group-hover:opacity-45 group-hover:scale-110 transition-all duration-500"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/92 via-white/84 to-white/75 dark:from-black/85 dark:via-black/70 dark:to-black/60" />
                  <div className="relative z-10 flex items-center gap-3">
                    <span className="w-9 h-9 rounded-lg bg-sky-50 dark:bg-dark-surface/85 border border-sky-200 dark:border-primary/35 flex items-center justify-center shrink-0">
                      <Cog className="w-4 h-4 text-primary card-icon-gear" />
                    </span>
                    <div className="flex flex-col">
                      <span className="text-label-lg text-brand-navy dark:text-dark-on-surface">
                        Özel Form CNC Kesim
                      </span>
                      <span className="text-body-sm text-slate-600 dark:text-zinc-200/85">
                        {activeTech.mode === 'area'
                          ? '+65 ₺/m² kontur kesim'
                          : '+20 ₺/adet özel kesim'}
                      </span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={cncCut}
                    onChange={(e) => setCncCut(e.target.checked)}
                    className="relative z-10 w-5 h-5 rounded accent-primary cursor-pointer"
                  />
                </label>
              </div>
            </div>

            {/* 4. Official Quote Form */}
            <form
              id="teklif-formu"
              onSubmit={handleQuoteSubmit}
              className="rounded-2xl bg-white dark:bg-dark-surface-container border border-slate-200 dark:border-dark-outline-variant shadow-[0_8px_28px_rgba(15,23,42,0.05)] dark:shadow-none p-6 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-title-lg text-brand-navy dark:text-dark-on-surface">
                  4. Resmi Teklif &amp; Dosya Onayı
                </h2>
                <span className="font-mono text-label-sm text-slate-500 dark:text-dark-on-surface-variant">
                  B2B / BİREYSEL
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={firmName}
                  onChange={(e) => setFirmName(e.target.value)}
                  placeholder="Firma Adı veya Ad Soyad"
                  className="w-full rounded-xl bg-slate-50 dark:bg-dark-surface-container-low border border-slate-200 dark:border-dark-outline-variant px-4 py-3 text-body-md text-brand-navy dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
                <input
                  type="tel"
                  required
                  value={firmPhone}
                  onChange={(e) => setFirmPhone(e.target.value)}
                  placeholder="Telefon (+90 5XX ...)"
                  className="w-full rounded-xl bg-slate-50 dark:bg-dark-surface-container-low border border-slate-200 dark:border-dark-outline-variant px-4 py-3 text-body-md text-brand-navy dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
              <textarea
                rows={3}
                value={firmNote}
                onChange={(e) => setFirmNote(e.target.value)}
                placeholder="Baskı notları, montaj talebi veya vektör dosya bağlantısı..."
                className="w-full rounded-xl bg-slate-50 dark:bg-dark-surface-container-low border border-slate-200 dark:border-dark-outline-variant px-4 py-3 text-body-md text-brand-navy dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                {submittedCode && (
                  <span className="text-body-sm text-success font-medium">
                    Teklif talebiniz {submittedCode} koduyla üretim masasına iletildi.
                  </span>
                )}
                <button
                  type="submit"
                  className="ml-auto inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-primary text-on-primary font-body text-label-lg hover:bg-industrial-orange-hover active:scale-95 transition-all shadow-md shadow-primary/25 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Resmi Teklifi Gönder</span>
                </button>
              </div>
            </form>

            {/* Recent Saved Quotes */}
            {quotes.length > 0 && (
              <div className="rounded-2xl bg-white dark:bg-dark-surface-container border border-slate-200 dark:border-dark-outline-variant shadow-[0_8px_28px_rgba(15,23,42,0.05)] dark:shadow-none p-6 flex flex-col gap-3">
                <h3 className="font-headline text-title-md text-brand-navy dark:text-dark-on-surface">
                  Gönderilen Teklif Talepleri
                </h3>
                <div className="flex flex-col gap-2">
                  {quotes.slice(0, 4).map((q) => (
                    <div
                      key={q.id}
                      className="showcase-card group relative overflow-hidden flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-slate-200 dark:border-dark-outline-variant hover:border-primary text-body-sm"
                    >
                      <SafeImage
                        src={IMAGES.parkurBackdrop}
                        alt=""
                        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.04] dark:opacity-15 group-hover:opacity-[0.09] dark:group-hover:opacity-30 group-hover:scale-110 transition-all duration-500"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-white/80 dark:bg-black/75" />
                      <div className="relative z-10 flex items-center gap-2">
                        <Zap className="w-4 h-4 text-primary shrink-0 card-icon-motion" />
                        <div>
                          <span className="font-mono text-primary mr-2">{q.code}</span>
                          <span className="font-medium text-brand-navy dark:text-dark-on-surface">{q.firmName}</span>
                          <span className="text-slate-600 dark:text-zinc-200/80 ml-2">
                            · {q.technology} ({q.summary})
                          </span>
                        </div>
                      </div>
                      <span className="relative z-10 font-mono tabular-nums text-primary font-semibold">
                        {q.total.toLocaleString('tr-TR')} ₺
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right 5 columns: Sticky Proforma Summary */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl bg-white dark:bg-dark-surface-container border border-slate-200 dark:border-dark-outline-variant shadow-[0_14px_38px_rgba(15,23,42,0.08)] dark:shadow-none p-6 md:p-7 flex flex-col gap-5 text-brand-navy dark:text-dark-on-surface">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-dark-outline-variant pb-4">
              <div className="flex flex-col">
                <span className="font-mono text-label-sm text-primary">PROFORMA ÖZET</span>
                <h3 className="font-headline text-title-lg">Maliyet Dökümü</h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-dark-surface-container-high border border-slate-200 dark:border-dark-outline-variant font-mono text-label-sm tabular-nums text-slate-700 dark:text-dark-on-surface">
                {submittedCode || '#TKL-842'}
              </span>
            </div>

            <div className="flex flex-col gap-3 text-body-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600 dark:text-dark-on-surface-variant">Seçili Hat</span>
                <span className="font-medium text-brand-navy dark:text-dark-on-surface text-right">
                  {activeTech.name}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600 dark:text-dark-on-surface-variant">Birim Alan / Adet</span>
                <span className="font-mono tabular-nums text-brand-navy dark:text-dark-on-surface">
                  {activeTech.mode === 'area'
                    ? `${area.toFixed(2)} m² × ${safeQty} Adet`
                    : `${safeQty} Adet`}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600 dark:text-dark-on-surface-variant">Malzeme</span>
                <span className="text-brand-navy dark:text-dark-on-surface text-right">{material.label}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600 dark:text-dark-on-surface-variant">Kademeli Adet İskontosu</span>
                <span className="font-mono text-success tabular-nums font-medium">
                  {discRate > 0 ? `-%${Math.round(discRate * 100)} B2B İndirimi` : 'Standart Tarife'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600 dark:text-dark-on-surface-variant">Teslimat Planı</span>
                <span className="text-brand-navy dark:text-dark-on-surface text-right">{speed.label}</span>
              </div>
            </div>

            <div className="rounded-xl bg-sky-50/75 dark:bg-dark-surface p-5 border border-sky-200/80 dark:border-dark-outline-variant flex flex-col gap-2">
              <div className="flex items-center justify-between text-body-sm text-slate-700 dark:text-dark-on-surface-variant">
                <span>Ara Toplam (KDV Hariç)</span>
                <span className="font-mono tabular-nums font-medium text-brand-navy dark:text-dark-on-surface">
                  {subtotal.toLocaleString('tr-TR')} ₺
                </span>
              </div>
              <div className="flex items-center justify-between text-body-sm text-slate-700 dark:text-dark-on-surface-variant">
                <span>KDV (%20)</span>
                <span className="font-mono tabular-nums font-medium text-brand-navy dark:text-dark-on-surface">
                  {vat.toLocaleString('tr-TR')} ₺
                </span>
              </div>
              <div className="pt-3 mt-1 border-t border-sky-200/80 dark:border-dark-outline-variant flex items-baseline justify-between gap-2">
                <span className="font-headline text-title-md">Genel Toplam</span>
                <span className="font-headline text-headline-lg text-primary tabular-nums">
                  {grandTotal.toLocaleString('tr-TR')} ₺
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                addToCart(
                  activeTech.name,
                  `${safeQty} Adet • KDV Dahil`,
                  grandTotal
                )
              }
              className="w-full py-3.5 rounded-xl bg-primary text-on-primary font-body text-label-lg hover:bg-industrial-orange-hover active:scale-95 transition-all inline-flex items-center justify-center gap-2 shadow-lg shadow-primary/25 cursor-pointer"
            >
              <ShoppingCart className="w-5 h-5" />
              <span>Teklifi Üretim Sepetine Ekle</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('home')}
              className="w-full py-3 rounded-xl bg-slate-100 dark:bg-dark-surface-container-high border border-slate-200 dark:border-dark-outline-variant text-center text-label-lg text-brand-navy dark:text-dark-on-surface hover:border-primary transition-colors cursor-pointer"
            >
              ← Ana Showroom&apos;a Dön
            </button>
          </aside>
        </div>
      </section>
    </main>
  );
};
