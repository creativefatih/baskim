import React, { useState } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { IMAGES, OrderRecord } from '../data/siteData';
import { SafeImage } from './SafeImage';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartOpen,
    setCartOpen,
    cartTotal,
    removeFromCart,
    updateCartQty,
    createOrderFromCart,
    navigate,
  } = useApp();

  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  if (!cartOpen) return null;

  const handleClose = () => {
    setCartOpen(false);
    window.setTimeout(() => setConfirmedOrder(null), 200);
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const order = createOrderFromCart();
    setConfirmedOrder(order);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-dark-surface/70 backdrop-blur-sm flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="w-full max-w-md bg-light-surface-container dark:bg-dark-surface-container border-l border-light-outline-variant dark:border-dark-outline-variant h-full p-6 flex flex-col justify-between">
        <div className="flex flex-col min-h-0 flex-1">
          <div className="flex items-center justify-between pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant shrink-0">
            <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Üretim Sepeti
            </h3>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Sepeti Kapat"
              className="w-9 h-9 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface dark:text-dark-on-surface hover:border-primary cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-3 overflow-y-auto flex-1 pr-1">
            {confirmedOrder ? (
              <div className="showcase-card group relative overflow-hidden p-6 rounded-2xl bg-dark-surface-container border border-success/40 flex flex-col items-center text-center gap-3 my-4">
                <SafeImage
                  src={IMAGES.parkurBackdrop}
                  alt=""
                  className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-20 group-hover:opacity-35 transition-opacity"
                />
                <div className="pointer-events-none absolute inset-0 bg-black/75" />
                <CheckCircle2 className="relative z-10 w-12 h-12 text-success card-icon-motion" />
                <h4 className="relative z-10 font-headline text-title-lg text-dark-on-surface">
                  Siparişiniz Onaylandı
                </h4>
                <p className="relative z-10 font-mono text-mono-md text-primary">
                  {confirmedOrder.code}
                </p>
                <p className="relative z-10 text-body-sm text-zinc-200/90">
                  {confirmedOrder.title} üretim sırasına alındı. Baskı öncesi dijital onay
                  ekibimiz sizinle iletişime geçecektir.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    navigate('tracking');
                  }}
                  className="relative z-10 mt-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover cursor-pointer"
                >
                  Siparişi Takip Et
                </button>
              </div>
            ) : cart.length === 0 ? (
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-12 text-center">
                Üretim sepetiniz şu anda boş.
              </p>
            ) : (
              cart.map((it) => (
                <div
                  key={it.id}
                  className="showcase-card group relative overflow-hidden p-3.5 rounded-xl bg-dark-surface-container border border-dark-outline-variant hover:border-primary flex flex-col gap-2.5"
                >
                  <SafeImage
                    src={IMAGES.categoriesBackdrop}
                    alt=""
                    className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-20 group-hover:opacity-35 group-hover:scale-110 transition-all duration-500"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/88 via-black/78 to-black/70" />
                  <div className="relative z-10 flex justify-between items-start gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-dark-surface/85 border border-primary/35 flex items-center justify-center shrink-0">
                        <ShoppingBag className="w-4 h-4 text-primary card-icon-motion" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-label-lg text-dark-on-surface truncate">{it.title}</p>
                        <p className="text-body-sm text-zinc-200/80">{it.subtitle}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(it.id)}
                      aria-label="Ürünü Kaldır"
                      className="w-7 h-7 rounded-lg hover:bg-error/20 text-zinc-300 hover:text-error flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="relative z-10 flex items-center justify-between pt-2 border-t border-white/15">
                    <div className="inline-flex items-center gap-1 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-0.5">
                      <button
                        type="button"
                        onClick={() => updateCartQty(it.id, -1)}
                        aria-label="Azalt"
                        className="w-6 h-6 rounded-md hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high flex items-center justify-center text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 font-mono text-label-sm tabular-nums text-light-on-surface dark:text-dark-on-surface">
                        {it.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(it.id, 1)}
                        aria-label="Artır"
                        className="w-6 h-6 rounded-md hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high flex items-center justify-center text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="font-mono text-label-lg text-primary tabular-nums">
                      {(it.price * it.qty).toLocaleString('tr-TR')} ₺
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3 shrink-0">
          <div className="flex items-center justify-between">
            <span className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Toplam Tahmini Tutar
            </span>
            <span className="font-headline text-headline-md text-primary tabular-nums">
              {cartTotal.toLocaleString('tr-TR')} ₺
            </span>
          </div>
          <button
            type="button"
            disabled={cart.length === 0}
            onClick={handleCheckout}
            className="w-full py-3.5 rounded-xl bg-primary text-on-primary font-body text-label-lg hover:bg-industrial-orange-hover disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Siparişi &amp; Baskı Onayını Tamamla
          </button>
        </div>
      </div>
    </div>
  );
};
