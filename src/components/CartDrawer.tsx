import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { computeCartTotals, formatTRY } from '../utils/ecommerce';
import { SafeImage } from './SafeImage';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartOpen,
    setCartOpen,
    setCheckoutOpen,
    removeFromCart,
    updateCartQty,
    clearCart,
    catalogProducts,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    shippingConfig,
    isApprovedB2B,
    userProfile,
    siteSettings,
    navigate,
  } = useApp();

  const [couponInput, setCouponInput] = useState('');
  const [couponStatus, setCouponStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);

  const b2bDiscountRate = isApprovedB2B
    ? Number(userProfile?.discountRate ?? siteSettings.b2bDefaultDiscount ?? 0)
    : 0;

  const totals = useMemo(
    () =>
      computeCartTotals({
        items: cart.map((i) => ({ price: i.price, qty: i.qty })),
        b2bDiscountRate,
        coupon: appliedCoupon,
        shippingMethod: 'standard',
        paymentMethod: 'card',
        config: shippingConfig,
      }),
    [cart, b2bDiscountRate, appliedCoupon, shippingConfig]
  );

  if (!cartOpen) return null;

  const handleClose = () => {
    setCartOpen(false);
    setCouponStatus(null);
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponBusy(true);
    try {
      const res = await applyCouponCode(couponInput);
      setCouponStatus({ ok: res.valid, msg: res.message });
      if (res.valid) setCouponInput('');
    } finally {
      setCouponBusy(false);
    }
  };

  const handleProceedCheckout = () => {
    if (cart.length === 0) return;
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-dark-surface/70 backdrop-blur-sm flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="w-full max-w-md bg-light-surface-container dark:bg-dark-surface-container border-l border-light-outline-variant dark:border-dark-outline-variant h-full flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2 shrink-0 bg-white dark:bg-dark-surface-container">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h3 className="font-headline text-title-lg font-bold text-brand-navy dark:text-dark-on-surface leading-tight truncate">
                Alışveriş Sepeti
              </h3>
              <p className="text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {cart.reduce((s, i) => s + i.qty, 0)} ürün sepetinizde
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  setCouponStatus(null);
                }}
                className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-light-on-surface-variant hover:text-error hover:bg-error/10 transition-colors cursor-pointer"
              >
                Temizle
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Sepeti Kapat"
              className="w-9 h-9 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface dark:text-dark-on-surface hover:border-primary hover:text-primary transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Free Shipping Progress */}
        {cart.length > 0 && shippingConfig.freeShippingThreshold > 0 && (
          <div className="px-5 py-3 bg-sky-50/80 dark:bg-sky-500/10 border-b border-sky-200/70 dark:border-sky-500/20 shrink-0">
            <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
              <span className="inline-flex items-center gap-1.5 font-semibold text-brand-navy dark:text-sky-100 min-w-0">
                <Truck className="w-3.5 h-3.5 text-primary shrink-0" />
                {totals.qualifiesFreeShipping ? (
                  <span className="truncate">Ücretsiz sigortalı kargo kazandınız!</span>
                ) : (
                  <span className="truncate">
                    Ücretsiz kargoya{' '}
                    <strong className="text-primary tabular-nums">
                      {formatTRY(totals.freeShippingRemaining)}
                    </strong>{' '}
                    kaldı
                  </span>
                )}
              </span>
              <span className="font-mono text-[11px] text-primary font-bold tabular-nums shrink-0">
                %{totals.freeShippingProgress}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-white dark:bg-dark-surface overflow-hidden border border-sky-200/60 dark:border-sky-500/30">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  totals.qualifiesFreeShipping ? 'bg-success' : 'bg-primary'
                }`}
                style={{ width: `${totals.freeShippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="px-5 py-4 flex flex-col gap-3 overflow-y-auto overflow-x-hidden flex-1 min-h-0">
          {cart.length === 0 ? (
            <div className="py-12 flex flex-col items-center text-center gap-3">
              <span className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-dark-surface flex items-center justify-center text-slate-400">
                <ShoppingBag className="w-7 h-7" />
              </span>
              <p className="text-body-md font-bold text-brand-navy dark:text-dark-on-surface">
                Sepetiniz şu anda boş
              </p>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xs">
                Online mağazamızdaki baskı, promosyon ve kişiye özel ürünleri inceleyerek hemen sipariş oluşturabilirsiniz.
              </p>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate('store');
                }}
                className="mt-1 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-label-sm font-semibold hover:bg-industrial-orange-hover cursor-pointer"
              >
                Mağazaya Git
              </button>
            </div>
          ) : (
            cart.map((it) => {
              const resolvedImage =
                it.image ||
                catalogProducts.find(
                  (p) =>
                    (it.productId && p.id === it.productId) ||
                    p.title.trim().toLowerCase() === it.title.trim().toLowerCase()
                )?.image;

              return (
                <div
                  key={it.id}
                  className="w-full shrink-0 box-border p-3 rounded-xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-outline-variant hover:border-primary/60 shadow-xs transition-colors flex items-center gap-3"
                >
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-100 dark:bg-dark-surface-container shrink-0 flex items-center justify-center border border-slate-200 dark:border-dark-outline-variant">
                    {resolvedImage ? (
                      <SafeImage src={resolvedImage} alt={it.title} className="w-full h-full object-cover" />
                    ) : (
                      <ShoppingBag className="w-5 h-5 text-primary" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-label-lg font-bold text-brand-navy dark:text-dark-on-surface truncate leading-snug">
                          {it.title}
                        </p>
                        <p className="text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {it.variantLabel || it.subtitle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(it.id)}
                        aria-label="Ürünü Kaldır"
                        className="w-7 h-7 rounded-lg hover:bg-error/10 text-slate-400 hover:text-error flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1 rounded-lg bg-slate-50 dark:bg-dark-surface-container border border-slate-200 dark:border-dark-outline-variant p-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateCartQty(it.id, -1)}
                          aria-label="Azalt"
                          className="w-6 h-6 rounded-md hover:bg-white dark:hover:bg-dark-surface flex items-center justify-center text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="min-w-[24px] text-center font-mono text-label-sm font-bold tabular-nums text-brand-navy dark:text-dark-on-surface">
                          {it.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(it.id, 1)}
                          aria-label="Artır"
                          className="w-6 h-6 rounded-md hover:bg-white dark:hover:bg-dark-surface flex items-center justify-center text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="text-right min-w-0">
                        {it.qty > 1 && (
                          <p className="text-[10px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                            {formatTRY(it.price)} / adet
                          </p>
                        )}
                        <span className="font-mono text-label-lg font-bold text-primary tabular-nums whitespace-nowrap">
                          {formatTRY(it.price * it.qty)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer: Coupon + Totals + Checkout */}
        {cart.length > 0 && (
          <div className="px-6 py-4 border-t border-light-outline-variant dark:border-dark-outline-variant bg-slate-50/70 dark:bg-dark-surface/60 flex flex-col gap-3 shrink-0">
            {/* Coupon Box */}
            {appliedCoupon ? (
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30">
                <div className="flex items-center gap-2 min-w-0">
                  <Tag className="w-3.5 h-3.5 text-success shrink-0" />
                  <span className="text-xs font-semibold text-emerald-900 dark:text-emerald-200 truncate">
                    {appliedCoupon.code} (-{formatTRY(totals.couponDiscountAmount)})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    removeCoupon();
                    setCouponStatus(null);
                  }}
                  className="text-xs font-medium text-error hover:underline shrink-0 cursor-pointer"
                >
                  Kaldır
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Kupon kodu (örn: TRABZON10)"
                  className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-mono uppercase text-brand-navy dark:text-dark-on-surface focus:outline-none focus:border-primary"
                />
                <button
                  type="submit"
                  disabled={couponBusy}
                  className="px-3.5 py-2 rounded-xl bg-brand-navy text-white dark:bg-primary text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer shrink-0"
                >
                  {couponBusy ? '...' : 'Uygula'}
                </button>
              </form>
            )}
            {couponStatus && !appliedCoupon && (
              <p className={`text-[11px] ${couponStatus.ok ? 'text-success' : 'text-error'}`}>
                {couponStatus.msg}
              </p>
            )}

            {/* Breakdown */}
            <div className="flex flex-col gap-1.5 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant pt-1">
              <div className="flex justify-between">
                <span>Ara Toplam</span>
                <span className="font-mono tabular-nums text-brand-navy dark:text-dark-on-surface">
                  {formatTRY(totals.subtotal)}
                </span>
              </div>
              {totals.b2bDiscountAmount > 0 && (
                <div className="flex justify-between text-success">
                  <span>B2B İskonto (%{b2bDiscountRate})</span>
                  <span className="font-mono tabular-nums">-{formatTRY(totals.b2bDiscountAmount)}</span>
                </div>
              )}
              {totals.couponDiscountAmount > 0 && (
                <div className="flex justify-between text-success">
                  <span>Kupon ({appliedCoupon?.code})</span>
                  <span className="font-mono tabular-nums">-{formatTRY(totals.couponDiscountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>KDV (%{shippingConfig.taxRate})</span>
                <span className="font-mono tabular-nums">{formatTRY(totals.taxAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tahmini Kargo</span>
                <span className="font-mono tabular-nums">
                  {totals.shippingFee === 0 ? 'Ücretsiz' : formatTRY(totals.shippingFee)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 mt-1 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <span className="text-body-sm font-bold text-brand-navy dark:text-dark-on-surface">
                  Genel Toplam
                </span>
                <span className="font-headline text-headline-md font-bold text-primary tabular-nums">
                  {formatTRY(totals.grandTotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleProceedCheckout}
              className="w-full py-3.5 rounded-xl bg-primary text-on-primary font-body text-label-lg font-semibold hover:bg-industrial-orange-hover transition-colors flex items-center justify-center gap-2 shadow-md shadow-primary/20 cursor-pointer"
            >
              <span>Ödeme &amp; Teslimat Adımına Geç</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
