import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { IMAGES } from '../data/siteData';
import { SafeImage } from '../components/SafeImage';

const FAQS = [
  {
    q: 'Sipariş öncesi ücretsiz tasarım kontrolü yapıyor musunuz?',
    a: 'Evet. Yüklediğiniz görsellerin DPI çözünürlüğü, renk profili (CMYK) ve kesim payı baskı öncesinde uzman ekibimiz tarafından ücretsiz kontrol edilir.',
  },
  {
    q: 'Trabzon dışına kargo gönderiminiz var mı?',
    a: 'Türkiye’nin 81 iline anlaşmalı kargo ve paletli ambar ile sigortalı gönderim yapıyoruz. Trabzon merkezde ise atölyemizden doğrudan teslim alabilirsiniz.',
  },
  {
    q: 'Minimum sipariş adedi bulunuyor mu?',
    a: 'Kişiye özel hediyeliklerde (kupa, termos, tişört, plaket) 1 adet bile üretim yapıyoruz. Kurumsal promosyon ve tabela işlerinde ise kademeli B2B iskonto uygulanır.',
  },
  {
    q: 'Acil işler için aynı gün üretim mümkün mü?',
    a: 'Saat 14:00’e kadar baskı onayı verilen dijital baskı, DTF, lazer ve süblimasyon siparişlerinde ekspres aynı gün çıkış seçeneğimiz aktiftir.',
  },
];

export const ContactPage: React.FC = () => {
  const { saveQuote, navigate, siteSettings } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Genel Teklif & Sipariş');
  const [message, setMessage] = useState('');
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const cleanTel = siteSettings.phone.replace(/\D/g, '').replace(/^0/, '+90');
  const cleanMobile = siteSettings.mobile.replace(/\D/g, '').replace(/^0/, '+90');
  const cleanWhatsapp = siteSettings.whatsapp.replace(/\D/g, '').replace(/^0/, '90');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    const saved = saveQuote({
      firmName: name.trim(),
      phone: phone.trim(),
      note: message.trim(),
      technology: subject,
      summary: 'İletişim Formu',
      total: 0,
    });
    setSubmittedCode(saved.code);
    setName('');
    setPhone('');
    setMessage('');
  };

  return (
    <main className="flex-1">
      {/* HERO */}
      <section className="relative overflow-hidden bg-dark-surface border-b border-dark-outline-variant py-14 md:py-20">
        <SafeImage
          src={IMAGES.heroCreativeLaser}
          alt="Yöresel Dijital Baskı iletişim ve teklif merkezi"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-dark-surface via-dark-surface/85 to-dark-surface/60" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 flex flex-col gap-3 max-w-3xl">
          <span className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-primary/15 border border-primary/35 font-mono text-label-sm text-primary">
            <Sparkles className="w-4 h-4 card-icon-motion" />
            TRABZON MERKEZ ATÖLYE &amp; HIZLI TEKLİF
          </span>
          <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-dark-on-surface text-balance">
            İletişim ve Teklif Masası
          </h1>
          <p className="text-body-md text-zinc-200/90">
            Proje keşfi, B2B bayilik, toplu promosyon siparişi veya teknik dosya danışmanlığı için
            ekibimize doğrudan ulaşın.
          </p>
        </div>
      </section>

      {/* CONTACT INFO CARDS */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 pt-12 pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="showcase-card group relative overflow-hidden rounded-2xl bg-dark-surface-container border border-dark-outline-variant hover:border-primary p-5 flex flex-col gap-3">
            <SafeImage
              src={IMAGES.parkurBackdrop}
              alt="Merkez Adres"
              className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-24 group-hover:opacity-44 group-hover:scale-110 transition-all duration-500"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/88 via-black/74 to-black/62" />
            <span className="relative z-10 w-10 h-10 rounded-xl bg-dark-surface/85 border border-primary/40 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-primary card-icon-motion" />
            </span>
            <div className="relative z-10">
              <span className="font-mono text-[11px] text-primary">Merkez Adres</span>
              <p className="text-body-md text-dark-on-surface font-medium mt-0.5">
                {siteSettings.address}
              </p>
            </div>
          </div>

          <div className="showcase-card group relative overflow-hidden rounded-2xl bg-dark-surface-container border border-dark-outline-variant hover:border-primary p-5 flex flex-col gap-3">
            <SafeImage
              src={IMAGES.heroRealUvPress}
              alt="Telefon & Cep"
              className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-24 group-hover:opacity-44 group-hover:scale-110 transition-all duration-500"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/88 via-black/74 to-black/62" />
            <span className="relative z-10 w-10 h-10 rounded-xl bg-dark-surface/85 border border-primary/40 flex items-center justify-center">
              <Phone className="w-5 h-5 text-primary card-icon-motion" />
            </span>
            <div className="relative z-10 flex flex-col gap-0.5">
              <span className="font-mono text-[11px] text-primary">Telefon &amp; Cep</span>
              <a
                href={`tel:${cleanTel}`}
                className="text-body-md font-mono text-dark-on-surface font-medium hover:text-primary transition-colors tabular-nums"
              >
                {siteSettings.phone}
              </a>
              <a
                href={`tel:${cleanMobile}`}
                className="text-body-sm font-mono text-zinc-200/90 hover:text-primary transition-colors tabular-nums"
              >
                Cep: {siteSettings.mobile}
              </a>
            </div>
          </div>

          <div className="showcase-card group relative overflow-hidden rounded-2xl bg-dark-surface-container border border-dark-outline-variant hover:border-primary p-5 flex flex-col gap-3">
            <SafeImage
              src={IMAGES.catDigital}
              alt="E-Posta"
              className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-24 group-hover:opacity-44 group-hover:scale-110 transition-all duration-500"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/88 via-black/74 to-black/62" />
            <span className="relative z-10 w-10 h-10 rounded-xl bg-dark-surface/85 border border-primary/40 flex items-center justify-center">
              <Mail className="w-5 h-5 text-primary card-icon-motion" />
            </span>
            <div className="relative z-10 flex flex-col gap-0.5">
              <span className="font-mono text-[11px] text-primary">E-Posta</span>
              <a
                href={`mailto:${siteSettings.email}`}
                className="text-body-md text-dark-on-surface font-medium hover:text-primary transition-colors break-all"
              >
                {siteSettings.email}
              </a>
            </div>
          </div>

          <div className="showcase-card group relative overflow-hidden rounded-2xl bg-dark-surface-container border border-dark-outline-variant hover:border-primary p-5 flex flex-col gap-3">
            <SafeImage
              src={IMAGES.heroRealFlatbed}
              alt="WhatsApp & Çalışma Saatleri"
              className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-24 group-hover:opacity-44 group-hover:scale-110 transition-all duration-500"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/88 via-black/74 to-black/62" />
            <span className="relative z-10 w-10 h-10 rounded-xl bg-dark-surface/85 border border-primary/40 flex items-center justify-center">
              <Clock className="w-5 h-5 text-primary card-icon-motion" />
            </span>
            <div className="relative z-10 flex flex-col gap-0.5">
              <span className="font-mono text-[11px] text-primary">WhatsApp &amp; Mesai</span>
              <a
                href={`https://wa.me/${cleanWhatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-body-md font-mono text-success font-medium hover:underline tabular-nums"
              >
                {siteSettings.whatsapp}
              </a>
              <p className="text-body-sm text-zinc-200/85">{siteSettings.workingHours}</p>
            </div>
          </div>
        </div>
      </section>

      {/* FORM + LOCATION CARD */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-2xl bg-dark-surface-container border border-dark-outline-variant shadow-[0_14px_34px_rgba(0,0,0,0.34)] p-6 md:p-8 flex flex-col gap-4"
        >
          <div className="border-b border-dark-outline-variant pb-4">
            <h2 className="font-headline text-title-lg text-dark-on-surface">Hızlı Mesaj &amp; Teklif Formu</h2>
            <p className="text-body-sm text-zinc-200/80 mt-0.5">
              Ortalama dönüş süremiz mesai saatleri içinde 25 dakikadır.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-label-sm text-zinc-200">Ad Soyad / Firma</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Örn: Ahmet Yılmaz"
                className="w-full rounded-xl bg-dark-surface border border-dark-outline-variant px-4 py-3 text-body-md text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-label-sm text-zinc-200">Telefon / WhatsApp</span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+90 5XX XXX XX XX"
                className="w-full rounded-xl bg-dark-surface border border-dark-outline-variant px-4 py-3 text-body-md text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-label-sm text-zinc-200">Konu</span>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl bg-dark-surface border border-dark-outline-variant px-4 py-3 text-body-md text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            >
              <option>Genel Teklif &amp; Sipariş</option>
              <option>UV Baskı / Tabela Keşfi</option>
              <option>DTF &amp; Tekstil Toplu Baskı</option>
              <option>Lazer Kesim &amp; Markalama</option>
              <option>B2B Bayilik Görüşmesi</option>
              <option>Sipariş Durumu / Destek</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-label-sm text-zinc-200">Mesajınız</span>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="İstediğiniz ürün, ölçü, adet ve teslim tarihi hakkında kısaca bilgi verin..."
              className="w-full rounded-xl bg-dark-surface border border-dark-outline-variant px-4 py-3 text-body-md text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </label>

          {submittedCode && (
            <div className="flex items-center gap-2 rounded-xl bg-success/15 border border-success/40 px-4 py-3 text-body-sm text-success">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Talebiniz {submittedCode} koduyla kaydedildi. En kısa sürede dönüş yapılacaktır.</span>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="submit"
              className="flex-1 min-w-[200px] py-3.5 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover inline-flex items-center justify-center gap-2 shadow-lg shadow-primary/25 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Mesajı Gönder</span>
            </button>
            <a
              href={`https://wa.me/${cleanWhatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 rounded-xl bg-success/15 border border-success/40 text-success hover:bg-success hover:text-black text-label-lg inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp: {siteSettings.whatsapp}</span>
            </a>
          </div>
        </form>

        {/* Location & Quick Action Cards */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="showcase-card group relative overflow-hidden rounded-2xl bg-dark-surface-container border border-dark-outline-variant hover:border-primary p-6 min-h-[260px] flex flex-col justify-between">
            <SafeImage
              src={IMAGES.heroRealLaser}
              alt="Trabzon Ortahisar üretim tesisi"
              className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-35 group-hover:opacity-55 group-hover:scale-110 transition-all duration-500"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/92 via-black/68 to-black/40" />
            <div className="relative z-10 flex items-center gap-2">
              <span className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-primary card-icon-motion" />
              </span>
              <span className="font-mono text-label-sm text-primary">ORTAHİSAR / TRABZON</span>
            </div>
            <div className="relative z-10">
              <h3 className="font-headline text-title-lg text-dark-on-surface">
                Üretim Tesisimizi Ziyaret Edin
              </h3>
              <p className="text-body-sm text-zinc-200/90 mt-1">
                Malzeme numunelerini yerinde inceleyin, renk provanızı canlı görün ve siparişinizi
                doğrudan teslim alın.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('calculator')}
            className="showcase-card group relative overflow-hidden text-left rounded-2xl bg-dark-surface-container border border-dark-outline-variant hover:border-primary p-5 flex items-center justify-between gap-4 cursor-pointer"
          >
            <SafeImage
              src={IMAGES.catSignage}
              alt=""
              className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-22 group-hover:opacity-40 transition-opacity"
            />
            <div className="pointer-events-none absolute inset-0 bg-black/75" />
            <div className="relative z-10">
              <span className="font-mono text-[11px] text-primary">7/24 OTOMATİK</span>
              <p className="font-headline text-title-md text-dark-on-surface">
                Anlık Fiyat Hesaplayıcıyı Aç
              </p>
            </div>
            <span className="relative z-10 px-4 py-2 rounded-xl bg-primary text-on-primary text-label-sm font-bold shrink-0">
              Hesapla
            </span>
          </button>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 pt-6 pb-20">
        <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-6">
          Sıkça Sorulan Sorular
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FAQS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <button
                key={item.q}
                type="button"
                onClick={() => setOpenFaq(open ? -1 : idx)}
                className={`showcase-card group relative overflow-hidden text-left rounded-2xl bg-dark-surface-container border p-5 cursor-pointer ${
                  open ? 'border-primary' : 'border-dark-outline-variant hover:border-primary'
                }`}
              >
                <SafeImage
                  src={IMAGES.categoriesBackdrop}
                  alt=""
                  className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-15"
                />
                <div className="pointer-events-none absolute inset-0 bg-black/80" />
                <div className="relative z-10 flex items-start justify-between gap-3">
                  <span className="font-headline text-title-md text-dark-on-surface">{item.q}</span>
                  <span className="font-mono text-primary font-bold text-lg leading-none">
                    {open ? '−' : '+'}
                  </span>
                </div>
                {open && (
                  <p className="relative z-10 mt-3 text-body-sm text-zinc-200/85 leading-relaxed">
                    {item.a}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
};
