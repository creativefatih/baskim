import React, { useMemo, useState } from 'react';
import {
  Building2,
  Calculator,
  CheckCircle2,
  Clock,
  FileText,
  Package,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ORDER_STAGES } from '../../data/siteData';
import { SafeImage } from '../SafeImage';

export const B2BPortal: React.FC = () => {
  const {
    userProfile,
    isApprovedB2B,
    catalogProducts,
    orders,
    quotes,
    siteSettings,
    addToCart,
    requestB2BUpgrade,
    navigate,
  } = useApp();

  const [bulkQty, setBulkQty] = useState<Record<string, number>>({});
  const [companyInput, setCompanyInput] = useState(userProfile?.companyName || '');
  const [phoneInput, setPhoneInput] = useState(userProfile?.phone || '');
  const [msg, setMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const discountRate = userProfile?.discountRate || siteSettings.b2bDefaultDiscount;
  const activeProducts = useMemo(
    () => catalogProducts.filter((p) => p.active && p.stockStatus !== 'out_of_stock'),
    [catalogProducts]
  );
  const myOrders = useMemo(() => Object.values(orders), [orders]);

  const handleApplyB2B = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyInput.trim() || !phoneInput.trim()) return;
    setSubmitting(true);
    try {
      await requestB2BUpgrade(companyInput, phoneInput);
      setMsg('B2B bayilik başvurunuz alındı. Yönetici onayının ardından özel bayi fiyatlarınız tanımlanacaktır.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Dealer Status Banner */}
      <div className="rounded-2xl p-6 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/15 border border-primary/35 text-primary flex items-center justify-center shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                {userProfile?.companyName || userProfile?.displayName || 'Kurumsal B2B Bayi Portalı'}
              </h2>
              {isApprovedB2B ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success/15 border border-success/40 text-success font-mono text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Onaylı B2B Bayi (%{discountRate} İskonto)
                </span>
              ) : userProfile?.b2bStatus === 'pending' ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/15 border border-primary/40 text-primary font-mono text-[11px]">
                  <Clock className="w-3.5 h-3.5" />
                  Bayilik Başvurusu İnceleniyor
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono text-[11px]">
                  Standart Hesap
                </span>
              )}
            </div>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Ajans, reklamcı ve kurumsal firmalara özel fason üretim fiyatları, toplu sipariş sepeti ve canlı üretim takibi.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate('calculator')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-on-primary text-label-sm font-semibold hover:bg-industrial-orange-hover cursor-pointer"
          >
            <Calculator className="w-4 h-4" />
            <span>Toplu m² Teklif Hesapla</span>
          </button>
        </div>
      </div>

      {msg && (
        <div className="p-4 rounded-xl bg-success/10 border border-success/40 text-success text-body-sm">
          {msg}
        </div>
      )}

      {/* B2B Application Form (when not yet approved or pending) */}
      {!isApprovedB2B && userProfile?.b2bStatus !== 'pending' && (
        <form
          onSubmit={handleApplyB2B}
          className="rounded-2xl p-6 bg-light-surface-container dark:bg-dark-surface-container border border-primary/35 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
        >
          <div className="md:col-span-12">
            <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              B2B Bayilik Başvurusu Yapın
            </h3>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Firma bilgilerinizi iletin; yönetici onayından sonra tüm ürünlerde %{siteSettings.b2bDefaultDiscount}’e varan bayi fiyatları hesabınızda aktif olsun.
            </p>
          </div>
          <div className="md:col-span-5">
            <label className="block text-label-sm mb-1">Firma / Ajans Ünvanı *</label>
            <input
              required
              type="text"
              placeholder="Örn: Karadeniz Reklam Ajansı"
              value={companyInput}
              onChange={(e) => setCompanyInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
            />
          </div>
          <div className="md:col-span-4">
            <label className="block text-label-sm mb-1">Yetkili Telefon *</label>
            <input
              required
              type="tel"
              placeholder="05XX XXX XX XX"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
            />
          </div>
          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover cursor-pointer disabled:opacity-50"
            >
              Bayilik Başvurusu Gönder
            </button>
          </div>
        </form>
      )}

      {/* Live B2B Catalog Table */}
      <div className="rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
        <div className="px-5 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-primary" />
            <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              B2B Toplu Sipariş &amp; Bayi Fiyat Listesi
            </h3>
          </div>
          <span className="font-mono text-[11px] text-primary">
            {isApprovedB2B ? 'ONAYLI BAYİ FİYATLARI AKTİF' : 'ÖNİZLEME BAYİ TARİFESİ'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-3 px-4">ÜRÜN</th>
                <th className="py-3 px-4">HAT / TEKNİK</th>
                <th className="py-3 px-4">LİSTE FİYATI</th>
                <th className="py-3 px-4">B2B BAYİ FİYATI</th>
                <th className="py-3 px-4">ADET / M²</th>
                <th className="py-3 px-4 text-right">TOPLU EKLE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60 text-body-sm">
              {activeProducts.map((prod) => {
                const qty = bulkQty[prod.id] ?? 10;
                const effectiveUnit = isApprovedB2B ? prod.b2bPrice : prod.price;
                return (
                  <tr key={prod.id}>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant shrink-0">
                          <SafeImage src={prod.image} alt={prod.title} className="w-full h-full object-cover" />
                        </div>
                        <span className="font-medium text-light-on-surface dark:text-dark-on-surface">
                          {prod.title}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {prod.tech}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant line-through">
                      {prod.price.toLocaleString('tr-TR')} ₺
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums font-bold text-success">
                      {prod.b2bPrice.toLocaleString('tr-TR')} ₺ / {prod.unit}
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="number"
                        min={1}
                        max={5000}
                        value={qty}
                        onChange={(e) =>
                          setBulkQty((prev) => ({
                            ...prev,
                            [prod.id]: Math.max(1, Number(e.target.value) || 1),
                          }))
                        }
                        className="w-20 px-2.5 py-1.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-mono text-label-sm"
                      />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          addToCart(
                            `${prod.title} (B2B × ${qty})`,
                            `${qty} ${prod.unit} • ${prod.tech} • ${
                              isApprovedB2B ? 'Bayi Fiyatı' : 'Standart Tarife'
                            }`,
                            effectiveUnit * qty
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-on-primary hover:bg-industrial-orange-hover text-label-sm font-semibold cursor-pointer"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>{(effectiveUnit * qty).toLocaleString('tr-TR')} ₺</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* B2B Orders & Quotes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
          <div className="px-5 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-2">
            <Truck className="w-4 h-4 text-primary" />
            <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Bayi Sipariş Takibi
            </h3>
          </div>
          {myOrders.length === 0 ? (
            <div className="p-8 text-center text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Henüz sipariş kaydınız bulunmuyor.
            </div>
          ) : (
            <div className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60">
              {myOrders.slice(0, 6).map((ord) => (
                <div key={ord.code} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-mono text-label-sm text-primary font-bold">
                      {ord.code}
                    </span>
                    <p className="text-body-sm text-light-on-surface dark:text-dark-on-surface truncate">
                      {ord.title}
                    </p>
                    <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {ord.estimate}
                    </span>
                  </div>
                  <span className="shrink-0 px-2.5 py-1 rounded-lg bg-primary/15 text-primary font-mono text-[11px]">
                    {ORDER_STAGES[Math.max(0, ord.stage - 1)]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
          <div className="px-5 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Kurumsal Teklif Geçmişi
            </h3>
          </div>
          {quotes.length === 0 ? (
            <div className="p-8 text-center text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Kayıtlı teklif talebiniz yok. Fiyat hesaplama sayfasından hızlı teklif oluşturabilirsiniz.
            </div>
          ) : (
            <div className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60">
              {quotes.slice(0, 6).map((q) => (
                <div key={q.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-mono text-label-sm text-primary">{q.code}</span>
                    <p className="text-body-sm text-light-on-surface dark:text-dark-on-surface truncate">
                      {q.technology} — {q.summary}
                    </p>
                  </div>
                  <span className="font-mono text-label-sm tabular-nums text-light-on-surface dark:text-dark-on-surface shrink-0">
                    {q.total.toLocaleString('tr-TR')} ₺
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
