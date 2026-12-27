import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Palette,
  Send,
  ShoppingCart,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { B2B_SOLUTIONS_LIST, B2BSolutionConfig } from '../data/b2bPages';
import { SafeImage } from '../components/SafeImage';

const PREFLIGHT_ITEMS = [
  'Çözünürlük 300 DPI üzerinde doğrulandı',
  '3 mm taşma payı (bleed) ve kesim çizgisi eklendi',
  'Tüm yazı tipleri vektöre çevrildi (convert)',
  'Renk modu CMYK (+ Beyaz/Lak kanalları) ayarlandı',
  'İmla, telefon ve adres bilgileri son kez kontrol edildi',
  '3D mockup ve yerleşim ölçüsü onaylandı',
];

export const B2BSolutionPage: React.FC<{ config: B2BSolutionConfig }> = ({ config }) => {
  const { navigate, saveQuote, addToCart } = useApp();
  const [openFaq, setOpenFaq] = useState<number>(0);

  // Dealer form state
  const [firmName, setFirmName] = useState('');
  const [phone, setPhone] = useState('');
  const [volume, setVolume] = useState('Aylık 50.000 ₺+ (Pro Ajans)');
  const [note, setNote] = useState('');
  const [savedCode, setSavedCode] = useState<string | null>(null);

  // Bulk calculator state
  const [bulkRate, setBulkRate] = useState(210);
  const [bulkLabel, setBulkLabel] = useState('DTF Tekstil / Tişört');
  const [bulkQty, setBulkQty] = useState(500);

  // Brand library local entries
  const [brandTokens, setBrandTokens] = useState([
    { id: 't-1', name: 'Ana Kurumsal Cyan', code: 'CMYK 100 / 33 / 0 / 10 · #0098E5', swatch: '#0098E5' },
    { id: 't-2', name: 'Obsidyen Koyu Zemin', code: 'CMYK 75 / 68 / 65 / 88 · #141417', swatch: '#141417' },
    { id: 't-3', name: 'Yardımcı Çelik Gri', code: 'CMYK 50 / 42 / 38 / 12 · #71717A', swatch: '#71717A' },
  ]);
  const [tokenName, setTokenName] = useState('');
  const [tokenHex, setTokenHex] = useState('#1E40AF');

  // Proof checklist state
  const [checkedItems, setCheckedItems] = useState<number[]>([0, 1, 2]);
  const [proofApproved, setProofApproved] = useState(false);

  const bulkDiscount =
    bulkQty >= 2500 ? 0.22 : bulkQty >= 500 ? 0.15 : bulkQty >= 100 ? 0.08 : 0;
  const bulkUnitFinal = Math.round(bulkRate * (1 - bulkDiscount));
  const bulkTotal = bulkUnitFinal * bulkQty;

  const handleDealerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firmName.trim() || !phone.trim()) return;
    const saved = saveQuote({
      firmName: firmName.trim(),
      phone: phone.trim(),
      note: `${volume}${note.trim() ? ` — ${note.trim()}` : ''}`,
      technology: 'B2B Bayilik Başvurusu',
      summary: volume,
      total: 0,
    });
    setSavedCode(saved.code);
    setFirmName('');
    setPhone('');
    setNote('');
  };

  const handleAddBrandToken = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenName.trim()) return;
    setBrandTokens((prev) => [
      {
        id: `t-${Date.now()}`,
        name: tokenName.trim(),
        code: `Özel Hex · ${tokenHex.toUpperCase()}`,
        swatch: tokenHex,
      },
      ...prev,
    ]);
    setTokenName('');
  };

  const togglePreflight = (idx: number) => {
    setProofApproved(false);
    setCheckedItems((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  return (
    <main className="flex-1 bg-light-surface dark:bg-dark-surface">
      {/* Switcher bar */}
      <div className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => navigate('home', 'kurumsal')}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-label-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kurumsal B2B</span>
          </button>
          <span className="h-4 w-px bg-light-outline-variant dark:bg-dark-outline-variant shrink-0" />
          {B2B_SOLUTIONS_LIST.map((item) => {
            const active = item.pageId === config.pageId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.pageId)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-label-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {item.title.split(' ve ')[0]}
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
              'linear-gradient(100deg, rgba(0,18,42,0.94) 0%, rgba(0,24,54,0.82) 52%, rgba(0,18,42,0.52) 100%)',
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
            <div className="flex items-center gap-2.5 text-xs font-semibold text-sky-300">
              <span className="h-[2px] w-7 bg-gradient-to-r from-[#0098E5] via-[#F4006B] to-[#FCD400]" />
              <span>{config.kicker}</span>
            </div>
            <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-white text-balance [text-shadow:0_2px_18px_rgba(0,0,0,0.4)]">
              {config.title}
            </h1>
            <p className="text-body-lg text-slate-200 max-w-2xl leading-relaxed">
              {config.subtitle}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('b2b-interactive-panel');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="btn-fluid inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover shadow-lg shadow-primary/30 cursor-pointer whitespace-nowrap"
              >
                <span className="relative z-10">Hemen Başla</span>
                <ArrowRight className="w-4 h-4 relative z-10" />
              </button>
              <button
                type="button"
                onClick={() => navigate('corporate')}
                className="btn-fluid inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/18 border border-white/25 text-white backdrop-blur-sm text-label-lg cursor-pointer whitespace-nowrap"
              >
                <span className="relative z-10">Kurumsal Genel Bakış</span>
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
                <span className="text-[11px] text-slate-300 leading-tight">{m.note}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities + Interactive Tool */}
      <section
        id="b2b-interactive-panel"
        className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-14 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
      >
        <div className="lg:col-span-7 flex flex-col gap-8">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Sistem Avantajları ve Kapsam
            </h2>
            <div className="mt-5 divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-t border-light-outline-variant dark:border-dark-outline-variant">
              {config.features.map((feat, idx) => (
                <div key={feat.title} className="py-5 flex items-start gap-5">
                  <span className="font-mono text-title-md text-primary tabular-nums shrink-0 pt-0.5">
                    0{idx + 1}.
                  </span>
                  <div>
                    <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {feat.title}
                    </h3>
                    <p className="mt-1 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {config.tiers && (
            <div>
              <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface mb-4">
                Kademeli Avantaj Tablosu
              </h3>
              <div className="overflow-x-auto rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <th className="py-3.5 px-5 font-medium">Seviye</th>
                      <th className="py-3.5 px-5 font-medium">Hacim</th>
                      <th className="py-3.5 px-5 font-medium">İskonto</th>
                      <th className="py-3.5 px-5 font-medium">Öncelik / Avantaj</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-body-sm">
                    {config.tiers.map((tier) => (
                      <tr key={tier.name}>
                        <td className="py-4 px-5 font-medium text-light-on-surface dark:text-dark-on-surface">
                          {tier.name}
                        </td>
                        <td className="py-4 px-5 font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {tier.volume}
                        </td>
                        <td className="py-4 px-5 font-mono font-semibold text-primary tabular-nums">
                          {tier.discount}
                        </td>
                        <td className="py-4 px-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {tier.perk}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right Interactive Module */}
        <div className="lg:col-span-5 rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-6 md:p-7 flex flex-col gap-5">
          {config.kind === 'dealer' && (
            <form onSubmit={handleDealerSubmit} className="flex flex-col gap-4">
              <div className="pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  Hızlı Bayilik Başvurusu
                </h3>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  Aynı iş günü içinde bayi fiyat listeniz tanımlanır.
                </p>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="text-label-sm text-light-on-surface dark:text-dark-on-surface">
                  Firma / Ajans Adı
                </span>
                <input
                  type="text"
                  required
                  value={firmName}
                  onChange={(e) => setFirmName(e.target.value)}
                  placeholder="Örn: Karadeniz Reklam Ltd."
                  className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2.5 text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-label-sm text-light-on-surface dark:text-dark-on-surface">
                  Telefon / WhatsApp
                </span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05XX XXX XX XX"
                  className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2.5 text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-label-sm text-light-on-surface dark:text-dark-on-surface">
                  Tahmini Aylık Hacim
                </span>
                <select
                  value={volume}
                  onChange={(e) => setVolume(e.target.value)}
                  className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2.5 text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary"
                >
                  <option>Aylık 15.000 ₺+ (Başlangıç Bayi)</option>
                  <option>Aylık 50.000 ₺+ (Pro Ajans)</option>
                  <option>Aylık 150.000 ₺+ (Stratejik Ortak)</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-label-sm text-light-on-surface dark:text-dark-on-surface">
                  Ağırlıklı Ürün Grubu
                </span>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Örn: DTF metraj, rulo UV folyo ve lazer kesim..."
                  className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2.5 text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              {savedCode && (
                <div className="flex items-center gap-2 rounded-xl bg-success/10 border border-success/35 px-4 py-3 text-body-sm text-success">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Başvurunuz {savedCode} koduyla kaydedildi.</span>
                </div>
              )}
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-on-primary text-label-sm font-medium hover:bg-industrial-orange-hover transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Başvuruyu Gönder</span>
              </button>
            </form>
          )}

          {config.kind === 'bulk' && (
            <div className="flex flex-col gap-4">
              <div className="pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  Kademeli Toplu Fiyat Simülatörü
                </h3>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  Adet yükseldikçe otomatik iskonto anında uygulanır.
                </p>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="text-label-sm text-light-on-surface dark:text-dark-on-surface">
                  Ürün Grubu
                </span>
                <select
                  value={`${bulkRate}|${bulkLabel}`}
                  onChange={(e) => {
                    const [r, l] = e.target.value.split('|');
                    setBulkRate(Number(r));
                    setBulkLabel(l);
                  }}
                  className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2.5 text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary"
                >
                  <option value="210|DTF Tekstil / Tişört">DTF Tekstil / Tişört (Baz 210 ₺)</option>
                  <option value="145|Seramik Kupa Süblimasyon">Seramik Kupa Süblimasyon (Baz 145 ₺)</option>
                  <option value="68|Lazer İşlemeli Metal Kalem">Lazer Metal Kalem (Baz 68 ₺)</option>
                  <option value="245|Thermo Deri Ajanda">Thermo Deri Ajanda (Baz 245 ₺)</option>
                  <option value="380|Çelik Termos Lazer">Çelik Termos Lazer (Baz 380 ₺)</option>
                </select>
              </label>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-body-sm">
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Sipariş Adedi
                  </span>
                  <strong className="font-mono text-primary tabular-nums">
                    {bulkQty.toLocaleString('tr-TR')} adet
                  </strong>
                </div>
                <input
                  type="range"
                  min={50}
                  max={5000}
                  step={50}
                  value={bulkQty}
                  onChange={(e) => setBulkQty(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
                <div className="flex justify-between text-[12px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  <span>50</span>
                  <span>500</span>
                  <span>2.500</span>
                  <span>5.000</span>
                </div>
              </div>

              <div className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-2.5 text-body-sm">
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Uygulanan İskonto
                  </span>
                  <span className="font-mono font-semibold text-success tabular-nums">
                    %{Math.round(bulkDiscount * 100)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    İndirimli Birim Fiyat
                  </span>
                  <span className="font-mono text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {bulkUnitFinal.toLocaleString('tr-TR')} ₺ / adet
                  </span>
                </div>
                <div className="pt-2.5 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-baseline justify-between">
                  <span className="font-medium text-light-on-surface dark:text-dark-on-surface">
                    Tahmini Toplam
                  </span>
                  <span className="font-headline text-title-lg text-primary tabular-nums">
                    {bulkTotal.toLocaleString('tr-TR')} ₺
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  addToCart(
                    `${bulkLabel} (Toplu)`,
                    `${bulkQty.toLocaleString('tr-TR')} Adet · %${Math.round(bulkDiscount * 100)} B2B İskonto`,
                    bulkTotal
                  )
                }
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-on-primary text-label-sm font-medium hover:bg-industrial-orange-hover transition-colors cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Teklif Sepetine Ekle</span>
              </button>
            </div>
          )}

          {config.kind === 'library' && (
            <div className="flex flex-col gap-4">
              <div className="pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface flex items-center gap-2">
                  <Palette className="w-5 h-5 text-primary" />
                  <span>Kurumsal Renk Paleti Önizleme</span>
                </h3>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  Kayıtlı renk kodlarınızı ekleyerek baskı kartınızı oluşturun.
                </p>
              </div>
              <div className="flex flex-col gap-2.5">
                {brandTokens.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center gap-3 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-3"
                  >
                    <span
                      className="w-9 h-9 rounded-lg border border-black/15 shrink-0"
                      style={{ backgroundColor: t.swatch }}
                    />
                    <div className="min-w-0">
                      <p className="text-body-sm font-medium text-light-on-surface dark:text-dark-on-surface truncate">
                        {t.name}
                      </p>
                      <p className="text-[12px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {t.code}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddBrandToken} className="flex items-center gap-2 pt-2">
                <input
                  type="color"
                  aria-label="Renk seç"
                  value={tokenHex}
                  onChange={(e) => setTokenHex(e.target.value)}
                  className="w-10 h-10 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-transparent cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  value={tokenName}
                  onChange={(e) => setTokenName(e.target.value)}
                  placeholder="Renk adı (örn: Logo Lacivert)"
                  className="flex-1 min-w-0 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-primary text-on-primary text-label-sm font-medium hover:bg-industrial-orange-hover cursor-pointer shrink-0"
                >
                  Ekle
                </button>
              </form>
            </div>
          )}

          {config.kind === 'proof' && (
            <div className="flex flex-col gap-4">
              <div className="pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    Baskı Onay Kontrol Listesi
                  </h3>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                    Tüm maddeler onaylandığında üretim başlar.
                  </p>
                </div>
                <span className="font-mono text-body-sm font-semibold text-primary tabular-nums shrink-0">
                  {checkedItems.length}/{PREFLIGHT_ITEMS.length}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {PREFLIGHT_ITEMS.map((item, idx) => {
                  const checked = checkedItems.includes(idx);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => togglePreflight(idx)}
                      className={`text-left flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-body-sm transition-colors cursor-pointer ${
                        checked
                          ? 'bg-primary/10 border-primary/50 text-light-on-surface dark:text-dark-on-surface'
                          : 'bg-light-surface dark:bg-dark-surface border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                          checked
                            ? 'bg-primary border-primary text-on-primary'
                            : 'border-light-outline-variant dark:border-dark-outline-variant'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
              {proofApproved ? (
                <div className="flex items-center gap-2 rounded-xl bg-success/10 border border-success/35 px-4 py-3 text-body-sm text-success">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Örnek onay simülasyonu tamamlandı. Dosya baskı sırasına hazır.</span>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={checkedItems.length < PREFLIGHT_ITEMS.length}
                  onClick={() => setProofApproved(true)}
                  className="w-full py-3 rounded-xl bg-primary text-on-primary text-label-sm font-medium hover:bg-industrial-orange-hover disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {checkedItems.length < PREFLIGHT_ITEMS.length
                    ? `Onay İçin Kalan ${PREFLIGHT_ITEMS.length - checkedItems.length} Madde`
                    : 'Baskıya Uygundur Onayı Ver'}
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Workflow */}
      <section className="border-y border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low py-14">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-8">
            Nasıl İşler?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {config.workflow.map((w, idx) => (
              <div
                key={w.title}
                className="flex flex-col gap-2 pt-4 border-t border-primary/50"
              >
                <span className="font-mono text-body-sm text-primary tabular-nums">
                  0{idx + 1}.
                </span>
                <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {w.title}
                </h3>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  {w.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-14 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 flex flex-col gap-3">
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
                className="text-left rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-5 cursor-pointer hover:border-primary transition-colors"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {f.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-primary shrink-0 transition-transform duration-200 ${
                      open ? 'rotate-180' : ''
                    }`}
                  />
                </div>
                {open && (
                  <p className="mt-3 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                    {f.a}
                  </p>
                )}
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-6 flex flex-col gap-4">
          <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            Doğrudan B2B Temsilci
          </h3>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Kurumsal projeleriniz için aynı gün dönüş sağlıyoruz.
          </p>
          <div className="flex flex-col gap-1.5 text-body-sm font-mono tabular-nums">
            <a href="tel:+904623223554" className="text-light-on-surface dark:text-dark-on-surface hover:text-primary">
              Tel: 0462 322 35 54
            </a>
            <a href="tel:+905310106561" className="text-light-on-surface dark:text-dark-on-surface hover:text-primary">
              Cep: 0531 010 65 61
            </a>
            <a href="mailto:info@trabzonbaski.com" className="text-primary hover:underline">
              info@trabzonbaski.com
            </a>
          </div>
          <button
            type="button"
            onClick={() => navigate('contact')}
            className="w-full py-2.5 rounded-xl bg-primary text-on-primary text-label-sm font-medium hover:bg-industrial-orange-hover cursor-pointer"
          >
            İletişim Formuna Git
          </button>
        </div>
      </section>
    </main>
  );
};
