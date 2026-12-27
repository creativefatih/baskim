import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Landmark,
  MapPin,
  ShieldCheck,
  Tag,
  Truck,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OrderRecord } from '../data/siteData';
import { PAYMENT_OPTIONS, SHIPPING_OPTIONS } from '../data/storeData';
import {
  computeCartTotals,
  formatTRY,
  PaymentMethodId,
  ShippingMethodId,
} from '../utils/ecommerce';

const CITIES = [
  'Trabzon',
  'İstanbul',
  'Ankara',
  'İzmir',
  'Rize',
  'Giresun',
  'Ordu',
  'Samsun',
  'Bursa',
  'Antalya',
  'Erzurum',
  'Artvin',
  'Gümüşhane',
  'Diğer',
];

export const CheckoutModal: React.FC = () => {
  const {
    cart,
    checkoutOpen,
    setCheckoutOpen,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    shippingConfig,
    isApprovedB2B,
    userProfile,
    firebaseUser,
    siteSettings,
    createOrderFromCart,
    navigate,
  } = useApp();

  const [customerName, setCustomerName] = useState(
    userProfile?.companyName || userProfile?.displayName || firebaseUser?.displayName || ''
  );
  const [customerPhone, setCustomerPhone] = useState(userProfile?.phone || '');
  const [customerEmail, setCustomerEmail] = useState(userProfile?.email || firebaseUser?.email || '');
  const [shippingCity, setShippingCity] = useState('Trabzon');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingMethod, setShippingMethod] = useState<ShippingMethodId>('standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('card');
  const [invoiceType, setInvoiceType] = useState<'individual' | 'corporate'>('individual');
  const [taxOffice, setTaxOffice] = useState('');
  const [taxNumber, setTaxNumber] = useState('');
  const [notes, setNotes] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const b2bDiscountRate = isApprovedB2B
    ? Number(userProfile?.discountRate ?? siteSettings.b2bDefaultDiscount ?? 0)
    : 0;

  const totals = useMemo(
    () =>
      computeCartTotals({
        items: cart.map((i) => ({ price: i.price, qty: i.qty })),
        b2bDiscountRate,
        coupon: appliedCoupon,
        shippingMethod,
        paymentMethod,
        config: shippingConfig,
      }),
    [cart, b2bDiscountRate, appliedCoupon, shippingMethod, paymentMethod, shippingConfig]
  );

  if (!checkoutOpen) return null;

  const handleClose = () => {
    setCheckoutOpen(false);
    setFormError(null);
    window.setTimeout(() => setConfirmedOrder(null), 200);
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = await applyCouponCode(couponInput);
    setCouponMsg({ ok: res.valid, text: res.message });
    if (res.valid) setCouponInput('');
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (cart.length === 0) {
      setFormError('Sepetiniz boş. Lütfen önce ürün ekleyin.');
      return;
    }
    if (customerName.trim().length < 2) {
      setFormError('Lütfen ad soyad veya firma adını girin.');
      return;
    }
    if (customerPhone.trim().length < 7) {
      setFormError('Lütfen geçerli bir telefon numarası girin.');
      return;
    }
    if (shippingMethod !== 'pickup' && shippingAddress.trim().length < 8) {
      setFormError('Lütfen teslimat adresinizi eksiksiz girin.');
      return;
    }
    if (invoiceType === 'corporate' && (taxOffice.trim().length < 2 || taxNumber.trim().length < 10)) {
      setFormError('Kurumsal fatura için vergi dairesi ve vergi numarası zorunludur.');
      return;
    }

    const order = createOrderFromCart({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim() || undefined,
      shippingCity,
      shippingAddress:
        shippingMethod === 'pickup' ? 'Ortahisar Üretim Tesisinden Teslim' : shippingAddress.trim(),
      shippingMethod,
      paymentMethod,
      invoiceType,
      taxOffice: invoiceType === 'corporate' ? taxOffice.trim() : undefined,
      taxNumber: invoiceType === 'corporate' ? taxNumber.trim() : undefined,
      notes: notes.trim() || undefined,
    });
    setConfirmedOrder(order);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-dark-surface/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-3xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-20 px-6 py-4 bg-light-surface-container/95 dark:bg-dark-surface-container/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
          <div>
            <h2 className="font-headline text-title-lg sm:text-headline-md font-bold text-brand-navy dark:text-dark-on-surface">
              {confirmedOrder ? 'Siparişiniz Alındı' : 'Güvenli Sipariş & Ödeme'}
            </h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Trabzon Baskı Merkezi • Doğrudan Tesisten Üretim &amp; Gönderim
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Kapat"
            className="w-9 h-9 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center hover:border-primary cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="p-8 sm:p-12 flex flex-col items-center text-center gap-4">
            <span className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center text-success">
              <CheckCircle2 className="w-9 h-9" />
            </span>
            <h3 className="font-headline text-headline-md font-bold text-brand-navy dark:text-dark-on-surface">
              Teşekkürler, Siparişiniz Üretim Sırasına Alındı!
            </h3>
            <div className="px-5 py-2.5 rounded-2xl bg-sky-50 dark:bg-sky-500/15 border border-primary/30 font-mono text-title-lg font-bold text-primary">
              {confirmedOrder.code}
            </div>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-lg">
              <strong>{confirmedOrder.title}</strong> ({formatTRY(confirmedOrder.total || 0)}) kaydı
              oluşturuldu. {confirmedOrder.estimate}. Ekibimiz baskı onayı ve kargo detayları için{' '}
              <strong>{confirmedOrder.customerPhone}</strong> üzerinden iletişime geçecektir.
            </p>

            {confirmedOrder.paymentMethod === 'transfer' && siteSettings.bankIban && (
              <div className="w-full max-w-md p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-left text-xs space-y-1">
                <p className="font-bold text-brand-navy dark:text-amber-100">Havale / EFT Bilgileri</p>
                <p className="text-slate-700 dark:text-zinc-200">{siteSettings.bankAccountName}</p>
                <p className="font-mono font-semibold text-brand-navy dark:text-white select-all">
                  {siteSettings.bankIban}
                </p>
                <p className="text-slate-600 dark:text-zinc-300">
                  Açıklama kısmına <strong>{confirmedOrder.code}</strong> kodunu yazınız.
                </p>
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate('tracking');
                }}
                className="px-5 py-3 rounded-xl bg-primary text-on-primary text-label-lg font-semibold hover:bg-industrial-orange-hover cursor-pointer"
              >
                Siparişi Canlı Takip Et
              </button>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate('store');
                }}
                className="px-5 py-3 rounded-xl bg-slate-100 dark:bg-dark-surface text-brand-navy dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant text-label-lg font-semibold hover:border-primary cursor-pointer"
              >
                Mağazaya Dön
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
            {/* Left Form (7 cols) */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              {/* Step 1: Contact & Billing */}
              <div className="p-5 rounded-2xl bg-white dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-headline text-title-md font-bold text-brand-navy dark:text-dark-on-surface flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-primary text-on-primary text-xs font-bold flex items-center justify-center">
                      1
                    </span>
                    İletişim &amp; Fatura Bilgileri
                  </h3>
                  <div className="inline-flex rounded-xl bg-slate-100 dark:bg-dark-surface-container p-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setInvoiceType('individual')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
                        invoiceType === 'individual'
                          ? 'bg-white dark:bg-dark-surface text-primary shadow-sm'
                          : 'text-slate-600 dark:text-zinc-300'
                      }`}
                    >
                      <User className="w-3.5 h-3.5" /> Bireysel
                    </button>
                    <button
                      type="button"
                      onClick={() => setInvoiceType('corporate')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
                        invoiceType === 'corporate'
                          ? 'bg-white dark:bg-dark-surface text-primary shadow-sm'
                          : 'text-slate-600 dark:text-zinc-300'
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5" /> Kurumsal
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-brand-navy dark:text-dark-on-surface mb-1 block">
                      {invoiceType === 'corporate' ? 'Firma Ünvanı *' : 'Ad Soyad *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={invoiceType === 'corporate' ? 'Örn: Karadeniz Yapı Ltd. Şti.' : 'Adınız Soyadınız'}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-brand-navy dark:text-dark-on-surface mb-1 block">
                      Telefon *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="05XX XXX XX XX"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-brand-navy dark:text-dark-on-surface mb-1 block">
                      E-posta (Opsiyonel)
                    </label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="siparis@firma.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-brand-navy dark:text-dark-on-surface mb-1 block">
                      Şehir *
                    </label>
                    <select
                      value={shippingCity}
                      onChange={(e) => setShippingCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:outline-none focus:border-primary"
                    >
                      {CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {invoiceType === 'corporate' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="text-xs font-semibold text-brand-navy dark:text-dark-on-surface mb-1 block">
                        Vergi Dairesi *
                      </label>
                      <input
                        type="text"
                        required
                        value={taxOffice}
                        onChange={(e) => setTaxOffice(e.target.value)}
                        placeholder="Karadeniz Vergi Dairesi"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-brand-navy dark:text-dark-on-surface mb-1 block">
                        Vergi No / TCKN *
                      </label>
                      <input
                        type="text"
                        required
                        value={taxNumber}
                        onChange={(e) => setTaxNumber(e.target.value)}
                        placeholder="10 haneli VKN"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm font-mono focus:outline-none focus:border-primary"
                      />
                    </div>
                  </div>
                )}

                {shippingMethod !== 'pickup' && (
                  <div>
                    <label className="text-xs font-semibold text-brand-navy dark:text-dark-on-surface mb-1 block">
                      Teslimat Adresi *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="Mahalle, cadde, sokak, bina ve daire numarası"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:outline-none focus:border-primary resize-none"
                    />
                  </div>
                )}
              </div>

              {/* Step 2: Shipping */}
              <div className="p-5 rounded-2xl bg-white dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
                <h3 className="font-headline text-title-md font-bold text-brand-navy dark:text-dark-on-surface flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-primary text-on-primary text-xs font-bold flex items-center justify-center">
                    2
                  </span>
                  Teslimat Yöntemi
                </h3>
                <div className="grid grid-cols-1 gap-2.5">
                  {SHIPPING_OPTIONS.map((opt) => {
                    const active = shippingMethod === opt.id;
                    const priceLabel =
                      opt.id === 'pickup'
                        ? 'Ücretsiz'
                        : opt.id === 'express'
                          ? formatTRY(shippingConfig.expressShippingFee)
                          : totals.qualifiesFreeShipping
                            ? 'Ücretsiz'
                            : formatTRY(shippingConfig.standardShippingFee);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setShippingMethod(opt.id)}
                        className={`p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          active
                            ? 'border-primary bg-sky-50/70 dark:bg-sky-500/15'
                            : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-primary/50'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          {opt.id === 'pickup' ? (
                            <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          ) : (
                            <Truck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          )}
                          <div>
                            <p className="text-sm font-semibold text-brand-navy dark:text-dark-on-surface">
                              {opt.title}
                            </p>
                            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {opt.desc} • <span className="font-medium">{opt.eta}</span>
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-bold text-primary shrink-0">
                          {priceLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Payment */}
              <div className="p-5 rounded-2xl bg-white dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
                <h3 className="font-headline text-title-md font-bold text-brand-navy dark:text-dark-on-surface flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-primary text-on-primary text-xs font-bold flex items-center justify-center">
                    3
                  </span>
                  Ödeme Yöntemi
                </h3>
                <div className="grid grid-cols-1 gap-2.5">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const active = paymentMethod === opt.id;
                    const Icon =
                      opt.id === 'card' ? CreditCard : opt.id === 'transfer' ? Landmark : Wallet;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPaymentMethod(opt.id)}
                        className={`p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          active
                            ? 'border-primary bg-sky-50/70 dark:bg-sky-500/15'
                            : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-primary/50'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <Icon className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-semibold text-brand-navy dark:text-dark-on-surface">
                              {opt.title}
                            </p>
                            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {opt.desc}
                            </p>
                          </div>
                        </div>
                        {opt.id === 'cod' && shippingConfig.codFee > 0 && (
                          <span className="font-mono text-xs font-bold text-primary shrink-0">
                            +{formatTRY(shippingConfig.codFee)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                {paymentMethod === 'transfer' && siteSettings.bankIban && (
                  <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs">
                    <p className="font-semibold text-brand-navy dark:text-amber-100">
                      {siteSettings.bankAccountName}
                    </p>
                    <p className="font-mono text-brand-navy dark:text-white mt-0.5">
                      {siteSettings.bankIban}
                    </p>
                  </div>
                )}

                <div>
                  <label className="text-xs font-semibold text-brand-navy dark:text-dark-on-surface mb-1 block">
                    Sipariş / Baskı Notu (Opsiyonel)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Baskı rengi, acil termin veya logo notlarınızı yazabilirsiniz..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm focus:outline-none focus:border-primary resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Right Summary Sidebar (5 cols) */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="p-5 rounded-2xl bg-white dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4 sticky top-24">
                <h3 className="font-headline text-title-md font-bold text-brand-navy dark:text-dark-on-surface">
                  Sipariş Özeti ({cart.reduce((s, i) => s + i.qty, 0)} ürün)
                </h3>

                <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-2 pb-2 border-b border-slate-100 dark:border-dark-outline-variant/60 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-brand-navy dark:text-dark-on-surface truncate">
                          {item.qty}× {item.title}
                        </p>
                        <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {item.variantLabel || item.subtitle}
                        </p>
                      </div>
                      <span className="font-mono font-semibold text-brand-navy dark:text-dark-on-surface shrink-0 tabular-nums">
                        {formatTRY(item.price * item.qty)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Coupon */}
                {appliedCoupon ? (
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-900 dark:text-emerald-200">
                      <Tag className="w-3.5 h-3.5 text-success" />
                      {appliedCoupon.code} (-{formatTRY(totals.couponDiscountAmount)})
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-error hover:underline font-medium cursor-pointer"
                    >
                      Kaldır
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="İndirim kuponu..."
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-mono uppercase focus:outline-none focus:border-primary"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        className="px-3.5 py-2 rounded-xl bg-brand-navy text-white dark:bg-primary text-xs font-semibold cursor-pointer"
                      >
                        Uygula
                      </button>
                    </div>
                    {couponMsg && (
                      <p className={`text-[11px] ${couponMsg.ok ? 'text-success' : 'text-error'}`}>
                        {couponMsg.text}
                      </p>
                    )}
                  </div>
                )}

                {/* Totals */}
                <div className="flex flex-col gap-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant pt-1">
                  <div className="flex justify-between">
                    <span>Ara Toplam</span>
                    <span className="font-mono tabular-nums">{formatTRY(totals.subtotal)}</span>
                  </div>
                  {totals.b2bDiscountAmount > 0 && (
                    <div className="flex justify-between text-success">
                      <span>B2B İskonto (%{b2bDiscountRate})</span>
                      <span className="font-mono tabular-nums">-{formatTRY(totals.b2bDiscountAmount)}</span>
                    </div>
                  )}
                  {totals.couponDiscountAmount > 0 && (
                    <div className="flex justify-between text-success">
                      <span>Kupon İndirimi</span>
                      <span className="font-mono tabular-nums">-{formatTRY(totals.couponDiscountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>KDV (%{shippingConfig.taxRate})</span>
                    <span className="font-mono tabular-nums">{formatTRY(totals.taxAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Kargo Ücreti</span>
                    <span className="font-mono tabular-nums">
                      {totals.shippingFee === 0 ? 'Ücretsiz' : formatTRY(totals.shippingFee)}
                    </span>
                  </div>
                  {totals.codFee > 0 && (
                    <div className="flex justify-between">
                      <span>Kapıda Ödeme Hizmet Bedeli</span>
                      <span className="font-mono tabular-nums">{formatTRY(totals.codFee)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-3 mt-1 border-t border-light-outline-variant dark:border-dark-outline-variant">
                    <span className="text-body-md font-bold text-brand-navy dark:text-dark-on-surface">
                      Ödenecek Tutar
                    </span>
                    <span className="font-headline text-headline-md font-bold text-primary tabular-nums">
                      {formatTRY(totals.grandTotal)}
                    </span>
                  </div>
                </div>

                {formError && (
                  <p className="px-3 py-2 rounded-xl bg-error/10 border border-error/30 text-xs text-error font-medium">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-primary text-on-primary font-body text-label-lg font-semibold hover:bg-industrial-orange-hover transition-colors shadow-lg shadow-primary/25 cursor-pointer"
                >
                  Siparişi Onayla ({formatTRY(totals.grandTotal)})
                </button>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <ShieldCheck className="w-3.5 h-3.5 text-success shrink-0" />
                  <span>7 aşamalı canlı takip kodu anında oluşturulur.</span>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
