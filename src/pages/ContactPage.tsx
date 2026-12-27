import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Send,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { IMAGES } from '../data/siteData';
import { SafeImage } from '../components/SafeImage';
import { TrabzonGoogleMap } from '../components/TrabzonGoogleMap';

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
  {
    q: 'Baskıya hangi dosya formatlarını göndermeliyim?',
    a: 'PDF, AI, CDR, EPS, yüksek çözünürlüklü PNG veya TIFF (300 DPI, CMYK) formatlarını doğrudan WhatsApp veya e-posta üzerinden iletebilirsiniz.',
  },
  {
    q: 'Kurumsal fatura ve havale/EFT seçeneği var mı?',
    a: 'Tüm siparişlerinizde resmi e-fatura düzenlenir. Kredi kartı, taksitli ödeme ve havale/EFT seçeneklerimiz aktiftir.',
  },
];

const QUICK_WA_TEMPLATES = [
  { label: 'Fiyat Teklifi İste', text: 'Merhaba, ürün ve baskı fiyat teklifi almak istiyorum.' },
  { label: 'Baskı Dosyası Gönder', text: 'Merhaba, baskı öncesi dosya kontrolü için tasarımımı paylaşmak istiyorum.' },
  { label: 'B2B Bayilik Görüşmesi', text: 'Merhaba, reklam ajansı / kurumsal bayi iş birliği hakkında görüşmek istiyorum.' },
];

function isShopOpenTR(): boolean {
  try {
    const now = new Date();
    const trStr = now.toLocaleString('en-US', { timeZone: 'Europe/Istanbul' });
    const tr = new Date(trStr);
    const day = tr.getDay(); // 0=Sun
    const mins = tr.getHours() * 60 + tr.getMinutes();
    if (day === 0) return false;
    return mins >= 8 * 60 + 30 && mins < 19 * 60;
  } catch {
    return true;
  }
}

export const ContactPage: React.FC = () => {
  const { saveQuote, navigate, siteSettings } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Genel Teklif & Sipariş');
  const [message, setMessage] = useState('');
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [faqQuery, setFaqQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const shopOpen = useMemo(() => isShopOpenTR(), []);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return FAQS;
    return FAQS.filter((f) => `${f.q} ${f.a}`.toLowerCase().includes(q));
  }, [faqQuery]);

  const cleanTel = siteSettings.phone.replace(/\D/g, '').replace(/^0/, '+90');
  const cleanMobile = siteSettings.mobile.replace(/\D/g, '').replace(/^0/, '+90');
  const cleanWhatsapp = siteSettings.whatsapp.replace(/\D/g, '').replace(/^0/, '90');

  const copyValue = (key: string, val: string) => {
    navigator.clipboard?.writeText(val).catch(() => undefined);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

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
    <main className="flex-1 bg-light-surface-container-low dark:bg-dark-surface">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#00122A] border-b border-light-outline-variant dark:border-dark-outline-variant py-14 md:py-20">
        <SafeImage
          src={IMAGES.heroCreativeLaser}
          alt="Trabzon Baskı Merkezi iletişim ve teklif masası"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-52"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#00122A]/95 via-[#001C3E]/82 to-[#00122A]/45" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#00122A]/85 via-transparent to-[#00122A]/25" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col gap-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-3 text-xs md:text-[13px] font-semibold text-white/90">
              <span className="font-mono font-bold text-[#38BDF8]">Trabzon Merkez Atölye</span>
              <span aria-hidden="true" className="w-6 h-0.5 bg-gradient-to-r from-[#0098E5] via-[#F4006B] to-[#FCD400]" />
              <span className={shopOpen ? 'text-emerald-300' : 'text-amber-300'}>
                {shopOpen ? 'Şu An Açık' : 'Mesai Dışı — Form Bırakın'}
              </span>
            </div>
            <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-white text-balance">
              İletişim ve Teklif Masası
            </h1>
            <p className="text-body-md text-slate-200">
              Proje keşfi, B2B bayilik, toplu promosyon siparişi veya teknik dosya danışmanlığı için
              ekibimize doğrudan ulaşın.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {QUICK_WA_TEMPLATES.map((tpl) => (
              <a
                key={tpl.label}
                href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(tpl.text)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-fluid inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/12 hover:bg-[#25D366] border border-white/25 hover:border-[#25D366] text-white text-xs font-semibold backdrop-blur-md transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{tpl.label}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT INFO CARDS WITH ONE-CLICK COPY */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 pt-10 pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              key: 'address',
              label: 'Merkez Adres',
              value: siteSettings.address,
              copyVal: siteSettings.address,
              icon: MapPin,
              href: null as string | null,
              extra: null as string | null,
            },
            {
              key: 'phone',
              label: 'Telefon & Cep',
              value: siteSettings.phone,
              copyVal: siteSettings.phone,
              icon: Phone,
              href: `tel:${cleanTel}`,
              extra: `Cep: ${siteSettings.mobile}`,
            },
            {
              key: 'email',
              label: 'E-Posta',
              value: siteSettings.email,
              copyVal: siteSettings.email,
              icon: Mail,
              href: `mailto:${siteSettings.email}`,
              extra: null,
            },
            {
              key: 'whatsapp',
              label: 'WhatsApp & Mesai',
              value: siteSettings.whatsapp,
              copyVal: siteSettings.whatsapp,
              icon: Clock,
              href: `https://wa.me/${cleanWhatsapp}`,
              extra: siteSettings.workingHours,
            },
          ].map((item) => {
            const Icon = item.icon;
            const copied = copiedKey === item.key;
            return (
              <div
                key={item.key}
                className="store-card rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 text-[#0098E5] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </span>
                  <button
                    type="button"
                    onClick={() => copyValue(item.key, item.copyVal)}
                    aria-label={`${item.label} kopyala`}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-slate-500 hover:text-primary hover:bg-sky-50 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Kopyalandı' : 'Kopyala'}</span>
                  </button>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-semibold text-[#0098E5]">{item.label}</span>
                  {item.href ? (
                    <a
                      href={item.href}
                      target={item.key === 'whatsapp' ? '_blank' : undefined}
                      rel={item.key === 'whatsapp' ? 'noopener noreferrer' : undefined}
                      className={`text-body-md font-semibold tabular-nums hover:underline break-all ${
                        item.key === 'whatsapp'
                          ? 'text-success font-mono'
                          : 'text-brand-navy dark:text-white'
                      }`}
                    >
                      {item.value}
                    </a>
                  ) : (
                    <p className="text-body-md font-semibold text-brand-navy dark:text-white">
                      {item.value}
                    </p>
                  )}
                  {item.extra && (
                    item.key === 'phone' ? (
                      <a
                        href={`tel:${cleanMobile}`}
                        className="text-xs font-mono text-slate-500 dark:text-slate-300 hover:text-primary tabular-nums"
                      >
                        {item.extra}
                      </a>
                    ) : (
                      <p className="text-xs text-slate-500 dark:text-slate-300">{item.extra}</p>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* FORM + MAP */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-3xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-sm p-6 md:p-8 flex flex-col gap-4"
        >
          <div className="border-b border-light-outline-variant dark:border-dark-outline-variant pb-4">
            <h2 className="font-headline text-title-lg font-bold text-brand-navy dark:text-white">
              Hızlı Mesaj &amp; Teklif Formu
            </h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Ortalama dönüş süremiz mesai saatleri içinde 25 dakikadır.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-brand-navy dark:text-slate-200">
                Ad Soyad / Firma *
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Örn: Ahmet Yılmaz"
                className="w-full rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3 text-sm text-brand-navy dark:text-white focus:outline-none focus:border-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-brand-navy dark:text-slate-200">
                Telefon / WhatsApp *
              </span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="05XX XXX XX XX"
                className="w-full rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3 text-sm text-brand-navy dark:text-white focus:outline-none focus:border-primary"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-brand-navy dark:text-slate-200">Konu</span>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3 text-sm text-brand-navy dark:text-white focus:outline-none focus:border-primary cursor-pointer"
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
            <span className="text-xs font-semibold text-brand-navy dark:text-slate-200">
              Mesajınız *
            </span>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="İstediğiniz ürün, ölçü, adet ve teslim tarihi hakkında kısaca bilgi verin..."
              className="w-full rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3 text-sm text-brand-navy dark:text-white focus:outline-none focus:border-primary"
            />
          </label>

          {submittedCode && (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50 dark:bg-success/15 border border-emerald-200 dark:border-success/40 px-4 py-3 text-xs text-success">
              <span className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Talebiniz <strong className="font-mono">{submittedCode}</strong> koduyla kaydedildi.
              </span>
              <button
                type="button"
                onClick={() => copyValue('ticket', submittedCode)}
                className="font-semibold underline cursor-pointer"
              >
                {copiedKey === 'ticket' ? 'Kopyalandı' : 'Kodu Kopyala'}
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="submit"
              className="btn-fluid flex-1 min-w-[200px] py-3.5 rounded-xl bg-primary text-on-primary text-sm font-semibold hover:bg-industrial-orange-hover inline-flex items-center justify-center gap-2 shadow-lg shadow-primary/25 cursor-pointer"
            >
              <Send className="w-4 h-4 relative z-10" />
              <span className="relative z-10">Mesajı Gönder</span>
            </button>
            <a
              href={`https://wa.me/${cleanWhatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-fluid px-6 py-3.5 rounded-xl bg-emerald-50 dark:bg-success/15 border border-emerald-200 dark:border-success/40 text-success hover:bg-success hover:text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 relative z-10" />
              <span className="relative z-10">WhatsApp</span>
            </a>
          </div>
        </form>

        <div className="lg:col-span-5 flex flex-col gap-5">
          <TrabzonGoogleMap heightClassName="h-[340px]" />

          <button
            type="button"
            onClick={() => navigate('calculator')}
            className="store-card group text-left rounded-2xl bg-brand-navy text-white p-5 flex items-center justify-between gap-4 shadow-lg cursor-pointer"
          >
            <div>
              <span className="text-xs font-semibold text-sky-300">7/24 Otomatik Hesaplama</span>
              <p className="font-headline text-title-md font-bold mt-0.5">
                Anlık Fiyat Hesaplayıcıyı Aç
              </p>
            </div>
            <span className="px-4 py-2 rounded-xl bg-[#0098E5] text-white text-xs font-bold shrink-0">
              Hesapla
            </span>
          </button>
        </div>
      </section>

      {/* SEARCHABLE FAQ */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 pt-6 pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold text-[#0098E5]">Merak Edilenler</p>
            <h2 className="font-headline text-headline-md font-bold text-brand-navy dark:text-white">
              Sıkça Sorulan Sorular
            </h2>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={faqQuery}
              onChange={(e) => setFaqQuery(e.target.value)}
              placeholder="Sorularda ara..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredFaqs.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <button
                key={item.q}
                type="button"
                onClick={() => setOpenFaq(open ? -1 : idx)}
                className={`store-card text-left rounded-2xl bg-white dark:bg-dark-surface-container border p-5 cursor-pointer transition-colors ${
                  open
                    ? 'border-[#0098E5] shadow-md'
                    : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-primary/60'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-headline text-sm md:text-base font-bold text-brand-navy dark:text-white">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#0098E5] shrink-0 transition-transform duration-300 ${
                      open ? 'rotate-180' : ''
                    }`}
                  />
                </div>
                {open && (
                  <p className="mt-3 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                    {item.a}
                  </p>
                )}
              </button>
            );
          })}
          {filteredFaqs.length === 0 && (
            <p className="md:col-span-2 text-center py-8 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Aramanızla eşleşen soru bulunamadı.
            </p>
          )}
        </div>
      </section>
    </main>
  );
};
