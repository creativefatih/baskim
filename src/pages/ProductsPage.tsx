import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  Cpu,
  Gift,
  GraduationCap,
  Heart,
  Layers,
  MessageCircle,
  Minus,
  Mountain,
  Package,
  Plus,
  Printer,
  Search,
  ShieldCheck,
  Shirt,
  ShoppingCart,
  Sparkles,
  Store,
  Truck,
  Wand2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, CatalogProductRecord, IMAGES } from '../data/siteData';
import { SafeImage } from '../components/SafeImage';
import {
  PRODUCT_FINISH_OPTIONS,
  ProductFinishId,
  calculateProductOrderPrice,
} from '../utils/pricing';

const ProdIcon: React.FC<{ icon: CatalogProductRecord['icon']; className?: string }> = ({
  icon,
  className = 'w-5 h-5',
}) => {
  switch (icon) {
    case 'coffee':
      return <Coffee className={className} />;
    case 'shirt':
      return <Shirt className={className} />;
    case 'store':
      return <Store className={className} />;
    case 'package':
      return <Package className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'printer':
      return <Printer className={className} />;
    case 'school':
      return <GraduationCap className={className} />;
    case 'mountain':
      return <Mountain className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'gift':
    default:
      return <Gift className={className} />;
  }
};

function getCategoryLabel(catId: string): string {
  return CATEGORIES.find((c) => c.id === catId)?.title || 'Üretim Kataloğu';
}

function getStockBadge(status: CatalogProductRecord['stockStatus']) {
  if (status === 'out_of_stock') {
    return {
      label: 'Tükendi',
      className: 'bg-white/95 dark:bg-error/20 border border-red-200 dark:border-error/45 text-red-600 dark:text-error shadow-sm',
    };
  }
  if (status === 'low_stock') {
    return {
      label: 'Kritik Stok',
      className: 'bg-white/95 dark:bg-warning/20 border border-amber-200 dark:border-warning/45 text-amber-700 dark:text-warning shadow-sm',
    };
  }
  return {
    label: 'Stokta Hazır',
    className: 'bg-white/95 dark:bg-success/15 border border-emerald-200 dark:border-success/40 text-emerald-700 dark:text-success shadow-sm',
  };
}

export const ProductsPage: React.FC = () => {
  const {
    navigate,
    addToCart,
    favorites,
    toggleFavorite,
    catalogProducts,
    isApprovedB2B,
    siteSettings,
  } = useApp();

  const [query, setQuery] = useState('');
  const [cardQtys, setCardQtys] = useState<Record<string, number>>({});
  const [addedFlashId, setAddedFlashId] = useState<string | null>(null);

  // Expanded Detail Modal State
  const [detailProduct, setDetailProduct] = useState<CatalogProductRecord | null>(null);
  const [modalQty, setModalQty] = useState(1);
  const [modalFinish, setModalFinish] = useState<ProductFinishId>('standard');
  const [modalNote, setModalNote] = useState('');

  const activeProducts = useMemo(
    () => catalogProducts.filter((p) => p.active !== false),
    [catalogProducts]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activeProducts.filter((p) => {
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.tech.toLowerCase().includes(q) ||
        getCategoryLabel(p.category).toLowerCase().includes(q)
      );
    });
  }, [activeProducts, query]);

  const getCardQty = (id: string) => cardQtys[id] ?? 1;

  const setCardQty = (id: string, next: number) => {
    const clamped = Math.max(1, Math.min(500, Math.floor(next) || 1));
    setCardQtys((prev) => ({ ...prev, [id]: clamped }));
  };

  const openDetailModal = (prod: CatalogProductRecord) => {
    setDetailProduct(prod);
    setModalQty(getCardQty(prod.id));
    setModalFinish('standard');
    setModalNote('');
  };

  const handleCardAddToCart = (prod: CatalogProductRecord) => {
    if (prod.stockStatus === 'out_of_stock') return;
    const qty = getCardQty(prod.id);
    const calc = calculateProductOrderPrice({
      retailPrice: prod.price,
      b2bPrice: prod.b2bPrice,
      isB2B: isApprovedB2B,
      qty,
      finishId: 'standard',
    });
    const badgeTag = isApprovedB2B
      ? 'B2B Fiyatı'
      : calc.tierDiscountPercent > 0
        ? `%${calc.tierDiscountPercent} Toplu İndirim`
        : prod.tech;

    addToCart(
      prod.title,
      `${calc.qty} ${prod.unit} • ${prod.tech}${badgeTag !== prod.tech ? ` • ${badgeTag}` : ''}`,
      calc.subtotal
    );
    setAddedFlashId(prod.id);
    window.setTimeout(() => {
      setAddedFlashId((cur) => (cur === prod.id ? null : cur));
    }, 1500);
  };

  const modalCalc = useMemo(() => {
    if (!detailProduct) return null;
    return calculateProductOrderPrice({
      retailPrice: detailProduct.price,
      b2bPrice: detailProduct.b2bPrice,
      isB2B: isApprovedB2B,
      qty: modalQty,
      finishId: modalFinish,
    });
  }, [detailProduct, isApprovedB2B, modalQty, modalFinish]);

  const cleanWhatsapp = siteSettings.whatsapp.replace(/\D/g, '').replace(/^0/, '90');

  return (
    <main className="flex-1">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#00122A] border-b border-light-outline-variant dark:border-dark-outline-variant py-14 md:py-20">
        <SafeImage
          src={IMAGES.categoriesBackdrop}
          alt="Trabzon Baskı Merkezi ürün kataloğu"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#00122A]/95 via-[#001C3E]/82 to-[#00122A]/45" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#00122A]/85 via-transparent to-[#00122A]/25" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs md:text-[13px] font-semibold text-white/90">
              <span className="font-mono font-bold text-[#38BDF8] tabular-nums">
                {activeProducts.length} Aktif Ürün
              </span>
              <span aria-hidden="true" className="w-6 h-0.5 bg-gradient-to-r from-[#0098E5] via-[#F4006B] to-[#FCD400]" />
              <span>{isApprovedB2B ? 'B2B Bayi Fiyatları Aktif' : 'Kademeli Toplu İndirim'}</span>
            </div>
            <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-white text-balance">
              Ürün ve Üretim Kataloğumuz
            </h1>
            <p className="text-body-md text-slate-200 text-pretty">
              Kişiye özel hediyeliklerden endüstriyel cephe tabelalarına kadar tüm ürünleri detaylı
              inceleyin, adet ve üretim tekniğini seçerek doğrudan sepete ekleyin.
            </p>
          </div>

          <div className="w-full lg:w-96 relative">
            <Search className="w-4 h-4 text-sky-600 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ürün veya baskı tekniği ara... (örn: kupa, DTF)"
              className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white/95 text-brand-navy placeholder:text-slate-500 text-body-md shadow-lg focus:outline-none focus:ring-2 focus:ring-[#0098E5]"
            />
          </div>
        </div>
      </section>

      {/* PRODUCT CARDS CATALOG (No category filter strip — cards only) */}
      <section className="relative overflow-hidden py-12 md:py-16 bg-slate-50/70 dark:bg-transparent">
        <SafeImage
          src={IMAGES.parkurBackdrop}
          alt=""
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.05] dark:opacity-30"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/90 via-slate-50/85 to-white/95 dark:from-dark-surface/85 dark:via-dark-surface/70 dark:to-dark-surface/90" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 flex flex-col gap-8">
          {filtered.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-12 text-center text-light-on-surface-variant dark:text-zinc-200">
              Aradığınız kritere uygun ürün bulunamadı.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
              {filtered.map((prod) => {
                const isFav = favorites.includes(prod.id);
                const isGear = prod.icon === 'cpu';
                const qty = getCardQty(prod.id);
                const calc = calculateProductOrderPrice({
                  retailPrice: prod.price,
                  b2bPrice: prod.b2bPrice,
                  isB2B: isApprovedB2B,
                  qty,
                  finishId: 'standard',
                });
                const isOutOfStock = prod.stockStatus === 'out_of_stock';
                const stockBadge = getStockBadge(prod.stockStatus);
                const justAdded = addedFlashId === prod.id;

                return (
                  <article
                    key={prod.id}
                    className="store-card group relative overflow-hidden rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary/70 flex flex-col justify-between min-h-[410px]"
                  >
                    {/* Crisp vibrant product image top band */}
                    <div className="relative h-44 overflow-hidden bg-slate-100 dark:bg-dark-surface">
                      <SafeImage
                        src={prod.image || IMAGES.catGifts}
                        alt={prod.title}
                        className="store-card-media w-full h-full object-cover saturate-110"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-navy/35 via-transparent to-slate-950/10" />

                      {/* Top badges */}
                      <div className="absolute inset-x-3 top-3 z-10 flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {prod.badge ? (
                            <span className="px-2.5 py-1 rounded-full bg-primary text-on-primary text-label-sm font-bold shadow-md">
                              {prod.badge}
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full bg-white/92 dark:bg-dark-surface/80 backdrop-blur-md border border-primary/30 text-primary font-mono text-[11px] font-semibold">
                              {prod.tech}
                            </span>
                          )}
                          {prod.stockStatus !== 'in_stock' && (
                            <span
                              className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold ${stockBadge.className}`}
                            >
                              {stockBadge.label}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            aria-label={isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                            onClick={() => toggleFavorite(prod.id)}
                            className={`w-8 h-8 rounded-lg backdrop-blur-md border flex items-center justify-center transition-colors cursor-pointer ${
                              isFav
                                ? 'bg-primary border-primary text-on-primary'
                                : 'bg-white/90 dark:bg-dark-surface/80 border-white/60 dark:border-dark-outline-variant text-brand-navy dark:text-dark-on-surface hover:border-primary hover:text-primary'
                            }`}
                          >
                            <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                          </button>
                          <span className="w-8 h-8 rounded-lg bg-white/92 dark:bg-dark-surface/85 backdrop-blur-md border border-primary/30 text-primary flex items-center justify-center shadow-sm">
                            <ProdIcon
                              icon={prod.icon}
                              className={`w-4 h-4 ${isGear ? 'card-icon-gear' : 'card-icon-motion'}`}
                            />
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Content & Advanced Add-To-Cart Controls */}
                    <div className="relative z-10 p-5 flex flex-col gap-3.5 flex-1">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-primary font-semibold">{prod.tech}</span>
                          <span className="text-[11px] text-light-on-surface-variant dark:text-zinc-400">
                            {getCategoryLabel(prod.category)}
                          </span>
                        </div>
                        <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface mt-0.5">
                          {prod.title}
                        </h3>
                        <p className="text-body-sm text-light-on-surface-variant dark:text-zinc-200/85 mt-1 line-clamp-2">
                          {prod.subtitle}
                        </p>
                      </div>

                      {/* Pricing row */}
                      <div className="flex items-end justify-between pt-2.5 mt-auto border-t border-light-outline-variant dark:border-white/15">
                        <div className="flex flex-col">
                          <div className="flex items-baseline gap-2">
                            <span className="font-headline text-title-lg text-primary tabular-nums">
                              {calc.effectiveUnitPrice.toLocaleString('tr-TR')} ₺
                            </span>
                            {(isApprovedB2B && prod.b2bPrice < prod.price) ||
                            calc.tierDiscountPercent > 0 ? (
                              <span className="text-label-sm text-slate-400 line-through tabular-nums">
                                {prod.price.toLocaleString('tr-TR')} ₺
                              </span>
                            ) : null}
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[11px] text-light-on-surface-variant dark:text-zinc-300">/ {prod.unit}</span>
                            {isApprovedB2B && (
                              <span className="px-1.5 py-0.5 rounded bg-primary/15 text-primary font-mono text-[10px] font-bold">
                                B2B
                              </span>
                            )}
                            {calc.tierDiscountPercent > 0 && (
                              <span className="px-1.5 py-0.5 rounded bg-success/15 text-success font-mono text-[10px] font-bold">
                                -%{calc.tierDiscountPercent}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Inline Quick Quantity Stepper */}
                        <div className="inline-flex items-center gap-1 rounded-xl bg-light-surface-container-low dark:bg-dark-surface/90 border border-light-outline-variant dark:border-dark-outline-variant p-1">
                          <button
                            type="button"
                            disabled={isOutOfStock || qty <= 1}
                            aria-label={`${prod.title} adedini azalt`}
                            onClick={() => setCardQty(prod.id, qty - 1)}
                            className="w-7 h-7 rounded-lg hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface disabled:opacity-35 flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <input
                            type="number"
                            min={1}
                            max={500}
                            disabled={isOutOfStock}
                            aria-label={`${prod.title} sipariş adedi`}
                            value={qty}
                            onChange={(e) => setCardQty(prod.id, Number(e.target.value))}
                            className="w-10 text-center bg-transparent font-mono text-label-sm font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={isOutOfStock}
                            aria-label={`${prod.title} adedini artır`}
                            onClick={() => setCardQty(prod.id, qty + 1)}
                            className="w-7 h-7 rounded-lg hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface disabled:opacity-35 flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Quick Qty Presets + Action Buttons */}
                      <div className="flex items-center justify-between gap-1.5">
                        {[1, 10, 25, 50].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            disabled={isOutOfStock}
                            onClick={() => setCardQty(prod.id, preset)}
                            className={`flex-1 py-1 rounded-lg font-mono text-[11px] tabular-nums transition-colors cursor-pointer disabled:opacity-40 ${
                              qty === preset
                                ? 'bg-primary/15 border border-primary/50 text-primary font-bold'
                                : 'bg-light-surface-container-low dark:bg-dark-surface/80 border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-zinc-300 hover:border-primary/50'
                            }`}
                          >
                            {preset} {prod.unit}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          disabled={isOutOfStock}
                          onClick={() => handleCardAddToCart(prod)}
                          className={`w-full py-2.5 px-3 rounded-xl text-label-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                            justAdded
                              ? 'bg-success text-white'
                              : 'bg-primary text-on-primary hover:bg-industrial-orange-hover active:scale-[0.99] shadow-md shadow-primary/20'
                          }`}
                        >
                          {justAdded ? (
                            <>
                              <Check className="w-4 h-4" />
                              <span>Sepete Eklendi</span>
                            </>
                          ) : isOutOfStock ? (
                            <span>Stokta Yok</span>
                          ) : (
                            <>
                              <ShoppingCart className="w-4 h-4" />
                              <span className="tabular-nums">
                                Sepete Ekle • {calc.subtotal.toLocaleString('tr-TR')} ₺
                              </span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => openDetailModal(prod)}
                          className="w-full py-2 px-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface/85 border border-primary/35 text-primary dark:text-dark-on-surface hover:bg-primary/5 hover:border-primary text-label-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <span>Detaylı İncele &amp; Kademeli Fiyatlar</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* EXPANDED & RICH PRODUCT INSPECTION MODAL */}
      {detailProduct && modalCalc && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailProduct(null);
          }}
        >
          <div className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl grid grid-cols-1 lg:grid-cols-12">
            {/* Close Button */}
            <button
              type="button"
              aria-label="İnceleme Penceresini Kapat"
              onClick={() => setDetailProduct(null)}
              className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-xl bg-white/95 dark:bg-dark-surface/90 border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface dark:text-dark-on-surface hover:border-primary hover:text-primary transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* LEFT 5 COLUMNS: VISUAL + TECHNICAL SPECS + PRODUCTION GUARANTEES */}
            <div className="lg:col-span-5 bg-light-surface-container-low dark:bg-dark-surface flex flex-col border-b lg:border-b-0 lg:border-r border-light-outline-variant dark:border-dark-outline-variant">
              <div className="relative min-h-[220px] sm:min-h-[240px] overflow-hidden">
                <SafeImage
                  src={detailProduct.image || IMAGES.catGifts}
                  alt={detailProduct.title}
                  className="absolute inset-0 w-full h-full object-cover saturate-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/60 via-transparent to-slate-950/20" />

                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  {detailProduct.badge && (
                    <span className="px-3 py-1 rounded-full bg-primary text-on-primary text-label-sm font-bold shadow-md">
                      {detailProduct.badge}
                    </span>
                  )}
                  <span
                    className={`px-3 py-1 rounded-full font-mono text-label-sm font-semibold ${getStockBadge(detailProduct.stockStatus).className}`}
                  >
                    {getStockBadge(detailProduct.stockStatus).label}
                  </span>
                </div>

                <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between">
                  <span className="px-3 py-1 rounded-lg bg-white/92 dark:bg-dark-surface/85 backdrop-blur-md border border-primary/35 font-mono text-label-sm text-primary font-semibold">
                    {detailProduct.tech}
                  </span>
                  <span className="px-3 py-1 rounded-lg bg-white/92 dark:bg-dark-surface/85 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-on-surface dark:text-zinc-200">
                    {getCategoryLabel(detailProduct.category)}
                  </span>
                </div>
              </div>

              {/* Technical Spec Sheet */}
              <div className="p-5 flex flex-col gap-3.5 flex-1">
                <div>
                  <span className="font-mono text-[11px] text-primary font-semibold tracking-wider">
                    TEKNİK ÜRETİM ÖZELLİKLERİ
                  </span>
                  <div className="mt-3 grid grid-cols-2 gap-2.5 text-body-sm">
                    <div className="rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-3">
                      <span className="text-[11px] text-light-on-surface-variant dark:text-zinc-400 block">Baskı Tekniği</span>
                      <span className="font-medium text-light-on-surface dark:text-dark-on-surface mt-0.5 block">
                        {detailProduct.tech}
                      </span>
                    </div>
                    <div className="rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-3">
                      <span className="text-[11px] text-light-on-surface-variant dark:text-zinc-400 block">Çözünürlük &amp; Profil</span>
                      <span className="font-mono text-light-on-surface dark:text-dark-on-surface mt-0.5 block">
                        300 DPI • CMYK
                      </span>
                    </div>
                    <div className="rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-3">
                      <span className="text-[11px] text-light-on-surface-variant dark:text-zinc-400 block">Ölçü / Satış Birimi</span>
                      <span className="font-medium text-light-on-surface dark:text-dark-on-surface mt-0.5 block capitalize">
                        {detailProduct.unit} bazlı üretim
                      </span>
                    </div>
                    <div className="rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-3">
                      <span className="text-[11px] text-light-on-surface-variant dark:text-zinc-400 block">Teslimat Süresi</span>
                      <span className="font-medium text-success mt-0.5 block">
                        1–3 İş Günü (Trabzon)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Production Assurances */}
                <div className="rounded-xl bg-white dark:bg-dark-surface-container/80 border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-2.5">
                  <div className="flex items-start gap-2.5 text-body-sm text-light-on-surface dark:text-zinc-200">
                    <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>Üretim öncesi ücretsiz grafik, renk ve kesim payı kontrolü</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-body-sm text-light-on-surface dark:text-zinc-200">
                    <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>Saat 14:00’e kadar onaylanan siparişlerde aynı gün ekspres çıkış imkanı</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-body-sm text-light-on-surface dark:text-zinc-200">
                    <Truck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>Ortahisar atölyeden elden teslim veya 81 ile sigortalı kargo</span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT 7 COLUMNS: DETAILS, TIERED PRICING, CONFIGURATOR & ORDER ACTIONS */}
            <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col gap-3.5">
              <div className="pr-10">
                <span className="inline-flex items-center gap-1.5 font-mono text-label-sm text-primary font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  ÜRÜN İNCELEME &amp; HIZLI SİPARİŞ KONFİGÜRATÖRÜ
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mt-0.5">
                  {detailProduct.title}
                </h2>
                <p className="text-body-sm text-light-on-surface-variant dark:text-zinc-200/90 mt-1.5 leading-relaxed">
                  {detailProduct.subtitle}. Trabzon merkez tesisimizdeki kendi endüstriyel makine
                  parkurumuzda, fason aracı olmadan doğrudan üretilir ve kalite kontrol onayıyla
                  paketlenir.
                </p>
              </div>

              {/* Volume Tier Pricing Table */}
              <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-mono text-[11px] text-primary font-semibold">
                    {isApprovedB2B ? 'B2B BAYİ İSKONTOLU FİYAT TABLOSU' : 'KADEMELİ TOPLU ALIM FİYATLARI'}
                  </span>
                  <span className="text-[11px] text-light-on-surface-variant dark:text-zinc-400">
                    Adet arttıkça birim maliyet otomatik düşer
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { label: '1 – 9', sampleQty: 1, tag: isApprovedB2B ? 'B2B' : 'Standart' },
                    { label: '10 – 24', sampleQty: 10, tag: isApprovedB2B ? 'B2B' : '%7 İndirim' },
                    { label: '25 – 49', sampleQty: 25, tag: isApprovedB2B ? 'B2B' : '%12 İndirim' },
                    { label: '50+', sampleQty: 50, tag: isApprovedB2B ? 'B2B +%5' : '%18 İndirim' },
                  ].map((tier) => {
                    const tierCalc = calculateProductOrderPrice({
                      retailPrice: detailProduct.price,
                      b2bPrice: detailProduct.b2bPrice,
                      isB2B: isApprovedB2B,
                      qty: tier.sampleQty,
                      finishId: modalFinish,
                    });
                    const isCurrentTier =
                      (tier.sampleQty === 1 && modalQty < 10) ||
                      (tier.sampleQty === 10 && modalQty >= 10 && modalQty < 25) ||
                      (tier.sampleQty === 25 && modalQty >= 25 && modalQty < 50) ||
                      (tier.sampleQty === 50 && modalQty >= 50);

                    return (
                      <button
                        key={tier.label}
                        type="button"
                        onClick={() => setModalQty(tier.sampleQty)}
                        className={`rounded-xl p-2.5 border text-left transition-colors cursor-pointer ${
                          isCurrentTier
                            ? 'bg-primary/10 border-primary text-light-on-surface dark:text-dark-on-surface'
                            : 'bg-white dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant hover:border-primary/50 text-light-on-surface-variant dark:text-zinc-300'
                        }`}
                      >
                        <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-zinc-400 block">
                          {tier.label} {detailProduct.unit}
                        </span>
                        <span className="font-headline text-title-md text-primary tabular-nums block mt-0.5">
                          {tierCalc.effectiveUnitPrice.toLocaleString('tr-TR')} ₺
                        </span>
                        <span className="text-[10px] font-mono text-success block">{tier.tag}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity & Production Option Configurator */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                <div className="sm:col-span-5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-3">
                  <span className="text-label-sm text-light-on-surface dark:text-zinc-200">
                    Sipariş Miktarı ({detailProduct.unit})
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      aria-label="Miktarı azalt"
                      onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                      className="w-10 h-10 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary text-light-on-surface dark:text-dark-on-surface flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={5000}
                      value={modalQty}
                      onChange={(e) =>
                        setModalQty(Math.max(1, Math.min(5000, Number(e.target.value) || 1)))
                      }
                      className="flex-1 min-w-0 h-10 text-center rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-title-md text-light-on-surface dark:text-dark-on-surface tabular-nums focus:outline-none focus:border-primary"
                    />
                    <button
                      type="button"
                      aria-label="Miktarı artır"
                      onClick={() => setModalQty((q) => Math.min(5000, q + 1))}
                      className="w-10 h-10 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary text-light-on-surface dark:text-dark-on-surface flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {[1, 10, 25, 50, 100].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setModalQty(preset)}
                        className={`py-1 rounded-lg font-mono text-[11px] tabular-nums cursor-pointer transition-colors ${
                          modalQty === preset
                            ? 'bg-primary text-on-primary font-bold'
                            : 'bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-transparent text-light-on-surface-variant dark:text-zinc-300 hover:text-primary'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-7 rounded-xl bg-light-surface-container-low dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-2">
                  <span className="text-label-sm text-light-on-surface dark:text-zinc-200">Üretim &amp; Teslimat Seçeneği</span>
                  <div className="flex flex-col gap-1.5">
                    {PRODUCT_FINISH_OPTIONS.map((opt) => {
                      const active = modalFinish === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setModalFinish(opt.id)}
                          className={`w-full text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer flex items-start gap-2.5 ${
                            active
                              ? 'bg-primary/10 border-primary text-light-on-surface dark:text-dark-on-surface'
                              : 'bg-white dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-zinc-300 hover:border-primary/50'
                          }`}
                        >
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              active ? 'text-primary' : 'text-slate-400 dark:text-zinc-500'
                            }`}
                          />
                          <div className="min-w-0">
                            <span className="text-label-sm font-semibold block">{opt.label}</span>
                            <span className="text-[11px] text-light-on-surface-variant dark:text-zinc-400 block">
                              {opt.description}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Custom Production Note */}
              <label className="flex flex-col gap-1.5">
                <span className="text-label-sm text-light-on-surface dark:text-zinc-200">
                  Özel Baskı / Ölçü / Renk Notu (İsteğe bağlı)
                </span>
                <input
                  type="text"
                  maxLength={120}
                  value={modalNote}
                  onChange={(e) => setModalNote(e.target.value)}
                  placeholder="Örn: Ön göğüs logo + sırt yazı, mat selefon, 25 Mayıs teslim..."
                  className="w-full rounded-xl bg-light-surface-container-low dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2.5 text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              {/* Live Price Breakdown & Action Buttons */}
              <div className="rounded-2xl bg-gradient-to-br from-sky-50/80 via-white to-slate-50 dark:bg-dark-surface border border-primary/30 dark:border-primary/35 p-3.5 flex flex-col gap-3 mt-auto">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-col">
                    <span className="text-label-sm text-light-on-surface-variant dark:text-zinc-300">
                      Hesaplanan Toplam ({modalCalc.qty} {detailProduct.unit} ×{' '}
                      {modalCalc.effectiveUnitPrice.toLocaleString('tr-TR')} ₺)
                    </span>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="font-headline text-headline-md text-primary tabular-nums">
                        {modalCalc.subtotal.toLocaleString('tr-TR')} ₺
                      </span>
                      <span className="text-body-sm text-light-on-surface-variant dark:text-zinc-400">KDV Hariç</span>
                    </div>
                  </div>
                  {modalCalc.savings > 0 && (
                    <span className="px-3 py-1.5 rounded-xl bg-success/10 border border-success/35 font-mono text-label-sm text-success tabular-nums">
                      Kazancınız: {modalCalc.savings.toLocaleString('tr-TR')} ₺
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={detailProduct.stockStatus === 'out_of_stock'}
                    onClick={() => {
                      const finishLabel =
                        PRODUCT_FINISH_OPTIONS.find((f) => f.id === modalFinish)?.label ||
                        'Standart Üretim';
                      const notePart = modalNote.trim() ? ` • Not: ${modalNote.trim()}` : '';
                      addToCart(
                        detailProduct.title,
                        `${modalCalc.qty} ${detailProduct.unit} • ${detailProduct.tech} • ${finishLabel}${notePart}`,
                        modalCalc.subtotal
                      );
                      setDetailProduct(null);
                    }}
                    className="sm:col-span-2 w-full py-2.5 rounded-xl bg-primary text-on-primary text-label-lg font-bold hover:bg-industrial-orange-hover disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 shadow-lg shadow-primary/25 cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span className="tabular-nums">
                      {detailProduct.stockStatus === 'out_of_stock'
                        ? 'Ürün Şu Anda Stokta Yok'
                        : `Üretim Sepetine Ekle (${modalCalc.subtotal.toLocaleString('tr-TR')} ₺)`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const target = detailProduct.targetPage;
                      const calcId = detailProduct.calcId;
                      setDetailProduct(null);
                      navigate(target, undefined, calcId);
                    }}
                    className="w-full py-2.5 rounded-xl bg-white dark:bg-dark-surface-container border border-primary/35 text-light-on-surface dark:text-dark-on-surface hover:border-primary hover:text-primary text-label-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Wand2 className="w-4 h-4 text-primary" />
                    <span>
                      {detailProduct.targetPage === 'studio'
                        ? '3D Stüdyoda Tasarla'
                        : 'Özel Ölçü Hesapla'}
                    </span>
                  </button>

                  <a
                    href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
                      `Merhaba, "${detailProduct.title}" ürünü için ${modalCalc.qty} ${detailProduct.unit} hakkında bilgi almak istiyorum.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 rounded-xl bg-success/10 border border-success/35 text-success hover:bg-success hover:text-white text-label-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp ile Sor</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
