import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Calculator,
  CarFront,
  Check,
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
  Megaphone,
  MessageCircle,
  Mountain,
  Package,
  Palette,
  Pause,
  Phone,
  Play,
  Printer,
  QrCode,
  Send,
  Shield,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TrabzonGoogleMap } from '../components/TrabzonGoogleMap';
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

  // Hero slider state (driven by siteSettings.heroSlides when configured)
  const activeSlides =
    siteSettings.heroSlides && siteSettings.heroSlides.length > 0
      ? siteSettings.heroSlides
      : HERO_SLIDES;
  const [currentSlide, setCurrentSlide] = useState(0);
  const [prevSlide, setPrevSlide] = useState<number | null>(null);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [manualPaused, setManualPaused] = useState(false);
  const [deckOffset, setDeckOffset] = useState({ x: 0, y: 0 });
  const swipeStartX = React.useRef<number | null>(null);

  const safeSlideIdx = currentSlide % activeSlides.length;
  const isPaused = hoverPaused || manualPaused;

  const goToSlide = (nextIndex: number) => {
    const normalized = ((nextIndex % activeSlides.length) + activeSlides.length) % activeSlides.length;
    if (normalized === safeSlideIdx) return;
    setPrevSlide(safeSlideIdx);
    setCurrentSlide(normalized);
  };

  useEffect(() => {
    if (isPaused || activeSlides.length <= 1) return;
    const timer = window.setTimeout(() => {
      setPrevSlide(safeSlideIdx);
      setCurrentSlide((safeSlideIdx + 1) % activeSlides.length);
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [isPaused, safeSlideIdx, activeSlides.length]);

  const handleHeroKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToSlide(safeSlideIdx + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToSlide(safeSlideIdx - 1);
    }
  };

  const handleHeroPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') {
      swipeStartX.current = e.clientX;
    }
  };

  const handleHeroPointerUp = (e: React.PointerEvent<HTMLElement>) => {
    if (swipeStartX.current === null) return;
    const delta = e.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(delta) > 48) {
      goToSlide(delta < 0 ? safeSlideIdx + 1 : safeSlideIdx - 1);
    }
  };

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setDeckOffset({ x: nx * -14, y: ny * -10 });
  };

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
      {/* B. HERO SECTION — CREATIVE PRINT-PRESS REGISTRATION STAGE SLIDER */}
      <section
        id="hero"
        tabIndex={0}
        onKeyDown={handleHeroKeyDown}
        onPointerDown={handleHeroPointerDown}
        onPointerUp={handleHeroPointerUp}
        onMouseEnter={() => setHoverPaused(true)}
        onMouseLeave={() => {
          setHoverPaused(false);
          setDeckOffset({ x: 0, y: 0 });
        }}
        onMouseMove={handleHeroMouseMove}
        aria-roledescription="carousel"
        aria-label="Trabzon Baskı Merkezi Öne Çıkanlar"
        className="relative overflow-hidden bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant min-h-[560px] md:min-h-[650px] flex items-center outline-none"
      >
        {/* Full-bleed diagonal wipe background slides (85-92% visible) */}
        <div className="absolute inset-0 overflow-hidden">
          {activeSlides.map((slide, idx) => (
            <SafeImage
              key={`${slide.badge}-${idx}`}
              src={slide.src}
              alt={slide.alt}
              className={`hero-slide absolute inset-0 w-full h-full object-cover object-center ${
                idx === safeSlideIdx ? 'is-active' : idx === prevSlide ? 'is-prev' : ''
              }`}
            />
          ))}
        </div>

        {/* Directional deep-navy scrim keeps dark photography vivid (~85-90%) while giving headline razor-sharp contrast */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#00122A]/88 via-[#001836]/56 to-[#00122A]/16" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#00122A]/72 via-transparent to-[#00122A]/24" />

        {/* Subtle print-registration crosshair guides (top-right & bottom-left) */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute top-6 left-6 z-10 w-6 h-6 border-t-2 border-l-2 border-[#0098E5]/80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute top-6 right-6 z-10 w-6 h-6 border-t-2 border-r-2 border-[#F4006B]/80"
        />

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 pt-12 pb-10 md:pt-16 md:pb-12 flex flex-col gap-10">
          {/* Split Asymmetric Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left: Editorial Kinetic Headline Stage */}
            <div className="lg:col-span-7 flex flex-col items-start text-left gap-5">
              {/* Unboxed Editorial Slide Counter + Tagline */}
              <div
                key={`kicker-${safeSlideIdx}`}
                className="hero-text-enter flex flex-wrap items-center gap-x-3 gap-y-1 text-xs md:text-[13px] font-semibold tracking-wide text-white/95 [text-shadow:0_2px_10px_rgba(0,0,0,0.6)]"
              >
                <span className="font-mono font-bold tabular-nums text-[#38BDF8]">
                  {String(safeSlideIdx + 1).padStart(2, '0')} /{' '}
                  {String(activeSlides.length).padStart(2, '0')}
                </span>
                <span aria-hidden="true" className="w-6 h-0.5 bg-gradient-to-r from-[#0098E5] via-[#F4006B] to-[#FCD400]" />
                <span>{activeSlides[safeSlideIdx].badge}</span>
              </div>

              <h1
                key={`headline-${safeSlideIdx}`}
                className="hero-text-enter font-headline text-display-lg-mobile md:text-display-lg text-white max-w-3xl text-balance leading-[1.06] [text-shadow:0_6px_28px_rgba(0,12,28,0.75)]"
              >
                {activeSlides[safeSlideIdx].headline}
              </h1>

              <p
                key={`subtitle-${safeSlideIdx}`}
                className="hero-text-enter-delay-1 font-body text-body-md md:text-body-lg text-slate-100 max-w-xl text-pretty font-medium [text-shadow:0_2px_16px_rgba(0,12,28,0.85)]"
              >
                {activeSlides[safeSlideIdx].subtitle}
              </p>

              <div className="hero-text-enter-delay-2 flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('store')}
                  className="btn-fluid group inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-primary text-on-primary font-body text-label-lg hover:bg-industrial-orange-hover shadow-xl shadow-primary/35 hover:shadow-2xl hover:shadow-primary/45 cursor-pointer"
                >
                  <ShoppingBag className="w-5 h-5 relative z-10 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" />
                  <span className="relative z-10">Online Mağazayı Keşfet</span>
                  <ArrowRight className="w-4 h-4 relative z-10 transition-transform duration-300 group-hover:translate-x-1" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('machines')}
                  className="btn-fluid group inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-white/95 backdrop-blur-xl border border-white/60 text-brand-navy font-body text-label-lg hover:border-primary hover:text-primary shadow-lg cursor-pointer"
                >
                  <Cog className="w-5 h-5 relative z-10 text-primary transition-transform duration-500 group-hover:rotate-90" />
                  <span className="relative z-10">Üretim Parkurumuzu Keşfet</span>
                </button>
              </div>

              {/* Compact Editorial Navigation Rail */}
              <div className="hero-text-enter-delay-2 flex items-center gap-2.5 pt-2">
                <button
                  type="button"
                  aria-label="Önceki Slayt"
                  onClick={() => goToSlide(safeSlideIdx - 1)}
                  className="btn-fluid w-10 h-10 rounded-xl bg-white/92 backdrop-blur-md border border-white/60 text-brand-navy hover:bg-primary hover:border-primary hover:text-white flex items-center justify-center shadow-md cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5 relative z-10" />
                </button>
                <button
                  type="button"
                  aria-label={manualPaused ? 'Slaytı Oynat' : 'Slaytı Duraklat'}
                  onClick={() => setManualPaused((p) => !p)}
                  className="btn-fluid w-10 h-10 rounded-xl bg-white/92 backdrop-blur-md border border-white/60 text-brand-navy hover:border-primary hover:text-primary flex items-center justify-center shadow-md cursor-pointer"
                >
                  {manualPaused ? (
                    <Play className="w-4 h-4 relative z-10" />
                  ) : (
                    <Pause className="w-4 h-4 relative z-10" />
                  )}
                </button>
                <button
                  type="button"
                  aria-label="Sonraki Slayt"
                  onClick={() => goToSlide(safeSlideIdx + 1)}
                  className="btn-fluid w-10 h-10 rounded-xl bg-white/92 backdrop-blur-md border border-white/60 text-brand-navy hover:bg-primary hover:border-primary hover:text-white flex items-center justify-center shadow-md cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5 relative z-10" />
                </button>

                {/* Live CMYK Segmented Progress Indicators */}
                <div
                  className="flex items-center gap-1.5 ml-2"
                  role="tablist"
                  aria-label="Slider Kontrolleri"
                >
                  {activeSlides.map((s, idx) => {
                    const active = idx === safeSlideIdx;
                    return (
                      <button
                        key={`${s.badge}-seg-${idx}`}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-label={`Slayt ${idx + 1}: ${s.headline}`}
                        onClick={() => goToSlide(idx)}
                        className={`relative h-1.5 rounded-full overflow-hidden transition-all duration-300 cursor-pointer ${
                          active
                            ? 'w-12 bg-white/30'
                            : 'w-4 bg-white/45 hover:bg-white/80'
                        }`}
                      >
                        {active && (
                          <span
                            key={`bar-${safeSlideIdx}-${activeSlides.length}`}
                            data-paused={isPaused ? 'true' : 'false'}
                            className="hero-progress-bar absolute inset-0 rounded-full bg-gradient-to-r from-[#0098E5] via-[#F4006B] to-[#FCD400]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Interactive Floating Preview Deck (Desktop) */}
            <div
              className="hidden lg:flex lg:col-span-5 flex-col gap-2.5 items-stretch"
              style={{
                transform: `translate3d(${deckOffset.x}px, ${deckOffset.y}px, 0)`,
                transition: 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {activeSlides.map((slide, idx) => {
                const active = idx === safeSlideIdx;
                return (
                  <button
                    key={`deck-${idx}-${slide.headline}`}
                    type="button"
                    onClick={() => goToSlide(idx)}
                    aria-label={`Slayt ${idx + 1}: ${slide.headline}`}
                    className={`hero-deck-card group relative overflow-hidden rounded-2xl p-2.5 flex items-center gap-3.5 text-left border backdrop-blur-xl cursor-pointer ${
                      active
                        ? 'is-active bg-white/95 dark:bg-brand-navy/92 border-[#0098E5]/70 shadow-2xl shadow-brand-navy/20'
                        : 'bg-white/78 dark:bg-dark-surface-container/70 border-white/60 dark:border-white/10 hover:bg-white/92 dark:hover:bg-dark-surface-container/90 shadow-lg shadow-brand-navy/10'
                    }`}
                  >
                    <div className="relative w-24 h-16 rounded-xl overflow-hidden shrink-0 bg-slate-100 dark:bg-dark-surface">
                      <SafeImage
                        src={slide.src}
                        alt={slide.alt}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <span
                        className={`absolute top-1 left-1 px-1.5 py-0.5 rounded-md font-mono text-[10px] font-bold tabular-nums ${
                          active
                            ? 'bg-[#0098E5] text-white'
                            : 'bg-brand-navy/75 text-white'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 pr-1">
                      <p className="text-[11px] font-medium text-brand-navy/70 dark:text-sky-200/80 truncate">
                        {slide.badge}
                      </p>
                      <p
                        className={`font-headline text-sm font-bold leading-snug line-clamp-2 mt-0.5 transition-colors ${
                          active
                            ? 'text-brand-navy dark:text-white'
                            : 'text-brand-navy/85 dark:text-slate-200 group-hover:text-primary'
                        }`}
                      >
                        {slide.headline}
                      </p>
                    </div>

                    <ArrowRight
                      className={`w-4 h-4 shrink-0 transition-all duration-300 ${
                        active
                          ? 'text-[#0098E5] translate-x-0 opacity-100'
                          : 'text-slate-400 -translate-x-1 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-primary'
                      }`}
                    />

                    {/* Active card bottom CMYK progress line */}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[3px] bg-slate-200/70 dark:bg-white/10"
                      >
                        <span
                          key={`deck-bar-${safeSlideIdx}-${activeSlides.length}`}
                          data-paused={isPaused ? 'true' : 'false'}
                          className="hero-progress-bar block h-full bg-gradient-to-r from-[#0098E5] via-[#F4006B] to-[#FCD400]"
                        />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile / Tablet Compact Preview Filmstrip */}
          <div className="flex lg:hidden items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
            {activeSlides.map((slide, idx) => {
              const active = idx === safeSlideIdx;
              return (
                <button
                  key={`strip-${idx}-${slide.headline}`}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  className={`relative shrink-0 w-44 rounded-xl overflow-hidden border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#0098E5] bg-white/95 dark:bg-brand-navy/95 shadow-lg'
                      : 'border-white/55 bg-white/78 dark:bg-dark-surface-container/75 opacity-85'
                  }`}
                >
                  <div className="relative h-14 w-full overflow-hidden">
                    <SafeImage
                      src={slide.src}
                      alt={slide.alt}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-brand-navy/80 text-white font-mono text-[10px] font-bold tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <p className="p-2 text-[11px] font-bold text-brand-navy dark:text-white truncate">
                    {slide.headline}
                  </p>
                </button>
              );
            })}
          </div>

          {/* 4-Column Trust Strip */}
          <div className="w-full mt-4 pt-8 border-t border-light-outline-variant/80 dark:border-dark-outline-variant grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
            {[
              {
                label: '8+ Endüstriyel Makine Parkuru',
                icon: <Cpu className="w-5 h-5 text-primary shrink-0 card-icon-gear" />,
                image: IMAGES.heroRealFlatbed,
                targetPage: 'machines' as const,
              },
              {
                label: 'Kreatif Reklam & Marka Ajansı',
                icon: <Palette className="w-5 h-5 text-[#F4006B] shrink-0 card-icon-motion" />,
                image: IMAGES.heroRealUvPress,
                targetPage: 'home' as const,
                targetAnchor: 'ajans-hizmetleri',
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
                onClick={() => navigate(item.targetPage, item.targetAnchor)}
                className="showcase-card group relative overflow-hidden rounded-xl bg-white/95 dark:bg-dark-surface-container/90 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary/80 p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <SafeImage
                  src={item.image}
                  alt={item.label}
                  className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.07] dark:opacity-25 group-hover:opacity-15 dark:group-hover:opacity-45 group-hover:scale-110 transition-all duration-500"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/90 via-white/80 to-white/65 dark:from-black/80 dark:via-black/65 dark:to-black/50 transition-colors duration-300" />
                <span className="relative z-10 flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-lg bg-primary/10 dark:bg-dark-surface/80 border border-primary/25 dark:border-primary/35 flex items-center justify-center shrink-0">
                    {item.icon}
                  </span>
                  <span className="text-label-lg text-light-on-surface dark:text-dark-on-surface">{item.label}</span>
                </span>
                <ArrowRight className="relative z-10 w-4 h-4 text-primary shrink-0 opacity-75 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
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
        {/* Prominent section backdrop (~65% visible) */}
        <SafeImage
          src={IMAGES.categoriesBackdrop}
          alt="Dijital baskı ve üretim materyalleri arkaplanı"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-65 dark:opacity-55 saturate-110"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/75 via-white/38 to-white/62 dark:from-dark-surface/72 dark:via-dark-surface/42 dark:to-dark-surface/68" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-mono text-mono-md text-primary font-bold [text-shadow:0_1px_10px_rgba(255,255,255,0.95)] dark:[text-shadow:0_2px_12px_rgba(0,0,0,0.8)]">
                8 ANA ÜRETİM &amp; REKLAM KATEGORİSİ
              </span>
              <h2 className="mt-1 font-headline text-headline-lg-mobile md:text-headline-lg text-brand-navy dark:text-white [text-shadow:0_1px_14px_rgba(255,255,255,0.96)] dark:[text-shadow:0_2px_16px_rgba(0,0,0,0.85)]">
                Ürün ve Üretim Kategorileri
              </h2>
              <p className="mt-2 text-body-md font-medium text-brand-navy/90 dark:text-slate-100 max-w-2xl [text-shadow:0_1px_12px_rgba(255,255,255,0.95)] dark:[text-shadow:0_2px_14px_rgba(0,0,0,0.85)]">
                Tekil kişiye özel tasarımlardan kurumsal kimlik, promosyon ve açık hava reklam
                projelerine kadar tek çatı altında çözüm.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('home', 'hesaplayici')}
              className="group inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/95 dark:bg-dark-surface-container border border-primary/35 text-label-lg text-primary hover:bg-primary hover:text-on-primary transition-colors shrink-0 cursor-pointer shadow-sm"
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
                  className="showcase-card group relative min-h-[268px] rounded-2xl overflow-hidden bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary cursor-pointer text-left"
                >
                  {/* Vibrant card background image */}
                  <SafeImage
                    src={cat.image}
                    alt={cat.title}
                    className="absolute inset-0 w-full h-full object-cover opacity-95 saturate-110 group-hover:scale-110 transition-all duration-500"
                  />
                  {/* Lighter vibrant gradient so photos stay crisp while titles pop */}
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/82 via-brand-navy/28 to-transparent group-hover:from-brand-navy/75 group-hover:via-brand-navy/18 transition-colors duration-300" />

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
                          : 'bg-white/90 dark:bg-dark-surface/75 border-white/60 dark:border-dark-outline-variant text-brand-navy dark:text-dark-on-surface hover:border-primary hover:text-primary'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                    <span className="w-10 h-10 rounded-xl bg-white/92 dark:bg-dark-surface/80 backdrop-blur-md border border-primary/35 text-primary group-hover:bg-primary group-hover:text-on-primary flex items-center justify-center transition-colors duration-300 shadow-lg">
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
                    <h3 className="font-headline text-title-md text-white drop-shadow-sm">
                      {cat.title}
                    </h3>
                    <p className="text-body-sm text-white/90">{cat.subtitle}</p>
                    <span className="inline-flex items-center gap-1 text-label-sm text-sky-300 group-hover:text-sky-200 pt-1 font-semibold">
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

      {/* C2. ADVERTISING AGENCY & CREATIVE SERVICES */}
      <section
        id="ajans-hizmetleri"
        className="relative overflow-hidden bg-white dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant py-16 md:py-20"
      >
        <div className="pointer-events-none absolute inset-0 b2b-grid-bg opacity-45 dark:opacity-20" />
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 font-mono text-mono-md text-[#F4006B] font-bold">
                <Sparkles className="w-4 h-4" />
                REKLAM AJANSI &amp; KREATİF ÇÖZÜMLER
              </span>
              <h2 className="mt-1.5 font-headline text-headline-lg-mobile md:text-headline-lg text-brand-navy dark:text-white">
                Dijital Baskıdan Öte, Tam Hizmet Reklam Ajansı
              </h2>
              <p className="mt-2 text-body-md text-light-on-surface-variant dark:text-slate-300">
                Sadece baskı alan bir matbaa değil; markanızın görsel kimliğini kurgulayan, kampanya
                tasarımını hazırlayan ve saha montajına kadar süreci tek elden yöneten çözüm ortağınız.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('home', 'iletisim-bolumu')}
              className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-navy text-white dark:bg-white dark:text-brand-navy text-label-lg font-semibold hover:bg-[#0098E5] dark:hover:bg-sky-100 transition-colors shrink-0 cursor-pointer shadow-sm"
            >
              <span>Projenizi Konuşalım</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                title: 'Marka & Kurumsal Kimlik',
                desc: 'Logo tasarımı, renk ve tipografi kılavuzu, kartvizit, katalog ve ambalaj konsepti.',
                icon: <Palette className="w-5 h-5" />,
                tone: 'bg-sky-50 border-sky-200 text-[#0098E5] group-hover:bg-[#0098E5] group-hover:text-white',
                accent: 'bg-[#0098E5]',
                tag: 'Tasarım Stüdyosu',
                page: 'corporate' as const,
              },
              {
                title: 'Açık Hava & Tabela',
                desc: 'Işıklı kutu harf, kompozit cephe, totem, yönlendirme ve mağaza kimlik uygulamaları.',
                icon: <Megaphone className="w-5 h-5" />,
                tone: 'bg-pink-50 border-pink-200 text-[#F4006B] group-hover:bg-[#F4006B] group-hover:text-white',
                accent: 'bg-[#F4006B]',
                tag: 'Keşif + Montaj',
                page: 'cat-tabela' as const,
              },
              {
                title: 'Araç & Vitrin Giydirme',
                desc: 'Kurumsal filo kaplama, vitrin folyo, one way vision ve yüksek dayanımlı cephe grafikleri.',
                icon: <CarFront className="w-5 h-5" />,
                tone: 'bg-amber-50 border-amber-200 text-[#9A7400] group-hover:bg-[#FCD400] group-hover:text-[#001C3E]',
                accent: 'bg-[#FCD400]',
                tag: 'Dış Mekan UV',
                page: 'service-uv-baski' as const,
              },
              {
                title: 'Kampanya & Fuar Çözümleri',
                desc: 'Lansman materyalleri, roll-up, fuar standı, promosyon setleri ve dijital kampanya görselleri.',
                icon: <Sparkles className="w-5 h-5" />,
                tone: 'bg-slate-100 border-slate-300 text-[#001C3E] group-hover:bg-[#001C3E] group-hover:text-white',
                accent: 'bg-[#001C3E] dark:bg-sky-300',
                tag: '360° Lansman',
                page: 'cat-promosyon' as const,
              },
            ].map((srv) => (
              <button
                key={srv.title}
                type="button"
                onClick={() => navigate(srv.page)}
                className="showcase-card group relative overflow-hidden rounded-2xl bg-slate-50/70 dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-[#0098E5] p-5 flex flex-col justify-between gap-4 text-left cursor-pointer"
              >
                <div className={`absolute inset-x-0 top-0 h-1 ${srv.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-200`} />
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-colors duration-200 dark:bg-dark-surface dark:border-primary/40 dark:text-primary ${srv.tone}`}>
                      {srv.icon}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-brand-navy/70 dark:text-slate-300">
                      {srv.tag}
                    </span>
                  </div>
                  <h3 className="font-headline text-title-md font-bold text-brand-navy dark:text-white">
                    {srv.title}
                  </h3>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-slate-300 leading-relaxed">
                    {srv.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-label-sm font-bold text-primary pt-1">
                  <span>Hizmeti İncele</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </span>
              </button>
            ))}
          </div>

          {/* 4-Step Agency + Production Workflow Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-light-outline-variant dark:border-dark-outline-variant">
            {[
              { step: '01', title: 'Keşif & Brief', desc: 'Ölçü, hedef kitle ve bütçe analizi.' },
              { step: '02', title: 'Tasarım & Onay', desc: 'Ajans ekibimizden mockup ve renk provası.' },
              { step: '03', title: 'Yerinde Üretim', desc: 'Fasonsuz, 8 endüstriyel hatta hızlı baskı.' },
              { step: '04', title: 'Teslimat & Montaj', desc: '81 ile sigortalı kargo veya saha uygulama.' },
            ].map((item, i) => (
              <div key={item.step} className="flex items-start gap-3.5">
                <span
                  className={`font-mono text-sm font-extrabold px-2.5 py-1 rounded-lg shrink-0 ${
                    i === 0
                      ? 'bg-sky-100 text-[#0098E5] dark:bg-sky-500/20'
                      : i === 1
                        ? 'bg-pink-100 text-[#F4006B] dark:bg-pink-500/20'
                        : i === 2
                          ? 'bg-amber-100 text-[#9A7400] dark:bg-amber-500/20 dark:text-[#FCD400]'
                          : 'bg-brand-navy text-white dark:bg-white dark:text-brand-navy'
                  }`}
                >
                  {item.step}
                </span>
                <div>
                  <h4 className="font-headline text-label-lg font-bold text-brand-navy dark:text-white">
                    {item.title}
                  </h4>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-slate-300 mt-0.5">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* D. PRODUCTION LINES (8-CARD SHOWCASE GRID) */}
      <section
        id="parkur"
        className="relative overflow-hidden bg-light-surface-container-low dark:bg-dark-surface-container-low border-y border-light-outline-variant dark:border-dark-outline-variant py-16 md:py-20"
      >
        {/* Prominent section backdrop (~65% visible) */}
        <SafeImage
          src={IMAGES.parkurBackdrop}
          alt="Endüstriyel dijital baskı ve üretim parkuru arkaplanı"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-65 dark:opacity-55 saturate-110"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/75 via-white/36 to-slate-50/60 dark:from-dark-surface-container-low/75 dark:via-dark-surface-container-low/44 dark:to-dark-surface-container-low/65" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex flex-col gap-10">
            <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-2.5">
              <span className="inline-flex items-center gap-2 font-mono text-mono-md text-primary font-bold [text-shadow:0_1px_12px_rgba(255,255,255,0.98)] dark:[text-shadow:0_2px_12px_rgba(0,0,0,0.85)]">
                <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                8 AKTİF ÜRETİM HATTI
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-brand-navy dark:text-white [text-shadow:0_2px_18px_rgba(255,255,255,0.98),0_0_8px_rgba(255,255,255,0.92)] dark:[text-shadow:0_3px_18px_rgba(0,0,0,0.9)]">
                Üretim Parkurumuz
              </h2>
              <p className="text-body-md font-semibold text-brand-navy/90 dark:text-slate-100 [text-shadow:0_1px_14px_rgba(255,255,255,0.98)] dark:[text-shadow:0_2px_14px_rgba(0,0,0,0.88)]">
                Fason aracılar olmadan, doğrudan kendi tesisimizdeki 8 endüstriyel hat üzerinden
                kesintisiz üretim.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {PRODUCTION_LINES.map((line, idx) => {
                const isGear = line.icon === 'cog';
                const cmykIconStyles = [
                  'bg-sky-50 border-sky-200 text-[#0098E5] group-hover:bg-[#0098E5] group-hover:text-white',
                  'bg-pink-50 border-pink-200 text-[#F4006B] group-hover:bg-[#F4006B] group-hover:text-white',
                  'bg-amber-50 border-amber-200 text-[#9A7400] group-hover:bg-[#FCD400] group-hover:text-[#001C3E]',
                  'bg-slate-100 border-slate-300 text-[#001C3E] group-hover:bg-[#001C3E] group-hover:text-white',
                ];
                const chipTone = cmykIconStyles[idx % cmykIconStyles.length];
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
                    className="showcase-card group relative overflow-hidden h-full rounded-2xl bg-white/95 dark:bg-dark-surface-container/95 border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col justify-between gap-4 hover:border-primary cursor-pointer text-left"
                  >
                    {/* Crisp tinted card background photo (~62% visible) */}
                    <SafeImage
                      src={line.image}
                      alt={line.title}
                      className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-30 dark:opacity-45 group-hover:opacity-45 dark:group-hover:opacity-62 group-hover:scale-110 transition-all duration-500"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/95 via-white/82 to-white/68 dark:from-black/90 dark:via-black/62 dark:to-black/45 transition-colors duration-300" />
                    <div className="absolute inset-x-0 top-0 h-1 cmyk-accent-bar opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />

                    <div className="relative z-10 flex flex-col gap-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className={`w-12 h-12 rounded-xl backdrop-blur-md border flex items-center justify-center transition-colors duration-300 shadow-sm dark:bg-dark-surface/85 dark:border-primary/40 dark:text-primary ${chipTone}`}>
                          <LineIcon
                            icon={line.icon}
                            className={`w-6 h-6 ${isGear ? 'card-icon-gear' : 'card-icon-motion'}`}
                          />
                        </div>
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success/10 dark:bg-dark-surface/80 border border-success/30 dark:border-success/40 text-success text-label-sm font-medium"
                          style={{ animationDelay: `${idx * 100}ms` }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                          Aktif Hat
                        </span>
                      </div>
                      <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                        {line.title}
                      </h3>
                      <p className="text-body-sm text-light-on-surface-variant dark:text-zinc-200/90">{line.description}</p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {line.materials.map((mat) => (
                          <span
                            key={mat}
                            className="px-2 py-0.5 rounded-sm bg-light-surface-container-high dark:bg-dark-surface/80 border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-on-surface dark:text-zinc-100"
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
                      className="relative z-10 pt-3 border-t border-light-outline-variant dark:border-white/15 inline-flex items-center justify-between text-label-lg text-primary hover:text-industrial-orange-hover cursor-pointer"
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
        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-[0_14px_38px_rgba(15,23,42,0.08)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.34)] p-6 md:p-8 flex flex-col gap-6">
          <SafeImage
            src={IMAGES.heroRealUvPress}
            alt=""
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.04] dark:opacity-15"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-sky-50/70 via-white/95 to-white dark:from-dark-surface/92 dark:via-dark-surface-container/90 dark:to-dark-surface/95" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-outline-variant dark:border-dark-outline-variant pb-5">
            <div>
              <span className="font-mono text-mono-md text-primary font-semibold">ANLIK TEKLİF MOTORU</span>
              <h2 className="mt-1 font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Akıllı Fiyat Hesaplayıcı
              </h2>
              <p className="mt-1 text-body-sm text-light-on-surface-variant dark:text-zinc-200/85">
                Baskı tekniği, ölçü ve adedi seçin; toplam m² ve tahmini üretim maliyetini anında
                görün.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('calculator')}
              className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-primary/10 border border-primary/30 text-primary font-mono text-label-sm shrink-0 hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
            >
              <Calculator className="w-4 h-4 card-icon-motion" />
              <span>7/24 OTOMATİK FİYATLANDIRMA</span>
            </button>
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="sm:col-span-3 flex flex-col gap-1.5">
                <span className="text-label-sm text-light-on-surface-variant dark:text-zinc-200/85">Baskı Türü</span>
                <select
                  value={calcOptionIdx}
                  onChange={(e) => setCalcOptionIdx(Number(e.target.value))}
                  className="w-full rounded-xl bg-light-surface-container-low dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  {QUICK_CALC_OPTIONS.map((opt, idx) => (
                    <option key={opt.name} value={idx}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-label-sm text-light-on-surface-variant dark:text-zinc-200/85">Genişlik (cm)</span>
                <input
                  type="number"
                  min={10}
                  max={500}
                  value={calcWidth}
                  onChange={(e) => setCalcWidth(Number(e.target.value) || 10)}
                  className="w-full rounded-xl bg-light-surface-container-low dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3 text-body-md tabular-nums text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-label-sm text-light-on-surface-variant dark:text-zinc-200/85">Yükseklik (cm)</span>
                <input
                  type="number"
                  min={10}
                  max={500}
                  value={calcHeight}
                  onChange={(e) => setCalcHeight(Number(e.target.value) || 10)}
                  className="w-full rounded-xl bg-light-surface-container-low dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3 text-body-md tabular-nums text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-label-sm text-light-on-surface-variant dark:text-zinc-200/85">Adet</span>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={calcQty}
                  onChange={(e) => setCalcQty(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-xl bg-light-surface-container-low dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3 text-body-md tabular-nums text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="showcase-card group sm:col-span-3 relative overflow-hidden flex items-center justify-between rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary px-4 py-3.5 cursor-pointer">
                <SafeImage
                  src={IMAGES.catDigital}
                  alt=""
                  className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.05] dark:opacity-20 group-hover:opacity-10 dark:group-hover:opacity-40 group-hover:scale-110 transition-all duration-500"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/95 via-white/90 to-sky-50/60 dark:from-black/85 dark:via-black/70 dark:to-black/60" />
                <div className="relative z-10 flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-primary/10 dark:bg-dark-surface/85 border border-primary/25 dark:border-primary/35 flex items-center justify-center shrink-0">
                    <Layers className="w-4 h-4 text-primary card-icon-motion" />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-label-lg text-light-on-surface dark:text-dark-on-surface">
                      Laminasyon Koruma Katmanı
                    </span>
                    <span className="text-body-sm text-light-on-surface-variant dark:text-zinc-200/85">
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

            <div className="showcase-card group relative overflow-hidden lg:col-span-4 rounded-xl bg-gradient-to-br from-sky-50 via-white to-slate-50 dark:bg-dark-surface border border-primary/25 dark:border-dark-outline-variant hover:border-primary p-6 flex flex-col justify-between gap-6">
              <SafeImage
                src={IMAGES.heroRealFlatbed}
                alt=""
                className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.04] dark:opacity-20 group-hover:opacity-[0.08] dark:group-hover:opacity-35 group-hover:scale-110 transition-all duration-500"
              />
              <div className="pointer-events-none absolute inset-0 hidden dark:block bg-gradient-to-t from-black/92 via-black/78 to-black/68" />
              <div className="relative z-10 flex flex-col gap-4">
                <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant dark:border-white/15">
                  <span className="text-label-sm text-light-on-surface-variant dark:text-zinc-300">Toplam Üretim Alanı</span>
                  <strong className="font-mono text-title-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {calcArea.toFixed(2)} m²
                  </strong>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-label-sm text-light-on-surface-variant dark:text-zinc-300">Tahmini Üretim Tutarı</span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-headline text-headline-lg text-primary tabular-nums">
                      {calcTotal.toLocaleString('tr-TR')} ₺
                    </span>
                    <span className="text-body-sm text-light-on-surface-variant dark:text-zinc-300">KDV Hariç</span>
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
                className="relative z-10 w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-primary text-on-primary font-body text-label-lg hover:bg-industrial-orange-hover active:scale-95 transition-all duration-150 shadow-lg shadow-primary/25 cursor-pointer"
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
        className="relative overflow-hidden bg-slate-50 dark:bg-dark-surface-container b2b-grid-bg border-y border-light-outline-variant dark:border-dark-outline-variant py-16 md:py-20"
      >
        <SafeImage
          src={IMAGES.parkurBackdrop}
          alt="Kurumsal baskı üretim altyapısı"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-[0.06] dark:opacity-20"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/75 via-transparent to-white/85 dark:from-dark-surface-container/85 dark:via-dark-surface-container/75 dark:to-dark-surface-container/90" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 flex flex-col gap-5">
              <div>
                <span className="font-mono text-mono-md text-primary font-bold">
                  KURUMSAL B2B &amp; AJANS ALTYAPISI
                </span>
                <h2 className="mt-2 font-headline text-headline-lg-mobile md:text-headline-lg text-brand-navy dark:text-white">
                  Markalar ve Bayiler İçin Ölçeklenebilir Üretim
                </h2>
                <p className="mt-3 text-body-md text-light-on-surface-variant dark:text-slate-300 leading-relaxed">
                  Reklam ajansları, zincir mağazalar, kamu kurumları ve bölgesel bayiler için
                  tasarımdan yüksek tirajlı baskıya kadar uçtan uca üretim ortağıyız. Aracısız
                  tesiste sabit renk kalitesi, özel bayi iskontosu ve söz verilen terminle
                  büyümenize eşlik ediyoruz.
                </p>
              </div>

              {/* Compact Corporate Metrics */}
              <div className="grid grid-cols-3 gap-3 py-4 border-y border-light-outline-variant/80 dark:border-dark-outline-variant">
                <div>
                  <div className="font-headline text-headline-md font-extrabold text-[#0098E5] tabular-nums">
                    150+
                  </div>
                  <div className="text-[12px] font-semibold text-light-on-surface-variant dark:text-slate-300">
                    Kurumsal Marka &amp; Ajans
                  </div>
                </div>
                <div>
                  <div className="font-headline text-headline-md font-extrabold text-[#F4006B] tabular-nums">
                    %25&apos;e
                  </div>
                  <div className="text-[12px] font-semibold text-light-on-surface-variant dark:text-slate-300">
                    Varan Bayi İskontosu
                  </div>
                </div>
                <div>
                  <div className="font-headline text-headline-md font-extrabold text-brand-navy dark:text-[#FCD400] tabular-nums">
                    24–48 sa
                  </div>
                  <div className="text-[12px] font-semibold text-light-on-surface-variant dark:text-slate-300">
                    Ekspres Üretim Termini
                  </div>
                </div>
              </div>

              {/* Key B2B Guarantees */}
              <ul className="flex flex-col gap-2 text-body-sm font-medium text-brand-navy/90 dark:text-slate-200">
                {[
                  'Tasarım, baskı ve saha montaj tek elden yönetim',
                  'Sözleşmeli fiyat garantisi ve cari hesap kolaylığı',
                  '81 ile özel korumalı & paletli kurumsal sevkiyat',
                ].map((point) => (
                  <li key={point} className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-success/15 text-success flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('b2b-bayilik')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-on-primary text-label-lg font-semibold hover:bg-industrial-orange-hover transition-all shadow-md shadow-primary/20 cursor-pointer"
                >
                  <Factory className="w-4 h-4" />
                  <span>B2B Bayilik Başvurusu</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('home', 'iletisim-bolumu')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-brand-navy dark:text-white text-label-lg font-semibold hover:border-primary hover:text-primary transition-colors cursor-pointer"
                >
                  <span>Kurumsal Teklif Al</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                {
                  title: 'Bayilik Sistemi',
                  desc: 'Reklam ajansları ve bölgesel bayiler için özel birim fiyatlar ve öncelikli üretim hattı.',
                  tag: 'Özel İskonto',
                  icon: <Store className="w-6 h-6 card-icon-motion" />,
                  tone: 'bg-sky-50 border-sky-200 text-[#0098E5] group-hover:bg-[#0098E5] group-hover:text-white',
                  accent: 'bg-[#0098E5]',
                  image: IMAGES.catSignage,
                  targetPage: 'b2b-bayilik' as const,
                },
                {
                  title: 'Toplu Sipariş',
                  desc: "100'den 50.000 adede kadar kademeli maliyet avantajı ve paletli kurumsal sevkiyat.",
                  tag: '100–50.000 Adet',
                  icon: <Package className="w-6 h-6 card-icon-motion" />,
                  tone: 'bg-pink-50 border-pink-200 text-[#F4006B] group-hover:bg-[#F4006B] group-hover:text-white',
                  accent: 'bg-[#F4006B]',
                  image: IMAGES.catPromo,
                  targetPage: 'b2b-toplu-siparis' as const,
                },
                {
                  title: 'Logo Kütüphanesi',
                  desc: 'Kurumsal renk kodlarınız ve vektörel logolarınız tek tıkla tekrar baskıya hazır.',
                  tag: 'CMYK & Pantone',
                  icon: <FolderKanban className="w-6 h-6 card-icon-motion" />,
                  tone: 'bg-amber-50 border-amber-200 text-[#9A7400] group-hover:bg-[#FCD400] group-hover:text-[#001C3E]',
                  accent: 'bg-[#FCD400]',
                  image: IMAGES.catDigital,
                  targetPage: 'b2b-logo-kutuphanesi' as const,
                },
                {
                  title: 'Baskı Öncesi Dijital Onay',
                  desc: 'Üretim başlamadan önce 3D mockup ve teknik ölçü onayı ile sıfır hata garantisi.',
                  tag: '3D & PDF Onay',
                  icon: <ClipboardCheck className="w-6 h-6 card-icon-motion" />,
                  tone: 'bg-slate-100 border-slate-300 text-[#001C3E] group-hover:bg-[#001C3E] group-hover:text-white',
                  accent: 'bg-[#001C3E] dark:bg-sky-300',
                  image: IMAGES.heroRealFlatbed,
                  targetPage: 'b2b-dijital-onay' as const,
                },
              ].map((card) => (
                <button
                  key={card.title}
                  type="button"
                  onClick={() => navigate(card.targetPage)}
                  className="showcase-card group relative overflow-hidden rounded-2xl bg-white dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary p-6 flex flex-col justify-between gap-4 text-left cursor-pointer"
                >
                  <SafeImage
                    src={card.image}
                    alt={card.title}
                    className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.06] dark:opacity-25 group-hover:opacity-[0.12] dark:group-hover:opacity-45 group-hover:scale-110 transition-all duration-500"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white via-white/95 to-sky-50/50 dark:from-black/85 dark:via-black/70 dark:to-black/55 transition-colors duration-300" />
                  <div className={`absolute inset-x-0 top-0 h-1 ${card.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10`} />
                  <div className="relative z-10 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-colors duration-200 dark:bg-dark-surface/85 dark:border-primary/40 dark:text-primary ${card.tone}`}>
                        {card.icon}
                      </span>
                      <span className="font-mono text-[11px] font-semibold px-2.5 py-1 rounded-md bg-slate-100 dark:bg-dark-surface-container text-brand-navy/80 dark:text-slate-200">
                        {card.tag}
                      </span>
                    </div>
                    <h3 className="font-headline text-title-lg text-brand-navy dark:text-white">
                      {card.title}
                    </h3>
                    <p className="text-body-sm text-light-on-surface-variant dark:text-zinc-200/90 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                  <span className="relative z-10 pt-2 border-t border-light-outline-variant/70 dark:border-white/10 inline-flex items-center justify-between text-label-sm text-primary font-bold">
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
            <span className="font-mono text-mono-md text-primary font-bold">
              AJANS &amp; ÜRETİM PORTFOLYOSU
            </span>
            <h2 className="mt-1 font-headline text-headline-lg-mobile md:text-headline-lg text-brand-navy dark:text-dark-on-surface">
              Tamamlanan Ajans ve Üretim Projeleri
            </h2>
            <p className="mt-2 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Kreatif tasarımdan saha montajına kadar kendi tesisimizden çıkan kurumsal cephe, okul,
              reklam ve promosyon uygulamaları.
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
              className="showcase-card group relative rounded-2xl overflow-hidden bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary grid grid-cols-1 sm:grid-cols-12 cursor-pointer text-left"
            >
              <div className="relative sm:col-span-5 h-48 sm:h-auto overflow-hidden">
                <SafeImage
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover saturate-110 group-hover:scale-110 transition-transform duration-500"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-navy/35 via-transparent to-transparent" />
                <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/92 dark:bg-dark-surface/85 backdrop-blur-md border border-primary/30 text-primary text-label-sm font-mono shadow-sm">
                  <BadgeCheck className="w-3.5 h-3.5 card-icon-motion" />
                  {project.badge}
                </span>
              </div>
              <div className="relative sm:col-span-7 p-5 flex flex-col gap-3 justify-between overflow-hidden bg-white dark:bg-dark-surface-container">
                <SafeImage
                  src={project.image}
                  alt=""
                  className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.04] dark:opacity-20 group-hover:opacity-[0.08] dark:group-hover:opacity-35 group-hover:scale-110 transition-all duration-500"
                />
                <div className="pointer-events-none absolute inset-0 hidden dark:block bg-gradient-to-br from-black/90 via-black/80 to-black/70" />
                <div className="relative z-10">
                  <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {project.title}
                  </h3>
                  <p className="mt-1 text-body-sm text-light-on-surface-variant dark:text-zinc-200/90">{project.description}</p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(project.targetPage);
                  }}
                  className="relative z-10 inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface/85 border border-primary/35 text-primary dark:text-dark-on-surface hover:bg-primary hover:text-on-primary text-label-lg transition-colors duration-150 cursor-pointer"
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
        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-[0_14px_38px_rgba(15,23,42,0.08)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.34)] p-6 md:p-8 flex flex-col gap-8">
          <SafeImage
            src={IMAGES.parkurBackdrop}
            alt=""
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.04] dark:opacity-15"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-sky-50/50 via-white/95 to-slate-50/70 dark:from-dark-surface/94 dark:via-dark-surface-container/90 dark:to-dark-surface/96" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-light-outline-variant dark:border-dark-outline-variant pb-6">
            <div>
              <span className="font-mono text-mono-md text-primary font-bold">
                DİJİTAL BASKI MERKEZİ &amp; REKLAM AJANSI • TRABZON
              </span>
              <h2 className="mt-1 font-headline text-headline-lg-mobile md:text-headline-md text-brand-navy dark:text-dark-on-surface">
                İletişim, Keşif ve Teklif Masası
              </h2>
              <p className="mt-1 text-body-sm text-light-on-surface-variant dark:text-zinc-200/85 max-w-2xl">
                Kurumsal kimlik tasarımı, tabela keşfi, B2B bayilik, toplu promosyon veya özel
                baskı talepleriniz için ekibimize doğrudan ulaşın.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="group inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary/10 border border-primary/30 text-primary hover:bg-primary hover:text-on-primary text-label-sm font-semibold transition-colors shrink-0 cursor-pointer"
            >
              <span>Tam İletişim Sayfası</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 5 Cols: Contact Info Cards */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
              <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface/90 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/25 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-primary" />
                </span>
                <div>
                  <span className="font-mono text-[11px] text-primary font-semibold">MERKEZ ADRES</span>
                  <p className="text-body-sm text-light-on-surface dark:text-dark-on-surface font-medium mt-0.5">
                    {siteSettings.address}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface/90 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/25 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-primary" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-[11px] text-primary font-semibold">TELEFON &amp; CEP</span>
                  <a
                    href={`tel:${cleanTel}`}
                    className="text-body-sm font-mono text-light-on-surface dark:text-dark-on-surface hover:text-primary tabular-nums"
                  >
                    Tel: {siteSettings.phone}
                  </a>
                  <a
                    href={`tel:${cleanMobile}`}
                    className="text-body-sm font-mono text-light-on-surface-variant dark:text-zinc-200/90 hover:text-primary tabular-nums"
                  >
                    Cep: {siteSettings.mobile}
                  </a>
                </div>
              </div>

              <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface/90 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/25 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-primary" />
                </span>
                <div>
                  <span className="font-mono text-[11px] text-primary font-semibold">E-POSTA</span>
                  <a
                    href={`mailto:${siteSettings.email}`}
                    className="block text-body-sm text-light-on-surface dark:text-dark-on-surface hover:text-primary mt-0.5 break-all"
                  >
                    {siteSettings.email}
                  </a>
                </div>
              </div>

              <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface/90 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-success/10 border border-success/30 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 text-success" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-[11px] text-primary font-semibold">WHATSAPP &amp; MESAİ</span>
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-body-sm font-mono text-success hover:underline tabular-nums"
                  >
                    WhatsApp: {siteSettings.whatsapp}
                  </a>
                  <span className="text-body-sm text-light-on-surface-variant dark:text-zinc-300">{siteSettings.workingHours}</span>
                </div>
              </div>
            </div>

            {/* Right 7 Cols: Direct Message & Quote Form */}
            <form
              onSubmit={handleHomeContactSubmit}
              className="lg:col-span-7 rounded-xl bg-light-surface-container-low dark:bg-dark-surface/90 border border-light-outline-variant dark:border-dark-outline-variant p-5 md:p-6 flex flex-col gap-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-label-sm text-light-on-surface-variant dark:text-zinc-200">Ad Soyad / Firma</span>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Örn: Ahmet Yılmaz"
                    className="w-full rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-label-sm text-light-on-surface-variant dark:text-zinc-200">Telefon / WhatsApp</span>
                  <input
                    type="tel"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="05XX XXX XX XX"
                    className="w-full rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-label-sm text-light-on-surface-variant dark:text-zinc-200">Konu</span>
                <select
                  value={contactSubject}
                  onChange={(e) => setContactSubject(e.target.value)}
                  className="w-full rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option>Genel Teklif &amp; Sipariş</option>
                  <option>Marka / Kurumsal Kimlik &amp; Tasarım</option>
                  <option>UV Baskı / Tabela Keşfi</option>
                  <option>Araç / Vitrin &amp; Cephe Giydirme</option>
                  <option>DTF &amp; Tekstil Toplu Baskı</option>
                  <option>Lazer Kesim &amp; Markalama</option>
                  <option>B2B Bayilik Görüşmesi</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-label-sm text-light-on-surface-variant dark:text-zinc-200">Mesajınız</span>
                <textarea
                  rows={3}
                  required
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="İstediğiniz ürün, ölçü, adet ve teslim tarihi hakkında kısaca bilgi verin..."
                  className="w-full rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              {contactSubmittedCode && (
                <div className="flex items-center gap-2 rounded-xl bg-success/10 border border-success/35 px-4 py-3 text-body-sm text-success">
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
                  className="px-5 py-3.5 rounded-xl bg-success/10 border border-success/35 text-success hover:bg-success hover:text-white text-label-lg font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </form>
          </div>

          {/* Embedded Google Maps Location Card */}
          <div className="relative z-10 pt-2">
            <TrabzonGoogleMap heightClassName="h-[320px] md:h-[360px]" />
          </div>
        </div>
      </section>
    </main>
  );
};
