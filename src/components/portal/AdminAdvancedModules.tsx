import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  CreditCard,
  Database,
  Download,
  FileJson,
  FileSpreadsheet,
  History,
  Layers,
  Minus,
  Package,
  Plus,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  CatalogProductRecord,
  MachineItem,
  ORDER_STAGES,
  OrderRecord,
  QuoteRecord,
  SiteSettingsRecord,
  UserProfileRecord,
} from '../../data/siteData';
import { StoreCategoryRecord, StoreReviewRecord } from '../../data/storeData';
import { buildCsvContent, formatTRY, StoreCouponRecord } from '../../utils/ecommerce';
import { SafeImage } from '../SafeImage';

export interface AdminAuditEntry {
  id: string;
  ts: string;
  module: string;
  action: string;
  detail: string;
}

export function triggerCsvDownload(filename: string, csvContent: string) {
  const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function triggerJsonDownload(filename: string, payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/* ============================================================
 * 1. ADVANCED ANALYTICS & REPORTS VIEW
 * ============================================================ */
export const AdminAnalyticsView: React.FC<{
  orders: OrderRecord[];
  products: CatalogProductRecord[];
  categories: StoreCategoryRecord[];
  users: UserProfileRecord[];
  quotes: QuoteRecord[];
  reviews: StoreReviewRecord[];
  coupons: StoreCouponRecord[];
  notify: (text: string, type?: 'ok' | 'err') => void;
}> = ({ orders, products, categories, users, quotes, reviews, coupons, notify }) => {
  const [channelFilter, setChannelFilter] = useState<'all' | 'customer' | 'b2b'>('all');

  const filteredOrders = useMemo(() => {
    const valid = orders.filter((o) => o.status !== 'cancelled');
    if (channelFilter === 'all') return valid;
    return valid.filter((o) => (o.channel || 'customer') === channelFilter);
  }, [orders, channelFilter]);

  const metrics = useMemo(() => {
    const totalRevenue = filteredOrders.reduce((s, o) => s + Number(o.total || 0), 0);
    const totalDiscounts = filteredOrders.reduce((s, o) => s + Number(o.discountAmount || 0), 0);
    const avgOrder = filteredOrders.length > 0 ? Math.round(totalRevenue / filteredOrders.length) : 0;
    const customerRev = orders
      .filter((o) => o.status !== 'cancelled' && (o.channel || 'customer') === 'customer')
      .reduce((s, o) => s + Number(o.total || 0), 0);
    const b2bRev = orders
      .filter((o) => o.status !== 'cancelled' && o.channel === 'b2b')
      .reduce((s, o) => s + Number(o.total || 0), 0);
    const combinedRev = Math.max(1, customerRev + b2bRev);

    const paymentMap: Record<string, { label: string; count: number; total: number }> = {
      card: { label: 'Kredi / Banka Kartı', count: 0, total: 0 },
      transfer: { label: 'Havale / EFT', count: 0, total: 0 },
      cod: { label: 'Kapıda Ödeme', count: 0, total: 0 },
      unspecified: { label: 'Belirtilmedi', count: 0, total: 0 },
    };
    const shippingMap: Record<string, { label: string; count: number }> = {
      standard: { label: 'Standart Kargo', count: 0 },
      express: { label: 'Ekspres Kargo', count: 0 },
      pickup: { label: 'Mağazadan Teslim', count: 0 },
      unspecified: { label: 'Standart', count: 0 },
    };
    filteredOrders.forEach((o) => {
      const pk = o.paymentMethod && paymentMap[o.paymentMethod] ? o.paymentMethod : 'unspecified';
      paymentMap[pk].count += 1;
      paymentMap[pk].total += Number(o.total || 0);
      const sk = o.shippingMethod && shippingMap[o.shippingMethod] ? o.shippingMethod : 'unspecified';
      shippingMap[sk].count += 1;
    });

    const catStats = (categories.length > 0
      ? categories.map((c) => ({ slug: c.slug, name: c.name, color: c.accentColor || '#0098E5' }))
      : CATEGORIES.map((c) => ({ slug: c.id, name: c.title, color: '#0098E5' }))
    )
      .map((cat) => {
        const prods = products.filter((p) => p.category === cat.slug);
        const value = prods.reduce((s, p) => s + p.price * (p.stockQty ?? 0), 0);
        return { ...cat, count: prods.length, stockValue: value };
      })
      .sort((a, b) => b.stockValue - a.stockValue || b.count - a.count);
    const maxCatVal = Math.max(1, ...catStats.map((c) => c.stockValue));

    const quoteTotal = quotes.reduce((s, q) => s + Number(q.total || 0), 0);
    const approvedQuotes = quotes.filter((q) => q.status === 'approved').length;
    const activeB2B = users.filter((u) => u.b2bStatus === 'approved').length;
    const avgRating =
      reviews.length > 0
        ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
        : '—';

    const topProducts = [...products]
      .sort((a, b) => b.price * (b.stockQty ?? 0) - a.price * (a.stockQty ?? 0))
      .slice(0, 6);

    const activeCouponUses = coupons.reduce((s, c) => s + (c.usedCount || 0), 0);

    return {
      totalRevenue,
      totalDiscounts,
      avgOrder,
      customerRev,
      b2bRev,
      customerPct: Math.round((customerRev / combinedRev) * 100),
      b2bPct: Math.round((b2bRev / combinedRev) * 100),
      payments: Object.values(paymentMap).filter((p) => p.count > 0),
      shippings: Object.values(shippingMap).filter((s) => s.count > 0),
      catStats,
      maxCatVal,
      quoteTotal,
      approvedQuotes,
      activeB2B,
      avgRating,
      topProducts,
      activeCouponUses,
    };
  }, [filteredOrders, orders, products, categories, quotes, users, reviews, coupons]);

  const handleExportReport = () => {
    const csv = buildCsvContent(
      ['Kategori', 'Ürün Adedi', 'Stok Değeri (TL)'],
      metrics.catStats.map((c) => [c.name, c.count, c.stockValue])
    );
    triggerCsvDownload('trabzon-baski-analitik-raporu.csv', csv);
    notify('Kategori ve stok analitik raporu CSV olarak indirildi.');
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Gelişmiş Analitik &amp; Raporlar
          </h2>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Kanal dağılımı, kategori stok değerlemesi, ödeme tercihleri ve teklif dönüşüm metrikleri.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl p-1 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            {(
              [
                { id: 'all', label: 'Tüm Kanallar' },
                { id: 'customer', label: 'Perakende' },
                { id: 'b2b', label: 'B2B Bayi' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setChannelFilter(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  channelFilter === opt.id
                    ? 'bg-primary text-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-xs font-semibold hover:border-primary cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-primary" />
            <span>Rapor İndir</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-navy text-white dark:bg-white dark:text-brand-navy text-xs font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>Yazdır</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Brüt Sipariş Cirosu',
            value: formatTRY(metrics.totalRevenue),
            sub: `${filteredOrders.length} geçerli sipariş · Ort. ${formatTRY(metrics.avgOrder)}`,
          },
          {
            label: 'Teklif Havuzu',
            value: formatTRY(metrics.quoteTotal),
            sub: `${quotes.length} talep · ${metrics.approvedQuotes} onaylı`,
          },
          {
            label: 'Kupon & İndirim Etkisi',
            value: formatTRY(metrics.totalDiscounts),
            sub: `${metrics.activeCouponUses} toplam kupon kullanımı`,
          },
          {
            label: 'B2B & Memnuniyet',
            value: `${metrics.activeB2B} Bayi`,
            sub: `Ort. değerlendirme: ${metrics.avgRating} / 5 (${reviews.length} yorum)`,
          },
        ].map((item) => (
          <div
            key={item.label}
            className="p-5 rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
          >
            <p className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {item.label}
            </p>
            <p className="font-headline text-headline-sm md:text-headline-md font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1.5">
              {item.value}
            </p>
            <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              {item.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Channel Split + Payment & Shipping */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 p-5 rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-title-md font-bold text-light-on-surface dark:text-dark-on-surface flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" />
              Perakende ve B2B Gelir Dağılımı
            </h3>
            <span className="font-mono text-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {formatTRY(metrics.customerRev + metrics.b2bRev)}
            </span>
          </div>

          <div className="h-5 w-full rounded-lg overflow-hidden bg-slate-100 dark:bg-dark-surface flex">
            <div
              className="h-full bg-[#0098E5] transition-all duration-300"
              style={{ width: `${metrics.customerPct}%` }}
              title={`Perakende: ${formatTRY(metrics.customerRev)}`}
            />
            <div
              className="h-full bg-[#001C3E] dark:bg-sky-300 transition-all duration-300"
              style={{ width: `${metrics.b2bPct}%` }}
              title={`B2B Bayi: ${formatTRY(metrics.b2bRev)}`}
            />
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant/60 dark:border-dark-outline-variant/60">
              <div className="flex items-center gap-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#0098E5]" />
                <span>Online Mağaza (Perakende)</span>
              </div>
              <p className="font-mono text-title-md font-bold tabular-nums text-light-on-surface dark:text-dark-on-surface mt-1">
                {formatTRY(metrics.customerRev)}
              </p>
              <p className="text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Toplam cironun %{metrics.customerPct} payı
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant/60 dark:border-dark-outline-variant/60">
              <div className="flex items-center gap-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#001C3E] dark:bg-sky-300" />
                <span>B2B Kurumsal / Bayi</span>
              </div>
              <p className="font-mono text-title-md font-bold tabular-nums text-light-on-surface dark:text-dark-on-surface mt-1">
                {formatTRY(metrics.b2bRev)}
              </p>
              <p className="text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Toplam cironun %{metrics.b2bPct} payı
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 p-5 rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <h3 className="font-headline text-title-md font-bold text-light-on-surface dark:text-dark-on-surface flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#F4006B]" />
            Ödeme Tercihleri
          </h3>
          {metrics.payments.length === 0 ? (
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant py-6 text-center">
              Bu filtrede sipariş kaydı yok.
            </p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {metrics.payments.map((p) => {
                const pct = filteredOrders.length
                  ? Math.round((p.count / filteredOrders.length) * 100)
                  : 0;
                return (
                  <div key={p.label} className="text-xs flex flex-col gap-1">
                    <div className="flex justify-between gap-2">
                      <span className="font-medium text-light-on-surface dark:text-dark-on-surface">
                        {p.label}
                      </span>
                      <span className="font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {p.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-dark-surface overflow-hidden">
                      <div className="h-full bg-[#F4006B] rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-3 p-5 rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <h3 className="font-headline text-title-md font-bold text-light-on-surface dark:text-dark-on-surface flex items-center gap-2">
            <Truck className="w-4 h-4 text-[#16A34A]" />
            Teslimat Kanalları
          </h3>
          {metrics.shippings.length === 0 ? (
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant py-6 text-center">
              Bu filtrede teslimat kaydı yok.
            </p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {metrics.shippings.map((s) => {
                const pct = filteredOrders.length
                  ? Math.round((s.count / filteredOrders.length) * 100)
                  : 0;
                return (
                  <div key={s.label} className="text-xs flex flex-col gap-1">
                    <div className="flex justify-between gap-2">
                      <span className="font-medium text-light-on-surface dark:text-dark-on-surface">
                        {s.label}
                      </span>
                      <span className="font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {s.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-dark-surface overflow-hidden">
                      <div className="h-full bg-[#16A34A] rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Category Inventory Valuation + Top Products */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 p-5 rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <h3 className="font-headline text-title-md font-bold text-light-on-surface dark:text-dark-on-surface flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#0098E5]" />
            Kategori Bazlı Stok Değeri
          </h3>
          <div className="flex flex-col gap-2.5">
            {metrics.catStats.map((cat) => {
              const pct = Math.max(4, Math.round((cat.stockValue / metrics.maxCatVal) * 100));
              return (
                <div key={cat.slug} className="flex flex-col gap-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-light-on-surface dark:text-dark-on-surface truncate">
                      {cat.name}{' '}
                      <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        · {cat.count} ürün
                      </span>
                    </span>
                    <span className="font-mono font-semibold tabular-nums shrink-0 text-light-on-surface dark:text-dark-on-surface">
                      {formatTRY(cat.stockValue)}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-dark-surface overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: cat.color || '#0098E5' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="xl:col-span-6 rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
          <div className="px-5 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
            <h3 className="font-headline text-title-md font-bold text-light-on-surface dark:text-dark-on-surface">
              En Yüksek Stok Değerli Ürünler
            </h3>
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              İlk 6 kayıt
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Ürün</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Birim</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Stok</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Toplam Değer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60">
                {metrics.topProducts.map((p) => {
                  const qty = p.stockQty ?? 0;
                  return (
                    <tr key={p.id}>
                      <td className="py-2.5 px-4 font-medium text-light-on-surface dark:text-dark-on-surface truncate max-w-[210px]">
                        {p.title}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                        {formatTRY(p.price)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">{qty}</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold tabular-nums text-primary">
                        {formatTRY(p.price * qty)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================
 * 2. INVENTORY & WAREHOUSE WORKBENCH
 * ============================================================ */
export const AdminInventoryView: React.FC<{
  products: CatalogProductRecord[];
  onSaveProduct: (product: CatalogProductRecord) => Promise<void>;
  onUpdateStockStatus: (
    product: CatalogProductRecord,
    next: CatalogProductRecord['stockStatus']
  ) => Promise<void>;
  notify: (text: string, type?: 'ok' | 'err') => void;
}> = ({ products, onSaveProduct, onUpdateStockStatus, notify }) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'low_stock' | 'out_of_stock' | 'in_stock'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const summary = useMemo(() => {
    const retailValue = products.reduce((s, p) => s + p.price * (p.stockQty ?? 0), 0);
    const b2bValue = products.reduce((s, p) => s + p.b2bPrice * (p.stockQty ?? 0), 0);
    const outCount = products.filter((p) => p.stockStatus === 'out_of_stock' || (p.stockQty ?? 0) === 0).length;
    const lowCount = products.filter(
      (p) => p.stockStatus === 'low_stock' || ((p.stockQty ?? 99) > 0 && (p.stockQty ?? 99) <= 15)
    ).length;
    const totalUnits = products.reduce((s, p) => s + (p.stockQty ?? 0), 0);
    return { retailValue, b2bValue, outCount, lowCount, totalUnits };
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q);
      const matchF = filter === 'all' || p.stockStatus === filter;
      return matchQ && matchF;
    });
  }, [products, search, filter]);

  const adjustQty = async (product: CatalogProductRecord, delta: number) => {
    const nextQty = Math.max(0, (product.stockQty ?? 0) + delta);
    const nextStatus: CatalogProductRecord['stockStatus'] =
      nextQty === 0 ? 'out_of_stock' : nextQty <= 15 ? 'low_stock' : 'in_stock';
    setBusyId(product.id);
    try {
      await onSaveProduct({ ...product, stockQty: nextQty, stockStatus: nextStatus });
      notify(`${product.title} stok adedi ${nextQty} olarak güncellendi.`);
    } catch {
      notify('Stok güncellenemedi. Admin yetkinizi kontrol edin.', 'err');
    } finally {
      setBusyId(null);
    }
  };

  const handleExportStock = () => {
    const csv = buildCsvContent(
      ['SKU', 'Ürün Adı', 'Kategori', 'Stok Adedi', 'Durum', 'Perakende Değer', 'B2B Değer'],
      products.map((p) => [
        p.sku || p.id,
        p.title,
        p.category,
        p.stockQty ?? 0,
        p.stockStatus,
        p.price * (p.stockQty ?? 0),
        p.b2bPrice * (p.stockQty ?? 0),
      ])
    );
    triggerCsvDownload('trabzon-baski-stok-raporu.csv', csv);
    notify('Stok ve depo raporu CSV olarak indirildi.');
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Stok &amp; Depo Kontrolü
          </h2>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Hızlı stok artır/azalt işlemleri, kritik eşik takibi ve anlık envanter değerlemesi.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportStock}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-industrial-orange-hover cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Stok Raporu (CSV)</span>
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Toplam Ürün Adedi', value: summary.totalUnits.toLocaleString('tr-TR'), sub: `${products.length} farklı SKU` },
          { label: 'Perakende Stok Değeri', value: formatTRY(summary.retailValue), sub: 'Liste fiyatı bazında' },
          { label: 'B2B Stok Değeri', value: formatTRY(summary.b2bValue), sub: 'Bayi fiyatı bazında' },
          {
            label: 'Kritik / Tükenen',
            value: `${summary.lowCount} / ${summary.outCount}`,
            sub: '≤15 adet kritik eşik',
            alert: summary.lowCount > 0 || summary.outCount > 0,
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="p-4 rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
          >
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {kpi.label}
            </p>
            <p
              className={`font-headline text-headline-sm font-bold tabular-nums mt-1 ${
                kpi.alert ? 'text-warning' : 'text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              {kpi.value}
            </p>
            <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              {kpi.sub}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="SKU veya ürün adı ile stok ara..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm"
          />
        </div>
        <div className="inline-flex flex-wrap rounded-xl p-1 bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant gap-1">
          {(
            [
              { id: 'all', label: 'Tümü' },
              { id: 'low_stock', label: 'Kritik' },
              { id: 'out_of_stock', label: 'Tükenen' },
              { id: 'in_stock', label: 'Yeterli' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                filter === f.id
                  ? 'bg-brand-navy text-white dark:bg-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <tr>
                <th className="py-3 px-4 font-semibold">Ürün &amp; SKU</th>
                <th className="py-3 px-4 font-semibold">Durum</th>
                <th className="py-3 px-4 font-semibold text-center">Hızlı Adet</th>
                <th className="py-3 px-4 font-semibold text-right">Birim</th>
                <th className="py-3 px-4 font-semibold text-right">Toplam Değer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Seçili filtreye uygun stok kaydı bulunamadı.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const qty = p.stockQty ?? 0;
                  const disabled = busyId === p.id;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-dark-surface/40">
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant shrink-0">
                            <SafeImage src={p.image} alt={p.title} className="w-full h-full object-cover" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-light-on-surface dark:text-dark-on-surface truncate max-w-[240px]">
                              {p.title}
                            </p>
                            <p className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {p.sku || p.id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-4">
                        <select
                          disabled={disabled}
                          value={p.stockStatus}
                          onChange={async (e) => {
                            const next = e.target.value as CatalogProductRecord['stockStatus'];
                            setBusyId(p.id);
                            try {
                              await onUpdateStockStatus(p, next);
                              notify(`${p.title} stok durumu güncellendi.`);
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs cursor-pointer"
                        >
                          <option value="in_stock">Stokta Var</option>
                          <option value="low_stock">Kritik Stok</option>
                          <option value="out_of_stock">Tükendi</option>
                        </select>
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="inline-flex items-center justify-center gap-1 mx-auto w-full">
                          <button
                            type="button"
                            disabled={disabled || qty === 0}
                            onClick={() => adjustQty(p, -5)}
                            className="px-2 py-1 rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-mono hover:border-primary cursor-pointer disabled:opacity-40"
                          >
                            -5
                          </button>
                          <button
                            type="button"
                            disabled={disabled || qty === 0}
                            onClick={() => adjustQty(p, -1)}
                            aria-label="1 azalt"
                            className="p-1.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary cursor-pointer disabled:opacity-40"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-12 text-center font-mono font-bold text-sm tabular-nums text-light-on-surface dark:text-dark-on-surface">
                            {qty}
                          </span>
                          <button
                            type="button"
                            disabled={disabled}
                            onClick={() => adjustQty(p, 1)}
                            aria-label="1 artır"
                            className="p-1.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary cursor-pointer disabled:opacity-40"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={disabled}
                            onClick={() => adjustQty(p, 10)}
                            className="px-2 py-1 rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-mono hover:border-primary cursor-pointer disabled:opacity-40"
                          >
                            +10
                          </button>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                        {formatTRY(p.price)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold tabular-nums text-primary whitespace-nowrap">
                        {formatTRY(p.price * qty)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ============================================================
 * 3. SYSTEM TOOLS, BACKUP & AUDIT LOG VIEW
 * ============================================================ */
export const AdminSystemToolsView: React.FC<{
  products: CatalogProductRecord[];
  categories: StoreCategoryRecord[];
  coupons: StoreCouponRecord[];
  machines: MachineItem[];
  orders: OrderRecord[];
  quotes: QuoteRecord[];
  users: UserProfileRecord[];
  settings: SiteSettingsRecord;
  auditLog: AdminAuditEntry[];
  onClearAudit: () => void;
  onSyncSeed: () => Promise<void>;
  busy: boolean;
  notify: (text: string, type?: 'ok' | 'err') => void;
}> = ({
  products,
  categories,
  coupons,
  machines,
  orders,
  quotes,
  users,
  settings,
  auditLog,
  onClearAudit,
  onSyncSeed,
  busy,
  notify,
}) => {
  const [cacheNames, setCacheNames] = useState<string[]>([]);
  const [clearingCache, setClearingCache] = useState(false);

  useEffect(() => {
    if ('caches' in window) {
      caches.keys().then(setCacheNames).catch(() => setCacheNames([]));
    }
  }, []);

  const handleFullBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      brand: settings.brandName || 'Trabzon Baskı Merkezi',
      counts: {
        products: products.length,
        categories: categories.length,
        coupons: coupons.length,
        machines: machines.length,
        orders: orders.length,
        quotes: quotes.length,
        users: users.length,
      },
      data: {
        settings,
        categories,
        products,
        coupons,
        machines,
        orders,
        quotes,
      },
    };
    const stamp = new Date().toISOString().slice(0, 10);
    triggerJsonDownload(`trabzon-baski-yedek-${stamp}.json`, payload);
    notify('Tüm site verileri JSON yedek dosyası olarak indirildi.');
  };

  const handleClearCaches = async () => {
    setClearingCache(true);
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
        setCacheNames([]);
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update()));
      }
      notify('Tarayıcı önbelleği temizlendi ve Service Worker güncellendi.');
    } catch {
      notify('Önbellek temizlenirken bir sorun oluştu.', 'err');
    } finally {
      setClearingCache(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
          Yedekleme &amp; Sistem Araçları
        </h2>
        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Tek tıkla tam JSON yedekleme, toplu CSV dışa aktarımları, önbellek yönetimi ve oturum işlem geçmişi.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-500/15 text-[#0098E5] flex items-center justify-center">
              <FileJson className="w-5 h-5" />
            </span>
            <h3 className="font-headline text-title-md font-bold text-light-on-surface dark:text-dark-on-surface">
              Tam Sistem Yedeği (JSON)
            </h3>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Ürünler, kategoriler, kuponlar, makineler, siparişler, teklifler ve tüm site ayarlarını tek dosyada indirin.
            </p>
          </div>
          <button
            type="button"
            onClick={handleFullBackup}
            className="w-full py-2.5 px-4 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-industrial-orange-hover cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>JSON Yedek İndir</span>
          </button>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-[#16A34A] flex items-center justify-center">
              <Database className="w-5 h-5" />
            </span>
            <h3 className="font-headline text-title-md font-bold text-light-on-surface dark:text-dark-on-surface">
              Firestore Bulut Eşitleme
            </h3>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Eksik varsayılan ürün, kategori, kupon ve makine kayıtlarını bulut veritabanına güvenli şekilde senkronize eder.
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onSyncSeed}
            className="w-full py-2.5 px-4 rounded-xl bg-brand-navy text-white dark:bg-white dark:text-brand-navy text-xs font-semibold hover:opacity-90 cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} />
            <span>{busy ? 'Eşitleniyor...' : 'Buluta Senkronize Et'}</span>
          </button>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-warning flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <h3 className="font-headline text-title-md font-bold text-light-on-surface dark:text-dark-on-surface">
              Önbellek &amp; Çevrimdışı Depo
            </h3>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Aktif tarayıcı önbellek paketleri:{' '}
              <strong className="font-mono text-light-on-surface dark:text-dark-on-surface">
                {cacheNames.length > 0 ? cacheNames.join(', ') : 'Temiz'}
              </strong>
            </p>
          </div>
          <button
            type="button"
            disabled={clearingCache}
            onClick={handleClearCaches}
            className="w-full py-2.5 px-4 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-xs font-semibold hover:border-primary hover:text-primary cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            <span>{clearingCache ? 'Temizleniyor...' : 'Önbelleği Temizle'}</span>
          </button>
        </div>
      </div>

      {/* Quick CSV Export Hub */}
      <div className="p-5 rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
        <h3 className="font-headline text-title-md font-bold text-light-on-surface dark:text-dark-on-surface mb-3 flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4 text-[#16A34A]" />
          Toplu CSV Dışa Aktarım Merkezi
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {[
            {
              label: `Ürünler (${products.length})`,
              onClick: () => {
                triggerCsvDownload(
                  'urunler.csv',
                  buildCsvContent(
                    ['ID', 'SKU', 'Ad', 'Kategori', 'Perakende', 'B2B', 'Stok', 'Durum'],
                    products.map((p) => [p.id, p.sku || '', p.title, p.category, p.price, p.b2bPrice, p.stockQty ?? 0, p.stockStatus])
                  )
                );
                notify('Ürünler CSV indirildi.');
              },
            },
            {
              label: `Siparişler (${orders.length})`,
              onClick: () => {
                triggerCsvDownload(
                  'siparisler.csv',
                  buildCsvContent(
                    ['Kod', 'Müşteri', 'Kanal', 'Başlık', 'Tutar', 'Aşama', 'Durum'],
                    orders.map((o) => [o.code, o.customerName || '', o.channel || 'customer', o.title, o.total ?? 0, `${o.stage}/7`, o.status || 'open'])
                  )
                );
                notify('Siparişler CSV indirildi.');
              },
            },
            {
              label: `Teklifler (${quotes.length})`,
              onClick: () => {
                triggerCsvDownload(
                  'teklifler.csv',
                  buildCsvContent(
                    ['Kod', 'Firma', 'Telefon', 'Teknoloji', 'Özet', 'Tutar', 'Durum'],
                    quotes.map((q) => [q.code, q.firmName, q.phone, q.technology, q.summary, q.total, q.status || 'new'])
                  )
                );
                notify('Teklifler CSV indirildi.');
              },
            },
            {
              label: `Kullanıcı & Bayiler (${users.length})`,
              onClick: () => {
                triggerCsvDownload(
                  'kullanicilar.csv',
                  buildCsvContent(
                    ['Ad', 'E-posta', 'Firma', 'Rol', 'B2B Durum', 'İskonto %'],
                    users.map((u) => [u.displayName, u.email, u.companyName || '', u.role, u.b2bStatus, u.discountRate])
                  )
                );
                notify('Kullanıcı listesi CSV indirildi.');
              },
            },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={btn.onClick}
              className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:border-primary hover:text-primary cursor-pointer"
            >
              <span>{btn.label}</span>
              <Download className="w-3.5 h-3.5 shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Session Audit Log */}
      <div className="rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
        <div className="px-5 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-primary" />
            <h3 className="font-headline text-title-md font-bold text-light-on-surface dark:text-dark-on-surface">
              İşlem Geçmişi (Denetim Günlüğü)
            </h3>
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              · {auditLog.length} kayıt
            </span>
          </div>
          {auditLog.length > 0 && (
            <button
              type="button"
              onClick={onClearAudit}
              className="text-xs font-semibold text-error hover:underline cursor-pointer"
            >
              Günlüğü Temizle
            </button>
          )}
        </div>
        {auditLog.length === 0 ? (
          <div className="p-8 text-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Bu oturumda henüz kayıtlı yönetici işlemi bulunmuyor. Ürün, sipariş veya ayar değişiklikleri burada otomatik kaydedilir.
          </div>
        ) : (
          <div className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60 max-h-96 overflow-y-auto">
            {auditLog.map((entry) => (
              <div key={entry.id} className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {entry.ts}
                  </span>
                  <span className="font-semibold text-primary">{entry.module}</span>
                  <span className="font-medium text-light-on-surface dark:text-dark-on-surface">
                    {entry.action}
                  </span>
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant truncate max-w-md">
                    {entry.detail}
                  </span>
                </div>
                <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================
 * 4. COMMAND PALETTE (CTRL+K)
 * ============================================================ */
export interface CommandPaletteModule {
  id: string;
  label: string;
  description: string;
  group: string;
}

export const AdminCommandPalette: React.FC<{
  open: boolean;
  onClose: () => void;
  modules: CommandPaletteModule[];
  products: CatalogProductRecord[];
  orders: OrderRecord[];
  onSelectModule: (id: string) => void;
  onNewProduct: () => void;
  onNewOrder: () => void;
  onOpenStore: () => void;
}> = ({
  open,
  onClose,
  modules,
  products,
  orders,
  onSelectModule,
  onNewProduct,
  onNewOrder,
  onOpenStore,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const matchedModules = modules.filter(
    (m) =>
      !q ||
      m.label.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.group.toLowerCase().includes(q)
  );
  const matchedProducts = q
    ? products.filter((p) => p.title.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q)).slice(0, 4)
    : [];
  const matchedOrders = q
    ? orders
        .filter((o) => o.code.toLowerCase().includes(q) || (o.customerName || '').toLowerCase().includes(q))
        .slice(0, 4)
    : [];

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-xs flex items-start justify-center pt-[10vh] p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl overflow-hidden flex flex-col max-h-[72vh]">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <Search className="w-4 h-4 text-primary shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Modül, ürün, SKU veya sipariş kodu ara..."
            className="flex-1 bg-transparent text-sm text-light-on-surface dark:text-dark-on-surface outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-0.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer"
          >
            ESC
          </button>
        </div>

        <div className="overflow-y-auto p-2 flex flex-col gap-3">
          {/* Quick Actions */}
          {!q && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Hızlı Eylemler
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 px-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNewProduct();
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:border-primary hover:text-primary text-left cursor-pointer"
                >
                  + Yeni Ürün
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNewOrder();
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:border-primary hover:text-primary text-left cursor-pointer"
                >
                  + Yeni Sipariş
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenStore();
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:border-primary hover:text-primary text-left cursor-pointer"
                >
                  Mağazayı Aç
                </button>
              </div>
            </div>
          )}

          {/* Modules */}
          <div>
            <p className="px-2.5 py-1 text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Yönetim Modülleri ({matchedModules.length})
            </p>
            <div className="flex flex-col gap-0.5">
              {matchedModules.map((mod) => (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    onSelectModule(mod.id);
                    onClose();
                  }}
                  className="w-full px-3 py-2.5 rounded-xl hover:bg-sky-50 dark:hover:bg-dark-surface flex items-center justify-between gap-2 text-left cursor-pointer transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-light-on-surface dark:text-dark-on-surface">
                      {mod.label}
                    </p>
                    <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {mod.description}
                    </p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {matchedProducts.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Eşleşen Ürünler
              </p>
              {matchedProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onSelectModule('products');
                    onClose();
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-dark-surface flex items-center justify-between gap-2 text-left text-xs cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <Package className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="font-medium truncate">{p.title}</span>
                  </span>
                  <span className="font-mono text-primary shrink-0">{formatTRY(p.price)}</span>
                </button>
              ))}
            </div>
          )}

          {matchedOrders.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Eşleşen Siparişler
              </p>
              {matchedOrders.map((o) => (
                <button
                  key={o.code}
                  type="button"
                  onClick={() => {
                    onSelectModule('orders');
                    onClose();
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-dark-surface flex items-center justify-between gap-2 text-left text-xs cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <Truck className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                    <span className="font-mono font-bold text-primary">{o.code}</span>
                    <span className="truncate">{o.customerName}</span>
                  </span>
                  <span className="font-mono shrink-0">{o.stage}/7</span>
                </button>
              ))}
            </div>
          )}

          {matchedModules.length === 0 && matchedProducts.length === 0 && matchedOrders.length === 0 && (
            <div className="py-8 text-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant flex flex-col items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-warning" />
              <span>&ldquo;{query}&rdquo; ile eşleşen modül veya kayıt bulunamadı.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================
 * 5. PRINTABLE WORK ORDER / INVOICE SUMMARY MODAL
 * ============================================================ */
export const AdminOrderPrintModal: React.FC<{
  order: OrderRecord | null;
  settings: SiteSettingsRecord;
  onClose: () => void;
}> = ({ order, settings, onClose }) => {
  if (!order) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl bg-white text-slate-900 border border-slate-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between print:hidden">
          <span className="font-headline text-sm font-bold">Üretim İş Emri &amp; Sipariş Fişi</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#001C3E] text-white text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Yazdır / PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 md:p-8 overflow-y-auto flex flex-col gap-5 text-sm">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <h3 className="font-headline text-xl font-extrabold text-[#001C3E]">
                {settings.brandName || 'Trabzon Baskı Merkezi'}
              </h3>
              <p className="text-xs text-slate-600 mt-1">{settings.address}</p>
              <p className="text-xs text-slate-600 font-mono">
                {settings.phone} · {settings.email}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-semibold text-slate-500">SİPARİŞ / İŞ EMRİ NO</p>
              <p className="font-mono text-xl font-extrabold text-[#0098E5]">{order.code}</p>
              <p className="text-xs text-slate-600 mt-0.5">
                Kanal: {order.channel === 'b2b' ? 'B2B Bayi' : 'Bireysel'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <p className="font-bold text-slate-800 mb-1">Müşteri Bilgileri</p>
              <p className="font-semibold">{order.customerName || 'Genel Müşteri'}</p>
              {order.customerPhone && <p className="font-mono mt-0.5">{order.customerPhone}</p>}
              {order.customerEmail && <p className="mt-0.5">{order.customerEmail}</p>}
              {order.shippingAddress && (
                <p className="mt-1 text-slate-600">
                  {order.shippingAddress} {order.shippingCity ? `· ${order.shippingCity}` : ''}
                </p>
              )}
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <p className="font-bold text-slate-800 mb-1">Teslimat &amp; Fatura</p>
              <p>{order.estimate}</p>
              <p className="mt-0.5">
                Ödeme:{' '}
                {order.paymentMethod === 'transfer'
                  ? 'Havale / EFT'
                  : order.paymentMethod === 'cod'
                    ? 'Kapıda Ödeme'
                    : 'Kart'}
              </p>
              {order.trackingNumber && (
                <p className="font-mono mt-0.5">Takip No: {order.trackingNumber}</p>
              )}
              {order.taxOffice && (
                <p className="mt-0.5 text-slate-600">
                  Fatura: {order.taxOffice} / {order.taxNumber}
                </p>
              )}
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200">
            <p className="font-bold text-xs text-slate-700 mb-1">Sipariş İçeriği</p>
            <p className="font-semibold text-sm">{order.title}</p>
            {order.itemsSummary && (
              <p className="text-xs text-slate-600 mt-1.5 whitespace-pre-line">{order.itemsSummary}</p>
            )}
            {order.notes && (
              <p className="text-xs text-[#001C3E] mt-2 pt-2 border-t border-slate-100">
                Üretim Notu: {order.notes}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <p className="text-xs font-bold text-slate-700">
              Üretim Aşaması: {order.stage}/7 · {ORDER_STAGES[Math.max(0, order.stage - 1)]}
            </p>
            <div className="grid grid-cols-7 gap-1">
              {ORDER_STAGES.map((st, idx) => (
                <div
                  key={st}
                  className={`h-2 rounded-full ${idx + 1 <= order.stage ? 'bg-[#0098E5]' : 'bg-slate-200'}`}
                  title={st}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col items-end gap-1 pt-3 border-t border-slate-200 text-xs">
            {order.subtotal !== undefined && (
              <div className="w-56 flex justify-between">
                <span className="text-slate-600">Ara Toplam</span>
                <span className="font-mono tabular-nums">{formatTRY(order.subtotal)}</span>
              </div>
            )}
            {order.discountAmount ? (
              <div className="w-56 flex justify-between text-emerald-700">
                <span>İndirim {order.couponCode ? `(${order.couponCode})` : ''}</span>
                <span className="font-mono tabular-nums">-{formatTRY(order.discountAmount)}</span>
              </div>
            ) : null}
            {order.shippingFee !== undefined && (
              <div className="w-56 flex justify-between">
                <span className="text-slate-600">Kargo</span>
                <span className="font-mono tabular-nums">{formatTRY(order.shippingFee)}</span>
              </div>
            )}
            <div className="w-56 flex justify-between text-base font-extrabold text-[#001C3E] pt-1.5 border-t border-slate-200">
              <span>Genel Toplam</span>
              <span className="font-mono tabular-nums">{formatTRY(order.total ?? 0)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
