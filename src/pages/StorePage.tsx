import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Eye,
  GitCompareArrows,
  Heart,
  LayoutGrid,
  List,
  Minus,
  Package,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store,
  Tag,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CatalogProductRecord, IMAGES } from '../data/siteData';
import {
  filterAndSortProducts,
  formatTRY,
  getDiscountPercent,
  StoreSortKey,
} from '../utils/ecommerce';
import { SafeImage } from '../components/SafeImage';

const SORT_LABELS: { value: StoreSortKey; label: string }[] = [
  { value: 'featured', label: 'Öne Çıkanlar' },
  { value: 'price_asc', label: 'Fiyat: Düşükten Yükseğe' },
  { value: 'price_desc', label: 'Fiyat: Yüksekten Düşüğe' },
  { value: 'discount', label: 'En Yüksek İndirim' },
  { value: 'rating', label: 'En Çok Beğenilen' },
  { value: 'newest', label: 'En Yeni Eklenen' },
];

export const StorePage: React.FC = () => {
  const {
    catalogProducts,
    storeCategories,
    reviews,
    addToCart,
    setCheckoutOpen,
    favorites,
    toggleFavorite,
    compareIds,
    toggleCompare,
    clearCompare,
    recentlyViewedIds,
    markProductViewed,
    submitProductReview,
    isApprovedB2B,
    siteSettings,
    shippingConfig,
    userProfile,
    firebaseUser,
    navigate,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlyDiscounted, setOnlyDiscounted] = useState(false);
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [sortBy, setSortBy] = useState<StoreSortKey>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [detailProduct, setDetailProduct] = useState<CatalogProductRecord | null>(null);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [detailQty, setDetailQty] = useState(1);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const addedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
    };
  }, []);

  // Review form state inside product modal
  const [revName, setRevName] = useState(userProfile?.displayName || firebaseUser?.displayName || '');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revFeedback, setRevFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [revBusy, setRevBusy] = useState(false);

  const activeCategories = useMemo(
    () => storeCategories.filter((c) => c.active !== false),
    [storeCategories]
  );

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(catalogProducts, {
        category: selectedCategory,
        query: searchQuery,
        minPrice: minPrice.trim() ? Number(minPrice) : null,
        maxPrice: maxPrice.trim() ? Number(maxPrice) : null,
        onlyInStock,
        onlyDiscounted,
        onlyFeatured,
        sort: sortBy,
        useB2BPrice: isApprovedB2B,
      }),
    [
      catalogProducts,
      selectedCategory,
      searchQuery,
      minPrice,
      maxPrice,
      onlyInStock,
      onlyDiscounted,
      onlyFeatured,
      sortBy,
      isApprovedB2B,
    ]
  );

  const comparedProducts = useMemo(
    () => catalogProducts.filter((p) => compareIds.includes(p.id)),
    [catalogProducts, compareIds]
  );

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => catalogProducts.find((p) => p.id === id))
        .filter((p): p is CatalogProductRecord => Boolean(p))
        .slice(0, 4),
    [recentlyViewedIds, catalogProducts]
  );

  const openProductDetail = (p: CatalogProductRecord) => {
    setDetailProduct(p);
    setSelectedVariantIdx(0);
    setDetailQty(1);
    setRevFeedback(null);
    markProductViewed(p.id);
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setMinPrice('');
    setMaxPrice('');
    setOnlyInStock(false);
    setOnlyDiscounted(false);
    setOnlyFeatured(false);
    setSortBy('featured');
  };

  const getDisplayPrice = (p: CatalogProductRecord) =>
    isApprovedB2B && p.b2bPrice > 0 ? p.b2bPrice : p.price;

  const handleQuickAdd = (p: CatalogProductRecord, variantIdx?: number, qty = 1, openCheckout = false) => {
    const base = getDisplayPrice(p);
    const chosenVariant =
      p.variants && p.variants.length > 0 ? p.variants[variantIdx ?? 0] : undefined;
    const unitPrice = base + (chosenVariant?.priceDelta || 0);
    addToCart(p.title, `${p.tech} • ${p.unit}`, unitPrice, {
      productId: p.id,
      variantLabel: chosenVariant?.label,
      image: p.image,
      qty,
      openDrawer: !openCheckout,
    });
    if (openCheckout) {
      setDetailProduct(null);
      setCheckoutOpen(true);
    } else {
      setJustAddedId(p.id);
      if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
      addedTimerRef.current = window.setTimeout(() => setJustAddedId(null), 1400);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailProduct) return;
    setRevBusy(true);
    try {
      const res = await submitProductReview({
        productId: detailProduct.id,
        authorName: revName,
        rating: revRating,
        comment: revComment,
      });
      setRevFeedback({ ok: res.ok, msg: res.message });
      if (res.ok) setRevComment('');
    } finally {
      setRevBusy(false);
    }
  };

  const activeCategoryName = (slug: string) =>
    storeCategories.find((c) => c.slug === slug || c.id === slug)?.name || slug;

  const detailReviews = useMemo(
    () =>
      detailProduct
        ? reviews.filter((r) => r.productId === detailProduct.id && r.approved !== false)
        : [],
    [detailProduct, reviews]
  );

  const FilterPanel = (
    <div className="flex flex-col gap-5">
      {/* Category */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-navy dark:text-dark-on-surface mb-2.5">
          Kategoriler
        </h4>
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-2 rounded-xl text-left text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-slate-100 dark:hover:bg-dark-surface'
            }`}
          >
            <span>Tüm Ürünler</span>
            <span className="font-mono text-[11px] opacity-80">
              {catalogProducts.filter((p) => p.active).length}
            </span>
          </button>
          {activeCategories.map((cat) => {
            const count = catalogProducts.filter((p) => p.active && p.category === cat.slug).length;
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-3 py-2 rounded-xl text-left text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-slate-100 dark:hover:bg-dark-surface'
                }`}
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: active ? '#ffffff' : cat.accentColor }}
                  />
                  <span className="truncate">{cat.name}</span>
                </span>
                <span className="font-mono text-[11px] opacity-80 shrink-0">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant">
        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-navy dark:text-dark-on-surface mb-2.5">
          Fiyat Aralığı (₺)
        </h4>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min ₺"
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs focus:outline-none focus:border-primary"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max ₺"
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Toggles */}
      <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2.5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-navy dark:text-dark-on-surface mb-0.5">
          Hızlı Filtreler
        </h4>
        {[
          { label: 'Sadece Stokta Olanlar', checked: onlyInStock, set: setOnlyInStock },
          { label: 'İndirimli Ürünler', checked: onlyDiscounted, set: setOnlyDiscounted },
          { label: 'Öne Çıkan / Çok Satan', checked: onlyFeatured, set: setOnlyFeatured },
        ].map((f) => (
          <label
            key={f.label}
            className="flex items-center gap-2.5 text-xs text-light-on-surface dark:text-dark-on-surface cursor-pointer select-none"
          >
            <input
              type="checkbox"
              checked={f.checked}
              onChange={(e) => f.set(e.target.checked)}
              className="w-4 h-4 rounded accent-[#0098E5] cursor-pointer"
            />
            <span>{f.label}</span>
          </label>
        ))}
      </div>

      <button
        type="button"
        onClick={resetFilters}
        className="btn-fluid w-full py-2.5 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-primary hover:text-primary cursor-pointer"
      >
        <span className="relative z-10">Filtreleri Temizle</span>
      </button>
    </div>
  );

  return (
    <main className="flex-1 bg-[#F7FAFE] dark:bg-dark-surface">
      {/* Storefront Hero Banner */}
      <section className="relative overflow-hidden border-b border-light-outline-variant dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container-low">
        <SafeImage
          src={IMAGES.categoriesBackdrop}
          alt=""
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.14] dark:opacity-15"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/95 via-white/85 to-sky-50/70 dark:from-brand-navy/90 dark:via-dark-surface-container/85 dark:to-brand-navy/70" />
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-9 md:py-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl flex flex-col gap-3">
            <div className="inline-flex items-center gap-2 self-start px-3.5 py-1 rounded-full bg-sky-50 dark:bg-sky-500/15 border border-primary/25 text-xs font-semibold text-primary">
              <Store className="w-3.5 h-3.5" />
              <span>Trabzon Baskı Merkezi • E-Ticaret</span>
            </div>
            <h1 className="font-headline text-display-lg-mobile md:text-headline-lg font-extrabold text-brand-navy dark:text-white tracking-tight">
              {siteSettings.storeBannerTitle || 'Online Baskı & Promosyon Mağazası'}
            </h1>
            <p className="text-body-md text-light-on-surface-variant dark:text-zinc-200/90 max-w-xl">
              {siteSettings.storeBannerSubtitle ||
                'Doğrudan üretim tesisimizden aynı gün baskı hazırlığı, kademeli toplu alım fiyatları ve 81 ile sigortalı sevkiyat.'}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium text-brand-navy dark:text-sky-100">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#0098E5]" />
                {formatTRY(shippingConfig.freeShippingThreshold)} üzeri ücretsiz kargo
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-[#F4006B]" />
                Kupon: <strong className="font-mono">TRABZON10</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-success" />
                %100 Baskı Kalite Garantisi
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-3 rounded-2xl bg-white/95 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant shadow-sm flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-500/15 text-[#0098E5] flex items-center justify-center">
                <Package className="w-5 h-5" />
              </span>
              <div>
                <p className="font-headline text-title-lg font-bold text-brand-navy dark:text-white leading-none tabular-nums">
                  {catalogProducts.filter((p) => p.active).length}
                </p>
                <p className="text-[11px] text-light-on-surface-variant dark:text-zinc-300">
                  Aktif Ürün
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('calculator')}
              className="btn-fluid group px-5 py-3.5 rounded-2xl bg-brand-navy text-white dark:bg-primary text-xs font-semibold inline-flex items-center gap-2 shadow-md hover:shadow-xl hover:shadow-primary/25 cursor-pointer"
            >
              <Zap className="w-4 h-4 relative z-10 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" />
              <span className="relative z-10">Özel Ölçü Fiyat Hesapla</span>
            </button>
          </div>
        </div>
      </section>

      {/* Store paused banner */}
      {siteSettings.storeOpen === false && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-3 text-center text-sm font-medium">
          Mağazamız kısa süreli bakım / fiyat güncellemesindedir. Ürünleri inceleyebilir, teklif talebi bırakabilirsiniz.
        </div>
      )}

      <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8">
        {/* Horizontal Category Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto lg:flex-wrap lg:overflow-visible pb-3 mb-5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-2 rounded-xl text-[11.5px] font-semibold whitespace-nowrap border transition-all duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-brand-navy text-white border-brand-navy dark:bg-primary dark:border-primary shadow-md shadow-brand-navy/15'
                : 'bg-white dark:bg-dark-surface-container text-brand-navy dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:border-primary hover:text-primary hover:shadow-sm'
            }`}
          >
            Tümü
          </button>
          {activeCategories.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-3.5 py-2 rounded-xl text-[11.5px] font-semibold whitespace-nowrap border transition-all duration-200 hover:-translate-y-0.5 active:scale-95 inline-flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary border-primary shadow-md shadow-primary/25'
                    : 'bg-white dark:bg-dark-surface-container text-brand-navy dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:border-primary hover:text-primary hover:shadow-sm'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0 transition-transform duration-200"
                  style={{ backgroundColor: active ? '#ffffff' : cat.accentColor }}
                />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 p-5 rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-sm sticky top-28">
            {FilterPanel}
          </aside>

          {/* Main Product Area */}
          <div className="lg:col-span-9 flex flex-col gap-5">
            {/* Toolbar */}
            <div className="p-3.5 rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-sm flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ürün adı, SKU kodu, baskı tekniği ara..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4 text-primary" />
                  Filtrele
                </button>

                <select
                  aria-label="Sıralama"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as StoreSortKey)}
                  className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium focus:outline-none focus:border-primary cursor-pointer"
                >
                  {SORT_LABELS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>

                <div className="inline-flex rounded-xl border border-light-outline-variant dark:border-dark-outline-variant p-0.5 bg-slate-50 dark:bg-dark-surface">
                  <button
                    type="button"
                    aria-label="Izgara görünümü"
                    onClick={() => setViewMode('grid')}
                    className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer ${
                      viewMode === 'grid'
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'text-slate-500 hover:text-primary'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Liste görünümü"
                    onClick={() => setViewMode('list')}
                    className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer ${
                      viewMode === 'list'
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'text-slate-500 hover:text-primary'
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Result bar + Compare Trigger */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span>
                <strong className="text-brand-navy dark:text-white tabular-nums">
                  {filteredProducts.length}
                </strong>{' '}
                ürün listeleniyor
                {selectedCategory !== 'all' && ` • ${activeCategoryName(selectedCategory)}`}
              </span>
              {compareIds.length > 0 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCompareModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-navy text-white dark:bg-primary text-xs font-semibold cursor-pointer"
                  >
                    <GitCompareArrows className="w-3.5 h-3.5" />
                    Karşılaştır ({compareIds.length}/3)
                  </button>
                  <button
                    type="button"
                    onClick={clearCompare}
                    className="text-xs text-error hover:underline cursor-pointer"
                  >
                    Temizle
                  </button>
                </div>
              )}
            </div>

            {/* Products Grid / List */}
            {filteredProducts.length === 0 ? (
              <div className="p-12 rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-center flex flex-col items-center gap-3">
                <Search className="w-8 h-8 text-slate-400" />
                <p className="font-headline text-title-md font-bold text-brand-navy dark:text-white">
                  Aramanıza uygun ürün bulunamadı
                </p>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Filtreleri sıfırlayarak tüm mağaza kataloğunu görüntüleyebilirsiniz.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-1 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold cursor-pointer"
                >
                  Tüm Ürünleri Göster
                </button>
              </div>
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5'
                    : 'flex flex-col gap-4'
                }
              >
                {filteredProducts.map((product) => {
                  const displayPrice = getDisplayPrice(product);
                  const discountPct = getDiscountPercent(product.price, product.compareAtPrice);
                  const isFav = favorites.includes(product.id);
                  const isCmp = compareIds.includes(product.id);
                  const outOfStock = product.stockStatus === 'out_of_stock';
                  const lowStock = product.stockStatus === 'low_stock';

                  const isAdded = justAddedId === product.id;
                  return (
                    <article
                      key={product.id}
                      className={`store-card group rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary/70 shadow-sm overflow-hidden flex ${
                        viewMode === 'list' ? 'flex-col sm:flex-row' : 'flex-col'
                      }`}
                    >
                      {/* Image */}
                      <div
                        className={`relative overflow-hidden bg-slate-100 dark:bg-dark-surface shrink-0 cursor-pointer ${
                          viewMode === 'list' ? 'sm:w-56 h-52 sm:h-auto' : 'h-52 w-full'
                        }`}
                        onClick={() => openProductDetail(product)}
                      >
                        <SafeImage
                          src={product.image}
                          alt={product.title}
                          className="store-card-media w-full h-full object-cover"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-navy/45 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
                          {discountPct > 0 && (
                            <span className="px-2.5 py-0.5 rounded-lg bg-[#F4006B] text-white text-[11px] font-bold shadow-sm">
                              %{discountPct} İndirim
                            </span>
                          )}
                          {product.badge && (
                            <span className="px-2.5 py-0.5 rounded-lg bg-brand-navy/90 text-white text-[11px] font-semibold">
                              {product.badge}
                            </span>
                          )}
                          {isApprovedB2B && (
                            <span className="px-2.5 py-0.5 rounded-lg bg-success text-white text-[11px] font-bold">
                              B2B Fiyat
                            </span>
                          )}
                        </div>
                        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 z-10">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(product.id);
                            }}
                            aria-label="Favorilere Ekle"
                            className="w-8 h-8 rounded-lg bg-white/95 dark:bg-dark-surface/90 border border-slate-200 dark:border-dark-outline-variant flex items-center justify-center shadow-sm transition-all duration-200 hover:scale-110 hover:border-[#F4006B] active:scale-95 cursor-pointer"
                          >
                            <Heart
                              className={`w-4 h-4 transition-transform duration-200 ${
                                isFav ? 'fill-[#F4006B] text-[#F4006B] scale-110' : 'text-slate-600 dark:text-zinc-200'
                              }`}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleCompare(product.id);
                            }}
                            aria-label="Karşılaştır"
                            title="Karşılaştırmaya ekle (maks. 3)"
                            className={`w-8 h-8 rounded-lg border flex items-center justify-center shadow-sm transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer ${
                              isCmp
                                ? 'bg-primary border-primary text-white'
                                : 'bg-white/95 dark:bg-dark-surface/90 border-slate-200 dark:border-dark-outline-variant text-slate-600 dark:text-zinc-200 hover:border-primary hover:text-primary'
                            }`}
                          >
                            <GitCompareArrows className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Slide-up quick inspect bar on hover */}
                        <div className="store-card-quickbar absolute inset-x-0 bottom-0 p-2.5 flex items-center justify-between bg-brand-navy/82 backdrop-blur-md text-white text-xs font-semibold z-10">
                          <span className="inline-flex items-center gap-1.5">
                            <Eye className="w-3.5 h-3.5 text-sky-300" />
                            Hızlı İncele
                          </span>
                          <span className="text-[11px] text-white/80">
                            {product.tech}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-semibold text-primary truncate">
                              {activeCategoryName(product.category)}
                            </span>
                            {product.sku && (
                              <span className="font-mono text-slate-400 shrink-0">{product.sku}</span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => openProductDetail(product)}
                            className="text-left font-headline text-title-md font-bold text-brand-navy dark:text-white group-hover:text-primary transition-colors line-clamp-2 cursor-pointer"
                          >
                            {product.title}
                          </button>
                          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
                            {product.subtitle}
                          </p>
                          <div className="flex items-center gap-3 pt-0.5 text-[11px]">
                            <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-[#FCD400]">
                              <Star className="w-3.5 h-3.5 fill-current" />
                              {(product.rating ?? 4.8).toFixed(1)}
                              <span className="text-slate-400 font-normal">
                                ({product.reviewCount ?? 12})
                              </span>
                            </span>
                            <span
                              className={`font-semibold ${
                                outOfStock
                                  ? 'text-error'
                                  : lowStock
                                    ? 'text-amber-600'
                                    : 'text-success'
                              }`}
                            >
                              {outOfStock
                                ? 'Stok Tükendi'
                                : lowStock
                                  ? `Son ${product.stockQty ?? 5} adet`
                                  : 'Stokta'}
                            </span>
                          </div>
                        </div>

                        {/* Price & Actions */}
                        <div className="pt-3 border-t border-slate-100 dark:border-dark-outline-variant/60 flex items-end justify-between gap-2">
                          <div>
                            {!isApprovedB2B && product.compareAtPrice && product.compareAtPrice > product.price && (
                              <p className="text-[11px] line-through text-slate-400 tabular-nums">
                                {formatTRY(product.compareAtPrice)}
                              </p>
                            )}
                            <p className="font-headline text-title-lg font-extrabold text-brand-navy dark:text-white tabular-nums leading-tight">
                              {formatTRY(displayPrice)}
                              <span className="text-[11px] font-normal text-slate-500 ml-1">
                                / {product.unit}
                              </span>
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openProductDetail(product)}
                              aria-label="Ürün detayı"
                              className="w-9 h-9 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary hover:bg-primary/10 hover:text-primary text-brand-navy dark:text-dark-on-surface flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              disabled={outOfStock || siteSettings.storeOpen === false}
                              onClick={() => handleQuickAdd(product)}
                              className={`btn-fluid inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl text-xs font-semibold disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer ${
                                isAdded
                                  ? 'btn-added-pop bg-success text-white shadow-md shadow-success/30'
                                  : 'bg-primary text-on-primary hover:bg-industrial-orange-hover shadow-sm hover:shadow-lg hover:shadow-primary/30'
                              }`}
                            >
                              {isAdded ? (
                                <>
                                  <Check className="w-3.5 h-3.5 relative z-10" />
                                  <span className="relative z-10">Eklendi</span>
                                </>
                              ) : (
                                <>
                                  <ShoppingBag className="w-3.5 h-3.5 relative z-10 transition-transform duration-200 group-hover:-rotate-6" />
                                  <span className="relative z-10">Sepete Ekle</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Recently Viewed Strip */}
            {recentlyViewedProducts.length > 0 && (
              <section className="mt-4 p-5 rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
                <h3 className="font-headline text-title-md font-bold text-brand-navy dark:text-white mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  Son İncelediğiniz Ürünler
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {recentlyViewedProducts.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => openProductDetail(p)}
                      className="group p-2.5 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary hover:shadow-md hover:-translate-y-0.5 text-left flex items-center gap-2.5 transition-all duration-200 cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0">
                        <SafeImage
                          src={p.image}
                          alt={p.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-brand-navy dark:text-white group-hover:text-primary transition-colors truncate">
                          {p.title}
                        </p>
                        <p className="text-xs font-mono font-bold text-primary tabular-nums">
                          {formatTRY(getDisplayPrice(p))}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 bg-dark-surface/75 backdrop-blur-sm flex justify-end lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileFiltersOpen(false);
          }}
        >
          <div className="w-80 max-w-[85vw] bg-white dark:bg-dark-surface-container h-full p-5 overflow-y-auto flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
              <h3 className="font-headline text-title-md font-bold text-brand-navy dark:text-white">
                Filtreler
              </h3>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-8 h-8 rounded-lg border border-light-outline-variant flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}

      {/* Product Detail Modal */}
      {detailProduct && (
        <div
          className="fixed inset-0 z-50 bg-dark-surface/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailProduct(null);
          }}
        >
          {(() => {
            const activeVariant =
              detailProduct.variants && detailProduct.variants.length > 0
                ? detailProduct.variants[selectedVariantIdx] || detailProduct.variants[0]
                : undefined;
            const unitPrice = getDisplayPrice(detailProduct) + (activeVariant?.priceDelta || 0);
            const disc = getDiscountPercent(detailProduct.price, detailProduct.compareAtPrice);
            return (
              <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl">
                <div className="sticky top-0 z-10 px-6 py-4 bg-white/95 dark:bg-dark-surface-container/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                  <span className="text-xs font-semibold text-primary">
                    {activeCategoryName(detailProduct.category)} • {detailProduct.sku || detailProduct.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDetailProduct(null)}
                    aria-label="Kapat"
                    className="w-9 h-9 rounded-xl border border-light-outline-variant flex items-center justify-center hover:border-primary cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="relative rounded-2xl overflow-hidden bg-slate-100 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant aspect-square">
                    <SafeImage
                      src={detailProduct.image}
                      alt={detailProduct.title}
                      className="w-full h-full object-cover"
                    />
                    {disc > 0 && (
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-xl bg-[#F4006B] text-white text-xs font-bold shadow">
                        %{disc} İndirim
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-4">
                    <div>
                      <h2 className="font-headline text-headline-md font-bold text-brand-navy dark:text-white">
                        {detailProduct.title}
                      </h2>
                      <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                        {detailProduct.description || detailProduct.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                      <span className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-[#FCD400]">
                        <Star className="w-4 h-4 fill-current" />
                        {(detailProduct.rating ?? 4.8).toFixed(1)} / 5
                      </span>
                      <span className="text-slate-500">Baskı: {detailProduct.tech}</span>
                      <span className="text-success font-semibold">
                        Stok: {activeVariant?.stockQty ?? detailProduct.stockQty ?? 50} {detailProduct.unit}
                      </span>
                    </div>

                    {/* Variant Picker */}
                    {detailProduct.variants && detailProduct.variants.length > 0 && (
                      <div>
                        <p className="text-xs font-bold text-brand-navy dark:text-white mb-2">
                          Seçenek / Varyant
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {detailProduct.variants.map((v, idx) => (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => setSelectedVariantIdx(idx)}
                              className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                                idx === selectedVariantIdx
                                  ? 'border-primary bg-primary/10 text-primary'
                                  : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-primary/50'
                              }`}
                            >
                              {v.label}
                              {v.priceDelta > 0 && ` (+${formatTRY(v.priceDelta)})`}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Volume Tier Note */}
                    <div className="p-3 rounded-xl bg-sky-50/70 dark:bg-sky-500/10 border border-sky-200/70 dark:border-sky-500/20 text-xs text-brand-navy dark:text-sky-100 flex items-center gap-2">
                      <Check className="w-4 h-4 text-primary shrink-0" />
                      <span>
                        Kurumsal B2B fiyatı: <strong>{formatTRY(detailProduct.b2bPrice)}</strong> /{' '}
                        {detailProduct.unit} (25+ adet ve bayilikte geçerli)
                      </span>
                    </div>

                    {/* Price & Qty */}
                    <div className="flex items-end justify-between gap-4 pt-1">
                      <div>
                        {detailProduct.compareAtPrice && !isApprovedB2B && (
                          <p className="text-xs line-through text-slate-400 tabular-nums">
                            {formatTRY(detailProduct.compareAtPrice + (activeVariant?.priceDelta || 0))}
                          </p>
                        )}
                        <p className="font-headline text-headline-lg font-extrabold text-primary tabular-nums">
                          {formatTRY(unitPrice * detailQty)}
                        </p>
                      </div>
                      <div className="inline-flex items-center gap-1 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-1">
                        <button
                          type="button"
                          onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                          className="w-8 h-8 rounded-lg hover:bg-white dark:hover:bg-dark-surface-container flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="px-3 font-mono text-sm font-bold tabular-nums">
                          {detailQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setDetailQty((q) => q + 1)}
                          className="w-8 h-8 rounded-lg hover:bg-white dark:hover:bg-dark-surface-container flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                      <button
                        type="button"
                        disabled={detailProduct.stockStatus === 'out_of_stock' || siteSettings.storeOpen === false}
                        onClick={() => {
                          handleQuickAdd(detailProduct, selectedVariantIdx, detailQty, false);
                          setDetailProduct(null);
                        }}
                        className="py-3 rounded-xl bg-primary text-on-primary text-sm font-semibold hover:bg-industrial-orange-hover disabled:opacity-45 cursor-pointer flex items-center justify-center gap-2"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        Sepete Ekle
                      </button>
                      <button
                        type="button"
                        disabled={detailProduct.stockStatus === 'out_of_stock' || siteSettings.storeOpen === false}
                        onClick={() => handleQuickAdd(detailProduct, selectedVariantIdx, detailQty, true)}
                        className="py-3 rounded-xl bg-brand-navy text-white dark:bg-white dark:text-brand-navy text-sm font-semibold hover:opacity-90 disabled:opacity-45 cursor-pointer"
                      >
                        Hemen Satın Al
                      </button>
                    </div>
                  </div>
                </div>

                {/* Reviews Section */}
                <div className="p-6 border-t border-light-outline-variant dark:border-dark-outline-variant bg-slate-50/60 dark:bg-dark-surface/40 grid grid-cols-1 md:grid-cols-12 gap-6">
                  <div className="md:col-span-7 flex flex-col gap-3">
                    <h3 className="font-headline text-title-md font-bold text-brand-navy dark:text-white">
                      Müşteri Değerlendirmeleri ({detailReviews.length})
                    </h3>
                    {detailReviews.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        Bu ürün için henüz değerlendirme yok. İlk yorumu siz yazın!
                      </p>
                    ) : (
                      detailReviews.map((r) => (
                        <div
                          key={r.id}
                          className="p-3.5 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-xs font-bold text-brand-navy dark:text-white">
                              {r.authorName}
                            </span>
                            <span className="text-[11px] text-slate-400">{r.createdAt}</span>
                          </div>
                          <div className="flex items-center gap-0.5 text-amber-500 mb-1">
                            {Array.from({ length: r.rating }).map((_, idx) => (
                              <Star key={idx} className="w-3 h-3 fill-current" />
                            ))}
                          </div>
                          <p className="text-xs text-light-on-surface-variant dark:text-zinc-200">
                            {r.comment}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  <form
                    onSubmit={handleReviewSubmit}
                    className="md:col-span-5 p-4 rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3 self-start"
                  >
                    <h4 className="text-sm font-bold text-brand-navy dark:text-white">
                      Yorum Yaz
                    </h4>
                    <input
                      type="text"
                      required
                      value={revName}
                      onChange={(e) => setRevName(e.target.value)}
                      placeholder="Adınız"
                      className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs focus:outline-none focus:border-primary"
                    />
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRevRating(star)}
                          className="cursor-pointer"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= revRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={3}
                      required
                      value={revComment}
                      onChange={(e) => setRevComment(e.target.value)}
                      placeholder="Ürün kalitesi ve teslimat hakkındaki görüşünüz..."
                      className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs resize-none focus:outline-none focus:border-primary"
                    />
                    {revFeedback && (
                      <p className={`text-[11px] ${revFeedback.ok ? 'text-success' : 'text-error'}`}>
                        {revFeedback.msg}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={revBusy}
                      className="py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-industrial-orange-hover disabled:opacity-50 cursor-pointer"
                    >
                      {revBusy ? 'Gönderiliyor...' : 'Değerlendirmeyi Gönder'}
                    </button>
                  </form>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {compareModalOpen && comparedProducts.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-dark-surface/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCompareModalOpen(false);
          }}
        >
          <div className="w-full max-w-4xl rounded-3xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl p-6 overflow-x-auto">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
              <h3 className="font-headline text-title-lg font-bold text-brand-navy dark:text-white flex items-center gap-2">
                <GitCompareArrows className="w-5 h-5 text-primary" />
                Ürün Karşılaştırma
              </h3>
              <button
                type="button"
                onClick={() => setCompareModalOpen(false)}
                className="w-8 h-8 rounded-lg border border-light-outline-variant flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <table className="w-full text-xs text-left border-collapse min-w-[560px]">
              <thead>
                <tr>
                  <th className="p-2 text-slate-500 font-semibold w-32">Özellik</th>
                  {comparedProducts.map((p) => (
                    <th key={p.id} className="p-2 align-top">
                      <SafeImage
                        src={p.image}
                        alt={p.title}
                        className="w-full h-28 object-cover rounded-xl mb-2"
                      />
                      <p className="font-bold text-brand-navy dark:text-white text-sm">{p.title}</p>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-dark-outline-variant/60">
                <tr>
                  <td className="p-2 font-semibold text-slate-500">Perakende Fiyat</td>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="p-2 font-mono font-bold text-primary">
                      {formatTRY(p.price)} / {p.unit}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2 font-semibold text-slate-500">B2B Fiyat</td>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="p-2 font-mono font-bold text-success">
                      {formatTRY(p.b2bPrice)} / {p.unit}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2 font-semibold text-slate-500">Baskı Tekniği</td>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="p-2">
                      {p.tech}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2 font-semibold text-slate-500">Puan</td>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="p-2">
                      ★ {(p.rating ?? 4.8).toFixed(1)} ({p.reviewCount ?? 12})
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2 font-semibold text-slate-500">Stok</td>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="p-2">
                      {p.stockStatus === 'out_of_stock' ? 'Tükendi' : `${p.stockQty ?? 50} ${p.unit}`}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2" />
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="p-2">
                      <button
                        type="button"
                        onClick={() => {
                          handleQuickAdd(p);
                          setCompareModalOpen(false);
                        }}
                        className="w-full py-2 rounded-xl bg-primary text-on-primary font-semibold cursor-pointer"
                      >
                        Sepete Ekle
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
};
