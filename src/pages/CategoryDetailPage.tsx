import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  ChevronDown,
  Search,
  ShoppingCart,
  Wand2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORY_PAGES_LIST, CategoryPageConfig } from '../data/categoryPages';
import { SafeImage } from '../components/SafeImage';

export const CategoryDetailPage: React.FC<{ config: CategoryPageConfig }> = ({ config }) => {
  const { navigate, addToCart } = useApp();
  const [filterMode, setFilterMode] = useState<'all' | 'studio' | 'fast'>('all');
  const [query, setQuery] = useState('');
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({});
  const [addedId, setAddedId] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return config.products.filter((p) => {
      if (filterMode === 'studio' && !p.studioEligible) return false;
      if (filterMode === 'fast' && !p.leadTime.toLowerCase().includes('aynı')) return false;
      if (q && !`${p.name} ${p.spec}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [config.products, filterMode, query]);

  const getQty = (id: string, minQty: number) => qtyMap[id] ?? minQty;

  const setQty = (id: string, next: number, minQty: number) => {
    setQtyMap((prev) => ({ ...prev, [id]: Math.max(minQty, Math.min(10000, next)) }));
  };

  const handleAdd = (p: CategoryPageConfig['products'][number]) => {
    const qty = getQty(p.id, p.minQty);
    addToCart(p.name, `${qty} ${p.unit} · ${config.shortLabel}`, p.price * qty);
    setAddedId(p.id);
    window.setTimeout(() => setAddedId(null), 1600);
  };

  return (
    <main className="flex-1 bg-light-surface dark:bg-dark-surface">
      {/* Sub-navigation switcher across all 8 categories */}
      <div className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => navigate('home', 'kategoriler')}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-label-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kategoriler</span>
          </button>
          <span className="h-4 w-px bg-light-outline-variant dark:bg-dark-outline-variant shrink-0" />
          {CATEGORY_PAGES_LIST.map((cat) => {
            const active = cat.pageId === config.pageId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate(cat.pageId)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-label-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                }`}
              >
                {cat.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Hero Banner */}
      <section className="relative border-b border-light-outline-variant dark:border-dark-outline-variant overflow-hidden bg-[#00122A]">
        <SafeImage
          src={config.heroImage}
          alt={config.title}
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-55 scale-[1.01]"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(0,18,42,0.94) 0%, rgba(0,24,54,0.82) 56%, rgba(0,18,42,0.48) 100%)',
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
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate(config.primaryCtaPage, undefined, config.calcId)}
                className="btn-fluid inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover shadow-lg shadow-primary/30 cursor-pointer whitespace-nowrap"
              >
                {config.primaryCtaPage === 'studio' ? (
                  <Wand2 className="w-4 h-4 relative z-10" />
                ) : (
                  <Calculator className="w-4 h-4 relative z-10" />
                )}
                <span className="relative z-10">{config.primaryCtaLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate(config.relatedServicePage)}
                className="btn-fluid inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/18 border border-white/25 text-white backdrop-blur-sm text-label-lg cursor-pointer whitespace-nowrap"
              >
                <span className="relative z-10">{config.relatedServiceLabel}</span>
                <ArrowRight className="w-4 h-4 relative z-10" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-md p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs text-sky-200 border-b border-white/15 pb-2.5">
              <span className="font-semibold">{config.shortLabel}</span>
              <span className="font-mono tabular-nums">{config.products.length} ürün modeli</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {config.metrics.slice(0, 4).map((m) => (
                <div key={m.label} className="flex flex-col gap-0.5">
                  <span className="text-[11px] text-slate-300">{m.label}</span>
                  <span className="font-headline text-lg font-extrabold text-white tabular-nums">
                    {m.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Product Catalog */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-14 md:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Popüler Modeller ve Referans Fiyatlar
            </h2>
            <p className="mt-1.5 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Adet girip anında sepete ekleyebilir veya özel ölçü için hesaplayıcıya geçebilirsiniz.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Model ara..."
                className="pl-9 pr-3 py-2 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary w-48"
              />
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
              {(
                [
                  { id: 'all', label: 'Tümü' },
                  { id: 'studio', label: '3D Stüdyo' },
                  { id: 'fast', label: 'Aynı Gün' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterMode(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-label-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    filterMode === tab.id
                      ? 'bg-primary text-on-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {visibleProducts.length === 0 ? (
          <div className="rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-10 text-center">
            <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Bu filtreye uygun ürün bulunamadı. Filtreleri temizleyip tekrar deneyin.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilterMode('all');
                setQuery('');
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-primary text-on-primary text-label-sm cursor-pointer"
            >
              Tüm Ürünleri Göster
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleProducts.map((product) => {
              const qty = getQty(product.id, product.minQty);
              const total = qty * product.price;
              const isAdded = addedId === product.id;

              const cardImg = product.image || config.heroImage;

              return (
                <article
                  key={product.id}
                  className="store-card group rounded-2xl overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container flex flex-col justify-between"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-dark-surface">
                    <SafeImage
                      src={cardImg}
                      alt={product.name}
                      className="store-card-media w-full h-full object-cover object-center"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
                  </div>

                  <div className="p-6 flex flex-col justify-between gap-5 flex-1">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        <span>{product.leadTime}</span>
                        <span aria-hidden="true">·</span>
                        <span>Min. {product.minQty} {product.unit}</span>
                      </div>
                      <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {product.name}
                      </h3>
                      <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {product.spec}
                      </p>
                    </div>

                  <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <span className="font-headline text-title-lg text-primary tabular-nums">
                          {product.price.toLocaleString('tr-TR')} ₺
                        </span>
                        <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant ml-1">
                          / {product.unit}
                        </span>
                      </div>
                      <label className="flex items-center gap-2 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        <span>Adet</span>
                        <input
                          type="number"
                          min={product.minQty}
                          max={10000}
                          value={qty}
                          onChange={(e) =>
                            setQty(product.id, Number(e.target.value) || product.minQty, product.minQty)
                          }
                          className="w-20 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-2.5 py-1.5 font-mono text-body-sm text-light-on-surface dark:text-dark-on-surface tabular-nums focus:outline-none focus:border-primary"
                        />
                      </label>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAdd(product)}
                        className={`btn-fluid flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-label-sm font-medium cursor-pointer whitespace-nowrap ${
                          isAdded
                            ? 'btn-added-pop bg-emerald-600 text-white'
                            : 'bg-primary text-on-primary hover:bg-industrial-orange-hover'
                        }`}
                      >
                        {isAdded ? <Check className="w-4 h-4 relative z-10" /> : <ShoppingCart className="w-4 h-4 relative z-10" />}
                        <span className="tabular-nums relative z-10">
                          {isAdded ? 'Eklendi' : `Sepete Ekle · ${total.toLocaleString('tr-TR')} ₺`}
                        </span>
                      </button>
                      {product.studioEligible && (
                        <button
                          type="button"
                          onClick={() => navigate('studio')}
                          aria-label={`${product.name} ürününü 3D stüdyoda tasarla`}
                          className="px-3.5 py-2.5 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-primary hover:text-primary transition-colors cursor-pointer"
                        >
                          <Wand2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Highlights & Applications */}
      <section className="border-y border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low py-14 md:py-16">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Üretim Standartları ve Farkımız
            </h2>
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-t border-light-outline-variant dark:border-dark-outline-variant">
              {config.highlights.map((h, idx) => (
                <div key={h.title} className="py-5 flex items-start gap-5">
                  <span className="font-mono text-title-md text-primary tabular-nums shrink-0 pt-0.5">
                    0{idx + 1}.
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {h.title}
                    </h3>
                    <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                      {h.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="relative h-56 rounded-2xl overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant">
              <SafeImage
                src={config.secondaryImage}
                alt={`${config.title} uygulama örnekleri`}
                className="w-full h-full object-cover"
              />
            </div>
            <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Öne Çıkan Kullanım Alanları
            </h3>
            <div className="flex flex-col gap-4">
              {config.applications.map((app) => (
                <div
                  key={app.title}
                  className="pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant last:border-b-0"
                >
                  <p className="font-medium text-body-md text-light-on-surface dark:text-dark-on-surface">
                    {app.title}
                  </p>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                    {app.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ + Bottom CTA */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-14 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 flex flex-col gap-3">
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

        <div className="lg:col-span-5 rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-7 flex flex-col gap-4">
          <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Özel Ölçü veya Toplu Fiyat mı Lazım?
          </h3>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
            Çarşı Mahallesi Alacahan Sokak No:15/A Ortahisar/Trabzon atölyemizde numuneleri
            inceleyebilir veya aynı gün yazılı teklif alabilirsiniz.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate('calculator', undefined, config.calcId)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-on-primary text-label-sm font-medium hover:bg-industrial-orange-hover transition-colors cursor-pointer whitespace-nowrap"
            >
              <Calculator className="w-4 h-4" />
              <span>Fiyat Hesapla</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-label-sm font-medium hover:border-primary transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>İletişime Geç</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
