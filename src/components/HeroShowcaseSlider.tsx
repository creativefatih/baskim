import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CatalogProductRecord, HERO_SLIDES, PageId } from '../data/siteData';
import { SafeImage } from './SafeImage';

export interface HeroSlideItem {
  src: string;
  alt: string;
  badge: string;
  headline: string;
  subtitle: string;
}

interface HeroShowcaseSliderProps {
  slides?: HeroSlideItem[];
  products?: CatalogProductRecord[];
  onNavigate: (page: PageId, anchorId?: string) => void;
  onAddToCart?: (
    title: string,
    subtitle: string,
    price: number,
    options?: {
      productId?: string;
      variantLabel?: string;
      image?: string;
      qty?: number;
      openDrawer?: boolean;
    }
  ) => void;
}

type PreviewMode = 'slides' | 'product';
type TonePreset = 'natural' | 'vivid' | 'warm' | 'cool';
type StageMood = 'studio' | 'warm' | 'cmyk';

const SLIDE_TARGETS: {
  page: PageId;
  label: string;
  shortLabel: string;
  secondaryPage: PageId;
  secondaryLabel: string;
  ribbonObjectPos: string;
}[] = [
  {
    page: 'store',
    label: 'Online Mağazayı Keşfet',
    shortLabel: 'CMYK & UV',
    secondaryPage: 'machines',
    secondaryLabel: 'Üretim Parkuru',
    ribbonObjectPos: 'object-[22%_center]',
  },
  {
    page: 'machines',
    label: 'Makine Parkurunu Gör',
    shortLabel: 'Flatbed UV',
    secondaryPage: 'calculator',
    secondaryLabel: 'Hızlı Fiyat Hesapla',
    ribbonObjectPos: 'object-[50%_center]',
  },
  {
    page: 'service-lazer-kesim',
    label: 'Lazer & CNC Çözümleri',
    shortLabel: 'Lazer Kesim',
    secondaryPage: 'machines',
    secondaryLabel: 'Üretim Parkuru',
    ribbonObjectPos: 'object-[55%_center]',
  },
  {
    page: 'store',
    label: '360° Promosyon Koleksiyonu',
    shortLabel: 'Promosyon',
    secondaryPage: 'studio',
    secondaryLabel: 'Kendin Tasarla',
    ribbonObjectPos: 'object-[72%_center]',
  },
];

const CATEGORY_LABELS: Record<string, string> = {
  all: 'Tümü',
  hediyelik: 'Hediyelik',
  promosyon: 'Promosyon',
  tekstil: 'Tekstil',
  tabela: 'Tabela',
  matbaa: 'Matbaa',
  lazer: 'Lazer',
  okul: 'Okul',
  trabzon: 'Trabzon',
};

const TONE_PRESETS: { id: TonePreset; label: string; filter: string }[] = [
  { id: 'natural', label: 'Doğal', filter: 'saturate(1.1) contrast(1.03)' },
  { id: 'vivid', label: 'Canlı', filter: 'saturate(1.32) contrast(1.1)' },
  { id: 'warm', label: 'Sıcak', filter: 'saturate(1.15) sepia(0.16) contrast(1.05)' },
  { id: 'cool', label: 'Soğuk', filter: 'saturate(1.08) hue-rotate(-10deg) contrast(1.08)' },
];

const SPEED_OPTIONS: { ms: number; label: string }[] = [
  { ms: 4000, label: '4 sn' },
  { ms: 6200, label: '6 sn' },
  { ms: 9000, label: '9 sn' },
];

const STAGE_MOODS: { id: StageMood; label: string; glowA: string; glowB: string }[] = [
  { id: 'studio', label: 'Stüdyo', glowA: 'rgba(0,152,229,0.22)', glowB: 'rgba(56,189,248,0.08)' },
  { id: 'warm', label: 'Sıcak', glowA: 'rgba(245,158,11,0.22)', glowB: 'rgba(217,119,6,0.1)' },
  { id: 'cmyk', label: 'CMYK', glowA: 'rgba(244,0,107,0.2)', glowB: 'rgba(0,152,229,0.22)' },
];

const QTY_TIERS: { qty: number; label: string; discountPct: number }[] = [
  { qty: 1, label: '1', discountPct: 0 },
  { qty: 10, label: '10', discountPct: 8 },
  { qty: 50, label: '50+', discountPct: 16 },
];

function getShortRibbonLabel(slide: HeroSlideItem, idx: number): string {
  if (SLIDE_TARGETS[idx]?.shortLabel) return SLIDE_TARGETS[idx].shortLabel;
  const words = (slide.headline || slide.badge || `Slayt ${idx + 1}`).trim().split(/\s+/);
  return words.slice(0, 2).join(' ');
}

function formatPriceTL(val: number): string {
  return `${Math.round(val).toLocaleString('tr-TR')} ₺`;
}

export const HeroShowcaseSlider: React.FC<HeroShowcaseSliderProps> = ({
  slides,
  products = [],
  onNavigate,
  onAddToCart,
}) => {
  const activeSlides = slides && slides.length > 0 ? slides : HERO_SLIDES;
  const activeProducts = useMemo(
    () => products.filter((p) => p.active !== false).slice(0, 12),
    [products]
  );

  // Slide & live preview state
  const [previewMode, setPreviewMode] = useState<PreviewMode>('slides');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [hoverPaused, setHoverPaused] = useState(false);
  const [manualPaused, setManualPaused] = useState(false);
  const [intervalMs, setIntervalMs] = useState<number>(6200);
  const [zoomPct, setZoomPct] = useState<number>(100);
  const [scrimPct, setScrimPct] = useState<number>(72);
  const [tone, setTone] = useState<TonePreset>('natural');
  const [stageMood, setStageMood] = useState<StageMood>('studio');
  const [selectedQty, setSelectedQty] = useState<number>(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0, rx: 0, ry: 0, gx: 50, gy: 35 });
  const swipeStartX = useRef<number | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const safeIdx = currentIdx % activeSlides.length;
  const isPaused = hoverPaused || manualPaused || previewMode === 'product';
  const activeSlide = activeSlides[safeIdx];
  const activeTarget = SLIDE_TARGETS[safeIdx % SLIDE_TARGETS.length] || {
    page: 'store' as PageId,
    label: 'Online Mağazayı Keşfet',
    secondaryPage: 'machines' as PageId,
    secondaryLabel: 'Üretim Parkuru',
    ribbonObjectPos: 'object-center',
  };

  // Category chips derived dynamically from real products
  const categoryTabs = useMemo(() => {
    const seen = new Set<string>();
    activeProducts.forEach((p) => {
      if (p.category) seen.add(p.category);
    });
    const list = ['all', ...Array.from(seen).filter((c) => CATEGORY_LABELS[c])];
    return list.slice(0, 6);
  }, [activeProducts]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'all') return activeProducts;
    return activeProducts.filter((p) => p.category === selectedCategory);
  }, [activeProducts, selectedCategory]);

  const activeProduct = useMemo(() => {
    if (!activeProducts.length) return null;
    if (selectedProductId) {
      const exact = activeProducts.find((p) => p.id === selectedProductId);
      if (exact) return exact;
    }
    return filteredProducts[0] || activeProducts[0];
  }, [activeProducts, filteredProducts, selectedProductId]);

  const activeToneObj = TONE_PRESETS.find((t) => t.id === tone) || TONE_PRESETS[0];
  const activeMoodObj = STAGE_MOODS.find((m) => m.id === stageMood) || STAGE_MOODS[0];
  const activeTierObj = QTY_TIERS.find((t) => t.qty === selectedQty) || QTY_TIERS[0];
  const activeUnitPrice = activeProduct
    ? Math.round(activeProduct.price * (1 - activeTierObj.discountPct / 100))
    : 0;
  const activeZoomScale = zoomPct / 100;
  const scrimAlpha = Math.max(0.2, Math.min(0.92, scrimPct / 100));

  const goTo = (next: number) => {
    const normalized = ((next % activeSlides.length) + activeSlides.length) % activeSlides.length;
    setPreviewMode('slides');
    setCurrentIdx(normalized);
  };

  const handleSelectProduct = (product: CatalogProductRecord) => {
    setSelectedProductId(product.id);
    setSelectedQty(1);
    setPreviewMode('product');
  };

  const handleResetView = () => {
    setZoomPct(100);
    setScrimPct(72);
    setTone('natural');
    setStageMood('studio');
    setSelectedQty(1);
    setIntervalMs(6200);
    setManualPaused(false);
  };

  useEffect(() => {
    if (isPaused || activeSlides.length <= 1) return;
    const timer = window.setTimeout(() => {
      setCurrentIdx((prev) => (prev + 1) % activeSlides.length);
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [isPaused, safeIdx, activeSlides.length, intervalMs]);

  useEffect(() => {
    if (!panelOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPanelOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [panelOpen]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    document.addEventListener('keydown', onEsc);
    return () => document.removeEventListener('keydown', onEsc);
  }, [lightboxOpen]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (previewMode === 'product' && filteredProducts.length > 0 && activeProduct) {
        const cur = filteredProducts.findIndex((p) => p.id === activeProduct.id);
        const next = filteredProducts[(cur + 1) % filteredProducts.length];
        setSelectedProductId(next.id);
      } else {
        goTo(safeIdx + 1);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (previewMode === 'product' && filteredProducts.length > 0 && activeProduct) {
        const cur = filteredProducts.findIndex((p) => p.id === activeProduct.id);
        const prev = filteredProducts[(cur - 1 + filteredProducts.length) % filteredProducts.length];
        setSelectedProductId(prev.id);
      } else {
        goTo(safeIdx - 1);
      }
    } else if (e.key === ' ') {
      const target = e.target as HTMLElement;
      if (
        target.tagName !== 'BUTTON' &&
        target.tagName !== 'A' &&
        target.tagName !== 'INPUT'
      ) {
        e.preventDefault();
        setManualPaused((p) => !p);
      }
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') swipeStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    if (swipeStartX.current === null) return;
    const delta = e.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(delta) > 44) {
      if (previewMode === 'product' && filteredProducts.length > 0 && activeProduct) {
        const cur = filteredProducts.findIndex((p) => p.id === activeProduct.id);
        const nextIdx =
          delta < 0
            ? (cur + 1) % filteredProducts.length
            : (cur - 1 + filteredProducts.length) % filteredProducts.length;
        setSelectedProductId(filteredProducts[nextIdx].id);
      } else {
        goTo(delta < 0 ? safeIdx + 1 : safeIdx - 1);
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    const nx = px - 0.5;
    const ny = py - 0.5;
    setTilt({
      x: nx * -12,
      y: ny * -8,
      rx: ny * -5,
      ry: nx * 6,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  const scrollStrip = (dir: -1 | 1) => {
    stripRef.current?.scrollBy({ left: dir * 280, behavior: 'smooth' });
  };

  const stepProduct = (dir: -1 | 1) => {
    if (!filteredProducts.length) return;
    const cur = activeProduct
      ? filteredProducts.findIndex((p) => p.id === activeProduct.id)
      : 0;
    const nextIdx = (cur + dir + filteredProducts.length) % filteredProducts.length;
    setSelectedProductId(filteredProducts[nextIdx].id);
    setSelectedQty(1);
    setPreviewMode('product');
  };

  const handleAddActiveProduct = () => {
    if (!activeProduct || !onAddToCart) return;
    const tierNote =
      activeTierObj.discountPct > 0
        ? ` · ${activeTierObj.qty} ad. (%${activeTierObj.discountPct} iskonto)`
        : '';
    onAddToCart(
      activeProduct.title,
      `${activeProduct.tech}${tierNote}`,
      activeUnitPrice,
      {
        productId: activeProduct.id,
        image: activeProduct.image,
        qty: selectedQty,
        openDrawer: true,
      }
    );
  };

  return (
    <section
      id="hero"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => {
        setHoverPaused(false);
        setTilt({ x: 0, y: 0, rx: 0, ry: 0, gx: 50, gy: 35 });
      }}
      onMouseMove={handleMouseMove}
      aria-roledescription="carousel"
      aria-label="Trabzon Baskı Merkezi Görsel Vitrin"
      className="relative bg-[#050C17] border-b border-light-outline-variant/40 dark:border-dark-outline-variant outline-none select-none overflow-hidden"
    >
      {/* DESKTOP: Interactive Visual Exhibition Accordion Blades */}
      <div className="hidden lg:flex w-full max-w-[1680px] mx-auto px-4 xl:px-6 pt-4 pb-3 gap-3 h-[clamp(520px,64vh,640px)]">
        {activeSlides.map((slide, idx) => {
          const isActiveSlide = idx === safeIdx;
          const isShowingProduct = isActiveSlide && previewMode === 'product' && Boolean(activeProduct);
          const shortTitle = getShortRibbonLabel(slide, idx);
          const slideAction = SLIDE_TARGETS[idx % SLIDE_TARGETS.length];

          const displayImage = isShowingProduct && activeProduct ? activeProduct.image : slide.src;
          const displayAlt = isShowingProduct && activeProduct ? activeProduct.title : slide.alt;

          return (
            <div
              key={`blade-${idx}-${slide.src}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} / ${activeSlides.length}: ${
                isShowingProduct && activeProduct ? activeProduct.title : slide.headline
              }`}
              onClick={() => {
                if (!isActiveSlide) goTo(idx);
              }}
              style={{
                flexGrow: isShowingProduct ? 9.2 : isActiveSlide ? 7.2 : 1,
                flexBasis: 0,
              }}
              className={`hero-gallery-blade group relative min-w-[74px] h-full rounded-[24px] overflow-hidden border ${
                isActiveSlide
                  ? 'border-white/20 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.8)] cursor-default bg-[#060E1C]'
                  : 'border-white/10 hover:border-white/35 cursor-pointer'
              }`}
            >
              {/* DESKTOP: SPLIT STUDIO SHOWCASE FOR LIVE PRODUCT PREVIEW */}
              {isShowingProduct && activeProduct ? (
                <div className="relative w-full h-full flex flex-col bg-[#060E1C]">
                  {/* Soft ambient color glow behind the studio canvas (driven by mood preset) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden transition-all duration-700"
                  >
                    <SafeImage
                      src={activeProduct.image}
                      alt=""
                      className="w-full h-full object-cover scale-125 blur-3xl opacity-30 saturate-150 transition-all duration-700"
                    />
                    <div
                      className="absolute inset-0 transition-all duration-700"
                      style={{
                        background: `linear-gradient(120deg, rgba(6,14,28,${Math.min(
                          0.97,
                          scrimAlpha + 0.22
                        ).toFixed(2)}) 0%, rgba(7,16,32,${Math.min(
                          0.9,
                          scrimAlpha + 0.06
                        ).toFixed(2)}) 50%, rgba(6,14,28,0.62) 100%)`,
                      }}
                    />
                    <div
                      className="absolute -right-24 -top-24 w-[28rem] h-[28rem] rounded-full blur-3xl transition-colors duration-700"
                      style={{ backgroundColor: activeMoodObj.glowA }}
                    />
                    <div
                      className="absolute left-1/3 -bottom-24 w-[22rem] h-[22rem] rounded-full blur-3xl transition-colors duration-700"
                      style={{ backgroundColor: activeMoodObj.glowB }}
                    />
                  </div>

                  {/* Top editorial registration bar */}
                  <div className="pointer-events-none relative z-20 px-7 xl:px-9 pt-5 flex items-center justify-between gap-3">
                    <span className="font-mono text-xs font-semibold tracking-wider tabular-nums text-white">
                      {`ÜRÜN · ${String(
                        Math.max(
                          1,
                          filteredProducts.findIndex((p) => p.id === activeProduct.id) + 1
                        )
                      ).padStart(2, '0')} / ${String(filteredProducts.length).padStart(2, '0')}`}
                    </span>
                    <span className="font-mono text-[11px] font-medium text-sky-200/90 tracking-wide truncate max-w-[65%]">
                      {`${CATEGORY_LABELS[activeProduct.category] || activeProduct.category} · ${
                        activeProduct.tech
                      }`}
                    </span>
                  </div>

                  {/* Split Content: Left Editorial Copy / Right Real Studio Product Stage */}
                  <div className="relative z-10 flex-1 grid grid-cols-12 gap-6 xl:gap-8 items-center px-7 xl:px-9 py-5 min-h-0">
                    {/* Left Column: Product Details, Pricing & Actions */}
                    <div
                      key={`prod-copy-${activeProduct.id}`}
                      className="col-span-5 xl:col-span-5 hero-text-enter flex flex-col justify-between h-full py-2 min-w-0"
                    >
                      <div className="flex flex-col items-start gap-3 my-auto">
                        {activeProduct.badge && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#0098E5]/20 border border-[#0098E5]/35 font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                            {activeProduct.badge}
                          </span>
                        )}

                        <h1 className="font-headline text-[clamp(1.75rem,2.6vw,2.75rem)] font-extrabold text-white leading-[1.08] tracking-[-0.03em] text-balance [text-shadow:0_6px_22px_rgba(0,0,0,0.45)]">
                          {activeProduct.title}
                        </h1>

                        <p className="font-body text-sm xl:text-[15px] text-slate-200/90 leading-relaxed text-pretty line-clamp-3">
                          {activeProduct.subtitle}
                        </p>

                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 pt-1 font-mono tabular-nums">
                          <span className="text-2xl xl:text-[28px] font-bold text-[#38BDF8] transition-all">
                            {formatPriceTL(activeUnitPrice)}
                          </span>
                          <span className="text-xs text-slate-300">
                            / {activeProduct.unit} · B2B: {formatPriceTL(activeProduct.b2bPrice)}
                          </span>
                          {activeTierObj.discountPct > 0 && (
                            <span className="text-[11px] font-semibold text-emerald-300">
                              Toplam: {formatPriceTL(activeUnitPrice * selectedQty)}
                            </span>
                          )}
                        </div>

                        {/* Interactive Quantity / Bulk Discount Tier Preview */}
                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                            Adet:
                          </span>
                          <div className="inline-flex items-center p-0.5 rounded-lg bg-white/[0.06] border border-white/10">
                            {QTY_TIERS.map((tier) => {
                              const isTierActive = selectedQty === tier.qty;
                              return (
                                <button
                                  key={tier.qty}
                                  type="button"
                                  aria-pressed={isTierActive}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedQty(tier.qty);
                                  }}
                                  className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                                    isTierActive
                                      ? 'bg-[#0098E5] text-white shadow-sm'
                                      : 'text-slate-300 hover:text-white'
                                  }`}
                                >
                                  {tier.label}
                                  {tier.discountPct > 0 ? ` (-%${tier.discountPct})` : ''}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-[11px] font-medium text-slate-300/90">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              activeProduct.stockStatus === 'out_of_stock'
                                ? 'bg-rose-400'
                                : activeProduct.stockStatus === 'low_stock'
                                  ? 'bg-amber-400'
                                  : 'bg-emerald-400'
                            }`}
                          />
                          <span>
                            {activeProduct.stockStatus === 'out_of_stock'
                              ? 'Ön Sipariş / Özel Üretim'
                              : activeProduct.stockStatus === 'low_stock'
                                ? 'Sınırlı Stok · Hızlı Üretim'
                                : 'Stokta Mevcut · Aynı Gün Hazırlık'}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 pt-4">
                        <div className="flex flex-wrap items-center gap-2.5">
                          {onAddToCart && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddActiveProduct();
                              }}
                              className="btn-fluid inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-industrial-orange-hover text-on-primary text-sm font-semibold shadow-xl shadow-black/40 cursor-pointer whitespace-nowrap shrink-0"
                            >
                              <ShoppingCart className="w-4 h-4 relative z-10" />
                              <span className="relative z-10">Sepete Ekle</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigate(activeProduct.targetPage || 'store');
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <span>
                              {activeProduct.targetPage === 'studio'
                                ? 'Kendin Tasarla'
                                : 'Ürünü İncele'}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 opacity-85" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-3 pt-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewMode('slides');
                            }}
                            className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Layers className="w-3.5 h-3.5" />
                            <span>Slaytlara Dön</span>
                          </button>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label="Önceki Ürün"
                              onClick={(e) => {
                                e.stopPropagation();
                                stepProduct(-1);
                              }}
                              className="w-9 h-9 rounded-lg bg-white/[0.08] hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              aria-label="Sonraki Ürün"
                              onClick={(e) => {
                                e.stopPropagation();
                                stepProduct(1);
                              }}
                              className="w-9 h-9 rounded-lg bg-white/[0.08] hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Interactive 3D Tilt Real Product Studio Stage + Mood & Zoom */}
                    <div className="col-span-7 xl:col-span-7 flex flex-col items-center justify-center gap-2.5 h-full min-h-0 hero-3d-perspective">
                      <div
                        key={`stage-wrap-${activeProduct.id}`}
                        className="hero-product-stage-enter hero-3d-stage relative w-full flex-1 max-h-[420px] xl:max-h-[455px] aspect-[4/3] rounded-[22px] overflow-hidden border border-white/20 bg-[#0C1829] shadow-[0_36px_80px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10 cursor-zoom-in group/stage"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLightboxOpen(true);
                        }}
                        style={{
                          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(
                            2
                          )}deg) translate3d(${(tilt.x * 0.45).toFixed(1)}px, ${(
                            tilt.y * 0.45
                          ).toFixed(1)}px, 0)`,
                        }}
                      >
                        <SafeImage
                          key={`stage-prod-${activeProduct.id}-${activeProduct.image}`}
                          src={activeProduct.image}
                          alt={activeProduct.title}
                          style={{
                            transform: `scale(${activeZoomScale.toFixed(3)})`,
                            filter: activeToneObj.filter,
                            transition: 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1), filter 260ms ease',
                          }}
                          className="w-full h-full object-cover object-center"
                        />
                        {/* Interactive cursor-tracked optical specular sheen */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 opacity-0 group-hover/stage:opacity-100 transition-opacity duration-300"
                          style={{
                            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.2) 0%, transparent 45%)`,
                          }}
                        />
                        {/* Top-right expand lightbox button */}
                        <button
                          type="button"
                          aria-label="Görseli Büyüt"
                          onClick={(e) => {
                            e.stopPropagation();
                            setLightboxOpen(true);
                          }}
                          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-xl bg-black/50 hover:bg-black/75 backdrop-blur-md border border-white/20 text-white flex items-center justify-center opacity-85 group-hover/stage:opacity-100 transition-all cursor-pointer"
                        >
                          <Maximize2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Minimal Studio Lighting Mood Bar directly under the frame */}
                      <div className="flex items-center justify-between w-full max-w-[610px] px-1">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                          Stüdyo Işığı
                        </span>
                        <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-white/[0.06] border border-white/10">
                          {STAGE_MOODS.map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              aria-pressed={stageMood === m.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setStageMood(m.id);
                              }}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                stageMood === m.id
                                  ? 'bg-white/20 text-white'
                                  : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              {m.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {/* Full-bleed studio artwork for exhibition slides */}
                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={
                      isActiveSlide
                        ? {
                            transform: `translate3d(${tilt.x}px, ${tilt.y}px, 0) scale(${(
                              activeZoomScale * 1.04
                            ).toFixed(3)})`,
                            transition: 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)',
                            filter: activeToneObj.filter,
                          }
                        : undefined
                    }
                  >
                    <SafeImage
                      key={`img-${idx}-${displayImage}`}
                      src={displayImage}
                      alt={displayAlt}
                      className={`w-full h-full object-cover transition-all duration-[750ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isActiveSlide
                          ? `object-center brightness-105 ${isPaused ? '' : 'hero-blade-kenburns'}`
                          : `${slideAction.ribbonObjectPos} scale-110 brightness-[0.68] saturate-[1.05] group-hover:brightness-[0.92] group-hover:scale-105`
                      }`}
                    />
                    {isActiveSlide && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                        style={{
                          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(0,152,229,0.14) 0%, transparent 48%)`,
                        }}
                      />
                    )}
                  </div>

                  {/* Clean edge-only scrims driven live by contrast slider */}
                  {isActiveSlide ? (
                    <>
                      <div
                        className="pointer-events-none absolute inset-x-0 top-0 h-24"
                        style={{
                          background: `linear-gradient(to bottom, rgba(3,10,20,${(
                            scrimAlpha * 0.9
                          ).toFixed(2)}), transparent)`,
                        }}
                      />
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background: `linear-gradient(to top, rgba(3,10,20,${Math.min(
                            0.96,
                            scrimAlpha + 0.18
                          ).toFixed(2)}) 0%, rgba(3,10,20,${(scrimAlpha * 0.32).toFixed(
                            2
                          )}) 48%, transparent 100%)`,
                        }}
                      />
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background: `linear-gradient(to right, rgba(3,10,20,${(
                            scrimAlpha * 0.85
                          ).toFixed(2)}), rgba(3,10,20,${(scrimAlpha * 0.16).toFixed(
                            2
                          )}) 52%, transparent 100%)`,
                        }}
                      />
                    </>
                  ) : (
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030A14]/88 via-[#030A14]/12 to-[#030A14]/42" />
                  )}

                  {/* Subtle Top Registration Index (unboxed editorial typography) */}
                  <div className="pointer-events-none absolute top-5 left-5 right-5 z-10 flex items-center justify-between gap-3">
                    <span
                      className={`font-mono text-xs font-semibold tracking-wider tabular-nums transition-colors ${
                        isActiveSlide ? 'text-white' : 'text-white/80 group-hover:text-white'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {isActiveSlide && (
                      <span className="font-mono text-[11px] font-medium text-white/80 tracking-wide truncate max-w-[65%]">
                        {slide.badge}
                      </span>
                    )}
                  </div>

                  {/* ACTIVE PANEL: Bottom Editorial Story OR INACTIVE RIBBON */}
                  {isActiveSlide ? (
                    <div className="absolute inset-x-0 bottom-0 z-10 p-7 xl:p-9 flex flex-col gap-4">
                      <div
                        key={`copy-${safeIdx}`}
                        className="hero-text-enter flex flex-col items-start gap-2.5 max-w-2xl"
                      >
                        <h1 className="font-headline text-[clamp(2.15rem,3.4vw,3.55rem)] font-extrabold text-white leading-[1.04] tracking-[-0.03em] text-balance [text-shadow:0_8px_28px_rgba(0,0,0,0.65)]">
                          {slide.headline}
                        </h1>
                        <p className="font-body text-[15px] xl:text-base text-slate-200/95 leading-relaxed max-w-xl text-pretty [text-shadow:0_2px_14px_rgba(0,0,0,0.75)]">
                          {slide.subtitle}
                        </p>
                      </div>

                      <div
                        key={`actions-${safeIdx}`}
                        className="hero-text-enter-delay-1 flex flex-wrap items-center justify-between gap-4 pt-1"
                      >
                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigate(slideAction.page);
                            }}
                            className="btn-fluid group/cta inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-primary hover:bg-industrial-orange-hover text-on-primary text-sm font-semibold shadow-xl shadow-black/40 cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <ShoppingBag className="w-4 h-4 relative z-10 transition-transform duration-300 group-hover/cta:-rotate-6" />
                            <span className="relative z-10">{slideAction.label}</span>
                            <ArrowRight className="w-4 h-4 relative z-10 transition-transform duration-300 group-hover/cta:translate-x-1" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigate(slideAction.secondaryPage);
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <span>{slideAction.secondaryLabel}</span>
                            <ArrowRight className="w-3.5 h-3.5 opacity-80" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            aria-label="Önceki Slayt"
                            onClick={(e) => {
                              e.stopPropagation();
                              goTo(safeIdx - 1);
                            }}
                            className="w-10 h-10 rounded-xl bg-black/35 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label={manualPaused ? 'Slaytı Oynat' : 'Slaytı Duraklat'}
                            onClick={(e) => {
                              e.stopPropagation();
                              setManualPaused((p) => !p);
                            }}
                            className="w-10 h-10 rounded-xl bg-black/35 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                          >
                            {manualPaused ? (
                              <Play className="w-3.5 h-3.5" />
                            ) : (
                              <Pause className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            aria-label="Sonraki Slayt"
                            onClick={(e) => {
                              e.stopPropagation();
                              goTo(safeIdx + 1);
                            }}
                            className="w-10 h-10 rounded-xl bg-black/35 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* INACTIVE RIBBON: Vertical Gallery Title */
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        goTo(idx);
                      }}
                      aria-label={`Slayt ${idx + 1}: ${slide.headline}`}
                      className="absolute inset-0 z-10 flex flex-col items-center justify-end pb-7 px-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-[-2px]"
                    >
                      <span className="hero-ribbon-label font-headline text-sm font-semibold tracking-wide text-white/90 group-hover:text-white whitespace-nowrap transition-transform duration-300 group-hover:-translate-y-1">
                        {shortTitle}
                      </span>
                    </button>
                  )}
                </>
              )}

              {/* Active Bottom Progress Sweep Line */}
              {isActiveSlide && previewMode === 'slides' && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/15 z-20"
                >
                  <div
                    key={`prog-${safeIdx}-${activeSlides.length}-${intervalMs}`}
                    data-paused={isPaused ? 'true' : 'false'}
                    className="hero-progress-bar h-full w-full bg-gradient-to-r from-[#0098E5] via-[#F4006B] to-[#FCD400]"
                    style={{ animationDuration: `${intervalMs}ms` }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* MOBILE & TABLET: Clean Studio Product Stage or Full-Bleed Exhibition Slide */}
      <div className="flex lg:hidden flex-col">
        {previewMode === 'product' && activeProduct ? (
          <div className="bg-[#060E1C] flex flex-col">
            <div className="px-4 pt-4">
              <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-white/15 bg-[#0C1829] shadow-2xl">
                <SafeImage
                  key={`mob-prod-${activeProduct.id}-${activeProduct.image}`}
                  src={activeProduct.image}
                  alt={activeProduct.title}
                  style={{
                    transform: `scale(${activeZoomScale})`,
                    filter: activeToneObj.filter,
                    transition: 'transform 350ms cubic-bezier(0.16, 1, 0.3, 1), filter 250ms ease',
                  }}
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-md bg-black/55 backdrop-blur-md border border-white/15 font-mono text-[11px] font-semibold text-white tabular-nums">
                    {`ÜRÜN · ${String(
                      Math.max(
                        1,
                        filteredProducts.findIndex((p) => p.id === activeProduct.id) + 1
                      )
                    ).padStart(2, '0')} / ${String(filteredProducts.length).padStart(2, '0')}`}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label="Önceki Ürün"
                      onClick={() => stepProduct(-1)}
                      className="w-9 h-9 rounded-lg bg-black/55 backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Sonraki Ürün"
                      onClick={() => stepProduct(1)}
                      className="w-9 h-9 rounded-lg bg-black/55 backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 flex flex-col gap-2.5">
              <p className="font-mono text-[11px] font-medium text-sky-300 tracking-wide truncate">
                {CATEGORY_LABELS[activeProduct.category] || activeProduct.category} ·{' '}
                {activeProduct.tech}
              </p>
              <h1 className="font-headline text-[1.6rem] sm:text-3xl font-extrabold text-white leading-[1.12] tracking-[-0.025em] text-balance">
                {activeProduct.title}
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed line-clamp-2">
                {activeProduct.subtitle}
              </p>
              <div className="flex flex-wrap items-baseline gap-x-3 font-mono tabular-nums pt-0.5">
                <span className="text-xl font-bold text-[#38BDF8]">
                  {formatPriceTL(activeProduct.price)}
                </span>
                <span className="text-[11px] text-slate-400">
                  / {activeProduct.unit} · B2B: {formatPriceTL(activeProduct.b2bPrice)}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                {onAddToCart && (
                  <button
                    type="button"
                    onClick={handleAddActiveProduct}
                    className="btn-fluid inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-semibold shadow-lg cursor-pointer whitespace-nowrap"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Sepete Ekle</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate(activeProduct.targetPage || 'store')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white text-xs sm:text-sm font-medium cursor-pointer whitespace-nowrap"
                >
                  <span>
                    {activeProduct.targetPage === 'studio' ? 'Kendin Tasarla' : 'Ürünü İncele'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('slides')}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 text-slate-300 hover:text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Slaytlara Dön</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative w-full aspect-[4/5] sm:aspect-[16/10] max-h-[540px] overflow-hidden">
            {activeSlides.map((slide, idx) => (
              <SafeImage
                key={`mob-${idx}-${slide.src}`}
                src={slide.src}
                alt={slide.alt}
                style={
                  idx === safeIdx
                    ? {
                        transform: `scale(${activeZoomScale})`,
                        filter: activeToneObj.filter,
                      }
                    : undefined
                }
                className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  idx === safeIdx
                    ? 'opacity-100 z-[2]'
                    : 'opacity-0 scale-105 z-[1] pointer-events-none'
                }`}
              />
            ))}

            {/* Scrim */}
            <div
              className="pointer-events-none absolute inset-0 z-[3]"
              style={{
                background: `linear-gradient(to top, rgba(3,10,20,${Math.min(
                  0.96,
                  scrimAlpha + 0.2
                ).toFixed(2)}) 0%, rgba(3,10,20,${(scrimAlpha * 0.38).toFixed(
                  2
                )}) 52%, rgba(3,10,20,0.2) 100%)`,
              }}
            />

            {/* Top minimal counter */}
            <div className="absolute top-4 inset-x-4 z-10 flex items-center justify-between text-xs font-mono text-white/90 tabular-nums">
              <span className="font-semibold">
                {`${String(safeIdx + 1).padStart(2, '0')} / ${String(
                  activeSlides.length
                ).padStart(2, '0')}`}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Önceki Slayt"
                  onClick={() => goTo(safeIdx - 1)}
                  className="w-9 h-9 rounded-lg bg-black/40 backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Sonraki Slayt"
                  onClick={() => goTo(safeIdx + 1)}
                  className="w-9 h-9 rounded-lg bg-black/40 backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Bottom editorial content */}
            <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-7 flex flex-col gap-3">
              <p className="font-mono text-[11px] font-medium text-sky-300 tracking-wide truncate">
                {activeSlide.badge}
              </p>
              <h1 className="font-headline text-[1.75rem] sm:text-4xl font-extrabold text-white leading-[1.1] tracking-[-0.025em] pr-2 text-balance [text-shadow:0_6px_22px_rgba(0,0,0,0.75)]">
                {activeSlide.headline}
              </h1>
              <p className="text-sm text-slate-200/95 leading-relaxed line-clamp-2 sm:line-clamp-3">
                {activeSlide.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate(activeTarget.page)}
                  className="btn-fluid inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-semibold shadow-lg cursor-pointer whitespace-nowrap"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{activeTarget.label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(activeTarget.secondaryPage)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/12 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-medium cursor-pointer whitespace-nowrap"
                >
                  <span>{activeTarget.secondaryLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Bottom progress sweep */}
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-white/15 z-20">
              <div
                key={`mob-prog-${safeIdx}-${activeSlides.length}-${intervalMs}`}
                data-paused={isPaused ? 'true' : 'false'}
                className="hero-progress-bar h-full w-full bg-gradient-to-r from-[#0098E5] via-[#F4006B] to-[#FCD400]"
                style={{ animationDuration: `${intervalMs}ms` }}
              />
            </div>
          </div>
        )}

        {/* Visual-First Slide Thumbnail Strip (Mobile) */}
        <div className="bg-[#050C17] px-4 pt-3 pb-2 grid grid-cols-4 gap-2">
          {activeSlides.map((slide, idx) => {
            const active = previewMode === 'slides' && idx === safeIdx;
            return (
              <button
                key={`mob-thumb-${idx}-${slide.src}`}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={`Slayt ${idx + 1}: ${slide.headline}`}
                className={`group relative aspect-[16/10] rounded-lg overflow-hidden border transition-all cursor-pointer ${
                  active
                    ? 'border-[#0098E5] ring-2 ring-[#0098E5]/40 opacity-100'
                    : 'border-white/15 opacity-60 hover:opacity-90'
                }`}
              >
                <SafeImage
                  src={slide.src}
                  alt={slide.alt}
                  className="w-full h-full object-cover"
                />
                <span className="sr-only">{slide.headline}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* INTEGRATED INTERACTIVE LIVE PRODUCT PREVIEW & SLIDER CONTROL PANEL */}
      {activeProducts.length > 0 && (
        <div className="relative bg-[#071120] border-t border-white/10">
          <div className="w-full max-w-[1680px] mx-auto px-4 xl:px-6 py-3 flex flex-col gap-3">
            {/* Top Row: Mode Switch + Category Filters + Speed & Appearance Popover */}
            <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5">
              {/* Mode Toggle */}
              <div
                role="group"
                aria-label="Vitrin Görünüm Modu"
                className="order-1 inline-flex items-center p-0.5 rounded-lg bg-white/[0.06] border border-white/10 shrink-0"
              >
                <button
                  type="button"
                  aria-pressed={previewMode === 'slides'}
                  onClick={() => setPreviewMode('slides')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    previewMode === 'slides'
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Görsel Vitrin
                </button>
                <button
                  type="button"
                  aria-pressed={previewMode === 'product'}
                  onClick={() => {
                    if (!selectedProductId && activeProducts[0]) {
                      setSelectedProductId(activeProducts[0].id);
                    }
                    setPreviewMode('product');
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    previewMode === 'product'
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Ürün Önizleme
                </button>
              </div>

              <span aria-hidden="true" className="hidden lg:inline-block lg:order-2 h-4 w-px bg-white/15 shrink-0" />

              {/* Interactive Category Tabs */}
              <div className="order-3 lg:order-2 w-full lg:w-auto lg:flex-1 flex items-center gap-1 overflow-x-auto no-scrollbar min-w-0">
                {categoryTabs.map((cat) => {
                  const isCatActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={isCatActive}
                      onClick={() => {
                        setSelectedCategory(cat);
                        const nextList =
                          cat === 'all'
                            ? activeProducts
                            : activeProducts.filter((p) => p.category === cat);
                        if (nextList.length > 0) {
                          setSelectedProductId(nextList[0].id);
                          if (previewMode === 'product') {
                            setPreviewMode('product');
                          }
                        }
                      }}
                      className={`px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isCatActive
                          ? 'bg-white/15 text-white'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.06]'
                      }`}
                    >
                      {CATEGORY_LABELS[cat] || cat}
                    </button>
                  );
                })}
              </div>

              {/* Right Controls: Live Speed + Appearance Popover + Strip Scroll */}
              <div className="order-2 lg:order-3 flex items-center gap-2 shrink-0">
                <div className="hidden md:inline-flex items-center gap-1 p-0.5 rounded-lg bg-white/[0.06] border border-white/10">
                  {SPEED_OPTIONS.map((opt) => (
                    <button
                      key={opt.ms}
                      type="button"
                      aria-pressed={intervalMs === opt.ms}
                      onClick={() => setIntervalMs(opt.ms)}
                      className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-semibold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                        intervalMs === opt.ms
                          ? 'bg-white/20 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Appearance Settings Popover */}
                <div ref={popoverRef} className="relative">
                  <button
                    type="button"
                    aria-expanded={panelOpen}
                    aria-label="Görünüm ve Efekt Ayarları"
                    onClick={() => setPanelOpen((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      panelOpen
                        ? 'bg-primary border-primary text-white'
                        : 'bg-white/[0.07] hover:bg-white/[0.14] border-white/15 text-slate-100'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span className="sm:hidden">Ayarlar</span>
                    <span className="hidden sm:inline">Görünüm Ayarları</span>
                  </button>

                  {panelOpen && (
                    <div className="absolute right-0 bottom-full mb-2.5 w-72 max-w-[calc(100vw-2rem)] z-40 rounded-2xl bg-[#0A172B] border border-white/15 shadow-2xl p-4 flex flex-col gap-3.5 text-white">
                      <div className="flex items-center justify-between pb-2 border-b border-white/10">
                        <span className="text-xs font-bold">Canlı Önizleme Kontrolleri</span>
                        <button
                          type="button"
                          aria-label="Paneli Kapat"
                          onClick={() => setPanelOpen(false)}
                          className="text-slate-400 hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <label htmlFor="hero-zoom-range" className="text-slate-300 font-medium">
                            Görsel Yakınlaştırma
                          </label>
                          <span className="font-mono tabular-nums text-sky-300">{zoomPct}%</span>
                        </div>
                        <input
                          id="hero-zoom-range"
                          type="range"
                          min={100}
                          max={128}
                          step={1}
                          value={zoomPct}
                          onChange={(e) => setZoomPct(Number(e.target.value))}
                          className="w-full accent-[#0098E5] cursor-pointer"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <label htmlFor="hero-scrim-range" className="text-slate-300 font-medium">
                            Kontrast Karartma
                          </label>
                          <span className="font-mono tabular-nums text-sky-300">{scrimPct}%</span>
                        </div>
                        <input
                          id="hero-scrim-range"
                          type="range"
                          min={20}
                          max={88}
                          step={2}
                          value={scrimPct}
                          onChange={(e) => setScrimPct(Number(e.target.value))}
                          className="w-full accent-[#0098E5] cursor-pointer"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <span className="text-[11px] text-slate-300 font-medium">Renk Tonu</span>
                        <div className="grid grid-cols-4 gap-1">
                          {TONE_PRESETS.map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              aria-pressed={tone === preset.id}
                              onClick={() => setTone(preset.id)}
                              className={`py-1.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                                tone === preset.id
                                  ? 'bg-primary text-white'
                                  : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]'
                              }`}
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleResetView}
                        className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white/[0.07] hover:bg-white/[0.14] text-slate-200 text-[11px] font-semibold cursor-pointer transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Ayarları Sıfırla</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="hidden sm:flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Ürün şeridini sola kaydır"
                    onClick={() => scrollStrip(-1)}
                    className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-slate-200 flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Ürün şeridini sağa kaydır"
                    onClick={() => scrollStrip(1)}
                    className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-slate-200 flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Row: Live Interactive Product Preview Strip */}
            <div
              ref={stripRef}
              className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-1"
            >
              {filteredProducts.map((product) => {
                const isSelected =
                  previewMode === 'product' && activeProduct?.id === product.id;
                return (
                  <button
                    key={product.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectProduct(product)}
                    className={`group shrink-0 w-52 sm:w-56 p-1.5 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0098E5]/18 border-[#0098E5] shadow-[0_0_0_1px_rgba(0,152,229,0.4)]'
                        : 'bg-white/[0.04] hover:bg-white/[0.09] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="w-16 h-12 rounded-lg overflow-hidden shrink-0 bg-[#0C1829] ring-1 ring-white/10">
                      <SafeImage
                        src={product.image}
                        alt={product.title}
                        className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>
                    <div className="min-w-0 flex-1 pr-1">
                      <p className="text-[12px] font-semibold text-white truncate leading-snug">
                        {product.title}
                      </p>
                      <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums mt-0.5">
                        <span className="text-sky-300 font-semibold">
                          {formatPriceTL(product.price)}
                        </span>
                        <span className="text-slate-500">·</span>
                        <span className="text-slate-400 truncate text-[10px]">
                          {CATEGORY_LABELS[product.category] || product.category}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Interactive Product Zoom Lightbox */}
      {lightboxOpen && activeProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeProduct.title} yakın önizleme`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[120] bg-[#030A14]/92 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="hero-lightbox-card relative w-full max-w-4xl bg-[#071326] border border-white/15 rounded-3xl overflow-hidden shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/10">
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">{activeProduct.title}</p>
                <p className="font-mono text-[11px] text-sky-300">
                  {CATEGORY_LABELS[activeProduct.category] || activeProduct.category} ·{' '}
                  {activeProduct.tech} · {formatPriceTL(activeUnitPrice)}
                </p>
              </div>
              <button
                type="button"
                aria-label="Yakın Önizlemeyi Kapat"
                onClick={() => setLightboxOpen(false)}
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative w-full aspect-[4/3] max-h-[68vh] bg-[#050C17] overflow-hidden">
              <SafeImage
                key={`lb-${activeProduct.id}`}
                src={activeProduct.image}
                alt={activeProduct.title}
                style={{ filter: activeToneObj.filter }}
                className="w-full h-full object-contain"
              />
              <button
                type="button"
                aria-label="Önceki Ürün"
                onClick={() => stepProduct(-1)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/55 hover:bg-black/80 border border-white/20 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Sonraki Ürün"
                onClick={() => stepProduct(1)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/55 hover:bg-black/80 border border-white/20 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t border-white/10">
              <p className="text-xs text-slate-300 line-clamp-1 flex-1 min-w-0">
                {activeProduct.subtitle}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                {onAddToCart && (
                  <button
                    type="button"
                    onClick={() => {
                      handleAddActiveProduct();
                      setLightboxOpen(false);
                    }}
                    className="btn-fluid inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Sepete Ekle ({selectedQty} ad.)</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
