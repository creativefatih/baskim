import React from 'react';
import {
  ArrowRight,
  ArrowUp,
  Building2,
  Calculator,
  Clock,
  CreditCard,
  Home,
  Landmark,
  Layers,
  Lock,
  Mail,
  MapPin,
  Palette,
  Phone,
  PhoneCall,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageId } from '../data/siteData';
import { PWAInstallButton } from './PWAInstallButton';

const CORPORATE_LINKS: { pageId: PageId; label: string; icon: React.ReactNode }[] = [
  { pageId: 'home', label: 'Anasayfa', icon: <Home className="w-3.5 h-3.5" /> },
  { pageId: 'corporate', label: 'Kurumsal', icon: <Building2 className="w-3.5 h-3.5" /> },
  { pageId: 'machines', label: 'Üretim Parkuru', icon: <Layers className="w-3.5 h-3.5" /> },
  { pageId: 'store', label: 'Online Mağaza', icon: <ShoppingBag className="w-3.5 h-3.5" /> },
  { pageId: 'studio', label: 'Kendin Tasarla', icon: <Palette className="w-3.5 h-3.5" /> },
  { pageId: 'contact', label: 'İletişim', icon: <PhoneCall className="w-3.5 h-3.5" /> },
];

const PRODUCTION_LINKS: { pageId: PageId; label: string; dotColor: string }[] = [
  { pageId: 'service-uv-baski', label: 'Flatbed & Rulo UV Baskı', dotColor: 'bg-[#0098E5]' },
  { pageId: 'service-dtf-baski', label: 'DTF Tekstil Transfer', dotColor: 'bg-[#F4006B]' },
  { pageId: 'service-afis-poster', label: 'Afiş, Branda & Poster', dotColor: 'bg-[#FCD400]' },
  { pageId: 'service-sublimasyon-baski', label: 'Süblimasyon Baskı', dotColor: 'bg-[#001C3E] dark:bg-sky-300' },
  { pageId: 'service-lazer-markalama', label: 'Fiber Lazer Markalama', dotColor: 'bg-[#1C1C1E] dark:bg-slate-300' },
  { pageId: 'service-laminasyon', label: 'Laminasyon & Koruma', dotColor: 'bg-[#FCD400]' },
];

const SOCIAL_ITEMS: {
  key: 'instagram' | 'facebook' | 'youtube' | 'linkedin' | 'x';
  name: string;
  hoverClass: string;
  icon: React.ReactNode;
}[] = [
  {
    key: 'instagram',
    name: 'Instagram',
    hoverClass: 'hover:bg-[#F4006B] hover:border-[#F4006B] hover:text-white',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
      </svg>
    ),
  },
  {
    key: 'facebook',
    name: 'Facebook',
    hoverClass: 'hover:bg-[#0098E5] hover:border-[#0098E5] hover:text-white',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M14 9h3V5.5h-3c-2.5 0-4 1.6-4 4V12H7v3.5h3V21h3.5v-5.5h3l.5-3.5h-3.5V9.8c0-.5.2-.8.5-.8Z" />
      </svg>
    ),
  },
  {
    key: 'youtube',
    name: 'YouTube',
    hoverClass: 'hover:bg-[#DC2626] hover:border-[#DC2626] hover:text-white',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.28 5 12 5 12 5s-6.28 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2C2 8.77 2 12 2 12s0 3.23.4 4.8a2.5 2.5 0 0 0 1.76 1.77C5.72 19 12 19 12 19s6.28 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77C22 15.23 22 12 22 12s0-3.23-.4-4.8ZM10 15.2V8.8l5.2 3.2-5.2 3.2Z" />
      </svg>
    ),
  },
  {
    key: 'linkedin',
    name: 'LinkedIn',
    hoverClass: 'hover:bg-[#001C3E] hover:border-[#001C3E] hover:text-white',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M6.5 8.5H3.5V20h3V8.5ZM5 3.75a1.85 1.85 0 1 0 0 3.7 1.85 1.85 0 0 0 0-3.7ZM20.5 13.4c0-3.1-1.7-4.9-4.2-4.9-1.9 0-2.8 1-3.3 1.8V8.5h-3V20h3v-6.1c0-1.6.8-2.6 2.2-2.6 1.3 0 2.3.9 2.3 2.6V20h3v-6.6Z" />
      </svg>
    ),
  },
  {
    key: 'x',
    name: 'X',
    hoverClass: 'hover:bg-[#1C1C1E] hover:border-[#1C1C1E] hover:text-white',
    icon: (
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
        <path d="M18.2 3h3.1l-6.8 7.8L22.5 21h-6.2l-4.9-6.4L5.8 21H2.7l7.3-8.4L2.3 3h6.4l4.4 5.8L18.2 3Zm-1.1 16.1h1.7L7.9 4.8H6.1l11 14.3Z" />
      </svg>
    ),
  },
];

export const Footer: React.FC = () => {
  const { navigate, siteSettings } = useApp();

  const cleanTel = siteSettings.phone.replace(/\D/g, '').replace(/^0/, '+90');
  const cleanWhatsapp = siteSettings.whatsapp.replace(/\D/g, '').replace(/^0/, '90');
  const footerDisplayAddress = siteSettings.address
    .replace(/,?\s*Ortahisar\s*\/\s*Trabzon/gi, '')
    .trim();
  const footerLogoSrc =
    siteSettings.footerLogoUrl?.trim() ||
    '/assets/aistudio/_effaf_Arka_Planl__Trabzon_Bask__Logosu_3073b40a.png';
  const socialLinks = siteSettings.socialLinks || {};

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      id="iletisim"
      className="relative overflow-hidden bg-[#F4F8FD] dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant"
    >
      {/* Signature CMYK registration bar from logo */}
      <div className="h-1.5 w-full cmyk-accent-bar" />

      {/* Subtle architectural print-grid overlay */}
      <div className="pointer-events-none absolute inset-0 b2b-grid-bg opacity-55 dark:opacity-25" />

      {/* Top Corporate Action, Trust & Payment Options Strip */}
      <div className="relative z-10 border-b border-light-outline-variant dark:border-dark-outline-variant bg-white/90 dark:bg-dark-surface/75 backdrop-blur-sm">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-6 flex flex-col gap-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
              <div className="flex items-center gap-3 text-brand-navy dark:text-dark-on-surface">
                <span className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 flex items-center justify-center shrink-0">
                  <Zap className="w-4.5 h-4.5 text-[#0098E5]" />
                </span>
                <div className="flex flex-col leading-tight">
                  <span className="text-label-lg font-bold">Hızlı &amp; Planlı Üretim</span>
                  <span className="text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Kendi tesisimizde zamanında teslimat
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-brand-navy dark:text-dark-on-surface">
                <span className="w-10 h-10 rounded-xl bg-pink-50 dark:bg-pink-500/15 border border-pink-200 dark:border-pink-500/30 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4.5 h-4.5 text-[#F4006B]" />
                </span>
                <div className="flex flex-col leading-tight">
                  <span className="text-label-lg font-bold">FOGRA39 CMYK</span>
                  <span className="text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    300 DPI ücretsiz grafik kontrol
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-brand-navy dark:text-dark-on-surface">
                <span className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 flex items-center justify-center shrink-0">
                  <Truck className="w-4.5 h-4.5 text-[#B48A00] dark:text-[#FCD400]" />
                </span>
                <div className="flex flex-col leading-tight">
                  <span className="text-label-lg font-bold">81 İle Sigortalı Kargo</span>
                  <span className="text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Özel korumalı kurumsal sevkiyat
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => navigate('calculator')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-on-primary text-label-sm font-bold hover:bg-industrial-orange-hover hover:-translate-y-0.5 transition-all shadow-md shadow-primary/20 cursor-pointer whitespace-nowrap"
              >
                <Calculator className="w-4 h-4" />
                <span>Hemen Fiyat Hesapla</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('tracking')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-navy text-white dark:bg-white dark:text-brand-navy text-label-sm font-bold hover:bg-brand-navy-mid dark:hover:bg-sky-50 hover:-translate-y-0.5 transition-all cursor-pointer whitespace-nowrap"
              >
                <Truck className="w-4 h-4" />
                <span>Sipariş Takip</span>
              </button>
            </div>
          </div>

          {/* Payment Options Sub-bar */}
          <div className="pt-4 border-t border-slate-200/80 dark:border-dark-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-brand-navy dark:text-slate-100">
              <Lock className="w-4 h-4 text-[#16A34A] shrink-0" />
              <span className="text-xs font-bold tracking-wide uppercase">
                Güvenli Ödeme Seçenekleri
              </span>
              <span className="hidden md:inline text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                • 256-Bit SSL Korumalı Altyapı
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-lg bg-slate-50 dark:bg-dark-surface-container border border-slate-200 dark:border-dark-outline-variant text-[12px] font-black italic tracking-tight text-[#1A1F71] dark:text-sky-300 shadow-2xs">
                VISA
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-50 dark:bg-dark-surface-container border border-slate-200 dark:border-dark-outline-variant text-[11px] font-bold text-brand-navy dark:text-slate-100 shadow-2xs">
                <span className="inline-flex items-center" aria-hidden="true">
                  <span className="w-3 h-3 rounded-full bg-[#EB001B]" />
                  <span className="w-3 h-3 rounded-full bg-[#F79E1B] -ml-1.5 opacity-90" />
                </span>
                <span>Mastercard</span>
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-lg bg-slate-50 dark:bg-dark-surface-container border border-slate-200 dark:border-dark-outline-variant text-[11px] font-extrabold tracking-wide text-[#0098E5] shadow-2xs">
                TROY
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-50 dark:bg-dark-surface-container border border-slate-200 dark:border-dark-outline-variant text-[11px] font-bold text-brand-navy dark:text-slate-100 shadow-2xs">
                <CreditCard className="w-3.5 h-3.5 text-[#0098E5]" />
                <span>Taksitli Kart</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-50 dark:bg-dark-surface-container border border-slate-200 dark:border-dark-outline-variant text-[11px] font-bold text-brand-navy dark:text-slate-100 shadow-2xs">
                <Landmark className="w-3.5 h-3.5 text-[#16A34A]" />
                <span>Havale / EFT</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main 4-Column Corporate Grid */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-12 md:py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
        {/* Column 1: Centered Pure Standalone Transparent Brand Logo (3 cols) */}
        <div className="lg:col-span-3 flex flex-col items-center text-center justify-center">
          <button
            type="button"
            onClick={() => navigate('home', 'hero')}
            aria-label="Trabzon Baskı Merkezi — Anasayfa"
            className="group mx-auto inline-flex items-center justify-center rounded-2xl p-2 dark:bg-white/95 dark:px-5 dark:py-3.5 dark:shadow-lg cursor-pointer transition-transform duration-200 hover:scale-[1.03]"
          >
            <img
              src={footerLogoSrc}
              alt={`${siteSettings.brandName || 'Trabzon Baskı Merkezi'} Şeffaf Logo`}
              width={240}
              height={240}
              loading="eager"
              className="w-52 sm:w-60 h-auto object-contain mx-auto"
            />
          </button>
        </div>

        {/* Column 2: Kurumsal & Hızlı Erişim (Sleek Icon Buttons, 3 cols) */}
        <div className="lg:col-span-3 flex flex-col gap-3.5">
          <h4 className="font-headline text-title-md font-extrabold text-brand-navy dark:text-white flex items-center gap-2">
            <span className="w-1.5 h-5 rounded-full bg-[#0098E5]" />
            Kurumsal
          </h4>
          <ul className="flex flex-col gap-1.5 w-full">
            {CORPORATE_LINKS.map((link) => (
              <li key={link.pageId}>
                <button
                  type="button"
                  onClick={() => navigate(link.pageId)}
                  className="group w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-dark-surface-container border border-slate-200/90 dark:border-dark-outline-variant text-[13px] font-bold text-brand-navy dark:text-slate-100 shadow-xs hover:bg-[#0098E5] hover:text-white hover:border-[#0098E5] hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#0098E5]/20 transition-all duration-150 text-left cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    <span className="w-4 h-4 text-[#0098E5] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      {link.icon}
                    </span>
                    <span className="truncate">{link.label}</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Üretim Parkuru & Baskı Hatları (Button-styled menu items) */}
        <div className="lg:col-span-3 flex flex-col gap-3.5">
          <h4 className="font-headline text-title-md font-extrabold text-brand-navy dark:text-white flex items-center gap-2">
            <span className="w-1.5 h-5 rounded-full bg-[#F4006B]" />
            Üretim Hatlarımız
          </h4>
          <ul className="flex flex-col gap-1.5 w-full">
            {PRODUCTION_LINKS.map((srv) => (
              <li key={srv.pageId}>
                <button
                  type="button"
                  onClick={() => navigate(srv.pageId)}
                  className="group w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-dark-surface-container border border-slate-200/90 dark:border-dark-outline-variant text-[13px] font-bold text-brand-navy dark:text-slate-100 shadow-xs hover:bg-brand-navy hover:text-white hover:border-brand-navy dark:hover:bg-[#0098E5] dark:hover:border-[#0098E5] hover:-translate-y-0.5 hover:shadow-md transition-all duration-150 text-left cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${srv.dotColor} group-hover:bg-white transition-colors`} />
                    <span className="truncate">{srv.label}</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 4: İletişim & Sosyal Medya (3 cols) */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <h4 className="font-headline text-title-md font-extrabold text-brand-navy dark:text-white flex items-center gap-2">
            <span className="w-1.5 h-5 rounded-full bg-[#FCD400]" />
            İletişim &amp; Sosyal Medya
          </h4>

          <div className="flex flex-col gap-2.5 text-sm">
            <div className="flex items-start gap-2.5 font-semibold text-brand-navy/90 dark:text-slate-100">
              <MapPin className="w-4 h-4 text-[#0098E5] shrink-0 mt-0.5" />
              <span>{footerDisplayAddress}</span>
            </div>

            <a
              href={`tel:${cleanTel}`}
              className="flex items-center gap-2.5 font-mono font-bold tabular-nums text-brand-navy dark:text-white hover:text-[#0098E5] transition-colors"
            >
              <Phone className="w-4 h-4 text-[#0098E5] shrink-0" />
              <span>{siteSettings.phone}</span>
            </a>

            <a
              href={`https://wa.me/${cleanWhatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp ${siteSettings.whatsapp}`}
              title="WhatsApp ile İletişime Geç"
              className="inline-flex items-center gap-2.5 font-mono font-bold text-[#15803D] dark:text-[#4ADE80] hover:underline tabular-nums w-fit"
            >
              <span className="w-5 h-5 rounded-md bg-[#25D366] text-white flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.85 9.85 0 0 0 12.04 2Zm5.82 14.12c-.24.68-1.42 1.31-1.96 1.39-.5.07-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.93-4.37-.15-.19-1.18-1.57-1.18-2.99 0-1.43.75-2.13 1.01-2.42.27-.29.58-.36.77-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .9 2.15.07.14.12.31.02.5-.09.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.58.17.29.75 1.23 1.61 1.99 1.1.98 2.04 1.29 2.33 1.43.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.2-.29.39-.24.65-.14.27.09 1.69.8 1.98.94.29.15.48.22.55.34.08.12.08.69-.16 1.37Z" />
                </svg>
              </span>
              <span>{siteSettings.whatsapp}</span>
            </a>

            <a
              href={`mailto:${siteSettings.email}`}
              className="flex items-center gap-2.5 font-semibold text-brand-navy/90 dark:text-slate-100 hover:text-[#0098E5] transition-colors break-all"
            >
              <Mail className="w-4 h-4 text-[#F4006B] shrink-0" />
              <span>{siteSettings.email}</span>
            </a>

            <div className="flex items-center gap-2.5 font-semibold text-brand-navy/90 dark:text-slate-100">
              <Clock className="w-4 h-4 text-[#B48A00] dark:text-[#FCD400] shrink-0" />
              <span>{siteSettings.workingHours}</span>
            </div>
          </div>

          {/* Social Media Accounts (Linked when URL is configured in Admin Panel) */}
          <div className="pt-3 border-t border-light-outline-variant/80 dark:border-dark-outline-variant">
            <p className="text-label-sm font-semibold text-brand-navy dark:text-dark-on-surface mb-2.5">
              Sosyal Medya Hesaplarımız
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {SOCIAL_ITEMS.map((item) => {
                const rawUrl = socialLinks[item.key]?.trim() || '';
                const safeHref = rawUrl && /^https?:\/\//i.test(rawUrl) ? rawUrl : '';
                if (safeHref) {
                  return (
                    <a
                      key={item.name}
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.name}
                      title={item.name}
                      className={`w-10 h-10 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-brand-navy dark:text-dark-on-surface flex items-center justify-center shadow-sm transition-all duration-200 cursor-pointer ${item.hoverClass}`}
                    >
                      {item.icon}
                    </a>
                  );
                }
                return (
                  <button
                    key={item.name}
                    type="button"
                    aria-label={`${item.name} (Yakında)`}
                    title={`${item.name} (Yakında)`}
                    className={`w-10 h-10 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-brand-navy dark:text-dark-on-surface flex items-center justify-center shadow-sm transition-all duration-200 cursor-default ${item.hoverClass}`}
                  >
                    {item.icon}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Back-to-Top Bar */}
      <div className="relative z-10 border-t border-light-outline-variant dark:border-dark-outline-variant bg-brand-navy text-white/90 dark:bg-dark-surface">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-4 pb-20 sm:py-4 sm:pr-72 flex flex-col sm:flex-row items-center justify-start gap-3 sm:gap-5 text-body-sm">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 text-center sm:text-left">
            <span className="font-semibold text-white">
              © 2026 {siteSettings.brandName || 'Trabzon Baskı Merkezi'}
            </span>
            <span className="text-white/40 hidden sm:inline">•</span>
            <span className="text-white/75">
              {siteSettings.copyrightText?.trim() ||
                'Yöresel Dijital Baskı 360° — Tüm hakları saklıdır.'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#0098E5] text-white text-label-sm font-semibold transition-colors cursor-pointer shrink-0"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>Yukarı Çık</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
