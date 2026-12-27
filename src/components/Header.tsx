import React, { useEffect, useRef, useState } from 'react';
import {
  Calculator,
  ChevronDown,
  Coffee,
  Cog,
  Heart,
  Image as ImageIcon,
  Layers,
  Menu,
  Moon,
  QrCode,
  Scissors,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Sparkles,
  Store,
  Sun,
  Truck,
  User as UserIcon,
  X,
  Zap,
  FileText,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, PageId } from '../data/siteData';

const PRODUCTION_SUBMENU: {
  pageId: PageId;
  label: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
  chipClass: string;
}[] = [
  { pageId: 'service-uv-baski', label: 'UV Baskı', desc: 'Flatbed & rulo LED-UV', icon: Layers, chipClass: 'bg-sky-50 dark:bg-sky-500/15 text-[#0098E5]' },
  { pageId: 'service-dtf-baski', label: 'DTF Baskı', desc: 'Esnek tekstil transfer', icon: Sparkles, chipClass: 'bg-pink-50 dark:bg-pink-500/15 text-[#F4006B]' },
  { pageId: 'service-afis-poster', label: 'Afiş & Poster', desc: '320 cm geniş format', icon: ImageIcon, chipClass: 'bg-amber-50 dark:bg-amber-500/15 text-[#B48A00] dark:text-[#FCD400]' },
  { pageId: 'service-sublimasyon-baski', label: 'Süblimasyon Baskı', desc: 'Kupa & hediyelik pres', icon: Coffee, chipClass: 'bg-slate-100 dark:bg-slate-500/20 text-[#001C3E] dark:text-sky-200' },
  { pageId: 'service-tekstil-baski', label: 'Tekstil Baskı', desc: 'Kurumsal & özel giyim', icon: Shirt, chipClass: 'bg-pink-50 dark:bg-pink-500/15 text-[#F4006B]' },
  { pageId: 'service-lazer-kesim', label: 'Lazer Kesim', desc: '0.05 mm optik CO2', icon: Scissors, chipClass: 'bg-sky-50 dark:bg-sky-500/15 text-[#0098E5]' },
  { pageId: 'service-lazer-markalama', label: 'Lazer Markalama', desc: '50W fiber metal kazıma', icon: QrCode, chipClass: 'bg-slate-100 dark:bg-slate-500/20 text-[#001C3E] dark:text-sky-200' },
  { pageId: 'calculator', label: 'Fiyat Hesaplama', desc: 'Anlık m² & adet teklifi', icon: Calculator, chipClass: 'bg-amber-50 dark:bg-amber-500/15 text-[#B48A00] dark:text-[#FCD400]' },
  { pageId: 'tracking', label: 'Sipariş Takip', desc: '7 aşamalı canlı sorgu', icon: Truck, chipClass: 'bg-sky-50 dark:bg-sky-500/15 text-[#0098E5]' },
];

export const Header: React.FC = () => {
  const {
    page,
    navigate,
    isDark,
    toggleTheme,
    cart,
    setCartOpen,
    setMobileMenuOpen,
    favorites,
    toggleFavorite,
    favoritesOpen,
    setFavoritesOpen,
    firebaseUser,
    isAdmin,
    isApprovedB2B,
    machines,
    siteSettings,
  } = useApp();

  const logoSrc =
    siteSettings.headerLogoUrl?.trim() ||
    '/assets/aistudio/Yatay_Trabzon_Bask__Merkezi_Logosu_71285a00.png';
  const targetLogoHeight = Math.min(92, Math.max(44, Number(siteSettings.logoHeightPx) || 68));

  const activeMachineCount = machines.filter((m) => (m.status || 'active') === 'active').length;

  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
        setFavoritesOpen(false);
      }
    };
    document.addEventListener('click', handleOutside);
    return () => document.removeEventListener('click', handleOutside);
  }, [setFavoritesOpen]);

  const totalCount = cart.reduce((acc, item) => acc + item.qty, 0);
  const favoriteItems = CATEGORIES.filter((c) => favorites.includes(c.id));

  const isProductionActive =
    page === 'machines' ||
    page === 'calculator' ||
    page === 'tracking' ||
    page.startsWith('service-');

  const handleNav = (targetPage: PageId, anchor?: string) => {
    setOpenDropdown(null);
    navigate(targetPage, anchor);
  };

  const navBtnClass = (active: boolean) =>
    `px-2.5 xl:px-3 py-2 rounded-xl text-label-lg transition-colors duration-150 whitespace-nowrap cursor-pointer ${
      active
        ? 'bg-primary/15 border border-primary/30 text-primary'
        : 'border border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high hover:text-primary'
    }`;

  return (
    <header
      ref={headerRef}
      id="main-header"
      className="sticky top-0 z-40 w-full bg-light-surface-container/90 dark:bg-dark-surface-container/85 backdrop-blur-xl border-b border-light-outline-variant dark:border-dark-outline-variant shadow-sm transition-colors duration-150"
    >
      <div className="h-1 w-full cmyk-accent-bar" />
      <div className="max-w-[1440px] mx-auto px-3 sm:px-4 md:px-6 lg:px-8 min-h-[82px] md:min-h-[96px] py-2 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Large Horizontal Brand Logo */}
        <button
          type="button"
          onClick={() => handleNav('home', 'hero')}
          aria-label={`${siteSettings.brandName || 'Trabzon Baskı Merkezi'} — Anasayfa`}
          className="flex items-center shrink-0 group rounded-xl py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
        >
          <span className="inline-flex items-center rounded-xl transition-all duration-150 dark:bg-white/95 dark:px-3 dark:py-1.5 dark:shadow-sm">
            <img
              src={logoSrc}
              alt={siteSettings.brandName || 'Trabzon Baskı Merkezi'}
              style={{ height: `clamp(48px, 4.6vw, ${targetLogoHeight}px)` }}
              className="w-auto max-w-[230px] sm:max-w-[280px] md:max-w-[320px] xl:max-w-[340px] object-contain transition-transform duration-200 group-hover:scale-[1.03]"
            />
          </span>
        </button>

        {/* Center: Desktop Navigation */}
        <nav aria-label="Ana Menü" className="hidden xl:flex items-center gap-1 whitespace-nowrap">
          {/* 1. Anasayfa */}
          <button
            type="button"
            onClick={() => handleNav('home', 'hero')}
            className={navBtnClass(page === 'home')}
          >
            Anasayfa
          </button>

          {/* 2. Kurumsal */}
          <button
            type="button"
            onClick={() => handleNav('corporate')}
            className={navBtnClass(page === 'corporate')}
          >
            Kurumsal
          </button>

          {/* 3. Ürünler */}
          <button
            type="button"
            onClick={() => handleNav('products')}
            className={navBtnClass(page === 'products')}
          >
            Ürünler
          </button>

          {/* 4. Üretim Parkuru (dropdown with 9 submenus) */}
          <div
            className="relative"
            onMouseEnter={() => {
              setFavoritesOpen(false);
              setOpenDropdown('production');
            }}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <div
              className={`inline-flex items-center rounded-xl transition-colors duration-150 ${
                isProductionActive
                  ? 'bg-primary/15 border border-primary/30 text-primary'
                  : 'border border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high hover:text-primary'
              }`}
            >
              <button
                type="button"
                onClick={() => handleNav('machines')}
                className="pl-3 pr-1 py-2 text-label-lg whitespace-nowrap cursor-pointer"
              >
                Üretim Parkuru
              </button>
              <button
                type="button"
                aria-label="Üretim Parkuru Alt Menüsünü Aç"
                aria-expanded={openDropdown === 'production'}
                onClick={() => {
                  setFavoritesOpen(false);
                  setOpenDropdown((prev) => (prev === 'production' ? null : 'production'));
                }}
                className="pr-2.5 pl-0.5 py-2 cursor-pointer"
              >
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openDropdown === 'production' ? 'rotate-180 text-primary' : ''
                  }`}
                />
              </button>
            </div>

            {openDropdown === 'production' && (
              <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[490px] z-50">
                <div className="rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl p-2.5 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => handleNav('machines')}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition-colors text-left cursor-pointer ${
                      page === 'machines'
                        ? 'bg-primary/15 border-primary/40 text-primary'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover:border-primary/50 text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 text-label-lg">
                      <Cog className="w-4 h-4 text-primary card-icon-gear" />
                      <span>Tüm Makine Parkuru</span>
                    </span>
                    <span className="font-mono text-[11px] text-primary">
                      {activeMachineCount} Aktif Hat →
                    </span>
                  </button>

                  <div className="grid grid-cols-2 gap-1">
                    {PRODUCTION_SUBMENU.map((sub) => {
                      const Icon = sub.icon;
                      const active = page === sub.pageId;
                      return (
                        <button
                          key={sub.pageId}
                          type="button"
                          onClick={() => handleNav(sub.pageId)}
                          className={`group flex items-center gap-2.5 p-2 rounded-xl transition-colors text-left cursor-pointer ${
                            active
                              ? 'bg-primary/15 border border-primary/30'
                              : 'border border-transparent hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                          }`}
                        >
                          <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${sub.chipClass}`}>
                            <Icon className="w-4 h-4 card-icon-motion" />
                          </span>
                          <div className="flex flex-col min-w-0">
                            <span
                              className={`text-label-lg truncate ${
                                active
                                  ? 'text-primary'
                                  : 'text-light-on-surface dark:text-dark-on-surface group-hover:text-primary'
                              }`}
                            >
                              {sub.label}
                            </span>
                            <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                              {sub.desc}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 5. Mağaza */}
          <button
            type="button"
            onClick={() => handleNav('store')}
            className={`group inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-label-lg transition-all duration-150 whitespace-nowrap cursor-pointer ${
              page === 'store'
                ? 'bg-primary text-on-primary shadow-md shadow-primary/20'
                : 'bg-primary/10 border border-primary/25 text-primary hover:bg-primary hover:text-on-primary'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Mağaza</span>
          </button>

          {/* 6. İletişim */}
          <button
            type="button"
            onClick={() => handleNav('contact')}
            className={navBtnClass(page === 'contact')}
          >
            İletişim
          </button>
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* 3-Role Portal (Müşteri / B2B / Yönetici) */}
          <button
            type="button"
            onClick={() => handleNav('portal')}
            aria-label="Portal ve Giriş (Müşteri, B2B, Yönetici)"
            className={`inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-xl border text-label-sm font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer ${
              page === 'portal'
                ? 'bg-primary/15 border-primary/50 text-primary'
                : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-primary hover:text-primary'
            }`}
          >
            {isAdmin ? (
              <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
            ) : (
              <UserIcon className="w-4 h-4 text-primary shrink-0" />
            )}
            <span className="hidden sm:inline">
              {isAdmin ? 'Yönetici' : isApprovedB2B ? 'B2B' : firebaseUser ? 'Hesabım' : 'Portal'}
            </span>
          </button>

          {/* Favorites */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => {
                setOpenDropdown(null);
                setFavoritesOpen(!favoritesOpen);
              }}
              aria-label="Favoriler"
              className="inline-flex relative items-center justify-center w-10 h-10 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-primary transition-colors duration-150 cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${favorites.length > 0 ? 'fill-primary text-primary' : ''}`}
              />
              {favorites.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-sky-50 dark:bg-dark-surface-container-high border border-primary/50 text-primary tabular-nums text-[11px] font-bold">
                  {favorites.length}
                </span>
              )}
            </button>
            {favoritesOpen && (
              <div className="absolute right-0 top-full pt-2 w-72 z-50">
                <div className="rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-2">
                    <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Favori Kategoriler
                    </span>
                    <button
                      type="button"
                      onClick={() => setFavoritesOpen(false)}
                      aria-label="Kapat"
                      className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-primary cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  {favoriteItems.length === 0 ? (
                    <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-2 text-center">
                      Henüz favori eklemediniz. Kategori kartlarındaki kalp simgesine tıklayın.
                    </p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {favoriteItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 p-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
                        >
                          <button
                            type="button"
                            onClick={() => handleNav(item.targetPage, item.targetAnchor)}
                            className="text-left min-w-0 flex-1 cursor-pointer"
                          >
                            <p className="text-label-sm text-light-on-surface dark:text-dark-on-surface truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                              {item.subtitle}
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(item.id)}
                            aria-label="Favoriden çıkar"
                            className="p-1 text-error hover:bg-error/10 rounded-lg cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Cart */}
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Sepeti Aç"
            className="inline-flex relative items-center justify-center w-10 h-10 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-primary transition-colors duration-150 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span
              role="status"
              className="absolute -top-1.5 -right-1.5 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-on-primary tabular-nums text-label-sm"
            >
              {totalCount}
            </span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Tema Değiştir"
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-primary transition-colors duration-150 cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Primary Orange CTA */}
          <button
            type="button"
            onClick={() =>
              page === 'calculator'
                ? handleNav('calculator', 'teklif-formu')
                : handleNav('calculator')
            }
            className="hidden sm:inline-flex items-center justify-center gap-2 px-5 h-10 rounded-xl bg-primary text-on-primary font-body text-label-lg hover:bg-industrial-orange-hover active:scale-95 transition-all duration-150 shadow-md shadow-primary/20 whitespace-nowrap cursor-pointer"
          >
            {page === 'calculator' ? (
              <>
                <FileText className="w-4 h-4" />
                <span>Teklif Oluştur</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                <span>Teklif Al</span>
              </>
            )}
          </button>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Menüyü Aç"
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
