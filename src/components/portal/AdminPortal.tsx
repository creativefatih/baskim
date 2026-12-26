import React, { useMemo, useState } from 'react';
import {
  Check,
  Cog,
  Database,
  Edit3,
  FileText,
  LayoutDashboard,
  Package,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  CATEGORIES,
  CatalogProductRecord,
  IMAGES,
  MachineItem,
  ORDER_STAGES,
  OrderRecord,
  PageId,
  PortalRole,
  QuoteRecord,
  SiteSettingsRecord,
} from '../../data/siteData';
import { SafeImage } from '../SafeImage';

type AdminTab =
  | 'overview'
  | 'products'
  | 'machines'
  | 'orders'
  | 'quotes'
  | 'users'
  | 'settings';

const IMAGE_PRESETS: { label: string; url: string }[] = [
  { label: 'Süblimasyon Kupa', url: IMAGES.catGifts },
  { label: 'DTF Tekstil', url: IMAGES.catTextile },
  { label: 'Branda & Tabela', url: IMAGES.catSignage },
  { label: 'Fiber Lazer Markalama', url: IMAGES.catPromo },
  { label: 'CNC Lazer Kesim', url: IMAGES.catLaser },
  { label: 'Laminasyon Ünitesi', url: IMAGES.catDigital },
  { label: 'Okul & Mezuniyet', url: IMAGES.catSchool },
  { label: 'Trabzon Hediyelik', url: IMAGES.catTrabzon },
  { label: 'Flatbed UV Makine', url: IMAGES.heroRealFlatbed },
  { label: 'Rulo UV Makine', url: IMAGES.heroRealUvPress },
  { label: 'Lazer Atölye', url: IMAGES.heroRealLaser },
  { label: '360° Koleksiyon', url: IMAGES.heroCreativeCustom360 },
];

const EMPTY_PRODUCT: CatalogProductRecord = {
  id: '',
  category: 'hediyelik',
  title: '',
  subtitle: '',
  price: 250,
  b2bPrice: 200,
  unit: 'adet',
  tech: 'Sert Zemin UV',
  image: IMAGES.catGifts,
  icon: 'package',
  targetPage: 'calculator',
  calcId: 'flatbed-uv',
  badge: '',
  stockStatus: 'in_stock',
  active: true,
};

const EMPTY_MACHINE: MachineItem = {
  id: '',
  title: '',
  description: '',
  category: 'uv',
  spec1Label: 'Hız',
  spec1Value: '40 m²/saat',
  spec2Label: 'Hassasiyet',
  spec2Value: '1800 DPI',
  ctaLabel: 'Bu Makineden Teklif Al',
  targetPage: 'calculator',
  calcId: 'flatbed-uv',
  icon: 'layers',
  image: IMAGES.heroRealFlatbed,
  status: 'active',
};

export const AdminPortal: React.FC = () => {
  const {
    catalogProducts,
    productsFromCloud,
    machines,
    machinesFromCloud,
    orders,
    quotes,
    allUsers,
    siteSettings,
    upsertProduct,
    deleteProduct,
    toggleProductActive,
    updateProductStock,
    upsertMachine,
    deleteMachine,
    updateMachineStatus,
    createAdminOrder,
    updateOrderAdmin,
    deleteOrderAdmin,
    updateQuoteStatus,
    deleteQuoteAdmin,
    updateUserAdmin,
    updateSiteSettings,
    seedInitialCmsData,
    navigate,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [bannerMsg, setBannerMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Product Management State
  const [prodSearch, setProdSearch] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState('all');
  const [prodStockFilter, setProdStockFilter] = useState('all');
  const [editingProduct, setEditingProduct] = useState<CatalogProductRecord | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);

  // Machine Management State
  const [editingMachine, setEditingMachine] = useState<MachineItem | null>(null);
  const [isNewMachine, setIsNewMachine] = useState(false);

  // Order Management State
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [showNewOrderModal, setShowNewOrderModal] = useState(false);
  const [newOrderForm, setNewOrderForm] = useState({
    code: '',
    customerName: '',
    channel: 'customer' as 'customer' | 'b2b',
    title: '',
    estimate: 'Tahmini Teslim: 2 İş Günü',
    stage: 1,
    total: 1500,
    status: 'in_production' as NonNullable<OrderRecord['status']>,
    notes: '',
  });
  const [editingOrderNote, setEditingOrderNote] = useState<{
    order: OrderRecord;
    estimate: string;
    notes: string;
  } | null>(null);

  // Settings State
  const [settingsForm, setSettingsForm] = useState<SiteSettingsRecord>(siteSettings);

  React.useEffect(() => {
    setSettingsForm(siteSettings);
  }, [siteSettings]);

  const notify = (text: string, type: 'ok' | 'err' = 'ok') => {
    setBannerMsg({ type, text });
    window.setTimeout(() => setBannerMsg(null), 4000);
  };

  const orderList = useMemo(() => Object.values(orders), [orders]);

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return catalogProducts.filter((p) => {
      const catOk = prodCatFilter === 'all' || p.category === prodCatFilter;
      const stockOk = prodStockFilter === 'all' || p.stockStatus === prodStockFilter;
      const qOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.tech.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q);
      return catOk && stockOk && qOk;
    });
  }, [catalogProducts, prodSearch, prodCatFilter, prodStockFilter]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orderList.filter((o) => {
      const st = o.status || (o.stage === 7 ? 'completed' : 'in_production');
      const statusOk = orderStatusFilter === 'all' || st === orderStatusFilter;
      const qOk =
        !q ||
        o.code.toLowerCase().includes(q) ||
        o.title.toLowerCase().includes(q) ||
        (o.customerName || '').toLowerCase().includes(q);
      return statusOk && qOk;
    });
  }, [orderList, orderSearch, orderStatusFilter]);

  const activeProductsCount = catalogProducts.filter((p) => p.active).length;
  const activeMachinesCount = machines.filter((m) => (m.status || 'active') === 'active').length;
  const openOrdersCount = orderList.filter(
    (o) => (o.status || 'in_production') !== 'completed' && o.status !== 'cancelled'
  ).length;
  const newQuotesCount = quotes.filter((q) => (q.status || 'new') === 'new').length;
  const pendingB2BCount = allUsers.filter((u) => u.b2bStatus === 'pending').length;

  const handleSeed = async () => {
    setBusy(true);
    try {
      const res = await seedInitialCmsData();
      notify(
        `Bulut veritabanı senkronize edildi: ${res.products} ürün, ${res.machines} makine, ${res.orders} örnek sipariş yüklendi.`
      );
    } catch {
      notify('Veriler yüklenirken yetki veya bağlantı hatası oluştu.', 'err');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editingProduct.title.trim()) {
      notify('Ürün adı zorunludur.', 'err');
      return;
    }
    setBusy(true);
    try {
      const idToUse =
        editingProduct.id.trim() ||
        `p-${editingProduct.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 28)}-${Date.now().toString().slice(-4)}`;
      await upsertProduct({ ...editingProduct, id: idToUse });
      setEditingProduct(null);
      notify(isNewProduct ? 'Yeni ürün kataloğa eklendi.' : 'Ürün bilgileri güncellendi.');
    } catch {
      notify('Ürün kaydedilemedi. Lütfen alanları kontrol edin.', 'err');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveMachine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMachine) return;
    if (!editingMachine.title.trim()) {
      notify('Makine adı zorunludur.', 'err');
      return;
    }
    setBusy(true);
    try {
      const idToUse =
        editingMachine.id.trim() ||
        `m-${editingMachine.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 28)}-${Date.now().toString().slice(-4)}`;
      await upsertMachine({ ...editingMachine, id: idToUse });
      setEditingMachine(null);
      notify(isNewMachine ? 'Yeni makine parkura eklendi.' : 'Makine bilgileri güncellendi.');
    } catch {
      notify('Makine kaydedilemedi.', 'err');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrderForm.title.trim() || !newOrderForm.customerName.trim()) {
      notify('Müşteri adı ve sipariş başlığı zorunludur.', 'err');
      return;
    }
    setBusy(true);
    try {
      await createAdminOrder(newOrderForm);
      setShowNewOrderModal(false);
      setNewOrderForm({
        code: '',
        customerName: '',
        channel: 'customer',
        title: '',
        estimate: 'Tahmini Teslim: 2 İş Günü',
        stage: 1,
        total: 1500,
        status: 'in_production',
        notes: '',
      });
      notify('Yeni sipariş kaydı oluşturuldu ve takip sistemine eklendi.');
    } catch {
      notify('Sipariş oluşturulamadı.', 'err');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await updateSiteSettings(settingsForm);
      notify('Site ayarları güncellendi ve canlı yayına alındı.');
    } catch {
      notify('Site ayarları kaydedilemedi.', 'err');
    } finally {
      setBusy(false);
    }
  };

  const navItems: { id: AdminTab; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard },
    { id: 'products', label: 'Ürün Kontrolü', icon: Package, badge: catalogProducts.length },
    { id: 'machines', label: 'Makine Parkuru', icon: Cog, badge: machines.length },
    { id: 'orders', label: 'Sipariş Takip', icon: Truck, badge: openOrdersCount },
    { id: 'quotes', label: 'Teklif Talepleri', icon: FileText, badge: newQuotesCount || undefined },
    { id: 'users', label: 'Kullanıcı & B2B', icon: Users, badge: pendingB2BCount || undefined },
    { id: 'settings', label: 'Site Ayarları', icon: Settings },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Sidebar */}
      <aside className="lg:col-span-3 xl:col-span-2 rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-3 flex flex-col gap-1.5 lg:sticky lg:top-24">
        <div className="px-3 py-2.5 border-b border-light-outline-variant dark:border-dark-outline-variant mb-1">
          <div className="inline-flex items-center gap-1.5 text-primary font-mono text-[11px]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>YÖNETİCİ KONSOLU</span>
          </div>
          <p className="text-label-lg text-light-on-surface dark:text-dark-on-surface mt-0.5">
            Tam Site Yönetimi
          </p>
        </div>

        <nav className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-label-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[11px] font-mono tabular-nums ${
                      active
                        ? 'bg-black/20 text-on-primary'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1.5 px-1">
          <button
            type="button"
            onClick={() => navigate('products')}
            className="w-full py-2 px-2.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-primary hover:text-primary text-left cursor-pointer"
          >
            Vitrin Ürünlerini Gör →
          </button>
          <button
            type="button"
            onClick={() => navigate('machines')}
            className="w-full py-2 px-2.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-primary hover:text-primary text-left cursor-pointer"
          >
            Makine Sayfasını Gör →
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:col-span-9 xl:col-span-10 flex flex-col gap-6 min-w-0">
        {bannerMsg && (
          <div
            role="status"
            className={`px-4 py-3 rounded-xl border text-body-sm flex items-center justify-between gap-3 ${
              bannerMsg.type === 'ok'
                ? 'bg-success/10 border-success/40 text-success'
                : 'bg-error/10 border-error/40 text-error'
            }`}
          >
            <span>{bannerMsg.text}</span>
            <button
              type="button"
              onClick={() => setBannerMsg(null)}
              className="p-1 hover:opacity-75 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Genel Bakış &amp; Operasyon Özeti
                </h2>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Ürün kataloğu, üretim parkuru, sipariş aşamaları ve B2B bayi taleplerini tek merkezden yönetin.
                </p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={handleSeed}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-primary/40 text-primary hover:bg-primary hover:text-on-primary text-label-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                <Database className="w-4 h-4" />
                <span>
                  {productsFromCloud && machinesFromCloud
                    ? 'Varsayılan Verileri Yeniden Eşitle'
                    : 'Varsayılan Katalog & Makineleri Buluta Aktar'}
                </span>
              </button>
            </div>

            {(!productsFromCloud || !machinesFromCloud) && (
              <div className="rounded-xl p-4 bg-primary/10 border border-primary/30 text-body-sm text-light-on-surface dark:text-dark-on-surface flex flex-wrap items-center justify-between gap-3">
                <span>
                  Veritabanı koleksiyonları henüz boş olduğu için vitrin varsayılan katalogla gösteriliyor. Tek tıkla tüm ürünleri ve makineleri Firestore’a aktarıp düzenlemeye başlayabilirsiniz.
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSeed}
                  className="px-3.5 py-2 rounded-lg bg-primary text-on-primary text-label-sm font-semibold hover:bg-industrial-orange-hover cursor-pointer"
                >
                  Şimdi Aktar
                </button>
              </div>
            )}

            {/* KPI Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: 'AKTİF ÜRÜN',
                  value: `${activeProductsCount} / ${catalogProducts.length}`,
                  sub: productsFromCloud ? 'Canlı bulut kataloğu' : 'Varsayılan katalog',
                  action: () => setActiveTab('products'),
                },
                {
                  label: 'MAKİNE PARKURU',
                  value: `${activeMachinesCount} / ${machines.length}`,
                  sub: 'Aktif üretim hattı',
                  action: () => setActiveTab('machines'),
                },
                {
                  label: 'AÇIK SİPARİŞ',
                  value: String(openOrdersCount),
                  sub: `Toplam ${orderList.length} kayıtlı sipariş`,
                  action: () => setActiveTab('orders'),
                },
                {
                  label: 'TEKLİF & B2B',
                  value: `${newQuotesCount} / ${allUsers.length}`,
                  sub: `${pendingB2BCount} bekleyen bayi başvurusu`,
                  action: () => setActiveTab('users'),
                },
              ].map((kpi) => (
                <button
                  key={kpi.label}
                  type="button"
                  onClick={kpi.action}
                  className="text-left rounded-2xl p-5 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary transition-colors cursor-pointer"
                >
                  <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {kpi.label}
                  </span>
                  <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
                    {kpi.value}
                  </p>
                  <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 block">
                    {kpi.sub}
                  </span>
                </button>
              ))}
            </div>

            {/* Quick Lists */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <div className="rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
                <div className="px-5 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                  <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Son Siparişler
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-label-sm text-primary hover:underline cursor-pointer"
                  >
                    Tümünü Yönet
                  </button>
                </div>
                <div className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60">
                  {orderList.slice(0, 5).map((ord) => (
                    <div key={ord.code} className="px-5 py-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-label-sm text-primary font-semibold">
                            {ord.code}
                          </span>
                          <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {ord.customerName || 'Müşteri'}
                          </span>
                        </div>
                        <p className="text-body-sm text-light-on-surface dark:text-dark-on-surface truncate">
                          {ord.title}
                        </p>
                      </div>
                      <span className="shrink-0 px-2.5 py-1 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[11px] text-light-on-surface dark:text-dark-on-surface">
                        {ord.stage}/7 • {ORDER_STAGES[Math.max(0, ord.stage - 1)]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
                <div className="px-5 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                  <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Son Teklif Talepleri
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('quotes')}
                    className="text-label-sm text-primary hover:underline cursor-pointer"
                  >
                    Tümünü Gör
                  </button>
                </div>
                {quotes.length === 0 ? (
                  <div className="p-8 text-center text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Henüz kayıtlı teklif talebi yok.
                  </div>
                ) : (
                  <div className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60">
                    {quotes.slice(0, 5).map((q) => (
                      <div key={q.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <span className="font-mono text-label-sm text-primary">{q.code}</span>
                          <p className="text-body-sm text-light-on-surface dark:text-dark-on-surface truncate">
                            {q.firmName} — {q.technology}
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
        )}

        {/* TAB 2: PRODUCTS CRUD & CONTROL */}
        {activeTab === 'products' && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Ürün Yönetimi &amp; Stok Kontrolü
                </h2>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Perakende/B2B fiyatları, stok durumu ve vitrin görünürlüğü anlık olarak Ürünler sayfasına yansır.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsNewProduct(true);
                  setEditingProduct({ ...EMPTY_PRODUCT });
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Yeni Ürün Ekle</span>
              </button>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-6 relative">
                <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  placeholder="Ürün adı, kodu veya baskı tekniği ara..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface"
                />
              </div>
              <select
                value={prodCatFilter}
                onChange={(e) => setProdCatFilter(e.target.value)}
                className="md:col-span-3 px-3.5 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface"
              >
                <option value="all">Tüm Kategoriler</option>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <select
                value={prodStockFilter}
                onChange={(e) => setProdStockFilter(e.target.value)}
                className="md:col-span-3 px-3.5 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface"
              >
                <option value="all">Tüm Stok Durumları</option>
                <option value="in_stock">Stokta Var</option>
                <option value="low_stock">Kritik Stok</option>
                <option value="out_of_stock">Tükendi</option>
              </select>
            </div>

            {/* Product Table */}
            <div className="rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <th className="py-3 px-4">ÜRÜN</th>
                      <th className="py-3 px-4">KATEGORİ / HAT</th>
                      <th className="py-3 px-4">PERAKENDE</th>
                      <th className="py-3 px-4">B2B BAYİ</th>
                      <th className="py-3 px-4">STOK KONTROL</th>
                      <th className="py-3 px-4">VİTRİN</th>
                      <th className="py-3 px-4 text-right">İŞLEM</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60 text-body-sm">
                    {filteredProducts.map((prod) => (
                      <tr key={prod.id} className="hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container-low/50">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-lg overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant shrink-0">
                              <SafeImage
                                src={prod.image}
                                alt={prod.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-light-on-surface dark:text-dark-on-surface truncate max-w-[220px]">
                                {prod.title}
                              </p>
                              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                {prod.id}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="block text-light-on-surface dark:text-dark-on-surface capitalize">
                            {prod.category}
                          </span>
                          <span className="text-[11px] text-primary font-mono">{prod.tech}</span>
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                          {prod.price.toLocaleString('tr-TR')} ₺ / {prod.unit}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-success whitespace-nowrap">
                          {prod.b2bPrice.toLocaleString('tr-TR')} ₺
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={prod.stockStatus}
                            onChange={async (e) => {
                              const next = e.target.value as CatalogProductRecord['stockStatus'];
                              await updateProductStock(prod, next);
                              notify(`${prod.title} stok durumu güncellendi.`);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                          >
                            <option value="in_stock">Stokta</option>
                            <option value="low_stock">Kritik Stok</option>
                            <option value="out_of_stock">Tükendi</option>
                          </select>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={async () => {
                              await toggleProductActive(prod);
                              notify(
                                prod.active
                                  ? `${prod.title} vitrinden gizlendi.`
                                  : `${prod.title} vitrinde yayına alındı.`
                              );
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono cursor-pointer border ${
                              prod.active
                                ? 'bg-success/15 border-success/40 text-success'
                                : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                            }`}
                          >
                            {prod.active ? 'Yayında' : 'Pasif'}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label="Ürünü düzenle"
                              onClick={() => {
                                setIsNewProduct(false);
                                setEditingProduct({ ...prod });
                              }}
                              className="p-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              aria-label="Ürünü sil"
                              onClick={async () => {
                                await deleteProduct(prod.id);
                                notify(`${prod.title} silindi.`);
                              }}
                              className="p-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-error text-error cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MACHINES CRUD */}
        {activeTab === 'machines' && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Makine Parkuru Yönetimi
                </h2>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Yeni endüstriyel makine ekleyin, teknik değerleri düzenleyin veya bakım durumunu anlık değiştirin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsNewMachine(true);
                  setEditingMachine({ ...EMPTY_MACHINE });
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Yeni Makine Ekle</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {machines.map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant shrink-0">
                      <SafeImage
                        src={m.image || IMAGES.heroRealFlatbed}
                        alt={m.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                          {m.title}
                        </h3>
                        <span className="font-mono text-[11px] uppercase text-primary shrink-0">
                          {m.category}
                        </span>
                      </div>
                      <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 line-clamp-2">
                        {m.description}
                      </p>
                      <div className="flex flex-wrap gap-3 mt-2 font-mono text-[11px] text-light-on-surface dark:text-dark-on-surface">
                        <span>
                          {m.spec1Label}: {m.spec1Value}
                        </span>
                        <span>
                          {m.spec2Label}: {m.spec2Value}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-2">
                    <select
                      value={m.status || 'active'}
                      onChange={async (e) => {
                        const next = e.target.value as NonNullable<MachineItem['status']>;
                        await updateMachineStatus(m, next);
                        notify(`${m.title} durumu güncellendi.`);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                    >
                      <option value="active">Aktif Hat</option>
                      <option value="maintenance">Bakımda</option>
                      <option value="offline">Devre Dışı</option>
                    </select>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewMachine(false);
                          setEditingMachine({
                            ...m,
                            image: m.image || IMAGES.heroRealFlatbed,
                            status: m.status || 'active',
                          });
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary text-label-sm text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Düzenle</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteMachine(m.id);
                          notify(`${m.title} parkurdan kaldırıldı.`);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-error text-label-sm text-error cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Sil</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: ORDER TRACKING & CONTROL */}
        {activeTab === 'orders' && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Sipariş Takip &amp; Üretim Aşama Paneli
                </h2>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Tüm müşteri ve B2B siparişlerinin 7 aşamalı üretim durumunu anlık ilerletin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewOrderModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Yeni Sipariş Ekle</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-8 relative">
                <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Sipariş kodu (#YDB-...), müşteri veya ürün ara..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface"
                />
              </div>
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="md:col-span-4 px-3.5 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface"
              >
                <option value="all">Tüm Durumlar</option>
                <option value="open">Açık</option>
                <option value="in_production">Üretimde</option>
                <option value="completed">Tamamlandı</option>
                <option value="cancelled">İptal Edildi</option>
              </select>
            </div>

            <div className="flex flex-col gap-4">
              {filteredOrders.map((ord) => {
                const isCloudBacked = Boolean(ord.id);
                const statusVal = ord.status || (ord.stage === 7 ? 'completed' : 'in_production');
                return (
                  <div
                    key={ord.code}
                    className="rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-title-md text-primary font-bold">
                            {ord.code}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-[11px] font-mono uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {ord.channel === 'b2b' ? 'B2B BAYİ' : 'MÜŞTERİ'}
                          </span>
                          <span className="text-body-sm font-medium text-light-on-surface dark:text-dark-on-surface">
                            {ord.customerName || 'Genel Müşteri'}
                          </span>
                        </div>
                        <p className="text-body-md text-light-on-surface dark:text-dark-on-surface mt-1">
                          {ord.title}
                        </p>
                        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {ord.estimate}
                          {ord.total ? ` • ${ord.total.toLocaleString('tr-TR')} ₺` : ''}
                        </p>
                        {ord.notes && (
                          <p className="text-body-sm text-primary mt-1">Not: {ord.notes}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          disabled={!isCloudBacked}
                          value={statusVal}
                          onChange={async (e) => {
                            const next = e.target.value as NonNullable<OrderRecord['status']>;
                            await updateOrderAdmin(ord, { status: next });
                            notify(`${ord.code} durumu güncellendi.`);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-on-surface dark:text-dark-on-surface disabled:opacity-50 cursor-pointer"
                        >
                          <option value="open">Açık</option>
                          <option value="in_production">Üretimde</option>
                          <option value="completed">Tamamlandı</option>
                          <option value="cancelled">İptal</option>
                        </select>
                        <button
                          type="button"
                          disabled={!isCloudBacked}
                          onClick={() =>
                            setEditingOrderNote({
                              order: ord,
                              estimate: ord.estimate,
                              notes: ord.notes || '',
                            })
                          }
                          className="px-3 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary text-label-sm text-light-on-surface dark:text-dark-on-surface disabled:opacity-50 cursor-pointer"
                        >
                          Teslim / Not
                        </button>
                        {isCloudBacked && (
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteOrderAdmin(ord.id || ord.code);
                              notify(`${ord.code} silindi.`);
                            }}
                            className="p-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-error text-error cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* 7-Stage Stepper Controls */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
                      {ORDER_STAGES.map((stageName, idx) => {
                        const stageNum = idx + 1;
                        const done = ord.stage >= stageNum;
                        const current = ord.stage === stageNum;
                        return (
                          <button
                            key={stageName}
                            type="button"
                            disabled={!isCloudBacked}
                            onClick={async () => {
                              await updateOrderAdmin(ord, {
                                stage: stageNum,
                                status: stageNum === 7 ? 'completed' : 'in_production',
                              });
                              notify(`${ord.code} → ${stageName} aşamasına alındı.`);
                            }}
                            className={`px-2 py-2 rounded-lg border text-left transition-colors cursor-pointer disabled:opacity-60 ${
                              current
                                ? 'bg-primary text-on-primary border-primary'
                                : done
                                  ? 'bg-primary/15 border-primary/40 text-light-on-surface dark:text-dark-on-surface'
                                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-primary'
                            }`}
                          >
                            <span className="font-mono text-[10px] block opacity-80">
                              Aşama {stageNum}
                            </span>
                            <span className="text-[11px] font-medium block truncate">
                              {stageName}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 5: QUOTES */}
        {activeTab === 'quotes' && (
          <div className="flex flex-col gap-5">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Teklif &amp; Fiyat Hesaplama Talepleri
              </h2>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Müşterilerin ve B2B bayilerin gönderdiği teklif kayıtlarını inceleyip onaylayın.
              </p>
            </div>

            {quotes.length === 0 ? (
              <div className="rounded-2xl p-10 text-center bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Henüz kayıtlı teklif talebi bulunmuyor.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {quotes.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-2xl p-5 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-label-lg text-primary">{q.code}</span>
                        <span className="text-body-md font-semibold text-light-on-surface dark:text-dark-on-surface">
                          {q.firmName}
                        </span>
                        <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {q.phone}
                        </span>
                      </div>
                      <p className="text-body-sm text-light-on-surface dark:text-dark-on-surface">
                        {q.technology} — {q.summary}
                      </p>
                      {q.note && (
                        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Not: {q.note}
                        </p>
                      )}
                      <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Tarih: {q.createdAt} • Tutar: {q.total.toLocaleString('tr-TR')} ₺
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={q.status || 'new'}
                        onChange={async (e) => {
                          const next = e.target.value as NonNullable<QuoteRecord['status']>;
                          await updateQuoteStatus(q.id, next);
                          notify(`${q.code} teklif durumu güncellendi.`);
                        }}
                        className="px-3 py-2 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                      >
                        <option value="new">Yeni</option>
                        <option value="reviewed">İncelendi</option>
                        <option value="approved">Onaylandı</option>
                        <option value="rejected">Reddedildi</option>
                      </select>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteQuoteAdmin(q.id);
                          notify(`${q.code} silindi.`);
                        }}
                        className="p-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-error text-error cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: USERS & B2B DEALERS */}
        {activeTab === 'users' && (
          <div className="flex flex-col gap-5">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Kullanıcılar &amp; B2B Bayi Yetkilendirme
              </h2>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                B2B bayilik başvurularını onaylayın, kurumsal iskonto oranlarını ve kullanıcı rollerini tanımlayın.
              </p>
            </div>

            <div className="rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <th className="py-3 px-4">KULLANICI / FİRMA</th>
                      <th className="py-3 px-4">ROL</th>
                      <th className="py-3 px-4">B2B DURUM</th>
                      <th className="py-3 px-4">İSKONTO (%)</th>
                      <th className="py-3 px-4 text-right">HIZLI ONAY</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60 text-body-sm">
                    {allUsers.map((u) => (
                      <tr key={u.uid}>
                        <td className="py-3 px-4">
                          <p className="font-medium text-light-on-surface dark:text-dark-on-surface">
                            {u.displayName}
                          </p>
                          <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {u.email} {u.companyName ? `• ${u.companyName}` : ''}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={u.role}
                            onChange={async (e) => {
                              const nextRole = e.target.value as PortalRole;
                              await updateUserAdmin(u.uid, { role: nextRole });
                              notify(`${u.displayName} rolü güncellendi.`);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                          >
                            <option value="customer">Müşteri</option>
                            <option value="b2b">B2B Bayi</option>
                            <option value="admin">Yönetici</option>
                          </select>
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={u.b2bStatus}
                            onChange={async (e) => {
                              const nextSt = e.target.value as typeof u.b2bStatus;
                              await updateUserAdmin(u.uid, { b2bStatus: nextSt });
                              notify(`${u.displayName} B2B durumu güncellendi.`);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                          >
                            <option value="none">Yok</option>
                            <option value="pending">Onay Bekliyor</option>
                            <option value="approved">Onaylı Bayi</option>
                            <option value="rejected">Reddedildi</option>
                          </select>
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="number"
                            min={0}
                            max={50}
                            defaultValue={u.discountRate}
                            onBlur={async (e) => {
                              const rate = Math.max(0, Math.min(50, Number(e.target.value) || 0));
                              if (rate !== u.discountRate) {
                                await updateUserAdmin(u.uid, { discountRate: rate });
                                notify(`${u.displayName} iskontosu %${rate} olarak güncellendi.`);
                              }
                            }}
                            className="w-20 px-2.5 py-1.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-mono text-label-sm text-light-on-surface dark:text-dark-on-surface"
                          />
                        </td>
                        <td className="py-3 px-4 text-right">
                          {u.b2bStatus !== 'approved' ? (
                            <button
                              type="button"
                              onClick={async () => {
                                await updateUserAdmin(u.uid, {
                                  role: u.role === 'admin' ? 'admin' : 'b2b',
                                  b2bStatus: 'approved',
                                  discountRate: u.discountRate || siteSettings.b2bDefaultDiscount,
                                });
                                notify(`${u.displayName} B2B bayi olarak onaylandı.`);
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-success/15 border border-success/40 text-success hover:bg-success hover:text-white text-label-sm cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Bayi Onayla</span>
                            </button>
                          ) : (
                            <span className="font-mono text-[11px] text-success">Aktif Bayi</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: SITE SETTINGS */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="flex flex-col gap-5 max-w-3xl">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Genel Site &amp; İletişim Ayarları
              </h2>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Üst duyuru bandı, varsayılan B2B iskonto oranı ve iletişim bilgilerini tek yerden güncelleyin.
              </p>
            </div>

            <div className="rounded-2xl p-6 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <div>
                  <p className="text-label-lg text-light-on-surface dark:text-dark-on-surface">
                    Üst Duyuru Bandı
                  </p>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Sitenin en üstünde kampanya veya üretim duyurusu gösterin.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsForm.showAnnouncement}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({ ...prev, showAnnouncement: e.target.checked }))
                    }
                    className="w-4 h-4 accent-primary"
                  />
                  <span className="text-label-sm text-light-on-surface dark:text-dark-on-surface">
                    Aktif
                  </span>
                </label>
              </div>

              <div>
                <label className="block text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
                  Duyuru Metni
                </label>
                <input
                  type="text"
                  value={settingsForm.announcement}
                  onChange={(e) =>
                    setSettingsForm((prev) => ({ ...prev, announcement: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
                    Sabit Telefon
                  </label>
                  <input
                    type="text"
                    value={settingsForm.phone}
                    onChange={(e) => setSettingsForm((prev) => ({ ...prev, phone: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface"
                  />
                </div>
                <div>
                  <label className="block text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
                    Cep Telefonu
                  </label>
                  <input
                    type="text"
                    value={settingsForm.mobile}
                    onChange={(e) => setSettingsForm((prev) => ({ ...prev, mobile: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface"
                  />
                </div>
                <div>
                  <label className="block text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
                    WhatsApp Hattı
                  </label>
                  <input
                    type="text"
                    value={settingsForm.whatsapp}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({ ...prev, whatsapp: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface"
                  />
                </div>
                <div>
                  <label className="block text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
                    E-Posta Adresi
                  </label>
                  <input
                    type="email"
                    value={settingsForm.email}
                    onChange={(e) => setSettingsForm((prev) => ({ ...prev, email: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface"
                  />
                </div>
              </div>

              <div>
                <label className="block text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
                  Merkez Adresi
                </label>
                <input
                  type="text"
                  value={settingsForm.address}
                  onChange={(e) => setSettingsForm((prev) => ({ ...prev, address: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
                    Çalışma Saatleri
                  </label>
                  <input
                    type="text"
                    value={settingsForm.workingHours}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({ ...prev, workingHours: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface"
                  />
                </div>
                <div>
                  <label className="block text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
                    Varsayılan B2B Bayi İskontosu (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={settingsForm.b2bDefaultDiscount}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        b2bDefaultDiscount: Number(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-mono text-body-sm text-light-on-surface dark:text-dark-on-surface"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="px-6 py-3 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover disabled:opacity-50 cursor-pointer"
                >
                  Ayarları Kaydet
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* PRODUCT ADD/EDIT MODAL */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingProduct(null);
          }}
        >
          <form
            onSubmit={handleSaveProduct}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
              <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                {isNewProduct ? 'Yeni Ürün Ekle' : 'Ürünü Düzenle'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="md:col-span-2">
                <label className="block text-label-sm mb-1">Ürün Adı *</label>
                <input
                  required
                  type="text"
                  value={editingProduct.title}
                  onChange={(e) =>
                    setEditingProduct((prev) => (prev ? { ...prev, title: e.target.value } : prev))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-label-sm mb-1">Kısa Açıklama *</label>
                <input
                  required
                  type="text"
                  value={editingProduct.subtitle}
                  onChange={(e) =>
                    setEditingProduct((prev) =>
                      prev ? { ...prev, subtitle: e.target.value } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                />
              </div>
              <div>
                <label className="block text-label-sm mb-1">Kategori</label>
                <select
                  value={editingProduct.category}
                  onChange={(e) =>
                    setEditingProduct((prev) =>
                      prev ? { ...prev, category: e.target.value } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-label-sm mb-1">Baskı Tekniği</label>
                <input
                  required
                  type="text"
                  value={editingProduct.tech}
                  onChange={(e) =>
                    setEditingProduct((prev) => (prev ? { ...prev, tech: e.target.value } : prev))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                />
              </div>
              <div>
                <label className="block text-label-sm mb-1">Perakende Fiyat (₺)</label>
                <input
                  required
                  type="number"
                  min={0}
                  value={editingProduct.price}
                  onChange={(e) =>
                    setEditingProduct((prev) =>
                      prev ? { ...prev, price: Number(e.target.value) || 0 } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-label-sm mb-1">B2B Bayi Fiyatı (₺)</label>
                <input
                  required
                  type="number"
                  min={0}
                  value={editingProduct.b2bPrice}
                  onChange={(e) =>
                    setEditingProduct((prev) =>
                      prev ? { ...prev, b2bPrice: Number(e.target.value) || 0 } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-label-sm mb-1">Birim (adet / m² / set)</label>
                <input
                  required
                  type="text"
                  value={editingProduct.unit}
                  onChange={(e) =>
                    setEditingProduct((prev) => (prev ? { ...prev, unit: e.target.value } : prev))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                />
              </div>
              <div>
                <label className="block text-label-sm mb-1">Stok Durumu</label>
                <select
                  value={editingProduct.stockStatus}
                  onChange={(e) =>
                    setEditingProduct((prev) =>
                      prev
                        ? {
                            ...prev,
                            stockStatus: e.target.value as CatalogProductRecord['stockStatus'],
                          }
                        : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                >
                  <option value="in_stock">Stokta</option>
                  <option value="low_stock">Kritik Stok</option>
                  <option value="out_of_stock">Tükendi</option>
                </select>
              </div>
              <div>
                <label className="block text-label-sm mb-1">Rozet (Opsiyonel)</label>
                <input
                  type="text"
                  placeholder="Örn: Çok Satan"
                  value={editingProduct.badge || ''}
                  onChange={(e) =>
                    setEditingProduct((prev) => (prev ? { ...prev, badge: e.target.value } : prev))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                />
              </div>
              <div>
                <label className="block text-label-sm mb-1">Yönlendirme</label>
                <select
                  value={editingProduct.targetPage}
                  onChange={(e) =>
                    setEditingProduct((prev) =>
                      prev ? { ...prev, targetPage: e.target.value as PageId } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                >
                  <option value="studio">Kendin Tasarla 3D Stüdyo</option>
                  <option value="calculator">Fiyat Hesaplama</option>
                  <option value="contact">İletişim</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-label-sm mb-1">Görsel Seçimi</label>
                <select
                  value={editingProduct.image}
                  onChange={(e) =>
                    setEditingProduct((prev) => (prev ? { ...prev, image: e.target.value } : prev))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                >
                  {IMAGE_PRESETS.map((preset) => (
                    <option key={preset.label} value={preset.url}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2.5 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-label-lg cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover cursor-pointer"
              >
                Kaydet
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MACHINE ADD/EDIT MODAL */}
      {editingMachine && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingMachine(null);
          }}
        >
          <form
            onSubmit={handleSaveMachine}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
              <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                {isNewMachine ? 'Yeni Makine Ekle' : 'Makineyi Düzenle'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingMachine(null)}
                className="p-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="md:col-span-2">
                <label className="block text-label-sm mb-1">Makine Adı *</label>
                <input
                  required
                  type="text"
                  value={editingMachine.title}
                  onChange={(e) =>
                    setEditingMachine((prev) => (prev ? { ...prev, title: e.target.value } : prev))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-label-sm mb-1">Teknik Açıklama *</label>
                <textarea
                  required
                  rows={2}
                  value={editingMachine.description}
                  onChange={(e) =>
                    setEditingMachine((prev) =>
                      prev ? { ...prev, description: e.target.value } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                />
              </div>
              <div>
                <label className="block text-label-sm mb-1">Kategori</label>
                <select
                  value={editingMachine.category}
                  onChange={(e) =>
                    setEditingMachine((prev) =>
                      prev ? { ...prev, category: e.target.value as MachineItem['category'] } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                >
                  <option value="uv">UV Baskı</option>
                  <option value="laser">Lazer &amp; CNC</option>
                  <option value="textile">Tekstil &amp; DTF</option>
                </select>
              </div>
              <div>
                <label className="block text-label-sm mb-1">Hat Durumu</label>
                <select
                  value={editingMachine.status || 'active'}
                  onChange={(e) =>
                    setEditingMachine((prev) =>
                      prev
                        ? { ...prev, status: e.target.value as NonNullable<MachineItem['status']> }
                        : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                >
                  <option value="active">Aktif Hat</option>
                  <option value="maintenance">Bakımda</option>
                  <option value="offline">Devre Dışı</option>
                </select>
              </div>
              <div>
                <label className="block text-label-sm mb-1">Özellik 1 Etiket</label>
                <input
                  required
                  type="text"
                  value={editingMachine.spec1Label}
                  onChange={(e) =>
                    setEditingMachine((prev) =>
                      prev ? { ...prev, spec1Label: e.target.value } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                />
              </div>
              <div>
                <label className="block text-label-sm mb-1">Özellik 1 Değer</label>
                <input
                  required
                  type="text"
                  value={editingMachine.spec1Value}
                  onChange={(e) =>
                    setEditingMachine((prev) =>
                      prev ? { ...prev, spec1Value: e.target.value } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-label-sm mb-1">Özellik 2 Etiket</label>
                <input
                  required
                  type="text"
                  value={editingMachine.spec2Label}
                  onChange={(e) =>
                    setEditingMachine((prev) =>
                      prev ? { ...prev, spec2Label: e.target.value } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                />
              </div>
              <div>
                <label className="block text-label-sm mb-1">Özellik 2 Değer</label>
                <input
                  required
                  type="text"
                  value={editingMachine.spec2Value}
                  onChange={(e) =>
                    setEditingMachine((prev) =>
                      prev ? { ...prev, spec2Value: e.target.value } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm font-mono"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-label-sm mb-1">Makine Görseli</label>
                <select
                  value={editingMachine.image || IMAGES.heroRealFlatbed}
                  onChange={(e) =>
                    setEditingMachine((prev) => (prev ? { ...prev, image: e.target.value } : prev))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                >
                  {IMAGE_PRESETS.map((preset) => (
                    <option key={preset.label} value={preset.url}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <button
                type="button"
                onClick={() => setEditingMachine(null)}
                className="px-4 py-2.5 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-label-lg cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover cursor-pointer"
              >
                Kaydet
              </button>
            </div>
          </form>
        </div>
      )}

      {/* NEW ORDER MODAL */}
      {showNewOrderModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowNewOrderModal(false);
          }}
        >
          <form
            onSubmit={handleCreateOrder}
            className="w-full max-w-xl rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
              <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Yeni Sipariş Oluştur
              </h3>
              <button
                type="button"
                onClick={() => setShowNewOrderModal(false)}
                className="p-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-label-sm mb-1">Müşteri / Firma Adı *</label>
                <input
                  required
                  type="text"
                  value={newOrderForm.customerName}
                  onChange={(e) =>
                    setNewOrderForm((prev) => ({ ...prev, customerName: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                />
              </div>
              <div>
                <label className="block text-label-sm mb-1">Kanal</label>
                <select
                  value={newOrderForm.channel}
                  onChange={(e) =>
                    setNewOrderForm((prev) => ({
                      ...prev,
                      channel: e.target.value as 'customer' | 'b2b',
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                >
                  <option value="customer">Bireysel Müşteri</option>
                  <option value="b2b">B2B Kurumsal Bayi</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-label-sm mb-1">Sipariş İçeriği *</label>
                <input
                  required
                  type="text"
                  placeholder="Örn: 50 Adet Lazer Termos + UV Kutu"
                  value={newOrderForm.title}
                  onChange={(e) => setNewOrderForm((prev) => ({ ...prev, title: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                />
              </div>
              <div>
                <label className="block text-label-sm mb-1">Tutar (₺)</label>
                <input
                  type="number"
                  min={0}
                  value={newOrderForm.total}
                  onChange={(e) =>
                    setNewOrderForm((prev) => ({ ...prev, total: Number(e.target.value) || 0 }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-mono text-body-sm"
                />
              </div>
              <div>
                <label className="block text-label-sm mb-1">Başlangıç Aşaması (1-7)</label>
                <select
                  value={newOrderForm.stage}
                  onChange={(e) =>
                    setNewOrderForm((prev) => ({ ...prev, stage: Number(e.target.value) }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                >
                  {ORDER_STAGES.map((st, idx) => (
                    <option key={st} value={idx + 1}>
                      {idx + 1}. {st}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-label-sm mb-1">Tahmini Teslim / Kargo Bilgisi</label>
                <input
                  type="text"
                  value={newOrderForm.estimate}
                  onChange={(e) =>
                    setNewOrderForm((prev) => ({ ...prev, estimate: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <button
                type="button"
                onClick={() => setShowNewOrderModal(false)}
                className="px-4 py-2.5 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-label-lg cursor-pointer"
              >
                İptal
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover cursor-pointer"
              >
                Oluştur
              </button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT ORDER ESTIMATE/NOTES MODAL */}
      {editingOrderNote && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingOrderNote(null);
          }}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await updateOrderAdmin(editingOrderNote.order, {
                estimate: editingOrderNote.estimate,
                notes: editingOrderNote.notes,
              });
              setEditingOrderNote(null);
              notify(`${editingOrderNote.order.code} teslim bilgisi güncellendi.`);
            }}
            className="w-full max-w-md rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4"
          >
            <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              {editingOrderNote.order.code} Teslimat &amp; Not
            </h3>
            <div>
              <label className="block text-label-sm mb-1">Tahmini Teslim / Kargo Takip</label>
              <input
                type="text"
                value={editingOrderNote.estimate}
                onChange={(e) =>
                  setEditingOrderNote((prev) =>
                    prev ? { ...prev, estimate: e.target.value } : prev
                  )
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
              />
            </div>
            <div>
              <label className="block text-label-sm mb-1">Üretim / Operatör Notu</label>
              <textarea
                rows={3}
                value={editingOrderNote.notes}
                onChange={(e) =>
                  setEditingOrderNote((prev) => (prev ? { ...prev, notes: e.target.value } : prev))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingOrderNote(null)}
                className="px-4 py-2 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-label-sm cursor-pointer"
              >
                Kapat
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-primary text-on-primary text-label-sm font-semibold cursor-pointer"
              >
                Güncelle
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
