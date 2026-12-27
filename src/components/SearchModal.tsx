import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, IMAGES, PageId, PROJECTS } from '../data/siteData';
import { SERVICE_PAGES_LIST } from '../data/servicePages';
import { B2B_SOLUTIONS_LIST } from '../data/b2bPages';
import { SafeImage } from './SafeImage';

interface SearchEntry {
  id: string;
  title: string;
  group: string;
  page: PageId;
  anchor?: string;
}

export const SearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen, navigate, machines, catalogProducts } = useApp();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [searchOpen]);

  const allItems = useMemo<SearchEntry[]>(
    () => [
      { id: 'q-home', title: 'Anasayfa', group: 'Sayfa', page: 'home' },
      { id: 'q-portal', title: 'Yönetim, B2B & Müşteri Portalı', group: 'Portal', page: 'portal' },
      { id: 'q-corp', title: 'Kurumsal & B2B Bayilik', group: 'Sayfa', page: 'corporate' },
      { id: 'q-products', title: 'Ürün Kataloğu', group: 'Sayfa', page: 'products' },
      { id: 'q-machines', title: `Üretim Parkuru (${machines.length} Hat)`, group: 'Sayfa', page: 'machines' },
      { id: 'q-calc', title: 'Fiyat Hesaplama', group: 'Üretim Parkuru', page: 'calculator' },
      { id: 'q-track', title: 'Sipariş Takip', group: 'Üretim Parkuru', page: 'tracking' },
      { id: 'q-store', title: 'Mağaza — Online Sipariş', group: 'E-Ticaret', page: 'store' },
      { id: 'q-contact', title: 'İletişim & Trabzon Merkez', group: 'Sayfa', page: 'contact' },
      ...catalogProducts
        .filter((p) => p.active !== false)
        .map((p) => ({
          id: `prod-${p.id}`,
          title: p.title,
          group: 'Mağaza Ürünü',
          page: 'store' as PageId,
        })),
      ...SERVICE_PAGES_LIST.map((s) => ({
        id: `srv-${s.slug}`,
        title: s.title,
        group: 'Üretim Parkuru',
        page: s.pageId,
      })),
      ...CATEGORIES.map((c) => ({
        id: `cat-${c.id}`,
        title: c.title,
        group: 'Kategori',
        page: c.targetPage,
        anchor: c.targetAnchor,
      })),
      ...machines.map((m) => ({
        id: `mach-${m.id}`,
        title: m.title,
        group: 'Makine Hattı',
        page: 'machines' as PageId,
      })),
      ...B2B_SOLUTIONS_LIST.map((b) => ({
        id: `b2b-${b.id}`,
        title: b.title,
        group: 'Kurumsal B2B',
        page: b.pageId,
      })),
      ...PROJECTS.map((p) => ({
        id: `proj-${p.id}`,
        title: p.title,
        group: 'Proje',
        page: p.targetPage,
      })),
    ],
    [machines, catalogProducts]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 6);
    return allItems
      .filter(
        (it) =>
          it.title.toLowerCase().includes(q) || it.group.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [allItems, query]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-dark-surface/80 backdrop-blur-sm flex items-start justify-center pt-24 px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSearchOpen(false);
      }}
    >
      <div className="w-full max-w-xl rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 shadow-2xl">
        <div className="flex items-center gap-3 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <Search className="w-5 h-5 text-primary shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ürün, makine veya baskı tekniği ara... (örn: UV, Lazer, Kupa)"
            className="flex-1 bg-transparent border-0 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-0"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="px-2 py-1 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high text-label-sm text-light-on-surface dark:text-dark-on-surface cursor-pointer"
          >
            ESC
          </button>
        </div>

        <div className="pt-4 flex flex-col gap-1.5 max-h-80 overflow-y-auto">
          {filtered.length === 0 ? (
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center py-6">
              "{query}" için eşleşen sonuç bulunamadı.
            </p>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.page, item.anchor)}
                className="showcase-card group relative overflow-hidden p-3 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-slate-200 dark:border-dark-outline-variant hover:border-primary flex items-center justify-between text-left cursor-pointer"
              >
                <SafeImage
                  src={IMAGES.parkurBackdrop}
                  alt=""
                  className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.04] dark:opacity-15 group-hover:opacity-[0.09] dark:group-hover:opacity-35 group-hover:scale-110 transition-all duration-500"
                />
                <div className="pointer-events-none absolute inset-0 bg-white/85 group-hover:bg-sky-50/75 dark:bg-black/75 dark:group-hover:bg-black/60 transition-colors" />
                <span className="relative z-10 flex items-center gap-2 text-body-md text-brand-navy dark:text-dark-on-surface">
                  <Search className="w-3.5 h-3.5 text-primary card-icon-motion" />
                  <span>{item.title}</span>
                </span>
                <span className="relative z-10 inline-flex items-center gap-1.5 text-label-sm text-primary shrink-0">
                  <span>{item.group}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
