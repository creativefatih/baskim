import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Coffee,
  Cog,
  Cpu,
  Factory,
  FolderKanban,
  Gift,
  GraduationCap,
  Heart,
  Image as ImageIcon,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Mountain,
  Package,
  Phone,
  Printer,
  QrCode,
  Send,
  Shield,
  Shirt,
  ShoppingCart,
  Store,
  Wand2,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CATEGORIES,
  HERO_SLIDES,
  IMAGES,
  PRODUCTION_LINES,
  PROJECTS,
  QUICK_CALC_OPTIONS,
} from '../data/siteData';
import { SafeImage } from '../components/SafeImage';

const CategoryIcon: React.FC<{ icon: string; className?: string }> = ({ icon, className = 'w-5 h-5' }) => {
  switch (icon) {
    case 'gift':
      return <Gift className={className} />;
    case 'shirt':
      return <Shirt className={className} />;
    case 'store':
      return <Store className={className} />;
    case 'box':
      return <Package className={className} />;
    case 'cpu':
      return <Cog className={className} />;
    case 'printer':
      return <Printer className={className} />;
    case 'school':
      return <GraduationCap className={className} />;
    case 'mountain':
      return <Mountain className={className} />;
    default:
      return <Gift className={className} />;
  }
};

const LineIcon: React.FC<{ icon: string; className?: string }> = ({ icon, className = 'w-6 h-6' }) => {
  switch (icon) {
    case 'coffee':
      return <Coffee className={className} />;
    case 'printer':
      return <Printer className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'cog':
      return <Cog className={className} />;
    case 'qr':
      return <QrCode className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'image':
      return <ImageIcon className={className} />;
    case 'shirt':
      return <Shirt className={className} />;
    default:
      return <Layers className={className} />;
  }
};

export const ShowroomPage: React.FC = () => {
  const { navigate, addToCart, favorites, toggleFavorite, saveQuote, siteSettings } = useApp();

  // Hero slider state
  const [currentSlide, setCurrentSlide] = useState(0);
  const [sliderPaused, setSliderPaused] = useState(false);

  useEffect(() => {
    if (sliderPaused) return;
    const timer = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [sliderPaused]);

  // Quick calculator state
  const [calcOptionIdx, setCalcOptionIdx] = useState(0);
  const [calcWidth, setCalcWidth] = useState(120);
  const [calcHeight, setCalcHeight] = useState(80);
  const [calcQty, setCalcQty] = useState(5);
  const [calcLam, setCalcLam] = useState(true);

  const selectedCalcOpt = QUICK_CALC_OPTIONS[calcOptionIdx] || QUICK_CALC_OPTIONS[0];
  const calcArea = (Math.max(10, calcWidth) * Math.max(10, calcHeight) * Math.max(1, calcQty)) / 10000;
  const calcTotal = Math.round(calcArea * (selectedCalcOpt.rate + (calcLam ? 85 : 0)));

  // Project filter state
  const [projectFilter, setProjectFilter] = useState<'all' | 'tabela' | 'okul' | 'promosyon' | 'hediyelik'>('all');
  const visibleProjects =
    projectFilter === 'all'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === projectFilter);

  // Embedded Contact section state
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactSubject, setContactSubject] = useState('Genel Teklif & Sipariş');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmittedCode, setContactSubmittedCode] = useState<string | null>(null);

  const handleHomeContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim()) return;
    const saved = saveQuote({
      firmName: contactName.trim(),
      phone: contactPhone.trim(),
      note: contactMessage.trim(),
      technology: contactSubject,
      summary: 'Anasayfa İletişim Formu',
      total: 0,
    });
    setContactSubmittedCode(saved.code);
    setContactName('');
    setContactPhone('');
    setContactMessage('');
  };

  const cleanTel = siteSettings.phone.replace(/\D/g, '').replace(/^0/, '+90');
  const cleanMobile = siteSettings.mobile.replace(/\D/g, '').replace(/^0/, '+90');
  const cleanWhatsapp = siteSettings.whatsapp.replace(/\D/g, '').replace(/^0/, '90');

  return (
    <main className="flex-1">
      {/* B. HERO SECTION (AUTO-PLAYING PRINT CENTER SLIDER) */}
      <section
        id="hero"
        onMouseEnter={() => setSliderPaused(true)}
        onMouseLeave={() => setSliderPaused(false)}
        className="relative overflow-hidden bg-dark-surface border-b border-dark-outline-variant min-h-[540px] md:min-h-[620px] flex items-center"
      >
        <div className="absolute inset-0">
          {HERO_SLIDES.map((slide, idx) => (
            <SafeImage
              key={slide.badge}
              src={slide.src}
              alt={slide.alt}
              className={`hero-slide absolute inset-0 w-full h-full object-cover object-center brightness-105 contrast-105 ${
                idx === currentSlide ? 'is-active' : ''
              }`}
            />
          ))}
        </div>

        {/* Subtle scrim so creative hero visuals stay cleanly visible at 75% while text pops */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-dark-surface/30 via-transparent to-dark-surface/65" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(10,10,11,0.38)_0%,transparent_70%)]" />

        {/* Prev / Next Controls */}
        <button
          type="button"
          aria-label="Önceki Slayt"
          onClick={() =>
            setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
          }
          className="hidden md:inline-flex absolute left-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-dark-surface-container/65 backdrop-blur-xl border border-dark-on-surface/15 text-dark-on-surface hover:border-primary hover:bg-primary hover:text-on-primary items-center justify-center transition-all shadow-lg cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          type="button"
          aria-label="Sonraki Slayt"
          onClick={() => setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
          className="hidden md:inline-flex absolute right-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-dark-surface-container/65 backdrop-blur-xl border border-dark-on-surface/15 text-dark-on-surface hover:border-primary hover:bg-primary hover:text-on-primary items-center justify-center transition-all shadow-lg cursor-pointer"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24 flex flex-col items-center text-center gap-6">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-dark-surface/75 backdrop-blur-xl border border-dark-on-surface/15 shadow-lg">
            <span className="inline-block w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="font-mono text-label-sm text-dark-on-surface">
              {HERO_SLIDES[currentSlide].badge}
            </span>
          </div>

          <h1
            key={`headline-${currentSlide}`}
            className="font-headline text-display-lg-mobile md:text-display-lg text-dark-on-surface max-w-4xl text-balance drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)] transition-opacity duration-500"
          >
            {HERO_SLIDES[currentSlide].headline}
          </h1>

          <p className="font-body text-body-lg text-dark-on-surface/95 max-w-2xl text-pretty drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]">
            {HERO_SLIDES[currentSlide].subtitle}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => navigate('studio')}
              className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-primary text-on-primary font-body text-label-lg hover:bg-industrial-orange-hover active:scale-95 transition-all duration-150 shadow-xl shadow-primary/30 cursor-pointer"
            >
              <Wand2 className="w-5 h-5" />
              <span>Kendin Tasarla Stüdyosu</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('machines')}
              className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-dark-surface-container/75 backdrop-blur-xl border border-dark-on-surface/20 text-dark-on-surface font-body text-label-lg hover:border-primary transition-colors duration-150 shadow-lg cursor-pointer"
            >
              <Cog className="w-5 h-5" />
              <span>Üretim Parkurumuzu Keşfet</span>
            </button>
          </div>

          {/* Slider Dots Pill */}
          <div
            className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-dark-surface/70 backdrop-blur-xl border border-dark-on-surface/15 mt-1"
            role="tablist"
            aria-label="Slider Kontrolleri"
          >
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.badge}
                type="button"
                aria-label={`Slayt ${idx + 1}`}
                onClick={() => setCurrentSlide(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === currentSlide
                    ? 'w-8 bg-primary'
                    : 'w-2.5 bg-dark-outline-variant hover:bg-primary/60'
                }`}
              />
            ))}
          </div>

          {/* 4-Column Trust Strip */}
          <div className="w-full mt-4 pt-8 border-t border-dark-outline-variant grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
            {[
              {
                label: '8+ Endüstriyel Makine Parkuru',
                icon: <Cpu className="w-5 h-5 text-primary shrink-0 card-icon-gear" />,
                image: IMAGES.heroRealFlatbed,
                targetPage: 'machines' as const,
              },
              {
                label: 'Kendi Bünyemizde Üretim',
                icon: <Factory className="w-5 h-5 text-primary shrink-0 card-icon-motion" />,
                image: IMAGES.heroRealUvPress,
                targetPage: 'corporate' as const,
              },
              {
                label: 'Bireysel & Kurumsal B2B',
                icon: <Building2 className="w-5 h-5 text-primary shrink-0 card-icon-motion" />,
                image: IMAGES.heroRealLaser,
                targetPage: 'b2b-bayilik' as const,
              },
              {
                label: 'Aynı Gün Hızlı Teklif',
                icon: <Zap className="w-5 h-5 text-primary shrink-0 card-icon-motion" />,
                image: IMAGES.parkurBackdrop,
                targetPage: 'calculator' as const,
              },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => navigate(item.targetPage)}
                className="showcase-card group relative overflow-hidden rounded-xl bg-dark-surface-container/90 backdrop-blur-md border border-dark-outline-variant hover:border-primary/80 p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <SafeImage
                  src={item.image}
                  alt={item.label}
                  className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-45 group-hover:scale-110 transition-all duration-500"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/80 via-black/65 to-black/50 group-hover:from-black/70 group-hover:to-black/40 transition-colors duration-300" />
                <span className="relative z-10 flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-lg bg-dark-surface/80 border border-primary/35 flex items-center justify-center shrink-0">
                    {item.icon}
                  </span>
                  <span className="text-label-lg text-dark-on-surface">{item.label}</span>
                </span>
                <ArrowRight className="relative z-10 w-4 h-4 text-primary shrink-0 opacity-70 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* C. PRODUCT CATEGORIES */}
      <section
        id="kategoriler"
        className="relative overflow-hidden border-b border-light-outline-variant dark:border-dark-outline-variant py-16 md:py-20"
      >
        {/* Topic-relevant faded section backdrop */}
        <SafeImage
          src={IMAGES.categoriesBackdrop}
          alt="Dijital baskı ve üretim materyalleri arkaplanı"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-35 dark:opacity-45"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-light-surface/75 via-light-surface/55 to-light-surface/80 dark:from-dark-surface/75 dark:via-dark-surface/50 dark:to-dark-surface/80" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-mono text-mono-md text-primary">8 ANA ÜRETİM KATEGORİSİ</span>
              <h2 className="mt-1 font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                Ürün ve Üretim Kategorileri
              </h2>
              <p className="mt-2 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-2xl">
                Tekil kişiye özel tasarımlardan kurumsal promosyon ve dış mekan tabela projelerine
                kadar sade ve hızlı çözüm.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('home', 'hesaplayici')}
              className="group inline-flex items-center gap-1.5 text-label-lg text-primary hover:text-industrial-orange-hover shrink-0 cursor-pointer"
            >
              <span>Özel Ölçü Hesapla</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {CATEGORIES.map((cat, idx) => {
              const isFav = favorites.includes(cat.id);
              const isGear = cat.icon === 'cpu';
              return (
                <div
                  key={cat.id}
                  onClick={() => navigate(cat.targetPage, cat.targetAnchor)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(cat.targetPage, cat.targetAnchor);
                    }
                  }}
                  className="showcase-card group relative min-h-[260px] rounded-2xl overflow-hidden bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary cursor-pointer text-left"
                >
                  {/* Faded card background image */}
                  <SafeImage
                    src={cat.image}
                    alt={cat.title}
                    className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-65 group-hover:scale-110 transition-all duration-500"
                  />
                  {/* Soft dark card gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/25 group-hover:from-black/80 group-hover:via-black/35 group-hover:to-black/15 transition-colors duration-300" />

                  {cat.featured && (
                    <div className="absolute top-3.5 left-3.5 z-10">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary text-on-primary text-label-sm font-bold shadow-md">
                        <BadgeCheck className="w-3.5 h-3.5" />
                        Trabzon Özel
                      </span>
                    </div>
                  )}

                  <div className="absolute top-3.5 right-3.5 z-10 flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(cat.id);
                      }}
                      className={`w-9 h-9 rounded-xl backdrop-blur-md border flex items-center justify-center transition-colors cursor-pointer ${
                        isFav
                          ? 'bg-primary border-primary text-on-primary'
                          : 'bg-dark-surface/75 border-dark-outline-variant text-dark-on-surface hover:border-primary hover:text-primary'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                    <span className="w-10 h-10 rounded-xl bg-dark-surface/80 backdrop-blur-md border border-primary/40 text-primary group-hover:bg-primary group-hover:text-on-primary flex items-center justify-center transition-colors duration-300 shadow-lg">
                      <CategoryIcon
                        icon={cat.icon}
                        className={`w-5 h-5 ${isGear ? 'card-icon-gear' : 'card-icon-motion'}`}
                      />
                    </span>
                  </div>

                  <div
                    className="relative z-10 h-full p-5 flex flex-col justify-end gap-1.5"
                    style={{ animationDelay: `${idx * 120}ms` }}
                  >
                    <h3 className="font-headline text-title-md text-dark-on-surface drop-shadow-sm">
                      {cat.title}
                    </h3>
                    <p className="text-body-sm text-zinc-200/90">{cat.subtitle}</p>
                    <span className="inline-flex items-center gap-1 text-label-sm text-primary pt-1 font-semibold">
                      <span>İncele</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* D. PRODUCTION LINES (8-CARD SHOWCASE GRID) */}
      <section
        id="parkur"
        className="relative overflow-hidden bg-light-surface-container-low dark:bg-dark-surface-container-low border-y border-light-outline-variant dark:border-dark-outline-variant py-16 md:py-20"
      >
        {/* Topic-relevant faded section backdrop */}
        <SafeImage
          src={IMAGES.parkurBackdrop}
          alt="Endüstriyel dijital baskı ve üretim parkuru arkaplanı"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-30 dark:opacity-45"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-light-surface-container-low/78 via-light-surface-container-low/58 to-light-surface-container-low/80 dark:from-dark-surface-container-low/75 dark:via-dark-surface-container-low/52 dark:to-dark-surface-container-low/78" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex flex-col gap-10">
            <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-3">
              <span className="inline-flex items-center gap-2 font-mono text-mono-md text-primary">
                <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                8 AKTİF ÜRETİM HATTI
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                Üretim Parkurumuz
              </h2>
              <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Fason aracılar olmadan, doğrudan kendi tesisimizdeki 8 endüstriyel hat üzerinden
                kesintisiz üretim.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {PRODUCTION_LINES.map((line, idx) => {
                const isGear = line.icon === 'cog';
                return (
                  <article
                    key={line.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => navigate(line.targetPage)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        navigate(line.targetPage);
                      }
                    }}
                    className="showcase-card group relative overflow-hidden h-full rounded-2xl bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col justify-between gap-4 hover:border-primary cursor-pointer text-left"
                  >
                    {/* Faded card background photo */}
                    <SafeImage
                      src={line.image}
                      alt={line.title}
                      className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-35 group-hover:opacity-55 group-hover:scale-110 transition-all duration-500"
                    />
                    {/* Soft dark card gradient */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/45 group-hover:from-black/82 group-hover:via-black/50 group-hover:to-black/32 transition-colors duration-300" />
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/0 via-primary to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />

                    <div className="relative z-10 flex flex-col gap-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="w-12 h-12 rounded-xl bg-dark-surface/80 backdrop-blur-md border border-primary/40 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-colors duration-300 shadow-lg">
                          <LineIcon
                            icon={line.icon}
                            className={`w-6 h-6 ${isGear ? 'card-icon-gear' : 'card-icon-motion'}`}
                          />
                        </div>
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-dark-surface/80 border border-success/40 text-success text-label-sm font-medium"
                          style={{ animationDelay: `${idx * 100}ms` }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                          Aktif Hat
                        </span>
                      </div>
                      <h3 className="font-headline text-title-lg text-dark-on-surface drop-shadow-sm">
                        {line.title}
                      </h3>
                      <p className="text-body-sm text-zinc-200/90">{line.description}</p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {line.materials.map((mat) => (
                          <span
                            key={mat}
                            className="px-2 py-0.5 rounded-sm bg-dark-surface/80 border border-dark-outline-variant text-label-sm text-zinc-100"
                          >
                            {mat}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(line.targetPage);
                      }}
                      className="relative z-10 pt-3 border-t border-white/15 inline-flex items-center justify-between text-label-lg text-primary hover:text-industrial-orange-hover cursor-pointer"
                    >
                      <span>Teknik Detay &amp; İlgili Ürünler</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1.5" />
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* E. QUICK SMART PRICE CALCULATOR */}
      <section id="hesaplayici" className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 pt-16 pb-8">
        <div className="relative overflow-hidden rounded-2xl bg-dark-surface-container border border-dark-outline-variant shadow-[0_14px_34px_rgba(0,0,0,0.34)] p-6 md:p-8 flex flex-col gap-6">
          <SafeImage
            src={IMAGES.heroRealUvPress}
            alt=""
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-15"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-dark-surface/92 via-dark-surface-container/90 to-dark-surface/95" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-dark-outline-variant pb-5">
            <div>
              <span className="font-mono text-mono-md text-primary">ANLIK TEKLİF MOTORU</span>
              <h2 className="mt-1 font-headline text-headline-md text-dark-on-surface">
                Akıllı Fiyat Hesaplayıcı
              </h2>
              <p className="mt-1 text-body-sm text-zinc-200/85">
                Baskı tekniği, ölçü ve adedi seçin; toplam m² ve tahmini üretim maliyetini anında
                görün.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('calculator')}
              className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-primary/15 border border-primary/35 text-primary font-mono text-label-sm shrink-0 hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
            >
              <Calculator className="w-4 h-4 card-icon-motion" />
              <span>7/24 OTOMATİK FİYATLANDIRMA</span>
            </button>
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="sm:col-span-3 flex flex-col gap-1.5">
                <span className="text-label-sm text-zinc-200/85">Baskı Türü</span>
                <select
                  value={calcOptionIdx}
                  onChange={(e) => setCalcOptionIdx(Number(e.target.value))}
                  className="w-full rounded-xl bg-dark-surface border border-dark-outline-variant px-4 py-3 text-body-md text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  {QUICK_CALC_OPTIONS.map((opt, idx) => (
                    <option key={opt.name} value={idx}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-label-sm text-zinc-200/85">Genişlik (cm)</span>
                <input
                  type="number"
                  min={10}
                  max={500}
                  value={calcWidth}
                  onChange={(e) => setCalcWidth(Number(e.target.value) || 10)}
                  className="w-full rounded-xl bg-dark-surface border border-dark-outline-variant px-4 py-3 text-body-md tabular-nums text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-label-sm text-zinc-200/85">Yükseklik (cm)</span>
                <input
                  type="number"
                  min={10}
                  max={500}
                  value={calcHeight}
                  onChange={(e) => setCalcHeight(Number(e.target.value) || 10)}
                  className="w-full rounded-xl bg-dark-surface border border-dark-outline-variant px-4 py-3 text-body-md tabular-nums text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-label-sm text-zinc-200/85">Adet</span>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={calcQty}
                  onChange={(e) => setCalcQty(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-xl bg-dark-surface border border-dark-outline-variant px-4 py-3 text-body-md tabular-nums text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="showcase-card group sm:col-span-3 relative overflow-hidden flex items-center justify-between rounded-xl bg-dark-surface-container border border-dark-outline-variant hover:border-primary px-4 py-3.5 cursor-pointer">
                <SafeImage
                  src={IMAGES.catDigital}
                  alt=""
                  className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-20 group-hover:opacity-40 group-hover:scale-110 transition-all duration-500"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/70 to-black/60" />
                <div className="relative z-10 flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-dark-surface/85 border border-primary/35 flex items-center justify-center shrink-0">
                    <Layers className="w-4 h-4 text-primary card-icon-motion" />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-label-lg text-dark-on-surface">
                      Laminasyon Koruma Katmanı
                    </span>
                    <span className="text-body-sm text-zinc-200/85">
                      +85 ₺/m² UV ve çizilme koruması
                    </span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={calcLam}
                  onChange={(e) => setCalcLam(e.target.checked)}
                  className="relative z-10 w-5 h-5 rounded-sm accent-primary cursor-pointer"
                />
              </label>
            </div>

            <div className="showcase-card group relative overflow-hidden lg:col-span-4 rounded-xl bg-dark-surface border border-dark-outline-variant hover:border-primary p-6 flex flex-col justify-between gap-6">
              <SafeImage
                src={IMAGES.heroRealFlatbed}
                alt=""
                className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-20 group-hover:opacity-35 group-hover:scale-110 transition-all duration-500"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/92 via-black/78 to-black/68" />
              <div className="relative z-10 flex flex-col gap-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/15">
                  <span className="text-label-sm text-zinc-300">Toplam Üretim Alanı</span>
                  <strong className="font-mono text-title-md text-dark-on-surface tabular-nums">
                    {calcArea.toFixed(2)} m²
                  </strong>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-label-sm text-zinc-300">Tahmini Üretim Tutarı</span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-headline text-headline-lg text-primary tabular-nums">
                      {calcTotal.toLocaleString('tr-TR')} ₺
                    </span>
                    <span className="text-body-sm text-zinc-300">KDV Hariç</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  addToCart(
                    selectedCalcOpt.name,
                    `${calcWidth}x${calcHeight} cm • ${calcQty} Adet${calcLam ? ' • Laminasyonlu' : ''}`,
                    calcTotal
                  )
                }
                className="relative z-10 w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-primary text-on-primary font-body text-label-lg hover:bg-industrial-orange-hover active:scale-95 transition-all duration-150 shadow-md shadow-primary/20 cursor-pointer"
              >
                <ShoppingCart className="w-5 h-5 card-icon-motion" />
                <span>Hesaplamayı Sepete Ekle</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* F. CORPORATE B2B INFRASTRUCTURE */}
      <section
        id="kurumsal"
        className="relative overflow-hidden bg-dark-surface-container b2b-grid-bg border-y border-dark-outline-variant py-16 md:py-20"
      >
        <SafeImage
          src={IMAGES.parkurBackdrop}
          alt="Kurumsal baskı üretim altyapısı"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-20"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-dark-surface-container/85 via-dark-surface-container/75 to-dark-surface-container/90" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4">
              <span className="font-mono text-mono-md text-primary">KURUMSAL B2B ALTYAPISI</span>
              <h2 className="mt-2 font-headline text-headline-lg-mobile md:text-headline-lg text-dark-on-surface">
                Markalar ve Bayiler İçin Ölçeklenebilir Üretim
              </h2>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                {
                  title: 'Bayilik Sistemi',
                  desc: 'Reklam ajansları ve bölgesel bayiler için özel birim fiyatlar ve öncelikli hat.',
                  icon: <Store className="w-6 h-6 text-primary card-icon-motion" />,
                  image: IMAGES.catSignage,
                  targetPage: 'b2b-bayilik' as const,
                },
                {
                  title: 'Toplu Sipariş',
                  desc: "100'den 50.000 adede kadar kademeli maliyet avantajı ve paletli sevkiyat.",
                  icon: <Package className="w-6 h-6 text-primary card-icon-motion" />,
                  image: IMAGES.catPromo,
                  targetPage: 'b2b-toplu-siparis' as const,
                },
                {
                  title: 'Logo Kütüphanesi',
                  desc: 'Kurumsal renk kodlarınız ve vektörel logolarınız tek tıkla tekrar baskıya hazır.',
                  icon: <FolderKanban className="w-6 h-6 text-primary card-icon-motion" />,
                  image: IMAGES.catDigital,
                  targetPage: 'b2b-logo-kutuphanesi' as const,
                },
                {
                  title: 'Baskı Öncesi Dijital Onay',
                  desc: 'Üretim başlamadan önce 3D mockup ve teknik ölçü onayı ile sıfır hata garantisi.',
                  icon: <ClipboardCheck className="w-6 h-6 text-primary card-icon-motion" />,
                  image: IMAGES.heroRealFlatbed,
                  targetPage: 'b2b-dijital-onay' as const,
                },
              ].map((card) => (
                <button
                  key={card.title}
                  type="button"
                  onClick={() => navigate(card.targetPage)}
                  className="showcase-card group relative overflow-hidden rounded-2xl bg-dark-surface border border-dark-outline-variant hover:border-primary p-6 flex flex-col justify-between gap-3 text-left cursor-pointer"
                >
                  <SafeImage
                    src={card.image}
                    alt={card.title}
                    className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-45 group-hover:scale-110 transition-all duration-500"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/85 via-black/70 to-black/55 group-hover:from-black/75 group-hover:to-black/45 transition-colors duration-300" />
                  <div className="relative z-10 flex flex-col gap-3">
                    <span className="w-12 h-12 rounded-xl bg-dark-surface/85 backdrop-blur-md border border-primary/35 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
                      {card.icon}
                    </span>
                    <h3 className="font-headline text-title-lg text-dark-on-surface">
                      {card.title}
                    </h3>
                    <p className="text-body-sm text-zinc-200/90">{card.desc}</p>
                  </div>
                  <span className="relative z-10 pt-2 inline-flex items-center gap-1.5 text-label-sm text-primary font-semibold">
                    <span>Detaylı İncele</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1.5" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* COMPLETED PROJECTS */}
      <section
        id="projeler"
        className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-20"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Tamamlanan Projelerimiz
            </h2>
            <p className="mt-2 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Gerçek üretim hatlarımızdan çıkan kurumsal cephe, okul ve promosyon uygulamaları.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
                    : 'bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-primary'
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
              role="button"
              tabIndex={0}
              onClick={() => navigate(project.targetPage)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate(project.targetPage);
                }
              }}
              className="showcase-card group relative rounded-2xl overflow-hidden bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary grid grid-cols-1 sm:grid-cols-12 cursor-pointer text-left"
            >
              <div className="relative sm:col-span-5 h-48 sm:h-auto overflow-hidden">
                <SafeImage
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20" />
                <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-dark-surface/85 backdrop-blur-md border border-primary/35 text-primary text-label-sm font-mono">
                  <BadgeCheck className="w-3.5 h-3.5 card-icon-motion" />
                  {project.badge}
                </span>
              </div>
              <div className="relative sm:col-span-7 p-5 flex flex-col gap-3 justify-between overflow-hidden">
                <SafeImage
                  src={project.image}
                  alt=""
                  className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-20 group-hover:opacity-35 group-hover:scale-110 transition-all duration-500"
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
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(project.targetPage);
                  }}
                  className="relative z-10 inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-dark-surface/85 border border-primary/40 text-dark-on-surface hover:bg-primary hover:text-on-primary text-label-lg transition-colors duration-150 cursor-pointer"
                >
                  <span>Proje Detayını İncele</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* G. EMBEDDED CONTACT SECTION */}
      <section id="iletisim-bolumu" className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 pb-20">
        <div className="relative overflow-hidden rounded-2xl bg-dark-surface-container border border-dark-outline-variant shadow-[0_14px_34px_rgba(0,0,0,0.34)] p-6 md:p-8 flex flex-col gap-8">
          <SafeImage
            src={IMAGES.parkurBackdrop}
            alt=""
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-15"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-dark-surface/94 via-dark-surface-container/90 to-dark-surface/96" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-dark-outline-variant pb-6">
            <div>
              <span className="font-mono text-mono-md text-primary">
                TRABZON MERKEZ ATÖLYE &amp; HIZLI TEKLİF
              </span>
              <h2 className="mt-1 font-headline text-headline-lg-mobile md:text-headline-md text-dark-on-surface">
                İletişim ve Teklif Masası
              </h2>
              <p className="mt-1 text-body-sm text-zinc-200/85 max-w-2xl">
                Proje keşfi, B2B bayilik, toplu promosyon veya özel baskı talepleriniz için
                ekibimize doğrudan ulaşın.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="group inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary/15 border border-primary/35 text-primary hover:bg-primary hover:text-on-primary text-label-sm font-semibold transition-colors shrink-0 cursor-pointer"
            >
              <span>Tam İletişim Sayfası</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 5 Cols: Contact Info Cards */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
              <div className="rounded-xl bg-dark-surface/90 border border-dark-outline-variant p-4 flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/35 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-primary" />
                </span>
                <div>
                  <span className="font-mono text-[11px] text-primary">MERKEZ ADRES</span>
                  <p className="text-body-sm text-dark-on-surface font-medium mt-0.5">
                    {siteSettings.address}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-dark-surface/90 border border-dark-outline-variant p-4 flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/35 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-primary" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-[11px] text-primary">TELEFON &amp; CEP</span>
                  <a
                    href={`tel:${cleanTel}`}
                    className="text-body-sm font-mono text-dark-on-surface hover:text-primary tabular-nums"
                  >
                    Tel: {siteSettings.phone}
                  </a>
                  <a
                    href={`tel:${cleanMobile}`}
                    className="text-body-sm font-mono text-zinc-200/90 hover:text-primary tabular-nums"
                  >
                    Cep: {siteSettings.mobile}
                  </a>
                </div>
              </div>

              <div className="rounded-xl bg-dark-surface/90 border border-dark-outline-variant p-4 flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/35 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-primary" />
                </span>
                <div>
                  <span className="font-mono text-[11px] text-primary">E-POSTA</span>
                  <a
                    href={`mailto:${siteSettings.email}`}
                    className="block text-body-sm text-dark-on-surface hover:text-primary mt-0.5 break-all"
                  >
                    {siteSettings.email}
                  </a>
                </div>
              </div>

              <div className="rounded-xl bg-dark-surface/90 border border-dark-outline-variant p-4 flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-success/15 border border-success/40 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 text-success" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-[11px] text-primary">WHATSAPP &amp; MESAİ</span>
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-body-sm font-mono text-success hover:underline tabular-nums"
                  >
                    WhatsApp: {siteSettings.whatsapp}
                  </a>
                  <span className="text-body-sm text-zinc-300">{siteSettings.workingHours}</span>
                </div>
              </div>
            </div>

            {/* Right 7 Cols: Direct Message & Quote Form */}
            <form
              onSubmit={handleHomeContactSubmit}
              className="lg:col-span-7 rounded-xl bg-dark-surface/90 border border-dark-outline-variant p-5 md:p-6 flex flex-col gap-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-label-sm text-zinc-200">Ad Soyad / Firma</span>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Örn: Ahmet Yılmaz"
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
                    placeholder="05XX XXX XX XX"
                    className="w-full rounded-xl bg-dark-surface-container border border-dark-outline-variant px-4 py-3 text-body-md text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-label-sm text-zinc-200">Konu</span>
                <select
                  value={contactSubject}
                  onChange={(e) => setContactSubject(e.target.value)}
                  className="w-full rounded-xl bg-dark-surface-container border border-dark-outline-variant px-4 py-3 text-body-md text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option>Genel Teklif &amp; Sipariş</option>
                  <option>UV Baskı / Tabela Keşfi</option>
                  <option>DTF &amp; Tekstil Toplu Baskı</option>
                  <option>Lazer Kesim &amp; Markalama</option>
                  <option>B2B Bayilik Görüşmesi</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-label-sm text-zinc-200">Mesajınız</span>
                <textarea
                  rows={3}
                  required
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="İstediğiniz ürün, ölçü, adet ve teslim tarihi hakkında kısaca bilgi verin..."
                  className="w-full rounded-xl bg-dark-surface-container border border-dark-outline-variant px-4 py-3 text-body-md text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              {contactSubmittedCode && (
                <div className="flex items-center gap-2 rounded-xl bg-success/15 border border-success/40 px-4 py-3 text-body-sm text-success">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Talebiniz {contactSubmittedCode} koduyla kaydedildi. En kısa sürede dönüş
                    yapılacaktır.
                  </span>
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="submit"
                  className="flex-1 min-w-[200px] py-3.5 rounded-xl bg-primary text-on-primary text-label-lg font-semibold hover:bg-industrial-orange-hover inline-flex items-center justify-center gap-2 shadow-lg shadow-primary/25 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Mesajı Gönder</span>
                </button>
                <a
                  href={`https://wa.me/${cleanWhatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3.5 rounded-xl bg-success/15 border border-success/40 text-success hover:bg-success hover:text-black text-label-lg font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
};
