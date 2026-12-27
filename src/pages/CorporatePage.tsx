import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Building2,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Cog,
  Copy,
  Factory,
  FolderKanban,
  GraduationCap,
  Hotel,
  Leaf,
  MessageCircle,
  Package,
  Printer,
  Send,
  ShieldCheck,
  Sparkles,
  Store,
  Target,
  TrendingUp,
  Users,
  Utensils,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { IMAGES, PageId, PROJECTS } from '../data/siteData';
import { SafeImage } from '../components/SafeImage';

type PillarKey = 'misyon' | 'vizyon' | 'kalite' | 'surdurulebilirlik';

interface PillarItem {
  id: PillarKey;
  label: string;
  title: string;
  summary: string;
  points: string[];
  metricLabel: string;
  metricValue: string;
  image: string;
  icon: React.FC<{ className?: string }>;
}

const PILLARS: PillarItem[] = [
  {
    id: 'misyon',
    label: 'Misyonumuz',
    title: 'Tasarımdan Endüstriyel Üretime Tek Çatı Altında Güç',
    summary:
      'Kreatif reklam ajansı yaklaşımını kendi bünyemizdeki UV, DTF ve CNC lazer üretim parkuruyla birleştirerek bireysel ve kurumsal markalara fason aracısız, hızlı ve sürdürülebilir baskı çözümleri sunmak.',
    points: [
      'Doğrudan üretici fiyatıyla aracı maliyetlerini ortadan kaldırıyoruz',
      'Her iş için özel grafik kontrolü ve teknik ölçülendirme sağlıyoruz',
      'Tekil hediyelikten 50.000 adetlik kampanyaya kadar kesintisiz kapasite',
    ],
    metricLabel: 'Fason Aracısız Üretim',
    metricValue: '%100',
    image: IMAGES.heroCreativeFlatbed,
    icon: Target,
  },
  {
    id: 'vizyon',
    label: 'Vizyonumuz',
    title: 'Karadeniz’den Türkiye Geneline 360° Baskı & Ajans Standardı',
    summary:
      'Teknoloji yatırımlarımızı, dijital sipariş takip altyapımızı ve B2B bayi ağımızı sürekli büyüterek Türkiye’nin en güvenilir endüstriyel baskı ve marka uygulama merkezi olmak.',
    points: [
      '81 ile sigortalı lojistik ve paletli kurumsal sevkiyat ağı',
      'Bayi ve reklam ajanslarına özel canlı fiyat & stok portalı',
      'Yeni nesil beyaz + kabartma laklı mimari yüzey uygulamaları',
    ],
    metricLabel: 'Aktif Hizmet Ağı',
    metricValue: '81 İl',
    image: IMAGES.heroCreativeCustom360,
    icon: Sparkles,
  },
  {
    id: 'kalite',
    label: 'Kalite & Renk Güvencesi',
    title: 'FOGRA39 Kalibrasyonlu Sıfır Hata Üretim Politikası',
    summary:
      'Her dosya baskıya alınmadan önce 300 DPI çözünürlük, CMYK renk profili ve kesim/taşma payı açısından teknik ekibimiz tarafından ücretsiz denetlenir.',
    points: [
      'FOGRA39 CMYK profili ile kurumsal renk kodu tutarlılığı',
      'Seri üretim öncesi 3D mockup ve dijital yerleşim onayı',
      'Dış mekanda solmaya karşı 5 yıla kadar UV dayanım garantisi',
    ],
    metricLabel: 'Zamanında Teslimat',
    metricValue: '%99,4',
    image: IMAGES.catDigital,
    icon: ShieldCheck,
  },
  {
    id: 'surdurulebilirlik',
    label: 'Sürdürülebilirlik',
    title: 'Çevre Dostu Mürekkep ve Atık Yönetimli Üretim',
    summary:
      'LED kürlemeli düşük enerjili UV hatları ve su bazlı tekstil transfer mürekkepleriyle hem çalışan sağlığını hem de Karadeniz doğasını koruyan bir üretim disiplini benimsiyoruz.',
    points: [
      'Ozon salınımsız, VOC oranı düşük LED-UV kürleme sistemleri',
      'Karton, ahşap ve alüminyum firelerinde ayrıştırılmış geri dönüşüm',
      'Darbe emici fakat plastik oranı azaltılmış koruyucu sevkiyat kutuları',
    ],
    metricLabel: 'Enerji Verimliliği',
    metricValue: 'A+ Hatlar',
    image: IMAGES.heroCreativeLaser,
    icon: Leaf,
  },
];

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Keşif & İhtiyaç Analizi',
    desc: 'Ölçü, malzeme, kullanım alanı ve bütçe hedefleriniz netleştirilir.',
  },
  {
    num: '02',
    title: 'Kreatif Tasarım & Mockup',
    desc: 'Ajans ekibimiz baskıya uygun yerleşimi hazırlayıp 3D onayınızı alır.',
  },
  {
    num: '03',
    title: 'Pre-Press Kalibrasyon',
    desc: '300 DPI, kesim payı ve FOGRA39 CMYK renk kanalları kontrol edilir.',
  },
  {
    num: '04',
    title: 'Endüstriyel Üretim',
    desc: 'UV, DTF, CNC lazer veya süblimasyon hattında doğrudan basılır.',
  },
  {
    num: '05',
    title: 'Kontrol & Sevkiyat',
    desc: 'Tek tek yüzey kontrolü sonrası sigortalı paketleme ile teslim edilir.',
  },
];

const SECTORS: {
  title: string;
  desc: string;
  target: PageId;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    title: 'Perakende & Mağaza',
    desc: 'Vitrin grafikleri, ışıklı kutu harf, yönlendirme ve raf etiketleri.',
    target: 'cat-tabela',
    icon: Store,
  },
  {
    title: 'Otel & Turizm',
    desc: 'Oda numaraları, karşılama panoları, menü ve yöresel hediyelikler.',
    target: 'cat-trabzon',
    icon: Hotel,
  },
  {
    title: 'İnşaat & Mimari',
    desc: 'Şantiye brandaları, kompozit cephe kaplama ve pleksi tabelalar.',
    target: 'service-uv-baski',
    icon: Building2,
  },
  {
    title: 'Okul & Eğitim',
    desc: 'Koridor giydirme, sınıf tabelaları, mezuniyet setleri ve tişört.',
    target: 'cat-okul',
    icon: GraduationCap,
  },
  {
    title: 'Gıda & Restoran',
    desc: 'Menü panoları, paket etiketleri, kurumsal önlük ve bardak altlığı.',
    target: 'cat-promosyon',
    icon: Utensils,
  },
  {
    title: 'Ajans & Matbaa',
    desc: 'Fason UV/DTF baskı, özel lazer kesim ve öncelikli bayi üretim hattı.',
    target: 'b2b-bayilik',
    icon: Users,
  },
];

const B2B_TIERS = [
  {
    id: 'ajans',
    tier: 'Ajans Ortağı',
    discount: '%15 İskonto',
    segment: 'Reklam Ajansı / Bayi',
    summary: 'Aylık 15.000 ₺ ve üzeri düzenli baskı hacmine sahip kreatif ajanslar için.',
    perks: ['Özel birim fiyat listesi', 'Öncelikli dosya ön kontrolü', 'Hızlı kargo çıkışı'],
  },
  {
    id: 'bayi',
    tier: 'Bölge Bayisi',
    discount: '%22 İskonto',
    segment: 'Reklam Ajansı / Bayi',
    summary: 'Karadeniz ve 81 ilde kendi müşterilerine fason üretim yapan aktif bayiler için.',
    perks: ['Aynı gün öncelikli üretim hattı', 'Markasız (gizli) direkt kargo', 'Özel müşteri temsilcisi'],
  },
  {
    id: 'kurumsal',
    tier: 'Kurumsal Sözleşme',
    discount: 'Özel Fiyat',
    segment: 'Kurumsal Firma / Fabrika',
    summary: 'Zincir mağaza, fabrika, hastane ve kamu kurumlarının yıllık baskı anlaşmaları.',
    perks: ['Sabit yıllık birim fiyat', 'Logo & renk kodu arşivi', 'Paletli toplu sevkiyat'],
  },
];

const PROJECT_DETAIL_MAP: Record<string, PageId> = {
  'p-1': 'project-p-1',
  'p-2': 'project-p-2',
  'p-3': 'project-p-3',
  'p-4': 'project-p-4',
};

export const CorporatePage: React.FC = () => {
  const { navigate, saveQuote, siteSettings } = useApp();
  const [activePillar, setActivePillar] = useState<PillarKey>('misyon');
  const [selectedTier, setSelectedTier] = useState<string>('bayi');
  const [projectFilter, setProjectFilter] = useState<'all' | 'tabela' | 'okul' | 'promosyon' | 'hediyelik'>('all');

  const [companyName, setCompanyName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [segment, setSegment] = useState('Reklam Ajansı / Bayi');
  const [note, setNote] = useState('');
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const currentPillar = PILLARS.find((p) => p.id === activePillar) || PILLARS[0];
  const PillarIcon = currentPillar.icon;

  const visibleProjects =
    projectFilter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === projectFilter);

  const cleanWhatsapp = siteSettings.whatsapp.replace(/\D/g, '').replace(/^0/, '90');

  const handleSelectTier = (tier: (typeof B2B_TIERS)[number]) => {
    setSelectedTier(tier.id);
    setSegment(tier.segment);
    setNote(`${tier.tier} (${tier.discount}) paketi hakkında bilgi ve özel fiyat listesi talep ediyoruz.`);
  };

  const handleDealerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactPhone.trim()) return;
    const saved = saveQuote({
      firmName: companyName.trim(),
      phone: contactPhone.trim(),
      note: `[B2B ${segment}] ${note.trim()}`,
      technology: 'B2B Bayilik Başvurusu',
      summary: segment,
      total: 0,
    });
    setSubmittedCode(saved.code);
    setCompanyName('');
    setContactPhone('');
    setNote('');
  };

  const handleCopyCode = () => {
    if (!submittedCode) return;
    navigator.clipboard?.writeText(submittedCode).catch(() => undefined);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <main className="flex-1 bg-light-surface dark:bg-dark-surface">
      {/* 1. ARCHITECTURAL DARK-NAVY HERO */}
      <section className="relative overflow-hidden border-b border-light-outline-variant dark:border-dark-outline-variant bg-[#00122A]">
        <SafeImage
          src={IMAGES.parkurBackdrop}
          alt="Trabzon Baskı Merkezi endüstriyel üretim tesisi"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-55"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#00122A]/95 via-[#001C3E]/82 to-[#00122A]/45" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#00122A]/85 via-transparent to-[#00122A]/25" />

        {/* Signature CMYK registration corners */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute top-6 left-6 w-6 h-6 border-t-2 border-l-2 border-[#0098E5]/80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute top-6 right-6 w-6 h-6 border-t-2 border-r-2 border-[#F4006B]/80"
        />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-14 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8 flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-3 text-xs md:text-[13px] font-semibold text-white/90">
              <span className="font-mono font-bold text-[#38BDF8]">Kurumsal Profil</span>
              <span aria-hidden="true" className="w-6 h-0.5 bg-gradient-to-r from-[#0098E5] via-[#F4006B] to-[#FCD400]" />
              <span>Trabzon Merkez Tesis · 81 İl Sevkiyat</span>
            </div>

            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-white text-balance leading-[1.06]">
              Fason Aracısız Endüstriyel Baskı ve Kreatif Reklam Ortağınız
            </h1>

            <p className="text-body-md md:text-body-lg text-slate-200 max-w-2xl leading-relaxed">
              Trabzon’daki entegre üretim tesisimizde 8 aktif makine hattı ve deneyimli tasarım
              ekibimizle markalara, ajanslara ve kurumlara yüksek hacimli, renk garantili çözümler
              üretiyoruz.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate('machines')}
                className="btn-fluid group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover shadow-xl shadow-primary/30 cursor-pointer"
              >
                <Cog className="w-5 h-5 relative z-10 transition-transform duration-500 group-hover:rotate-90" />
                <span className="relative z-10">Üretim Parkurunu İncele</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  document.getElementById('bayilik-formu')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="btn-fluid group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/95 text-brand-navy text-label-lg hover:text-primary shadow-lg cursor-pointer"
              >
                <span className="relative z-10">B2B Bayilik Başvurusu</span>
                <ArrowRight className="w-4 h-4 relative z-10 transition-transform group-hover:translate-x-1" />
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-fluid inline-flex items-center gap-2 px-4 py-3.5 rounded-xl bg-white/10 border border-white/25 text-white text-label-sm font-semibold hover:bg-white/20 backdrop-blur-md cursor-pointer print:hidden"
              >
                <Printer className="w-4 h-4 relative z-10" />
                <span className="relative z-10">Profili Yazdır</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 hidden lg:flex flex-col gap-3 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 p-6 text-white">
            <p className="text-xs font-semibold text-sky-300">Kurumsal Hızlı Özet</p>
            <div className="flex flex-col divide-y divide-white/15 text-sm">
              {[
                { label: 'Üretim Modeli', value: 'Doğrudan Tesis İçi' },
                { label: 'Renk Standardı', value: 'FOGRA39 CMYK' },
                { label: 'Dosya Kontrolü', value: 'Ücretsiz 300 DPI' },
                { label: 'Sevkiyat Kapsamı', value: '81 İl Sigortalı' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-2.5 gap-3">
                  <span className="text-slate-300">{row.label}</span>
                  <span className="font-semibold tabular-nums text-white">{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. FULL-WIDTH PROOF METRICS STRIP */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container-low">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-light-outline-variant dark:divide-dark-outline-variant">
          {[
            { label: 'Sektörel Deneyim', value: '15+ Yıl', sub: 'Kesintisiz endüstriyel üretim', icon: Award },
            { label: 'Aktif Makine Hattı', value: '8 Hat', sub: 'UV · DTF · CNC · Fiber Lazer', icon: Factory },
            { label: 'Kurumsal Referans', value: '2.400+', sub: 'Marka, ajans ve kamu kurumu', icon: Users },
            { label: 'Zamanında Teslim', value: '%99,4', sub: 'Planlı & ekspres sevkiyat', icon: TrendingUp },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.label} className="p-6 md:p-7 flex flex-col gap-1.5">
                <div className="flex items-center gap-2 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <Icon className="w-4 h-4 text-[#0098E5]" />
                  <span>{m.label}</span>
                </div>
                <span className="font-headline text-2xl md:text-3xl font-extrabold text-brand-navy dark:text-white tabular-nums tracking-tight">
                  {m.value}
                </span>
                <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {m.sub}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. INTERACTIVE CORPORATE PILLARS (TABBED ARCHITECTURAL PANEL) */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-14 md:py-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#0098E5]">Kurumsal Değerlerimiz</p>
            <h2 className="mt-1 font-headline text-headline-lg-mobile md:text-headline-lg text-brand-navy dark:text-white text-balance">
              İlkelerimiz, Kalite Standartlarımız ve Üretim Kültürümüz
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Kurumsal değer sekmeleri"
            className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-slate-100 dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
          >
            {PILLARS.map((p) => {
              const active = p.id === activePillar;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActivePillar(p.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-primary text-brand-navy dark:text-white shadow-sm'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-brand-navy dark:hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl overflow-hidden bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-sm grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 md:p-10 flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <span className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 text-[#0098E5] flex items-center justify-center">
                  <PillarIcon className="w-6 h-6" />
                </span>
                <div className="text-right">
                  <p className="text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {currentPillar.metricLabel}
                  </p>
                  <p className="font-headline text-xl font-extrabold text-[#0098E5] tabular-nums">
                    {currentPillar.metricValue}
                  </p>
                </div>
              </div>

              <h3 className="font-headline text-headline-md text-brand-navy dark:text-white text-balance">
                {currentPillar.title}
              </h3>
              <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                {currentPillar.summary}
              </p>

              <ul className="flex flex-col gap-2.5 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                {currentPillar.points.map((pt) => (
                  <li
                    key={pt}
                    className="flex items-start gap-2.5 text-body-sm font-medium text-brand-navy dark:text-slate-100"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#0098E5] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('calculator')}
                className="btn-fluid inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-navy dark:bg-primary text-white text-label-sm font-semibold cursor-pointer"
              >
                <span className="relative z-10">Online Fiyat Hesapla</span>
                <ArrowRight className="w-4 h-4 relative z-10" />
              </button>
              <button
                type="button"
                onClick={() => navigate('store')}
                className="btn-fluid inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-brand-navy dark:text-white hover:border-primary hover:text-primary text-label-sm font-semibold cursor-pointer"
              >
                <span className="relative z-10">Mağazayı Keşfet</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-slate-100 dark:bg-dark-surface overflow-hidden">
            <SafeImage
              src={currentPillar.image}
              alt={currentPillar.title}
              className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#00122A]/60 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-white text-xs font-medium">
              Trabzon Baskı Merkezi · {currentPillar.label}
            </div>
          </div>
        </div>
      </section>

      {/* 4. 5-STEP PRODUCTION METHODOLOGY */}
      <section className="border-y border-light-outline-variant dark:border-dark-outline-variant bg-[#F5F9FE] dark:bg-dark-surface-container-low py-14 md:py-20">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold text-[#F4006B]">Çalışma Disiplinimiz</p>
            <h2 className="mt-1 font-headline text-headline-lg-mobile md:text-headline-lg text-brand-navy dark:text-white">
              Fikirden Teslimata 5 Adımlı Süreç
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.num}
                className="store-card rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3"
              >
                <span className="font-mono text-xl font-extrabold text-[#0098E5] tabular-nums">
                  {step.num}
                </span>
                <h3 className="font-headline text-title-md font-bold text-brand-navy dark:text-white">
                  {step.title}
                </h3>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. SECTORS WE SERVE */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-14 md:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#0098E5]">Uzmanlık Alanlarımız</p>
            <h2 className="mt-1 font-headline text-headline-lg-mobile md:text-headline-lg text-brand-navy dark:text-white">
              Hizmet Verdiğimiz Başlıca Sektörler
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('products')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0098E5] hover:underline cursor-pointer shrink-0"
          >
            <span>Tüm Ürün Kataloğu</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SECTORS.map((sec) => {
            const Icon = sec.icon;
            return (
              <button
                key={sec.title}
                type="button"
                onClick={() => navigate(sec.target)}
                className="store-card group rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 text-left flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="w-11 h-11 rounded-xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 text-[#0098E5] group-hover:bg-[#0098E5] group-hover:text-white transition-colors flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0098E5] group-hover:translate-x-1 transition-all" />
                </div>
                <div>
                  <h3 className="font-headline text-title-md font-bold text-brand-navy dark:text-white group-hover:text-[#0098E5] transition-colors">
                    {sec.title}
                  </h3>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                    {sec.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6. B2B ADVANTAGES, INTERACTIVE TIERS & APPLICATION FORM */}
      <section
        id="bayilik-formu"
        className="border-y border-light-outline-variant dark:border-dark-outline-variant bg-[#F5F9FE] dark:bg-dark-surface-container-low b2b-grid-bg py-14 md:py-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div>
              <p className="text-xs font-semibold text-[#0098E5]">B2B Bayilik &amp; Ajans Sistemi</p>
              <h2 className="mt-1 font-headline text-headline-lg-mobile md:text-headline-lg text-brand-navy dark:text-white">
                İş Modelinize Uygun Kurumsal Avantajı Seçin
              </h2>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1.5">
                Aşağıdaki kademelerden birine tıklayarak başvuru formunu otomatik doldurabilirsiniz.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {B2B_TIERS.map((t) => {
                const active = selectedTier === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectTier(t)}
                    className={`store-card rounded-2xl p-5 text-left border flex flex-col justify-between gap-4 cursor-pointer transition-colors ${
                      active
                        ? 'bg-brand-navy text-white border-brand-navy shadow-xl shadow-brand-navy/20'
                        : 'bg-white dark:bg-dark-surface-container text-brand-navy dark:text-white border-light-outline-variant dark:border-dark-outline-variant hover:border-primary'
                    }`}
                  >
                    <div>
                      <p className={`text-xs font-semibold ${active ? 'text-sky-300' : 'text-[#0098E5]'}`}>
                        {t.tier}
                      </p>
                      <p className="font-headline text-2xl font-extrabold tabular-nums mt-1">
                        {t.discount}
                      </p>
                      <p className={`text-xs mt-2 leading-relaxed ${active ? 'text-slate-200' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}>
                        {t.summary}
                      </p>
                    </div>
                    <ul className={`flex flex-col gap-1.5 pt-3 border-t text-xs ${active ? 'border-white/15 text-slate-100' : 'border-light-outline-variant dark:border-dark-outline-variant'}`}>
                      {t.perks.map((pk) => (
                        <li key={pk} className="flex items-start gap-1.5">
                          <Check className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${active ? 'text-sky-300' : 'text-[#0098E5]'}`} />
                          <span>{pk}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { title: 'Kademeli Toplu İskonto', desc: '100–50.000 adet arası siparişlerde otomatik kademeli fiyat avantajı.', icon: Package },
                { title: 'Logo & Renk Arşivi', desc: 'Kurumsal renk kodlarınız tek tıkla tekrar baskıya hazır saklanır.', icon: FolderKanban },
                { title: 'Baskı Öncesi 3D Onay', desc: 'Üretim başlamadan önce dijital yerleşim ve teknik ölçü onayı.', icon: ClipboardCheck },
                { title: 'Gizli (Markasız) Kargo', desc: 'Ajans ve bayilerimiz için doğrudan son müşteriye markasız sevkiyat.', icon: Store },
              ].map((adv) => {
                const Icon = adv.icon;
                return (
                  <div
                    key={adv.title}
                    className="rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-4 flex items-start gap-3"
                  >
                    <span className="w-9 h-9 rounded-lg bg-sky-50 dark:bg-sky-500/15 text-[#0098E5] flex items-center justify-center shrink-0">
                      <Icon className="w-4.5 h-4.5" />
                    </span>
                    <div>
                      <h3 className="font-headline text-sm font-bold text-brand-navy dark:text-white">
                        {adv.title}
                      </h3>
                      <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                        {adv.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sticky Application Form */}
          <form
            onSubmit={handleDealerSubmit}
            className="lg:col-span-5 lg:sticky lg:top-28 rounded-3xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-sm p-6 md:p-7 flex flex-col gap-4"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
              <span className="w-11 h-11 rounded-xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 text-[#0098E5] flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-headline text-title-lg font-bold text-brand-navy dark:text-white">
                  B2B Bayilik Başvurusu
                </h3>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Aynı gün özel fiyat listesiyle dönüş yapılır.
                </p>
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-brand-navy dark:text-slate-200">
                Firma / Ajans Adı *
              </span>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Örn: Karadeniz Reklam Ajansı"
                className="w-full rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2.5 text-sm text-brand-navy dark:text-white focus:outline-none focus:border-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-brand-navy dark:text-slate-200">
                Telefon / WhatsApp *
              </span>
              <input
                type="tel"
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="05XX XXX XX XX"
                className="w-full rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2.5 text-sm text-brand-navy dark:text-white focus:outline-none focus:border-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-brand-navy dark:text-slate-200">
                İş Modeli
              </span>
              <select
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
                className="w-full rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2.5 text-sm text-brand-navy dark:text-white focus:outline-none focus:border-primary cursor-pointer"
              >
                <option>Reklam Ajansı / Bayi</option>
                <option>Kurumsal Firma / Fabrika</option>
                <option>Okul &amp; Eğitim Kurumu</option>
                <option>Turizm &amp; Hediyelik Mağaza</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-brand-navy dark:text-slate-200">
                Talep Özeti
              </span>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Aylık tahmini sipariş hacmi ve ilgilendiğiniz baskı hatları..."
                className="w-full rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2.5 text-sm text-brand-navy dark:text-white focus:outline-none focus:border-primary"
              />
            </label>

            {submittedCode && (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50 dark:bg-success/15 border border-emerald-200 dark:border-success/40 px-4 py-3 text-xs text-success">
                <span className="flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Başvurunuz <strong className="font-mono">{submittedCode}</strong> koduyla kaydedildi.
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white dark:bg-dark-surface text-success font-semibold cursor-pointer"
                >
                  {copiedCode ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedCode ? 'Kopyalandı' : 'Kopyala'}
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="submit"
                className="btn-fluid flex-1 py-3 rounded-xl bg-primary text-on-primary text-sm font-semibold hover:bg-industrial-orange-hover inline-flex items-center justify-center gap-2 shadow-lg shadow-primary/25 cursor-pointer"
              >
                <Send className="w-4 h-4 relative z-10" />
                <span className="relative z-10">Başvuruyu Gönder</span>
              </button>
              <a
                href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent('Merhaba, B2B bayilik ve özel fiyat listesi hakkında görüşmek istiyorum.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-fluid px-4 py-3 rounded-xl bg-emerald-50 dark:bg-success/15 border border-emerald-200 dark:border-success/40 text-success hover:bg-success hover:text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 relative z-10" />
                <span className="relative z-10">WhatsApp</span>
              </a>
            </div>
          </form>
        </div>
      </section>

      {/* 7. COMPLETED PROJECTS SHOWCASE */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-14 md:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#0098E5]">Referanslarımız</p>
            <h2 className="mt-1 font-headline text-headline-lg-mobile md:text-headline-lg text-brand-navy dark:text-white">
              Tamamlanan Kurumsal Projeler
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'Tümü' },
                { id: 'tabela', label: 'Tabela' },
                { id: 'okul', label: 'Okul Giydirme' },
                { id: 'promosyon', label: 'Promosyon' },
                { id: 'hediyelik', label: 'Hediyelik' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setProjectFilter(f.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  projectFilter === f.id
                    ? 'bg-brand-navy dark:bg-primary text-white shadow-sm'
                    : 'bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-brand-navy dark:text-slate-200 hover:border-primary hover:text-primary'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {visibleProjects.map((project) => {
            const detailPage = PROJECT_DETAIL_MAP[project.id];
            return (
              <article
                key={project.id}
                className="store-card group rounded-2xl overflow-hidden bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary/70 grid grid-cols-1 sm:grid-cols-12"
              >
                <div className="relative sm:col-span-5 h-52 sm:h-auto overflow-hidden bg-slate-100 dark:bg-dark-surface">
                  <SafeImage
                    src={project.image}
                    alt={project.title}
                    className="store-card-media w-full h-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#00122A]/55 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 text-white text-xs font-semibold [text-shadow:0_1px_6px_rgba(0,0,0,0.8)]">
                    <BadgeCheck className="w-3.5 h-3.5 text-sky-300" />
                    {project.badge}
                  </span>
                </div>
                <div className="sm:col-span-7 p-6 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-headline text-title-md font-bold text-brand-navy dark:text-white group-hover:text-primary transition-colors">
                      {project.title}
                    </h3>
                    <p className="mt-1.5 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                      {project.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {detailPage && (
                      <button
                        type="button"
                        onClick={() => navigate(detailPage)}
                        className="btn-fluid flex-1 py-2.5 px-4 rounded-xl bg-sky-50 dark:bg-dark-surface border border-sky-200 dark:border-sky-500/35 text-[#0098E5] hover:bg-[#0098E5] hover:text-white hover:border-[#0098E5] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span className="relative z-10">Proje Detayı</span>
                        <ArrowRight className="w-3.5 h-3.5 relative z-10" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => navigate('calculator')}
                      className="btn-fluid py-2.5 px-4 rounded-xl bg-brand-navy dark:bg-primary text-white text-xs font-semibold cursor-pointer"
                    >
                      <span className="relative z-10">Teklif Al</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
};
