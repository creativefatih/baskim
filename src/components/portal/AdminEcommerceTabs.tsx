import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Check,
  CheckCircle2,
  Edit3,
  Globe,
  Image as ImageIcon,
  Layers,
  MessageSquare,
  Plus,
  Save,
  Settings,
  Star,
  Store,
  Tag,
  Trash2,
  TrendingUp,
  Truck,
  X,
} from 'lucide-react';
import {
  CatalogProductRecord,
  HERO_SLIDES,
  OrderRecord,
  SiteSettingsRecord,
} from '../../data/siteData';
import {
  HeroSlideRecord,
  StoreCategoryRecord,
  StoreReviewRecord,
} from '../../data/storeData';
import { formatTRY, normalizeCouponCode, StoreCouponRecord } from '../../utils/ecommerce';

/* ============================================================
 * 1. ANALYTICS & OVERVIEW PANEL
 * ============================================================ */
export const AdminAnalyticsPanel: React.FC<{
  orders: OrderRecord[];
  products: CatalogProductRecord[];
  reviews: StoreReviewRecord[];
  coupons: StoreCouponRecord[];
}> = ({ orders, products, reviews, coupons }) => {
  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const revenue = validOrders.reduce((s, o) => s + Number(o.total || 0), 0);
    const avgOrder = validOrders.length > 0 ? Math.round(revenue / validOrders.length) : 0;
    const statusCounts = {
      open: orders.filter((o) => (o.status || 'open') === 'open').length,
      in_production: orders.filter((o) => o.status === 'in_production').length,
      completed: orders.filter((o) => o.status === 'completed').length,
      cancelled: orders.filter((o) => o.status === 'cancelled').length,
    };
    const lowStock = products.filter(
      (p) => p.stockStatus === 'low_stock' || p.stockStatus === 'out_of_stock' || (p.stockQty ?? 99) <= 15
    );
    const pendingReviews = reviews.filter((r) => !r.approved).length;
    const activeCoupons = coupons.filter((c) => c.active).length;

    // 7-bar synthetic/live order revenue buckets for quick visual scan
    const buckets = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
    const totals = buckets.map(() => 0);
    validOrders.forEach((o, idx) => {
      totals[idx % 7] += Number(o.total || 0);
    });
    const maxVal = Math.max(1000, ...totals);

    return {
      revenue,
      avgOrder,
      statusCounts,
      lowStock,
      pendingReviews,
      activeCoupons,
      buckets,
      totals,
      maxVal,
    };
  }, [orders, products, reviews, coupons]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* SVG Revenue Trend Chart */}
      <div className="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-headline text-title-md font-bold text-brand-navy dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              E-Ticaret Sipariş &amp; Ciro Dağılımı
            </h3>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              İptal edilmeyen siparişlerin haftalık dağılım özeti
            </p>
          </div>
          <div className="text-right">
            <p className="font-headline text-title-lg font-extrabold text-primary tabular-nums">
              {formatTRY(stats.revenue)}
            </p>
            <p className="text-[11px] text-slate-500 tabular-nums">
              Ort. Sepet: {formatTRY(stats.avgOrder)}
            </p>
          </div>
        </div>

        <div className="h-44 flex items-end gap-2 sm:gap-3 pt-4 border-t border-slate-100 dark:border-dark-outline-variant/60">
          {stats.totals.map((val, i) => {
            const pct = Math.max(8, Math.round((val / stats.maxVal) * 100));
            return (
              <div key={stats.buckets[i]} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="text-[10px] font-mono text-slate-500 tabular-nums">
                  {val > 0 ? `${Math.round(val / 1000)}K` : '0'}
                </span>
                <div
                  title={`${stats.buckets[i]}: ${formatTRY(val)}`}
                  className="w-full max-w-[44px] rounded-t-xl bg-gradient-to-t from-brand-navy via-[#0098E5] to-sky-300 transition-all duration-300"
                  style={{ height: `${pct}%` }}
                />
                <span className="text-[11px] font-semibold text-brand-navy dark:text-zinc-200">
                  {stats.buckets[i]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Status Bars + Alerts */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <h3 className="font-headline text-title-md font-bold text-brand-navy dark:text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#F4006B]" />
            Sipariş Durumları
          </h3>
          {(
            [
              { label: 'Yeni / Açık', count: stats.statusCounts.open, color: 'bg-[#0098E5]' },
              { label: 'Üretimde', count: stats.statusCounts.in_production, color: 'bg-[#FCD400]' },
              { label: 'Tamamlanan', count: stats.statusCounts.completed, color: 'bg-success' },
              { label: 'İptal', count: stats.statusCounts.cancelled, color: 'bg-error' },
            ] as const
          ).map((row) => {
            const pct = orders.length > 0 ? Math.round((row.count / orders.length) * 100) : 0;
            return (
              <div key={row.label} className="flex flex-col gap-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-medium text-brand-navy dark:text-zinc-200">{row.label}</span>
                  <span className="font-mono font-bold tabular-nums">
                    {row.count} ({pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-dark-surface-container overflow-hidden">
                  <div className={`h-full rounded-full ${row.color}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 flex flex-col gap-2 text-xs">
          <p className="font-bold text-brand-navy dark:text-amber-100 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Hızlı Mağaza Bildirimleri
          </p>
          <p className="text-slate-700 dark:text-zinc-200">
            Kritik/düşük stoklu ürün: <strong>{stats.lowStock.length}</strong> adet
          </p>
          <p className="text-slate-700 dark:text-zinc-200">
            Onay bekleyen yorum: <strong>{stats.pendingReviews}</strong> adet • Aktif kupon:{' '}
            <strong>{stats.activeCoupons}</strong>
          </p>
        </div>
      </div>
    </div>
  );
};

/* ============================================================
 * 2. CATEGORIES CRUD TAB
 * ============================================================ */
export const AdminCategoriesTab: React.FC<{
  categories: StoreCategoryRecord[];
  products: CatalogProductRecord[];
  onSave: (cat: StoreCategoryRecord) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}> = ({ categories, products, onSave, onDelete, notify }) => {
  const [editing, setEditing] = useState<StoreCategoryRecord | null>(null);
  const [busy, setBusy] = useState(false);

  const openNew = () => {
    setEditing({
      id: `cat-${Date.now()}`,
      name: '',
      slug: '',
      description: '',
      accentColor: '#0098E5',
      sortOrder: categories.length + 1,
      active: true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    setBusy(true);
    try {
      const slug =
        editing.slug.trim() ||
        editing.name
          .toLowerCase()
          .replace(/ğ/g, 'g')
          .replace(/ü/g, 'u')
          .replace(/ş/g, 's')
          .replace(/ı/g, 'i')
          .replace(/ö/g, 'o')
          .replace(/ç/g, 'c')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
      await onSave({ ...editing, id: slug || editing.id, slug: slug || editing.id });
      notify('Kategori kaydedildi.');
      setEditing(null);
    } catch {
      notify('Kategori kaydedilemedi. Admin girişi ve yetkinizi kontrol edin.', true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-headline text-title-lg font-bold text-brand-navy dark:text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-primary" />
            Mağaza Kategorileri ({categories.length})
          </h3>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Mağaza sayfasındaki kategori şeridini, renkleri ve sıralamayı yönetin.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-industrial-orange-hover cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Yeni Kategori
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const count = products.filter((p) => p.category === cat.slug).length;
          return (
            <div
              key={cat.id}
              className="p-4 rounded-2xl bg-white dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="inline-flex items-center gap-2 font-bold text-sm text-brand-navy dark:text-white">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: cat.accentColor || '#0098E5' }}
                    />
                    {cat.name}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                      cat.active ? 'bg-success/15 text-success' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {cat.active ? 'Aktif' : 'Gizli'}
                  </span>
                </div>
                <p className="text-[11px] font-mono text-slate-400">
                  slug: {cat.slug} • sıra: {cat.sortOrder} • {count} ürün
                </p>
                {cat.description && (
                  <p className="text-xs text-light-on-surface-variant dark:text-zinc-300 mt-1.5">
                    {cat.description}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-dark-outline-variant/60">
                <button
                  type="button"
                  onClick={() => setEditing(cat)}
                  className="flex-1 py-1.5 rounded-lg border border-light-outline-variant hover:border-primary text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Düzenle
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await onDelete(cat.id);
                      notify('Kategori silindi.');
                    } catch {
                      notify('Kategori silinemedi.', true);
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-error/30 text-error hover:bg-error/10 cursor-pointer"
                  aria-label="Kategoriyi Sil"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-50 bg-dark-surface/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditing(null);
          }}
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-3.5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-headline text-title-md font-bold text-brand-navy dark:text-white">
                Kategori Düzenle
              </h4>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              required
              type="text"
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              placeholder="Kategori Adı"
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant text-sm"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                placeholder="slug (ör: tekstil)"
                className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant text-xs font-mono"
              />
              <input
                type="number"
                min={0}
                value={editing.sortOrder}
                onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })}
                placeholder="Sıra"
                className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant text-xs"
              />
            </div>
            <textarea
              rows={2}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              placeholder="Kısa açıklama"
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant text-xs resize-none"
            />
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs font-medium">
                <span>Vurgu Rengi</span>
                <input
                  type="color"
                  value={editing.accentColor || '#0098E5'}
                  onChange={(e) => setEditing({ ...editing, accentColor: e.target.value })}
                  className="w-8 h-8 rounded cursor-pointer border-0"
                />
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.active}
                  onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                  className="w-4 h-4 accent-[#0098E5]"
                />
                <span>Aktif</span>
              </label>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="py-2.5 rounded-xl bg-primary text-on-primary text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              {busy ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

/* ============================================================
 * 3. COUPONS CRUD TAB
 * ============================================================ */
export const AdminCouponsTab: React.FC<{
  coupons: StoreCouponRecord[];
  onSave: (coupon: StoreCouponRecord) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}> = ({ coupons, onSave, onDelete, notify }) => {
  const [editing, setEditing] = useState<StoreCouponRecord | null>(null);
  const [busy, setBusy] = useState(false);

  const openNew = () => {
    setEditing({
      id: '',
      code: '',
      title: '',
      discountType: 'percent',
      value: 10,
      minOrderTotal: 500,
      usageLimit: 100,
      usedCount: 0,
      expiresAt: '2027-12-31',
      active: true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const code = normalizeCouponCode(editing.code);
    if (code.length < 3) {
      notify('Kupon kodu en az 3 karakter olmalıdır.', true);
      return;
    }
    setBusy(true);
    try {
      await onSave({ ...editing, id: code, code });
      notify(`${code} kuponu kaydedildi.`);
      setEditing(null);
    } catch {
      notify('Kupon kaydedilemedi.', true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-headline text-title-lg font-bold text-brand-navy dark:text-white flex items-center gap-2">
            <Tag className="w-5 h-5 text-[#F4006B]" />
            İndirim Kuponları ({coupons.length})
          </h3>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Sepette geçerli yüzde veya sabit TL indirim kampanyaları oluşturun.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-industrial-orange-hover cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Yeni Kupon
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-white dark:bg-dark-surface">
        <table className="w-full text-xs text-left min-w-[680px]">
          <thead className="bg-slate-50 dark:bg-dark-surface-container text-slate-600 dark:text-zinc-300 border-b border-light-outline-variant">
            <tr>
              <th className="p-3.5 font-bold">Kod</th>
              <th className="p-3.5 font-bold">Başlık</th>
              <th className="p-3.5 font-bold">İndirim</th>
              <th className="p-3.5 font-bold">Alt Limit</th>
              <th className="p-3.5 font-bold">Kullanım</th>
              <th className="p-3.5 font-bold">Bitiş</th>
              <th className="p-3.5 font-bold">Durum</th>
              <th className="p-3.5 font-bold text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-dark-outline-variant/60">
            {coupons.map((cp) => (
              <tr key={cp.id} className="hover:bg-slate-50/70 dark:hover:bg-dark-surface-container/40">
                <td className="p-3.5 font-mono font-bold text-primary">{cp.code}</td>
                <td className="p-3.5 font-medium text-brand-navy dark:text-white">{cp.title}</td>
                <td className="p-3.5 font-mono font-semibold">
                  {cp.discountType === 'percent' ? `%${cp.value}` : formatTRY(cp.value)}
                </td>
                <td className="p-3.5 font-mono">{formatTRY(cp.minOrderTotal)}</td>
                <td className="p-3.5 font-mono">
                  {cp.usedCount} / {cp.usageLimit > 0 ? cp.usageLimit : '∞'}
                </td>
                <td className="p-3.5">{cp.expiresAt || 'Süresiz'}</td>
                <td className="p-3.5">
                  <span
                    className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                      cp.active ? 'bg-success/15 text-success' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {cp.active ? 'Aktif' : 'Pasif'}
                  </span>
                </td>
                <td className="p-3.5 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => setEditing(cp)}
                    className="px-2.5 py-1 rounded-lg border border-light-outline-variant hover:border-primary mr-1.5 cursor-pointer"
                  >
                    Düzenle
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await onDelete(cp.code);
                        notify(`${cp.code} silindi.`);
                      } catch {
                        notify('Kupon silinemedi.', true);
                      }
                    }}
                    className="px-2 py-1 rounded-lg border border-error/30 text-error hover:bg-error/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-50 bg-dark-surface/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditing(null);
          }}
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant p-6 flex flex-col gap-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-headline text-title-md font-bold text-brand-navy dark:text-white">
                Kupon Tanımla
              </h4>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              required
              type="text"
              value={editing.code}
              onChange={(e) => setEditing({ ...editing, code: e.target.value.toUpperCase() })}
              placeholder="KUPONKODU (ör: YAZ20)"
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant text-sm font-mono uppercase"
            />
            <input
              required
              type="text"
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              placeholder="Kampanya Başlığı"
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant text-sm"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={editing.discountType}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    discountType: e.target.value === 'fixed' ? 'fixed' : 'percent',
                  })
                }
                className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant text-xs"
              >
                <option value="percent">Yüzde (%)</option>
                <option value="fixed">Sabit (₺)</option>
              </select>
              <input
                required
                type="number"
                min={1}
                value={editing.value}
                onChange={(e) => setEditing({ ...editing, value: Number(e.target.value) })}
                placeholder="Değer"
                className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] text-slate-500 mb-0.5 block">Min. Sepet (₺)</label>
                <input
                  type="number"
                  min={0}
                  value={editing.minOrderTotal}
                  onChange={(e) => setEditing({ ...editing, minOrderTotal: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 mb-0.5 block">Kullanım Limiti (0=∞)</label>
                <input
                  type="number"
                  min={0}
                  value={editing.usageLimit}
                  onChange={(e) => setEditing({ ...editing, usageLimit: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant text-xs"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 items-center">
              <input
                type="date"
                value={editing.expiresAt || ''}
                onChange={(e) => setEditing({ ...editing, expiresAt: e.target.value })}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant text-xs"
              />
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer justify-end">
                <input
                  type="checkbox"
                  checked={editing.active}
                  onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                  className="w-4 h-4 accent-[#0098E5]"
                />
                <span>Aktif</span>
              </label>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="py-2.5 rounded-xl bg-primary text-on-primary text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              {busy ? 'Kaydediliyor...' : 'Kuponu Kaydet'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

/* ============================================================
 * 4. REVIEWS MODERATION TAB
 * ============================================================ */
export const AdminReviewsTab: React.FC<{
  reviews: StoreReviewRecord[];
  products: CatalogProductRecord[];
  onApprove: (id: string, approved: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}> = ({ reviews, products, onApprove, onDelete, notify }) => {
  const productTitle = (id: string) => products.find((p) => p.id === id)?.title || id;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="font-headline text-title-lg font-bold text-brand-navy dark:text-white flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary" />
          Ürün Yorumları &amp; Değerlendirmeler ({reviews.length})
        </h3>
        <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Müşterilerden gelen yorumları onaylayın, gizleyin veya kaldırın.
        </p>
      </div>

      {reviews.length === 0 ? (
        <div className="p-8 rounded-2xl border border-light-outline-variant bg-white dark:bg-dark-surface text-center text-sm text-slate-500">
          Henüz müşteri yorumu bulunmuyor.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="p-4 rounded-2xl bg-white dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="font-bold text-sm text-brand-navy dark:text-white">
                    {r.authorName}
                  </span>
                  <span className="text-xs font-semibold text-primary">
                    {productTitle(r.productId)}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                      r.approved ? 'bg-success/15 text-success' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {r.approved ? 'Yayında' : 'Onay Bekliyor'}
                  </span>
                  <span className="text-[11px] text-slate-400">{r.createdAt}</span>
                </div>
                <div className="flex items-center gap-0.5 text-amber-500 mb-1">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-light-on-surface-variant dark:text-zinc-200">
                  {r.comment}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await onApprove(r.id, !r.approved);
                      notify(r.approved ? 'Yorum gizlendi.' : 'Yorum onaylanıp yayınlandı.');
                    } catch {
                      notify('İşlem başarısız.', true);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1 ${
                    r.approved
                      ? 'border border-light-outline-variant text-slate-600'
                      : 'bg-success text-white'
                  }`}
                >
                  {r.approved ? <X className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
                  {r.approved ? 'Gizle' : 'Onayla'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await onDelete(r.id);
                      notify('Yorum silindi.');
                    } catch {
                      notify('Yorum silinemedi.', true);
                    }
                  }}
                  className="p-2 rounded-xl border border-error/30 text-error hover:bg-error/10 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================
 * 5. FULL SITE & STORE SETTINGS EDITOR (4 SUB-TABS)
 * ============================================================ */
export const AdminSiteSettingsTab: React.FC<{
  settings: SiteSettingsRecord;
  onSave: (next: SiteSettingsRecord) => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}> = ({ settings, onSave, notify }) => {
  const [subTab, setSubTab] = useState<'brand' | 'store' | 'contact' | 'footer'>('brand');
  const [draft, setDraft] = useState<SiteSettingsRecord>(() => ({
    ...settings,
    socialLinks: { ...(settings.socialLinks || {}) },
    heroSlides:
      settings.heroSlides && settings.heroSlides.length > 0
        ? settings.heroSlides.map((s) => ({ ...s }))
        : HERO_SLIDES.map((s) => ({ ...s })),
  }));
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(draft);
      notify('Tüm site ve mağaza ayarları canlı olarak güncellendi.');
    } catch {
      notify('Ayarlar kaydedilemedi. Lütfen admin yetkinizi kontrol edin.', true);
    } finally {
      setSaving(false);
    }
  };

  const updateSlide = (idx: number, patch: Partial<HeroSlideRecord>) => {
    const next = [...(draft.heroSlides || [])];
    next[idx] = { ...next[idx], ...patch };
    setDraft({ ...draft, heroSlides: next });
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-headline text-title-lg font-bold text-brand-navy dark:text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            Tüm Site &amp; Mağaza Ayarları
          </h3>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Logo boyutu, slider görselleri, kargo ücretleri, KDV, IBAN, sosyal medya ve SEO ayarlarını tek panelden yönetin.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-industrial-orange-hover shadow-md cursor-pointer disabled:opacity-50"
        >
          {saving ? (
            <span>Kaydediliyor...</span>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Tüm Ayarları Kaydet</span>
            </>
          )}
        </button>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
        {(
          [
            { id: 'brand', label: 'Marka, Logo & Slider', icon: ImageIcon },
            { id: 'store', label: 'Mağaza, Kargo & Ödeme', icon: Store },
            { id: 'contact', label: 'İletişim & Sosyal Medya', icon: Globe },
            { id: 'footer', label: 'Footer & SEO', icon: Truck },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                subTab === t.id
                  ? 'bg-brand-navy text-white dark:bg-primary'
                  : 'bg-slate-100 dark:bg-dark-surface text-brand-navy dark:text-zinc-200 hover:bg-sky-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Sub-tab 1: Brand, Logo & Hero Slider */}
      {subTab === 'brand' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-dark-surface border border-light-outline-variant flex flex-col gap-3">
            <h4 className="font-bold text-sm text-brand-navy dark:text-white">Marka &amp; Logo Boyutu</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">Marka Adı</label>
                <input
                  type="text"
                  value={draft.brandName || ''}
                  onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                  Üst Logo Yüksekliği: <strong className="text-primary">{draft.logoHeightPx ?? 68}px</strong>
                </label>
                <input
                  type="range"
                  min={44}
                  max={92}
                  value={draft.logoHeightPx ?? 68}
                  onChange={(e) => setDraft({ ...draft, logoHeightPx: Number(e.target.value) })}
                  className="w-full accent-[#0098E5] mt-2"
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Header Yatay Logo URL</label>
              <input
                type="text"
                value={draft.headerLogoUrl || ''}
                onChange={(e) => setDraft({ ...draft, headerLogoUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Footer Dikey/Şeffaf Logo URL</label>
              <input
                type="text"
                value={draft.footerLogoUrl || ''}
                onChange={(e) => setDraft({ ...draft, footerLogoUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs font-mono"
              />
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-dark-outline-variant/60 flex flex-col gap-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.showAnnouncement}
                  onChange={(e) => setDraft({ ...draft, showAnnouncement: e.target.checked })}
                  className="w-4 h-4 accent-[#0098E5]"
                />
                <span>Üst Duyuru Bandını Göster</span>
              </label>
              <input
                type="text"
                value={draft.announcement}
                onChange={(e) => setDraft({ ...draft, announcement: e.target.value })}
                placeholder="Duyuru metni..."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs"
              />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-dark-surface border border-light-outline-variant flex flex-col gap-3 max-h-[460px] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sm text-brand-navy dark:text-white">
                Anasayfa Hero Slider ({draft.heroSlides?.length || 0})
              </h4>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    heroSlides: [
                      ...(draft.heroSlides || []),
                      {
                        src: HERO_SLIDES[0].src,
                        alt: 'Yeni slayt',
                        badge: 'YENİ KAMPANYA',
                        headline: 'Başlık Metni',
                        subtitle: 'Açıklama metni',
                      },
                    ],
                  })
                }
                className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Slayt Ekle
              </button>
            </div>
            {(draft.heroSlides || []).map((slide, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant flex flex-col gap-2"
              >
                <div className="flex justify-between items-center text-[11px] font-bold">
                  <span>Slayt #{idx + 1}</span>
                  {(draft.heroSlides?.length || 0) > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          heroSlides: (draft.heroSlides || []).filter((_, i) => i !== idx),
                        })
                      }
                      className="text-error hover:underline cursor-pointer"
                    >
                      Sil
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={slide.headline}
                  onChange={(e) => updateSlide(idx, { headline: e.target.value })}
                  placeholder="Başlık"
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-dark-surface border border-light-outline-variant text-xs"
                />
                <input
                  type="text"
                  value={slide.badge}
                  onChange={(e) => updateSlide(idx, { badge: e.target.value })}
                  placeholder="Rozet"
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-dark-surface border border-light-outline-variant text-[11px] font-mono"
                />
                <input
                  type="text"
                  value={slide.src}
                  onChange={(e) => updateSlide(idx, { src: e.target.value })}
                  placeholder="Görsel URL"
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-dark-surface border border-light-outline-variant text-[11px] font-mono"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sub-tab 2: Store, Shipping & Payment */}
      {subTab === 'store' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-dark-surface border border-light-outline-variant flex flex-col gap-3">
            <h4 className="font-bold text-sm text-brand-navy dark:text-white">Mağaza Durumu &amp; Banner</h4>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={draft.storeOpen !== false}
                onChange={(e) => setDraft({ ...draft, storeOpen: e.target.checked })}
                className="w-4 h-4 accent-[#0098E5]"
              />
              <span>Online Mağaza Siparişe Açık</span>
            </label>
            <input
              type="text"
              value={draft.storeBannerTitle || ''}
              onChange={(e) => setDraft({ ...draft, storeBannerTitle: e.target.value })}
              placeholder="Mağaza başlığı"
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs"
            />
            <textarea
              rows={2}
              value={draft.storeBannerSubtitle || ''}
              onChange={(e) => setDraft({ ...draft, storeBannerSubtitle: e.target.value })}
              placeholder="Mağaza alt açıklama"
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs resize-none"
            />
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                Varsayılan B2B İskonto (%)
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={draft.b2bDefaultDiscount}
                onChange={(e) => setDraft({ ...draft, b2bDefaultDiscount: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs"
              />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-dark-surface border border-light-outline-variant flex flex-col gap-3">
            <h4 className="font-bold text-sm text-brand-navy dark:text-white">Kargo, KDV &amp; Havale Bilgileri</h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-500 block mb-1">Ücretsiz Kargo Limiti (₺)</label>
                <input
                  type="number"
                  min={0}
                  value={draft.freeShippingThreshold ?? 1500}
                  onChange={(e) => setDraft({ ...draft, freeShippingThreshold: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 block mb-1">Standart Kargo (₺)</label>
                <input
                  type="number"
                  min={0}
                  value={draft.standardShippingFee ?? 89}
                  onChange={(e) => setDraft({ ...draft, standardShippingFee: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 block mb-1">Ekspres Kargo (₺)</label>
                <input
                  type="number"
                  min={0}
                  value={draft.expressShippingFee ?? 179}
                  onChange={(e) => setDraft({ ...draft, expressShippingFee: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 block mb-1">Kapıda Ödeme + KDV (%)</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="number"
                    min={0}
                    title="Kapıda Ödeme Ücreti"
                    value={draft.codFee ?? 45}
                    onChange={(e) => setDraft({ ...draft, codFee: Number(e.target.value) })}
                    className="w-full px-2 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs"
                  />
                  <input
                    type="number"
                    min={0}
                    max={40}
                    title="KDV Oranı"
                    value={draft.taxRate ?? 20}
                    onChange={(e) => setDraft({ ...draft, taxRate: Number(e.target.value) })}
                    className="w-full px-2 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs"
                  />
                </div>
              </div>
            </div>
            <input
              type="text"
              value={draft.bankAccountName || ''}
              onChange={(e) => setDraft({ ...draft, bankAccountName: e.target.value })}
              placeholder="Havale Hesap Sahibi"
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs"
            />
            <input
              type="text"
              value={draft.bankIban || ''}
              onChange={(e) => setDraft({ ...draft, bankIban: e.target.value })}
              placeholder="TR00 0000 0000 0000 0000 0000 00"
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs font-mono"
            />
          </div>
        </div>
      )}

      {/* Sub-tab 3: Contact & Social */}
      {subTab === 'contact' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-dark-surface border border-light-outline-variant flex flex-col gap-3">
            <h4 className="font-bold text-sm text-brand-navy dark:text-white">İletişim Bilgileri</h4>
            <input
              type="text"
              value={draft.address}
              onChange={(e) => setDraft({ ...draft, address: e.target.value })}
              placeholder="Adres"
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={draft.phone}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                placeholder="Sabit Telefon"
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs"
              />
              <input
                type="text"
                value={draft.mobile}
                onChange={(e) => setDraft({ ...draft, mobile: e.target.value })}
                placeholder="Mobil"
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs"
              />
              <input
                type="text"
                value={draft.whatsapp}
                onChange={(e) => setDraft({ ...draft, whatsapp: e.target.value })}
                placeholder="WhatsApp"
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs"
              />
              <input
                type="email"
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                placeholder="E-posta"
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs"
              />
            </div>
            <input
              type="text"
              value={draft.workingHours}
              onChange={(e) => setDraft({ ...draft, workingHours: e.target.value })}
              placeholder="Çalışma Saatleri"
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs"
            />
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-dark-surface border border-light-outline-variant flex flex-col gap-3">
            <h4 className="font-bold text-sm text-brand-navy dark:text-white">
              Sosyal Medya Bağlantıları (Boş bırakılırsa &quot;Yakında&quot; olarak görünür)
            </h4>
            {(['instagram', 'facebook', 'youtube', 'linkedin', 'x'] as const).map((key) => (
              <div key={key} className="flex items-center gap-2">
                <span className="w-20 text-xs font-semibold capitalize text-slate-600 dark:text-zinc-300">
                  {key}
                </span>
                <input
                  type="url"
                  value={draft.socialLinks?.[key] || ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      socialLinks: { ...(draft.socialLinks || {}), [key]: e.target.value },
                    })
                  }
                  placeholder={`https://${key}.com/trabzonbaski`}
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sub-tab 4: Footer & SEO */}
      {subTab === 'footer' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-dark-surface border border-light-outline-variant flex flex-col gap-3 max-w-3xl">
          <h4 className="font-bold text-sm text-brand-navy dark:text-white">Footer &amp; SEO Ayarları</h4>
          <div>
            <label className="text-[11px] font-semibold text-slate-500 block mb-1">Footer Tanıtım Yazısı</label>
            <textarea
              rows={3}
              value={draft.footerBio || ''}
              onChange={(e) => setDraft({ ...draft, footerBio: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs resize-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-500 block mb-1">Telif Metni (Copyright)</label>
            <input
              type="text"
              value={draft.copyrightText || ''}
              onChange={(e) => setDraft({ ...draft, copyrightText: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-500 block mb-1">SEO Meta Açıklama</label>
            <textarea
              rows={2}
              value={draft.metaDescription || ''}
              onChange={(e) => setDraft({ ...draft, metaDescription: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface-container border border-light-outline-variant text-xs resize-none"
            />
          </div>
          <div className="pt-2 text-xs text-success flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Kaydettiğinizde tarayıcı başlığı ve meta etiketi otomatik güncellenir.</span>
          </div>
        </div>
      )}
    </form>
  );
};
