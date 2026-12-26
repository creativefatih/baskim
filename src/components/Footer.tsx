import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { page, navigate, siteSettings } = useApp();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const cleanTel = siteSettings.phone.replace(/\D/g, '').replace(/^0/, '+90');
  const cleanMobile = siteSettings.mobile.replace(/\D/g, '').replace(/^0/, '+90');
  const cleanWhatsapp = siteSettings.whatsapp.replace(/\D/g, '').replace(/^0/, '90');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  if (page !== 'home') {
    return (
      <footer className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 pt-8 pb-20 sm:py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-3 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center font-headline font-extrabold text-sm">
              YDB
            </div>
            <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Yöresel Dijital Baskı 360°
            </span>
          </button>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center sm:text-right sm:mr-60">
            {siteSettings.address} • {siteSettings.phone}
          </p>
        </div>
      </footer>
    );
  }

  return (
    <footer
      id="iletisim"
      className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant"
    >
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary text-on-primary flex items-center justify-center font-headline font-extrabold">
              YDB
            </div>
            <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Yöresel Dijital Baskı
            </span>
          </div>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Trabzon merkezli endüstriyel dijital baskı, lazer kesim, reklam ve kurumsal promosyon
            üretim tesisi.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 items-start">
          <h4 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface mb-1">
            Hızlı Bağlantılar
          </h4>
          <button
            type="button"
            onClick={() => navigate('portal')}
            className="text-body-sm text-primary font-medium hover:underline cursor-pointer"
          >
            Portal (Müşteri · B2B · Yönetici)
          </button>
          <button
            type="button"
            onClick={() => navigate('corporate')}
            className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-primary cursor-pointer"
          >
            Kurumsal &amp; B2B Bayilik
          </button>
          <button
            type="button"
            onClick={() => navigate('products')}
            className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-primary cursor-pointer"
          >
            Ürün Kataloğu
          </button>
          <button
            type="button"
            onClick={() => navigate('machines')}
            className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-primary cursor-pointer"
          >
            Üretim Parkuru
          </button>
          <button
            type="button"
            onClick={() => navigate('calculator')}
            className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-primary cursor-pointer"
          >
            Fiyat Hesaplama
          </button>
          <button
            type="button"
            onClick={() => navigate('studio')}
            className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-primary cursor-pointer"
          >
            Kendin Tasarla 3D
          </button>
          <button
            type="button"
            onClick={() => navigate('contact')}
            className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-primary cursor-pointer"
          >
            İletişim
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <h4 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface mb-1">
            İletişim &amp; Çalışma
          </h4>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {siteSettings.address}
          </p>
          <a
            href={`tel:${cleanTel}`}
            className="text-body-sm font-mono text-light-on-surface dark:text-dark-on-surface hover:text-primary tabular-nums transition-colors"
          >
            Tel: {siteSettings.phone}
          </a>
          <a
            href={`tel:${cleanMobile}`}
            className="text-body-sm font-mono text-light-on-surface dark:text-dark-on-surface hover:text-primary tabular-nums transition-colors"
          >
            Cep: {siteSettings.mobile}
          </a>
          <a
            href={`https://wa.me/${cleanWhatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-body-sm font-mono text-success hover:underline tabular-nums"
          >
            WhatsApp: {siteSettings.whatsapp}
          </a>
          <a
            href={`mailto:${siteSettings.email}`}
            className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-primary transition-colors"
          >
            {siteSettings.email}
          </a>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {siteSettings.workingHours}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <h4 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            Bülten &amp; Kampanyalar
          </h4>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Yeni makine parkuru ve B2B sezon fiyatlarından haberdar olun.
          </p>
          <form onSubmit={handleSubscribe} className="flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSubscribed(false);
              }}
              placeholder="E-posta adresiniz"
              className="flex-1 min-w-0 rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover shrink-0 cursor-pointer"
            >
              Katıl
            </button>
          </form>
          {subscribed && (
            <p className="text-body-sm text-success">Bülten kaydınız başarıyla alındı.</p>
          )}
        </div>
      </div>
      <div className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-5 pb-24 text-center text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
        © 2026 Yöresel Dijital Baskı 360°. Tüm hakları saklıdır.
      </div>
    </footer>
  );
};
