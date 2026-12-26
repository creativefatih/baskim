import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Cog,
  Factory,
  FolderKanban,
  Package,
  Send,
  ShieldCheck,
  Sparkles,
  Store,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { IMAGES, PROJECTS } from '../data/siteData';
import { SafeImage } from '../components/SafeImage';

export const CorporatePage: React.FC = () => {
  const { navigate, saveQuote } = useApp();
  const [projectFilter, setProjectFilter] = useState<'all' | 'tabela' | 'okul' | 'promosyon' | 'hediyelik'>('all');
  const [companyName, setCompanyName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [segment, setSegment] = useState('Reklam Ajansı / Bayi');
  const [note, setNote] = useState('');
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  const visibleProjects =
    projectFilter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === projectFilter);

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

  return (
    <main className="flex-1">
      {/* HERO */}
      <section className="relative overflow-hidden bg-dark-surface border-b border-dark-outline-variant py-16 md:py-24">
        <SafeImage
          src={IMAGES.parkurBackdrop}
          alt="Yöresel Dijital Baskı Trabzon merkez üretim tesisi"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-dark-surface via-dark-surface/85 to-dark-surface/55" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <span className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-primary/15 border border-primary/35 font-mono text-label-sm text-primary">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              KURUMSAL &amp; B2B ÜRETİM ORTAĞI
            </span>
            <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-dark-on-surface text-balance">
              Trabzon&apos;dan Türkiye&apos;ye Endüstriyel Dijital Baskı Gücü
            </h1>
            <p className="text-body-lg text-zinc-200/90 max-w-2xl text-pretty">
              Aracı veya fason olmadan, doğrudan kendi tesisimizdeki 8 endüstriyel makine hattıyla
              markalar, reklam ajansları, okullar ve kurumsal firmalar için yüksek hacimli ve
              sıfır hatalı üretim yapıyoruz.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('machines')}
                className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover transition-all shadow-lg shadow-primary/25 cursor-pointer"
              >
                <Cog className="w-5 h-5 card-icon-gear" />
                <span>Üretim Parkurumuzu İncele</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-dark-surface-container/80 border border-dark-on-surface/20 text-dark-on-surface text-label-lg hover:border-primary transition-colors cursor-pointer"
              >
                <span>B2B Teklif Görüşmesi</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            {[
              { label: 'SEKTÖREL DENEYİM', value: '15+ Yıl', sub: 'Kesintisiz Üretim', icon: <Award className="w-4 h-4 text-primary card-icon-motion" />, img: IMAGES.heroCreativeCmyk },
              { label: 'AKTİF MAKİNE HATTI', value: '8 Hat', sub: 'UV • DTF • Lazer', icon: <Factory className="w-4 h-4 text-primary card-icon-motion" />, img: IMAGES.heroRealFlatbed },
              { label: 'KURUMSAL REFERANS', value: '2.400+', sub: 'Marka & Ajans', icon: <Users className="w-4 h-4 text-primary card-icon-motion" />, img: IMAGES.heroRealUvPress },
              { label: 'ZAMANINDA TESLİM', value: '%99.4', sub: 'Aynı Gün Çıkış', icon: <TrendingUp className="w-4 h-4 text-primary card-icon-motion" />, img: IMAGES.heroRealLaser },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="showcase-card group relative overflow-hidden rounded-2xl bg-dark-surface-container border border-dark-outline-variant hover:border-primary p-5 flex flex-col gap-1.5"
              >
                <SafeImage
                  src={kpi.img}
                  alt={kpi.label}
                  className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-45 group-hover:scale-110 transition-all duration-500"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/82 via-black/68 to-black/58" />
                <div className="relative z-10 flex items-center gap-1.5">
                  {kpi.icon}
                  <span className="font-mono text-[10px] text-primary">{kpi.label}</span>
                </div>
                <span className="relative z-10 font-headline text-headline-md text-dark-on-surface tabular-nums">
                  {kpi.value}
                </span>
                <span className="relative z-10 text-body-sm text-zinc-200/85">{kpi.sub}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MISSION, VISION & QUALITY */}
      <section className="relative overflow-hidden border-b border-light-outline-variant dark:border-dark-outline-variant py-16 md:py-20">
        <SafeImage
          src={IMAGES.categoriesBackdrop}
          alt=""
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-25 dark:opacity-35"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-light-surface/80 via-light-surface/65 to-light-surface/85 dark:from-dark-surface/80 dark:via-dark-surface/65 dark:to-dark-surface/85" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="font-mono text-mono-md text-primary">KURUMSAL DEĞERLER</span>
            <h2 className="mt-1 font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Misyonumuz, Vizyonumuz ve Kalite Politikamız
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Misyonumuz',
                desc: 'Tasarımın yaratıcılığını ileri UV, DTF ve CNC lazer teknolojileriyle buluşturarak bireysel ve kurumsal müşterilere hızlı, ulaşılabilir ve kusursuz baskı çözümleri sunmak.',
                icon: <Target className="w-6 h-6 text-primary card-icon-motion" />,
                img: IMAGES.heroCreativeFlatbed,
              },
              {
                title: 'Vizyonumuz',
                desc: 'Karadeniz Bölgesi’nin en kapsamlı 360° dijital baskı, promosyon ve kişiselleştirme üretim üssü olarak Türkiye genelinde bayilik ağımızla standartları belirlemek.',
                icon: <Sparkles className="w-6 h-6 text-primary card-icon-motion" />,
                img: IMAGES.heroCreativeCustom360,
              },
              {
                title: 'Kalite & Renk Güvencesi',
                desc: 'Her sipariş FOGRA39 CMYK kalibrasyon, 300 DPI çözünürlük kontrolü ve baskı öncesi 3D dijital onay süreçlerinden geçerek sıfır iade hedefiyle teslim edilir.',
                icon: <ShieldCheck className="w-6 h-6 text-primary card-icon-motion" />,
                img: IMAGES.catDigital,
              },
            ].map((item) => (
              <article
                key={item.title}
                className="showcase-card group relative overflow-hidden rounded-2xl bg-dark-surface-container border border-dark-outline-variant hover:border-primary p-6 flex flex-col gap-4"
              >
                <SafeImage
                  src={item.img}
                  alt={item.title}
                  className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-50 group-hover:scale-110 transition-all duration-500"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/72 to-black/52" />
                <span className="relative z-10 w-12 h-12 rounded-xl bg-dark-surface/85 border border-primary/40 flex items-center justify-center">
                  {item.icon}
                </span>
                <h3 className="relative z-10 font-headline text-title-lg text-dark-on-surface">
                  {item.title}
                </h3>
                <p className="relative z-10 text-body-sm text-zinc-200/90 leading-relaxed">
                  {item.desc}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* B2B ADVANTAGES & APPLICATION FORM */}
      <section className="relative overflow-hidden bg-dark-surface-container b2b-grid-bg border-b border-dark-outline-variant py-16 md:py-20">
        <SafeImage
          src={IMAGES.parkurBackdrop}
          alt=""
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-dark-surface-container/88 via-dark-surface-container/78 to-dark-surface-container/92" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 flex flex-col gap-5">
            <div>
              <span className="font-mono text-mono-md text-primary">B2B BAYİLİK SİSTEMİ</span>
              <h2 className="mt-1 font-headline text-headline-lg-mobile md:text-headline-lg text-dark-on-surface">
                Ajanslar ve Kurumsal Markalara Özel Avantajlar
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                { title: 'Bayilik Sistemi', desc: 'Reklam ajansları ve bölgesel bayiler için özel birim fiyatlar ve öncelikli üretim hattı.', icon: <Store className="w-6 h-6 text-primary card-icon-motion" />, img: IMAGES.catSignage },
                { title: 'Kademeli Toplu İskonto', desc: '100 ile 50.000 adet arası siparişlerde %22’ye varan otomatik maliyet avantajı.', icon: <Package className="w-6 h-6 text-primary card-icon-motion" />, img: IMAGES.catPromo },
                { title: 'Logo & Arşiv Kütüphanesi', desc: 'Kurumsal renk kodlarınız ve vektörel logolarınız tek tıkla tekrar baskıya hazır saklanır.', icon: <FolderKanban className="w-6 h-6 text-primary card-icon-motion" />, img: IMAGES.catDigital },
                { title: 'Dijital Baskı Öncesi Onay', desc: 'Seri üretimden önce 3D mockup ve teknik ölçü onayı ile sıfır hata garantisi.', icon: <ClipboardCheck className="w-6 h-6 text-primary card-icon-motion" />, img: IMAGES.heroRealFlatbed },
              ].map((c) => (
                <div
                  key={c.title}
                  className="showcase-card group relative overflow-hidden rounded-2xl bg-dark-surface border border-dark-outline-variant hover:border-primary p-5 flex flex-col gap-3"
                >
                  <SafeImage
                    src={c.img}
                    alt={c.title}
                    className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-28 group-hover:opacity-48 group-hover:scale-110 transition-all duration-500"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/88 via-black/72 to-black/58" />
                  <span className="relative z-10 w-11 h-11 rounded-xl bg-dark-surface/85 border border-primary/35 flex items-center justify-center">
                    {c.icon}
                  </span>
                  <h3 className="relative z-10 font-headline text-title-md text-dark-on-surface">
                    {c.title}
                  </h3>
                  <p className="relative z-10 text-body-sm text-zinc-200/85">{c.desc}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              {[
                { tier: 'AJANS', disc: '%15 İskonto', min: 'Aylık 15.000 ₺+', img: IMAGES.heroCreativeCmyk },
                { tier: 'BÖLGE BAYİ', disc: '%22 İskonto', min: 'Öncelikli Hat', img: IMAGES.heroCreativeLaser },
                { tier: 'KURUMSAL', disc: 'Özel Sözleşme', min: 'Yıllık Anlaşma', img: IMAGES.heroRealUvPress },
              ].map((t) => (
                <div
                  key={t.tier}
                  className="showcase-card group relative overflow-hidden rounded-xl bg-dark-surface border border-primary/35 p-4 flex flex-col gap-1"
                >
                  <SafeImage
                    src={t.img}
                    alt={t.tier}
                    className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-20 group-hover:opacity-40 transition-opacity"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-black/75" />
                  <span className="relative z-10 font-mono text-label-sm text-primary">{t.tier}</span>
                  <span className="relative z-10 font-headline text-title-lg text-dark-on-surface">
                    {t.disc}
                  </span>
                  <span className="relative z-10 text-body-sm text-zinc-200/80">{t.min}</span>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleDealerSubmit}
            className="lg:col-span-5 relative overflow-hidden rounded-2xl bg-dark-surface border border-dark-outline-variant shadow-[0_14px_34px_rgba(0,0,0,0.4)] p-6 md:p-7 flex flex-col gap-4"
          >
            <div className="flex items-center gap-2.5 border-b border-dark-outline-variant pb-4">
              <span className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/35 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-primary card-icon-motion" />
              </span>
              <div>
                <h3 className="font-headline text-title-lg text-dark-on-surface">
                  B2B Bayilik Başvurusu
                </h3>
                <p className="text-body-sm text-zinc-300/80">
                  Aynı gün içinde özel fiyat listemizle dönüş yapılır.
                </p>
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-label-sm text-zinc-200">Firma / Ajans Adı</span>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Örn: Karadeniz Reklam Ajansı"
                className="w-full rounded-xl bg-dark-surface-container border border-dark-outline-variant px-4 py-3 text-body-md text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-label-sm text-zinc-200">Telefon / WhatsApp</span>
              <input
                type="tel"
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+90 5XX XXX XX XX"
                className="w-full rounded-xl bg-dark-surface-container border border-dark-outline-variant px-4 py-3 text-body-md text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-label-sm text-zinc-200">İş Modeli</span>
              <select
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
                className="w-full rounded-xl bg-dark-surface-container border border-dark-outline-variant px-4 py-3 text-body-md text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option>Reklam Ajansı / Bayi</option>
                <option>Kurumsal Firma / Fabrika</option>
                <option>Okul &amp; Eğitim Kurumu</option>
                <option>Turizm &amp; Hediyelik Mağaza</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-label-sm text-zinc-200">Talep Özeti</span>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Aylık tahmini sipariş hacmi ve ilgilendiğiniz baskı hatları..."
                className="w-full rounded-xl bg-dark-surface-container border border-dark-outline-variant px-4 py-3 text-body-md text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            {submittedCode && (
              <div className="flex items-center gap-2 rounded-xl bg-success/15 border border-success/40 px-4 py-3 text-body-sm text-success">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Başvurunuz {submittedCode} koduyla kurumsal masamıza ulaştı.</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover active:scale-95 transition-all inline-flex items-center justify-center gap-2 shadow-lg shadow-primary/25 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Bayilik Başvurusunu Gönder</span>
            </button>
          </form>
        </div>
      </section>

      {/* COMPLETED PROJECTS */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="font-mono text-mono-md text-primary">REFERANSLARIMIZ</span>
            <h2 className="mt-1 font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Tamamlanan Kurumsal Projeler
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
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
                className={`px-4 py-2 rounded-xl text-label-lg transition-colors cursor-pointer ${
                  projectFilter === f.id
                    ? 'bg-primary text-on-primary'
                    : 'bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {visibleProjects.map((project) => (
            <article
              key={project.id}
              className="showcase-card group relative rounded-2xl overflow-hidden bg-dark-surface-container border border-dark-outline-variant hover:border-primary grid grid-cols-1 sm:grid-cols-12"
            >
              <div className="relative sm:col-span-5 h-48 sm:h-auto overflow-hidden">
                <SafeImage
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20" />
                <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-dark-surface/85 border border-primary/35 text-primary text-label-sm font-mono">
                  <BadgeCheck className="w-3.5 h-3.5 card-icon-motion" />
                  {project.badge}
                </span>
              </div>
              <div className="relative sm:col-span-7 p-5 flex flex-col gap-3 justify-between overflow-hidden">
                <SafeImage
                  src={project.image}
                  alt=""
                  className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-20 group-hover:opacity-35 transition-opacity"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/90 via-black/80 to-black/70" />
                <div className="relative z-10">
                  <h3 className="font-headline text-title-md text-dark-on-surface">
                    {project.title}
                  </h3>
                  <p className="mt-1 text-body-sm text-zinc-200/90">{project.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('calculator')}
                  className="relative z-10 inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-dark-surface/85 border border-primary/40 text-dark-on-surface hover:bg-primary hover:text-on-primary text-label-lg transition-colors cursor-pointer"
                >
                  <span>Benzer Proje Teklifi Al</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};
