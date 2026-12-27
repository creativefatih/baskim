import React from 'react';
import { ChevronDown, ShieldCheck, Store, X, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const MobileDrawer: React.FC = () => {
  const { mobileMenuOpen, setMobileMenuOpen, navigate, page, machines, isAdmin, isApprovedB2B, firebaseUser, siteSettings } = useApp();
  const activeMachineCount = machines.filter((m) => (m.status || 'active') === 'active').length;
  const logoSrc =
    siteSettings.headerLogoUrl?.trim() ||
    '/assets/aistudio/Yatay_Trabzon_Bask__Merkezi_Logosu_71285a00.png';

  if (!mobileMenuOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-dark-surface/80 backdrop-blur-sm flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) setMobileMenuOpen(false);
      }}
    >
      <div className="w-80 max-w-[85vw] bg-light-surface-container dark:bg-dark-surface-container border-l border-light-outline-variant dark:border-dark-outline-variant h-full p-6 flex flex-col justify-between overflow-y-auto">
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <button
              type="button"
              onClick={() => navigate('home', 'hero')}
              aria-label="Trabzon Baskı Merkezi"
              className="inline-flex items-center rounded-lg dark:bg-white/95 dark:px-2 dark:py-1 cursor-pointer"
            >
              <img
                src={logoSrc}
                alt={siteSettings.brandName || 'Trabzon Baskı Merkezi'}
                className="h-12 w-auto max-w-[205px] object-contain"
              />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Menüyü Kapat"
              className="w-9 h-9 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface dark:text-dark-on-surface cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex flex-col gap-2">
            {/* 1. Anasayfa */}
            <button
              type="button"
              onClick={() => navigate('home', 'hero')}
              className={`px-3 py-2.5 rounded-xl text-left text-title-md transition-colors cursor-pointer ${
                page === 'home'
                  ? 'bg-primary/15 border border-primary/30 text-primary'
                  : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
              }`}
            >
              Anasayfa
            </button>

            {/* 2. Kurumsal */}
            <button
              type="button"
              onClick={() => navigate('corporate')}
              className={`px-3 py-2.5 rounded-xl text-left text-title-md transition-colors cursor-pointer ${
                page === 'corporate'
                  ? 'bg-primary/15 border border-primary/30 text-primary'
                  : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
              }`}
            >
              Kurumsal
            </button>

            {/* 3. Ürünler */}
            <button
              type="button"
              onClick={() => navigate('products')}
              className={`px-3 py-2.5 rounded-xl text-left text-title-md transition-colors cursor-pointer ${
                page === 'products'
                  ? 'bg-primary/15 border border-primary/30 text-primary'
                  : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
              }`}
            >
              Ürünler
            </button>

            {/* 4. Üretim Parkuru */}
            <details
              open={
                page === 'machines' ||
                page === 'calculator' ||
                page === 'tracking' ||
                page.startsWith('service-')
              }
              className="group rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
            >
              <summary className="flex items-center justify-between px-3 py-2.5 text-title-md text-light-on-surface dark:text-dark-on-surface cursor-pointer list-none">
                <span>Üretim Parkuru</span>
                <ChevronDown className="w-5 h-5 transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-3 pb-2.5 flex flex-col items-start gap-1 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 pt-2">
                {(
                  [
                    ['machines', `Tüm Makine Parkuru (${activeMachineCount} Hat)`],
                    ['service-uv-baski', 'UV Baskı'],
                    ['service-dtf-baski', 'DTF Baskı'],
                    ['service-afis-poster', 'Afiş & Poster'],
                    ['service-sublimasyon-baski', 'Süblimasyon Baskı'],
                    ['service-tekstil-baski', 'Tekstil Baskı'],
                    ['service-lazer-kesim', 'Lazer Kesim'],
                    ['service-lazer-markalama', 'Lazer Markalama'],
                    ['calculator', 'Fiyat Hesaplama'],
                    ['tracking', 'Sipariş Takip'],
                  ] as const
                ).map(([target, label]) => (
                  <button
                    key={target}
                    type="button"
                    onClick={() => navigate(target)}
                    className={`py-1.5 w-full text-left text-body-sm cursor-pointer ${
                      page === target
                        ? 'text-primary font-semibold'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-primary'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </details>

            {/* 5. Mağaza */}
            <button
              type="button"
              onClick={() => navigate('store')}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-title-md transition-colors cursor-pointer ${
                page === 'store'
                  ? 'bg-primary text-on-primary'
                  : 'bg-primary/15 border border-primary/30 text-primary'
              }`}
            >
              <Store className="w-5 h-5" />
              <span>Mağaza</span>
            </button>

            {/* 6. İletişim */}
            <button
              type="button"
              onClick={() => navigate('contact')}
              className={`px-3 py-2.5 rounded-xl text-left text-title-md transition-colors cursor-pointer ${
                page === 'contact'
                  ? 'bg-primary/15 border border-primary/30 text-primary'
                  : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
              }`}
            >
              İletişim
            </button>

            {/* 7. 3-Role Portal */}
            <button
              type="button"
              onClick={() => navigate('portal')}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-left text-title-md transition-colors cursor-pointer ${
                page === 'portal'
                  ? 'bg-primary/15 border border-primary/40 text-primary'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-primary'
              }`}
            >
              <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
              <span>
                {isAdmin
                  ? 'Yönetici Paneli'
                  : isApprovedB2B
                    ? 'B2B Portalı'
                    : firebaseUser
                      ? 'Hesabım / Portal'
                      : 'Portal (Müşteri · B2B · Admin)'}
              </span>
            </button>
          </nav>
        </div>

        <button
          type="button"
          onClick={() => navigate('calculator')}
          className="mt-6 w-full py-3 rounded-xl bg-primary text-on-primary text-center font-body text-label-lg flex items-center justify-center gap-2 hover:bg-industrial-orange-hover cursor-pointer"
        >
          <Zap className="w-4 h-4" />
          <span>Hemen Teklif Al</span>
        </button>
      </div>
    </div>
  );
};
