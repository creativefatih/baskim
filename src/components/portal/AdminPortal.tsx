import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bell,
  Boxes,
  Check,
  CheckSquare,
  ChevronRight,
  Cog,
  Copy,
  Cpu,
  Database,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  Kanban,
  Layers,
  LayoutDashboard,
  List,
  MessageSquare,
  Package,
  Pause,
  Play,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  SkipForward,
  Tag,
  Trash2,
  Truck,
  UserCheck,
  Users,
  Wrench,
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
} from '../../data/siteData';
import { buildCsvContent, formatTRY } from '../../utils/ecommerce';
import {
  ORDER_PRIORITY_META,
  computeMachineQueueState,
  formatDueDateTR,
  getProductTypeLabel,
} from '../../utils/productionWorkflow';
import { SafeImage } from '../SafeImage';
import { MachineUtilizationChart } from './MachineUtilizationChart';
import { LiveOperationsPanel } from './LiveOperationsPanel';
import { NotificationBellControls } from './LiveNotificationCenter';
import { ProductionAnalyticsCharts } from './ProductionAnalyticsCharts';
import { NewOrderModal } from './NewOrderModal';
import { StaffPortal } from './StaffPortal';
import {
  AdminAnalyticsPanel,
  AdminCategoriesTab,
  AdminCouponsTab,
  AdminReviewsTab,
  AdminSiteSettingsTab,
} from './AdminEcommerceTabs';
import {
  AdminAnalyticsView,
  AdminAuditEntry,
  AdminCommandPalette,
  AdminInventoryView,
  AdminOrderPrintModal,
  AdminSystemToolsView,
  triggerCsvDownload,
} from './AdminAdvancedModules';

type AdminTab =
  | 'overview'
  | 'analytics'
  | 'products'
  | 'categories'
  | 'inventory'
  | 'orders'
  | 'coupons'
  | 'reviews'
  | 'staff'
  | 'machines'
  | 'quotes'
  | 'users'
  | 'settings'
  | 'tools';

type ModuleGroup = 'Genel & Analitik' | 'E-Ticaret & Katalog' | 'Üretim & CRM' | 'Sistem & Ayarlar';
type LauncherFilter = 'all' | 'ecommerce' | 'operations' | 'system';

const AUDIT_STORAGE_KEY = 'tbm-admin-audit-v1';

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
  targetPage: 'store',
  calcId: 'flatbed-uv',
  badge: '',
  stockQty: 50,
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

interface ModuleMeta {
  id: AdminTab;
  label: string;
  description: string;
  group: ModuleGroup;
  filterGroup: Exclude<LauncherFilter, 'all'>;
  icon: React.FC<{ className?: string }>;
  accentBg: string;
  accentText: string;
  badge?: number;
  liveSummary: string;
}

export const AdminPortal: React.FC = () => {
  const {
    catalogProducts,
    productsFromCloud,
    storeCategories,
    coupons,
    reviews,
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
    upsertCategory,
    deleteCategory,
    upsertCoupon,
    deleteCoupon,
    approveReview,
    deleteReview,
    upsertMachine,
    deleteMachine,
    updateMachineStatus,
    advanceMachineJob,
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
  const [launcherFilter, setLauncherFilter] = useState<LauncherFilter>('all');
  const [bannerMsg, setBannerMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [printOrder, setPrintOrder] = useState<OrderRecord | null>(null);

  // Audit Log (persisted locally for current browser admin session)
  const [auditLog, setAuditLog] = useState<AdminAuditEntry[]>(() => {
    try {
      const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(0, 60) : [];
    } catch {
      return [];
    }
  });

  const logAudit = useCallback((module: string, action: string, detail: string) => {
    const entry: AdminAuditEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ts: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      module,
      action,
      detail,
    };
    setAuditLog((prev) => {
      const next = [entry, ...prev].slice(0, 60);
      try {
        localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota issues
      }
      return next;
    });
  }, []);

  // Keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
        setAlertsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Product Management State
  const [prodSearch, setProdSearch] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState('all');
  const [prodStockFilter, setProdStockFilter] = useState('all');
  const [prodSort, setProdSort] = useState<'title' | 'price_asc' | 'price_desc' | 'stock_asc'>('title');
  const [selectedProdIds, setSelectedProdIds] = useState<string[]>([]);
  const [editingProduct, setEditingProduct] = useState<CatalogProductRecord | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);

  // Machine Management State
  const [editingMachine, setEditingMachine] = useState<MachineItem | null>(null);
  const [isNewMachine, setIsNewMachine] = useState(false);

  // Order Management State
  const [orderView, setOrderView] = useState<'list' | 'kanban'>('list');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [orderMachineFilter, setOrderMachineFilter] = useState('all');
  const [orderStaffFilter, setOrderStaffFilter] = useState('all');
  const [showNewOrderModal, setShowNewOrderModal] = useState(false);
  const [newOrderDefaultMachineId, setNewOrderDefaultMachineId] = useState<string | undefined>(undefined);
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
    trackingNumber: string;
    notes: string;
  } | null>(null);

  // Quote & User Management Filters
  const [quoteSearch, setQuoteSearch] = useState('');
  const [quoteStatusFilter, setQuoteStatusFilter] = useState('all');
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'customer' | 'b2b' | 'staff' | 'pending' | 'admin'>('all');

  const notify = (text: string, type: 'ok' | 'err' = 'ok') => {
    setBannerMsg({ type, text });
    window.setTimeout(() => setBannerMsg(null), 4000);
  };

  const orderList = useMemo(() => Object.values(orders), [orders]);

  // Derived operational metrics
  const activeProductsCount = catalogProducts.filter((p) => p.active).length;
  const lowStockCount = catalogProducts.filter(
    (p) => p.stockStatus === 'low_stock' || p.stockStatus === 'out_of_stock' || (p.stockQty ?? 99) <= 15
  ).length;
  const totalInventoryRetail = catalogProducts.reduce((s, p) => s + p.price * (p.stockQty ?? 0), 0);
  const activeMachinesCount = machines.filter((m) => (m.status || 'active') === 'active').length;
  const maintenanceMachinesCount = machines.filter((m) => m.status === 'maintenance').length;
  const openOrdersCount = orderList.filter(
    (o) => (o.status || 'in_production') !== 'completed' && o.status !== 'cancelled'
  ).length;
  const totalRevenue = orderList
    .filter((o) => o.status !== 'cancelled')
    .reduce((s, o) => s + Number(o.total || 0), 0);
  const newQuotesCount = quotes.filter((q) => (q.status || 'new') === 'new').length;
  const pendingB2BCount = allUsers.filter((u) => u.b2bStatus === 'pending').length;
  const pendingReviewsCount = reviews.filter((r) => !r.approved).length;
  const activeCouponsCount = coupons.filter((c) => c.active).length;
  const totalAlertCount =
    lowStockCount + pendingB2BCount + pendingReviewsCount + newQuotesCount + maintenanceMachinesCount;

  // All Admin Modules (drives Sidebar, Overview Launcher Cards, Breadcrumbs & Ctrl+K)
  const modules: ModuleMeta[] = useMemo(
    () => [
      {
        id: 'overview',
        label: 'Kontrol Merkezi',
        description: 'Tüm modüllere hızlı erişim kartları, KPI özeti ve kritik bildirimler.',
        group: 'Genel & Analitik',
        filterGroup: 'system',
        icon: LayoutDashboard,
        accentBg: 'bg-sky-50 dark:bg-sky-500/15',
        accentText: 'text-[#0098E5]',
        liveSummary: `${activeProductsCount} aktif ürün · ${openOrdersCount} açık iş`,
      },
      {
        id: 'analytics',
        label: 'Analitik & Raporlar',
        description: 'Perakende/B2B ciro dağılımı, kategori değerlemesi ve yazdırılabilir rapor.',
        group: 'Genel & Analitik',
        filterGroup: 'system',
        icon: BarChart3,
        accentBg: 'bg-sky-50 dark:bg-sky-500/15',
        accentText: 'text-[#0098E5]',
        liveSummary: `${formatTRY(totalRevenue)} toplam ciro`,
      },
      {
        id: 'products',
        label: 'Ürün Yönetimi',
        description: 'Ürün ekleme/düzenleme, B2B fiyatları, toplu işlemler ve CSV aktarım.',
        group: 'E-Ticaret & Katalog',
        filterGroup: 'ecommerce',
        icon: Package,
        accentBg: 'bg-blue-50 dark:bg-blue-500/15',
        accentText: 'text-[#001C3E] dark:text-sky-300',
        badge: catalogProducts.length,
        liveSummary: `${activeProductsCount}/${catalogProducts.length} yayında`,
      },
      {
        id: 'categories',
        label: 'Kategoriler',
        description: 'Mağaza kategori başlıkları, slug yapısı, renk kodları ve vitrin sırası.',
        group: 'E-Ticaret & Katalog',
        filterGroup: 'ecommerce',
        icon: Layers,
        accentBg: 'bg-pink-50 dark:bg-pink-500/15',
        accentText: 'text-[#F4006B]',
        badge: storeCategories.length,
        liveSummary: `${storeCategories.filter((c) => c.active).length} aktif kategori`,
      },
      {
        id: 'inventory',
        label: 'Stok & Depo',
        description: 'Hızlı +/- stok güncelleme, kritik eşik takibi ve depo değerleme tablosu.',
        group: 'E-Ticaret & Katalog',
        filterGroup: 'ecommerce',
        icon: Boxes,
        accentBg: 'bg-amber-50 dark:bg-amber-500/15',
        accentText: 'text-[#B48A00] dark:text-[#FCD400]',
        badge: lowStockCount || undefined,
        liveSummary:
          lowStockCount > 0
            ? `${lowStockCount} kritik · ${formatTRY(totalInventoryRetail)}`
            : `Değer: ${formatTRY(totalInventoryRetail)}`,
      },
      {
        id: 'orders',
        label: 'Sipariş & Üretim',
        description: '7 aşamalı liste/Kanban görünümü, kargo takip no ve iş emri yazdırma.',
        group: 'E-Ticaret & Katalog',
        filterGroup: 'ecommerce',
        icon: Truck,
        accentBg: 'bg-emerald-50 dark:bg-emerald-500/15',
        accentText: 'text-[#16A34A]',
        badge: openOrdersCount || undefined,
        liveSummary: `${openOrdersCount} açık · ${orderList.length} toplam`,
      },
      {
        id: 'coupons',
        label: 'Kupon & Kampanya',
        description: 'Yüzde ve sabit TL indirim kodları, sepet limiti ve son kullanma tarihi.',
        group: 'E-Ticaret & Katalog',
        filterGroup: 'ecommerce',
        icon: Tag,
        accentBg: 'bg-pink-50 dark:bg-pink-500/15',
        accentText: 'text-[#F4006B]',
        badge: activeCouponsCount || undefined,
        liveSummary: `${activeCouponsCount}/${coupons.length} aktif kupon`,
      },
      {
        id: 'reviews',
        label: 'Müşteri Yorumları',
        description: 'Ürün değerlendirmelerini onaylayın, yayından kaldırın veya düzenleyin.',
        group: 'E-Ticaret & Katalog',
        filterGroup: 'ecommerce',
        icon: MessageSquare,
        accentBg: 'bg-amber-50 dark:bg-amber-500/15',
        accentText: 'text-[#B48A00] dark:text-[#FCD400]',
        badge: pendingReviewsCount || undefined,
        liveSummary:
          pendingReviewsCount > 0
            ? `${pendingReviewsCount} onay bekliyor`
            : `${reviews.length} toplam yorum`,
      },
      {
        id: 'staff',
        label: 'Personel Giriş & Üretim',
        description: 'Personel giriş modülü, iş yükü kadrosu, sipariş ekleme ve makine/sorumlu atama ekranı.',
        group: 'Üretim & CRM',
        filterGroup: 'operations',
        icon: UserCheck,
        accentBg: 'bg-emerald-50 dark:bg-emerald-500/15',
        accentText: 'text-emerald-600 dark:text-emerald-400',
        badge:
          allUsers.filter((u) => (u.role === 'staff' && u.staffActive !== false) || u.role === 'admin')
            .length || undefined,
        liveSummary: `${allUsers.filter((u) => u.role === 'staff' && u.staffActive !== false).length} personel · ${openOrdersCount} aktif iş`,
      },
      {
        id: 'machines',
        label: 'Makine Parkuru',
        description: '8+ endüstriyel hat kapasitesi, bakım takvimi ve teknik özellikler.',
        group: 'Üretim & CRM',
        filterGroup: 'operations',
        icon: Cog,
        accentBg: 'bg-slate-100 dark:bg-slate-700/40',
        accentText: 'text-[#001C3E] dark:text-slate-200',
        badge: machines.length,
        liveSummary: `${activeMachinesCount}/${machines.length} aktif hat`,
      },
      {
        id: 'quotes',
        label: 'Teklif Talepleri',
        description: 'Fiyat hesaplama taleplerini inceleyin, WhatsApp’tan yanıtlayın veya siparişe çevirin.',
        group: 'Üretim & CRM',
        filterGroup: 'operations',
        icon: FileText,
        accentBg: 'bg-sky-50 dark:bg-sky-500/15',
        accentText: 'text-[#0098E5]',
        badge: newQuotesCount || undefined,
        liveSummary: newQuotesCount > 0 ? `${newQuotesCount} yeni talep` : `${quotes.length} kayıtlı teklif`,
      },
      {
        id: 'users',
        label: 'Kullanıcı & B2B',
        description: 'Bayilik başvurularını onaylayın, iskonto oranlarını ve rolleri yönetin.',
        group: 'Üretim & CRM',
        filterGroup: 'operations',
        icon: Users,
        accentBg: 'bg-emerald-50 dark:bg-emerald-500/15',
        accentText: 'text-[#16A34A]',
        badge: pendingB2BCount || undefined,
        liveSummary:
          pendingB2BCount > 0
            ? `${pendingB2BCount} bayi onayı bekliyor`
            : `${allUsers.length} kayıtlı kullanıcı`,
      },
      {
        id: 'settings',
        label: 'Site & Mağaza Ayarları',
        description: 'Logo boyutu, slider, kargo/KDV/IBAN, iletişim, sosyal medya ve SEO.',
        group: 'Sistem & Ayarlar',
        filterGroup: 'system',
        icon: Settings,
        accentBg: 'bg-slate-100 dark:bg-slate-700/40',
        accentText: 'text-[#001C3E] dark:text-slate-200',
        liveSummary: siteSettings.storeOpen === false ? 'Mağaza kapalı' : 'Mağaza yayında',
      },
      {
        id: 'tools',
        label: 'Yedekleme & Araçlar',
        description: 'Tam JSON yedek, toplu CSV indirme, önbellek temizleme ve denetim günlüğü.',
        group: 'Sistem & Ayarlar',
        filterGroup: 'system',
        icon: Wrench,
        accentBg: 'bg-amber-50 dark:bg-amber-500/15',
        accentText: 'text-[#B48A00] dark:text-[#FCD400]',
        liveSummary: `${auditLog.length} oturum işlem kaydı`,
      },
    ],
    [
      activeProductsCount,
      catalogProducts.length,
      storeCategories,
      lowStockCount,
      totalInventoryRetail,
      openOrdersCount,
      orderList.length,
      totalRevenue,
      activeCouponsCount,
      coupons.length,
      pendingReviewsCount,
      reviews.length,
      machines.length,
      activeMachinesCount,
      newQuotesCount,
      quotes.length,
      pendingB2BCount,
      allUsers.length,
      siteSettings.storeOpen,
      auditLog.length,
    ]
  );

  const sidebarGroups: ModuleGroup[] = [
    'Genel & Analitik',
    'E-Ticaret & Katalog',
    'Üretim & CRM',
    'Sistem & Ayarlar',
  ];

  const launcherModules = useMemo(() => {
    const nonOverview = modules.filter((m) => m.id !== 'overview');
    if (launcherFilter === 'all') return nonOverview;
    return nonOverview.filter((m) => m.filterGroup === launcherFilter);
  }, [modules, launcherFilter]);

  const activeModuleMeta = modules.find((m) => m.id === activeTab) || modules[0];

  // Filtered & sorted products
  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    const list = catalogProducts.filter((p) => {
      const catOk = prodCatFilter === 'all' || p.category === prodCatFilter;
      const stockOk = prodStockFilter === 'all' || p.stockStatus === prodStockFilter;
      const qOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.tech.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q);
      return catOk && stockOk && qOk;
    });
    return list.sort((a, b) => {
      if (prodSort === 'price_asc') return a.price - b.price;
      if (prodSort === 'price_desc') return b.price - a.price;
      if (prodSort === 'stock_asc') return (a.stockQty ?? 0) - (b.stockQty ?? 0);
      return a.title.localeCompare(b.title, 'tr');
    });
  }, [catalogProducts, prodSearch, prodCatFilter, prodStockFilter, prodSort]);

  const assignableStaff = useMemo(() => {
    return allUsers.filter(
      (u) => (u.role === 'staff' && u.staffActive !== false) || u.role === 'admin'
    );
  }, [allUsers]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orderList.filter((o) => {
      const st = o.status || (o.stage === 7 ? 'completed' : 'in_production');
      const statusOk = orderStatusFilter === 'all' || st === orderStatusFilter;
      const machineOk = orderMachineFilter === 'all' || o.assignedMachineId === orderMachineFilter;
      const staffOk = orderStaffFilter === 'all' || o.assignedStaffUid === orderStaffFilter;
      const qOk =
        !q ||
        o.code.toLowerCase().includes(q) ||
        o.title.toLowerCase().includes(q) ||
        (o.customerName || '').toLowerCase().includes(q) ||
        (o.assignedMachineName || '').toLowerCase().includes(q) ||
        (o.assignedStaffName || '').toLowerCase().includes(q);
      return statusOk && machineOk && staffOk && qOk;
    });
  }, [orderList, orderSearch, orderStatusFilter, orderMachineFilter, orderStaffFilter]);

  const filteredQuotes = useMemo(() => {
    const q = quoteSearch.trim().toLowerCase();
    return quotes.filter((item) => {
      const stOk = quoteStatusFilter === 'all' || (item.status || 'new') === quoteStatusFilter;
      const qOk =
        !q ||
        item.code.toLowerCase().includes(q) ||
        item.firmName.toLowerCase().includes(q) ||
        item.technology.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q);
      return stOk && qOk;
    });
  }, [quotes, quoteSearch, quoteStatusFilter]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return allUsers.filter((u) => {
      const qOk =
        !q ||
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.companyName || '').toLowerCase().includes(q);
      const roleOk =
        userRoleFilter === 'all'
          ? true
          : userRoleFilter === 'pending'
            ? u.b2bStatus === 'pending'
            : u.role === userRoleFilter;
      return qOk && roleOk;
    });
  }, [allUsers, userSearch, userRoleFilter]);

  // Handlers
  const handleSeed = async () => {
    setBusy(true);
    try {
      const res = await seedInitialCmsData();
      logAudit('Sistem', 'Bulut Eşitleme', `${res.products} ürün, ${res.orders} sipariş eşitlendi`);
      notify(
        `Bulut veritabanı senkronize edildi: ${res.products} ürün, ${res.categories} kategori, ${res.coupons} kupon, ${res.machines} makine, ${res.orders} sipariş.`
      );
    } catch {
      notify('Veriler yüklenirken yetki veya bağlantı hatası oluştu.', 'err');
    } finally {
      setBusy(false);
    }
  };

  const handleBulkProductAction = async (
    action: 'activate' | 'deactivate' | 'in_stock' | 'low_stock' | 'delete'
  ) => {
    if (selectedProdIds.length === 0) return;
    setBusy(true);
    try {
      const targets = catalogProducts.filter((p) => selectedProdIds.includes(p.id));
      for (const prod of targets) {
        if (action === 'activate' && !prod.active) await toggleProductActive(prod);
        else if (action === 'deactivate' && prod.active) await toggleProductActive(prod);
        else if (action === 'in_stock') await updateProductStock(prod, 'in_stock');
        else if (action === 'low_stock') await updateProductStock(prod, 'low_stock');
        else if (action === 'delete') await deleteProduct(prod.id);
      }
      logAudit('Ürünler', `Toplu İşlem (${action})`, `${targets.length} ürün etkilendi`);
      notify(`${targets.length} üründe toplu işlem tamamlandı.`);
      setSelectedProdIds([]);
    } catch {
      notify('Toplu işlem sırasında hata oluştu.', 'err');
    } finally {
      setBusy(false);
    }
  };

  const handleExportProductsCsv = () => {
    triggerCsvDownload(
      'trabzon-baski-urunler.csv',
      buildCsvContent(
        ['ID', 'SKU', 'Ürün Adı', 'Kategori', 'Perakende', 'B2B', 'Stok', 'Stok Durumu', 'Aktif'],
        catalogProducts.map((p) => [
          p.id,
          p.sku || '',
          p.title,
          p.category,
          p.price,
          p.b2bPrice,
          p.stockQty ?? '',
          p.stockStatus,
          p.active ? 'Evet' : 'Hayır',
        ])
      )
    );
    logAudit('Ürünler', 'CSV İndir', `${catalogProducts.length} kayıt`);
    notify('Ürün listesi CSV olarak indirildi.');
  };

  const handleExportOrdersCsv = () => {
    triggerCsvDownload(
      'trabzon-baski-siparisler.csv',
      buildCsvContent(
        ['Kod', 'Müşteri', 'Kanal', 'İçerik', 'Tutar', 'Kupon', 'Aşama', 'Durum', 'Takip No'],
        orderList.map((o) => [
          o.code,
          o.customerName || '',
          o.channel || 'customer',
          o.title,
          o.total ?? 0,
          o.couponCode || '',
          `${o.stage}/7`,
          o.status || 'open',
          o.trackingNumber || '',
        ])
      )
    );
    logAudit('Siparişler', 'CSV İndir', `${orderList.length} kayıt`);
    notify('Sipariş listesi CSV olarak indirildi.');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.title.trim()) {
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
      logAudit('Ürünler', isNewProduct ? 'Ürün Eklendi' : 'Ürün Güncellendi', editingProduct.title);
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
    if (!editingMachine || !editingMachine.title.trim()) {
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
      logAudit('Makineler', isNewMachine ? 'Makine Eklendi' : 'Makine Güncellendi', editingMachine.title);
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
      logAudit('Siparişler', 'Sipariş Oluşturuldu', `${newOrderForm.customerName} — ${newOrderForm.title}`);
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

  const handleConvertQuoteToOrder = async (q: QuoteRecord) => {
    setBusy(true);
    try {
      await createAdminOrder({
        customerName: q.firmName,
        channel: 'b2b',
        title: `${q.technology} — ${q.summary}`,
        estimate: 'Tahmini Teslim: 3 İş Günü',
        stage: 1,
        total: q.total,
        status: 'open',
        notes: `Tekliften dönüştürüldü (${q.code}). Tel: ${q.phone}${q.note ? ` · ${q.note}` : ''}`,
      });
      await updateQuoteStatus(q.id, 'approved');
      logAudit('Teklifler', 'Siparişe Dönüştürüldü', `${q.code} — ${q.firmName}`);
      notify(`${q.code} teklifi onaylandı ve yeni sipariş olarak oluşturuldu.`);
      setActiveTab('orders');
    } catch {
      notify('Teklif siparişe dönüştürülemedi.', 'err');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Top Executive Command Bar */}
      <div className="rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-4 md:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-primary cursor-pointer whitespace-nowrap"
          >
            Yönetim Merkezi
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="text-xs font-bold text-brand-navy dark:text-white truncate">
            {activeModuleMeta.label}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNewOrderModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-[#031912] text-xs font-extrabold shadow-sm transition-all cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={3} />
            <span>Yeni Sipariş</span>
          </button>

          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-primary hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Hızlı Ara</span>
            <kbd className="hidden md:inline font-mono text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
              Ctrl+K
            </kbd>
          </button>

          <NotificationBellControls />

          {/* Actionable Notifications Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setAlertsOpen((v) => !v)}
              aria-label="Bildirim Merkezi"
              className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-brand-navy dark:text-white hover:border-primary cursor-pointer whitespace-nowrap"
            >
              <Bell className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Bildirimler</span>
              {totalAlertCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-primary text-on-primary font-mono text-[10px] tabular-nums">
                  {totalAlertCount}
                </span>
              )}
            </button>
            {alertsOpen && (
              <div className="absolute right-0 mt-2 w-80 max-w-[90vw] z-40 rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-3 flex flex-col gap-2">
                <div className="flex items-center justify-between px-1 pb-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
                  <span className="text-xs font-bold text-brand-navy dark:text-white">
                    Bekleyen Aksiyonlar
                  </span>
                  <button
                    type="button"
                    onClick={() => setAlertsOpen(false)}
                    className="text-slate-400 hover:text-brand-navy cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                {totalAlertCount === 0 ? (
                  <p className="py-4 text-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Tüm operasyonlar güncel, bekleyen bildirim yok.
                  </p>
                ) : (
                  <div className="flex flex-col gap-1">
                    {newQuotesCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('quotes');
                          setAlertsOpen(false);
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-dark-surface flex items-center justify-between text-xs cursor-pointer"
                      >
                        <span>Yeni teklif talebi</span>
                        <strong className="font-mono text-primary">{newQuotesCount}</strong>
                      </button>
                    )}
                    {pendingB2BCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('users');
                          setAlertsOpen(false);
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-dark-surface flex items-center justify-between text-xs cursor-pointer"
                      >
                        <span>Onay bekleyen B2B bayi</span>
                        <strong className="font-mono text-primary">{pendingB2BCount}</strong>
                      </button>
                    )}
                    {lowStockCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('inventory');
                          setAlertsOpen(false);
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-dark-surface flex items-center justify-between text-xs cursor-pointer"
                      >
                        <span>Kritik / tükenen stok</span>
                        <strong className="font-mono text-warning">{lowStockCount}</strong>
                      </button>
                    )}
                    {pendingReviewsCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('reviews');
                          setAlertsOpen(false);
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-dark-surface flex items-center justify-between text-xs cursor-pointer"
                      >
                        <span>Onay bekleyen yorum</span>
                        <strong className="font-mono text-warning">{pendingReviewsCount}</strong>
                      </button>
                    )}
                    {maintenanceMachinesCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('machines');
                          setAlertsOpen(false);
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-dark-surface flex items-center justify-between text-xs cursor-pointer"
                      >
                        <span>Bakımdaki üretim hattı</span>
                        <strong className="font-mono text-error">{maintenanceMachinesCount}</strong>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleSeed}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-primary/35 bg-primary/10 text-primary hover:bg-primary hover:text-on-primary text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
            <span className="hidden md:inline">Bulut Eşitle</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('store')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-navy text-white dark:bg-white dark:text-brand-navy text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
          >
            <span>Mağazayı Gör</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Grid: Grouped Sidebar + Active Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 xl:col-span-2 rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-3 flex flex-col gap-4 lg:sticky lg:top-24">
          <div className="px-2.5 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <div className="inline-flex items-center gap-1.5 text-primary text-xs font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Yönetici Stüdyosu</span>
            </div>
            <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              {productsFromCloud && machinesFromCloud ? 'Canlı bulut bağlantısı' : 'Varsayılan veri aktif'}
            </p>
          </div>

          <nav className="flex flex-col gap-4" aria-label="Admin Modül Menüsü">
            {sidebarGroups.map((groupName) => {
              const items = modules.filter((m) => m.group === groupName);
              return (
                <div key={groupName} className="flex flex-col gap-1">
                  <p className="px-2.5 text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant mb-0.5">
                    {groupName}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
                    {items.map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveTab(item.id)}
                          className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-primary text-on-primary'
                              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-slate-50 dark:hover:bg-dark-surface hover:text-brand-navy dark:hover:text-white'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <Icon className="w-4 h-4 shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.badge !== undefined && (
                            <span
                              className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono tabular-nums shrink-0 ${
                                active
                                  ? 'bg-black/20 text-on-primary'
                                  : 'bg-slate-100 dark:bg-dark-surface text-brand-navy dark:text-slate-200'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace Content */}
        <div className="lg:col-span-9 xl:col-span-10 flex flex-col gap-6 min-w-0">
          {bannerMsg && (
            <div
              role="status"
              className={`px-4 py-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-3 ${
                bannerMsg.type === 'ok'
                  ? 'bg-success/10 border-success/40 text-success'
                  : 'bg-error/10 border-error/40 text-error'
              }`}
            >
              <span>{bannerMsg.text}</span>
              <button type="button" onClick={() => setBannerMsg(null)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* TAB: OVERVIEW (EXECUTIVE DASHBOARD + ALL SIDEBAR MODULES AS LAUNCHER CARDS) */}
          {activeTab === 'overview' && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-headline text-headline-md font-extrabold text-brand-navy dark:text-white">
                    Kontrol Merkezi &amp; Yönetim Modülleri
                  </h2>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                    E-ticaret, üretim, stok, CRM ve site ayarlarının tamamına aşağıdaki kartlardan doğrudan ulaşın.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNewProduct(true);
                      setEditingProduct({ ...EMPTY_PRODUCT });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-industrial-orange-hover cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Yeni Ürün</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNewOrderModal(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:border-primary hover:text-primary cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Yeni Sipariş</span>
                  </button>
                </div>
              </div>

              {(!productsFromCloud || !machinesFromCloud) && (
                <div className="rounded-xl p-4 bg-primary/10 border border-primary/30 text-xs text-light-on-surface dark:text-dark-on-surface flex flex-wrap items-center justify-between gap-3">
                  <span>
                    Veritabanı koleksiyonları henüz eşitlenmediği için vitrin varsayılan katalogla çalışıyor. Tüm kayıtları tek tıkla Firestore&apos;a aktarabilirsiniz.
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSeed}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-industrial-orange-hover cursor-pointer"
                  >
                    <Database className="w-3.5 h-3.5" />
                    <span>Şimdi Buluta Aktar</span>
                  </button>
                </div>
              )}

              {/* Executive KPI Row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Toplam Ciro',
                    value: formatTRY(totalRevenue),
                    sub: `${orderList.length} kayıtlı sipariş · ${openOrdersCount} açık`,
                    onClick: () => setActiveTab('analytics'),
                  },
                  {
                    label: 'Katalog & Stok Değeri',
                    value: formatTRY(totalInventoryRetail),
                    sub: `${activeProductsCount}/${catalogProducts.length} aktif ürün`,
                    onClick: () => setActiveTab('inventory'),
                  },
                  {
                    label: 'Üretim Parkuru',
                    value: `${activeMachinesCount} / ${machines.length}`,
                    sub: maintenanceMachinesCount > 0 ? `${maintenanceMachinesCount} hat bakımda` : 'Tüm hatlar çalışıyor',
                    onClick: () => setActiveTab('machines'),
                  },
                  {
                    label: 'Bekleyen İşlemler',
                    value: String(totalAlertCount),
                    sub: `${newQuotesCount} teklif · ${pendingB2BCount} B2B · ${pendingReviewsCount} yorum`,
                    onClick: () => setAlertsOpen(true),
                  },
                ].map((kpi) => (
                  <button
                    key={kpi.label}
                    type="button"
                    onClick={kpi.onClick}
                    className="text-left rounded-2xl p-5 bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary transition-colors cursor-pointer"
                  >
                    <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {kpi.label}
                    </span>
                    <p className="font-headline text-headline-sm md:text-headline-md font-extrabold text-brand-navy dark:text-white tabular-nums mt-1.5">
                      {kpi.value}
                    </p>
                    <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 block">
                      {kpi.sub}
                    </span>
                  </button>
                ))}
              </div>

              {/* ALL SIDEBAR MODULES AS LAUNCHER CARDS */}
              <section className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-headline text-title-lg font-bold text-brand-navy dark:text-white">
                      Yönetim Modülleri ({launcherModules.length})
                    </h3>
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Yan menüdeki tüm yönetim araçları tek ekranda kart görünümünde
                    </p>
                  </div>
                  <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
                    {(
                      [
                        { id: 'all', label: 'Tümü' },
                        { id: 'ecommerce', label: 'E-Ticaret' },
                        { id: 'operations', label: 'Üretim & CRM' },
                        { id: 'system', label: 'Analitik & Sistem' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setLauncherFilter(f.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          launcherFilter === f.id
                            ? 'bg-brand-navy text-white dark:bg-primary'
                            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-brand-navy dark:hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
                  {launcherModules.map((mod) => {
                    const Icon = mod.icon;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => setActiveTab(mod.id)}
                        className="group text-left rounded-2xl p-5 bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary hover:-translate-y-0.5 hover:shadow-md transition-all duration-150 flex flex-col justify-between gap-4 cursor-pointer"
                      >
                        <div className="flex flex-col gap-3">
                          <div className="flex items-start justify-between gap-3">
                            <span
                              className={`w-11 h-11 rounded-xl ${mod.accentBg} ${mod.accentText} flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105`}
                            >
                              <Icon className="w-5 h-5" />
                            </span>
                            {mod.badge !== undefined ? (
                              <span className="font-mono text-xs font-bold tabular-nums text-primary">
                                {mod.badge}
                              </span>
                            ) : (
                              <span className="text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                {mod.group.split(' & ')[0]}
                              </span>
                            )}
                          </div>

                          <div>
                            <h4 className="font-headline text-title-md font-bold text-brand-navy dark:text-white group-hover:text-primary transition-colors">
                              {mod.label}
                            </h4>
                            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 leading-relaxed">
                              {mod.description}
                            </p>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-slate-100 dark:border-dark-outline-variant/60 flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate">
                            {mod.liveSummary}
                          </span>
                          <span className="inline-flex items-center gap-1 font-bold text-primary shrink-0">
                            <span>Aç</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Compact Operational Analytics */}
              <AdminAnalyticsPanel
                orders={orderList}
                products={catalogProducts}
                reviews={reviews}
                coupons={coupons}
              />

              {/* Compact Machine Utilization */}
              <MachineUtilizationChart
                machines={machines}
                orders={orderList}
                compact
                onOpenMachinesTab={() => setActiveTab('machines')}
                onStatusChange={async (machine, next) => {
                  await updateMachineStatus(machine, next);
                  logAudit('Makineler', 'Durum Değişti', `${machine.title} → ${next}`);
                  notify(`${machine.title} durumu güncellendi.`);
                }}
              />
            </div>
          )}

          {/* TAB: ADVANCED ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="flex flex-col gap-6">
              <ProductionAnalyticsCharts
                machines={machines}
                orders={orderList}
                users={allUsers}
              />
              <AdminAnalyticsView
                orders={orderList}
                products={catalogProducts}
                categories={storeCategories}
                users={allUsers}
                quotes={quotes}
                reviews={reviews}
                coupons={coupons}
                notify={notify}
              />
            </div>
          )}

          {/* TAB: PRODUCTS CRUD & BULK ACTIONS */}
          {activeTab === 'products' && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    Ürün Yönetimi &amp; Toplu İşlemler
                  </h2>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Perakende/B2B fiyatları, stok durumu ve vitrin görünürlüğü anlık olarak mağazaya yansır.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportProductsCsv}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-xs font-semibold hover:border-primary cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-primary" />
                    <span>CSV İndir</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsNewProduct(true);
                      setEditingProduct({ ...EMPTY_PRODUCT });
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-industrial-orange-hover cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Yeni Ürün Ekle</span>
                  </button>
                </div>
              </div>

              {/* Filters & Sort */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-5 relative">
                  <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={prodSearch}
                    onChange={(e) => setProdSearch(e.target.value)}
                    placeholder="Ürün adı, SKU veya baskı tekniği ara..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                  />
                </div>
                <select
                  value={prodCatFilter}
                  onChange={(e) => setProdCatFilter(e.target.value)}
                  className="md:col-span-3 px-3 py-2.5 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium"
                >
                  <option value="all">Tüm Kategoriler</option>
                  {(storeCategories.length > 0
                    ? storeCategories.map((c) => ({ id: c.slug, title: c.name }))
                    : CATEGORIES
                  ).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <select
                  value={prodStockFilter}
                  onChange={(e) => setProdStockFilter(e.target.value)}
                  className="md:col-span-2 px-3 py-2.5 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium"
                >
                  <option value="all">Tüm Stoklar</option>
                  <option value="in_stock">Stokta</option>
                  <option value="low_stock">Kritik</option>
                  <option value="out_of_stock">Tükendi</option>
                </select>
                <select
                  value={prodSort}
                  onChange={(e) => setProdSort(e.target.value as typeof prodSort)}
                  className="md:col-span-2 px-3 py-2.5 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium"
                >
                  <option value="title">Sıra: Ada Göre</option>
                  <option value="price_asc">Fiyat: Artan</option>
                  <option value="price_desc">Fiyat: Azalan</option>
                  <option value="stock_asc">Stok: Düşükten</option>
                </select>
              </div>

              {/* Bulk Actions Bar */}
              {selectedProdIds.length > 0 && (
                <div className="px-4 py-3 rounded-xl bg-brand-navy text-white flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="inline-flex items-center gap-2 font-semibold">
                    <CheckSquare className="w-4 h-4 text-[#0098E5]" />
                    <span>{selectedProdIds.length} ürün seçildi</span>
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleBulkProductAction('activate')}
                      className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
                    >
                      Yayına Al
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleBulkProductAction('deactivate')}
                      className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
                    >
                      Gizle
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleBulkProductAction('in_stock')}
                      className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
                    >
                      Stokta Yap
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleBulkProductAction('delete')}
                      className="px-2.5 py-1.5 rounded-lg bg-error/85 hover:bg-error cursor-pointer"
                    >
                      Seçilileri Sil
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedProdIds([])}
                      className="px-2 py-1 text-white/75 hover:text-white cursor-pointer"
                    >
                      İptal
                    </button>
                  </div>
                </div>
              )}

              {/* Table */}
              <div className="rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        <th className="py-3 px-3 w-10">
                          <input
                            type="checkbox"
                            aria-label="Tüm ürünleri seç"
                            checked={
                              filteredProducts.length > 0 &&
                              selectedProdIds.length === filteredProducts.length
                            }
                            onChange={(e) =>
                              setSelectedProdIds(
                                e.target.checked ? filteredProducts.map((p) => p.id) : []
                              )
                            }
                            className="w-4 h-4 accent-[#0098E5] cursor-pointer"
                          />
                        </th>
                        <th className="py-3 px-4">Ürün</th>
                        <th className="py-3 px-4">Kategori / Hat</th>
                        <th className="py-3 px-4 text-right">Perakende</th>
                        <th className="py-3 px-4 text-right">B2B Bayi</th>
                        <th className="py-3 px-4">Stok</th>
                        <th className="py-3 px-4">Vitrin</th>
                        <th className="py-3 px-4 text-right">İşlem</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60 text-xs">
                      {filteredProducts.map((prod) => {
                        const checked = selectedProdIds.includes(prod.id);
                        return (
                          <tr
                            key={prod.id}
                            className={`hover:bg-slate-50/70 dark:hover:bg-dark-surface/40 ${checked ? 'bg-sky-50/60 dark:bg-sky-500/10' : ''}`}
                          >
                            <td className="py-2.5 px-3">
                              <input
                                type="checkbox"
                                checked={checked}
                                aria-label={`${prod.title} seç`}
                                onChange={(e) =>
                                  setSelectedProdIds((prev) =>
                                    e.target.checked
                                      ? [...prev, prod.id]
                                      : prev.filter((id) => id !== prod.id)
                                  )
                                }
                                className="w-4 h-4 accent-[#0098E5] cursor-pointer"
                              />
                            </td>
                            <td className="py-2.5 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant shrink-0">
                                  <SafeImage
                                    src={prod.image}
                                    alt={prod.title}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-semibold text-light-on-surface dark:text-dark-on-surface truncate max-w-[220px]">
                                    {prod.title}
                                  </p>
                                  <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                    {prod.sku || prod.id}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="py-2.5 px-4">
                              <span className="block capitalize font-medium text-light-on-surface dark:text-dark-on-surface">
                                {prod.category}
                              </span>
                              <span className="text-[11px] text-primary font-mono">{prod.tech}</span>
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                              {formatTRY(prod.price)}
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono tabular-nums text-success whitespace-nowrap">
                              {formatTRY(prod.b2bPrice)}
                            </td>
                            <td className="py-2.5 px-4">
                              <select
                                value={prod.stockStatus}
                                onChange={async (e) => {
                                  const next = e.target.value as CatalogProductRecord['stockStatus'];
                                  await updateProductStock(prod, next);
                                  logAudit('Ürünler', 'Stok Durumu', `${prod.title} → ${next}`);
                                  notify(`${prod.title} stok durumu güncellendi.`);
                                }}
                                className="px-2 py-1 rounded-lg bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs cursor-pointer"
                              >
                                <option value="in_stock">Stokta ({prod.stockQty ?? 0})</option>
                                <option value="low_stock">Kritik ({prod.stockQty ?? 0})</option>
                                <option value="out_of_stock">Tükendi</option>
                              </select>
                            </td>
                            <td className="py-2.5 px-4">
                              <button
                                type="button"
                                onClick={async () => {
                                  await toggleProductActive(prod);
                                  logAudit(
                                    'Ürünler',
                                    prod.active ? 'Gizlendi' : 'Yayına Alındı',
                                    prod.title
                                  );
                                  notify(
                                    prod.active
                                      ? `${prod.title} vitrinden gizlendi.`
                                      : `${prod.title} vitrinde yayına alındı.`
                                  );
                                }}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer border ${
                                  prod.active
                                    ? 'bg-success/15 border-success/40 text-success'
                                    : 'bg-slate-100 dark:bg-dark-surface border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                                }`}
                              >
                                {prod.active ? 'Yayında' : 'Pasif'}
                              </button>
                            </td>
                            <td className="py-2.5 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  title="Ürünü çoğalt"
                                  aria-label="Ürünü çoğalt"
                                  onClick={() => {
                                    setIsNewProduct(true);
                                    setEditingProduct({
                                      ...prod,
                                      id: '',
                                      title: `${prod.title} (Kopya)`,
                                      sku: prod.sku ? `${prod.sku}-K` : '',
                                    });
                                  }}
                                  className="p-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary cursor-pointer"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  aria-label="Ürünü düzenle"
                                  onClick={() => {
                                    setIsNewProduct(false);
                                    setEditingProduct({ ...prod });
                                  }}
                                  className="p-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  aria-label="Ürünü sil"
                                  onClick={async () => {
                                    await deleteProduct(prod.id);
                                    logAudit('Ürünler', 'Ürün Silindi', prod.title);
                                    notify(`${prod.title} silindi.`);
                                  }}
                                  className="p-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-error text-error cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: CATEGORIES */}
          {activeTab === 'categories' && (
            <AdminCategoriesTab
              categories={storeCategories}
              products={catalogProducts}
              onSave={async (c) => {
                await upsertCategory(c);
                logAudit('Kategoriler', 'Kategori Kaydedildi', c.name);
              }}
              onDelete={async (id) => {
                await deleteCategory(id);
                logAudit('Kategoriler', 'Kategori Silindi', id);
              }}
              notify={(msg, isErr) => notify(msg, isErr ? 'err' : 'ok')}
            />
          )}

          {/* TAB: INVENTORY & WAREHOUSE */}
          {activeTab === 'inventory' && (
            <AdminInventoryView
              products={catalogProducts}
              onSaveProduct={async (p) => {
                await upsertProduct(p);
                logAudit('Stok', 'Stok Güncellendi', `${p.title} (${p.stockQty ?? 0})`);
              }}
              onUpdateStockStatus={async (p, st) => {
                await updateProductStock(p, st);
                logAudit('Stok', 'Durum Güncellendi', `${p.title} → ${st}`);
              }}
              notify={notify}
            />
          )}

          {/* TAB: ORDERS (LIST + 7-STAGE KANBAN + PRINT WORK ORDER) */}
          {activeTab === 'orders' && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    Sipariş Takip &amp; Üretim Panosu
                  </h2>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Liste veya 7 aşamalı Kanban görünümüyle üretimi yönetin, iş emri fişini tek tıkla yazdırın.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-xl p-1 bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
                    <button
                      type="button"
                      onClick={() => setOrderView('list')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        orderView === 'list' ? 'bg-brand-navy text-white dark:bg-primary' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      <List className="w-3.5 h-3.5" />
                      <span>Liste</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderView('kanban')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        orderView === 'kanban' ? 'bg-brand-navy text-white dark:bg-primary' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      <Kanban className="w-3.5 h-3.5" />
                      <span>Kanban</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportOrdersCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-xs font-semibold hover:border-primary cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-primary" />
                    <span>CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNewOrderModal(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-industrial-orange-hover cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Yeni Sipariş</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-5 relative">
                  <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Sipariş kodu (#YDB-...), müşteri, makine veya personel..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                  />
                </div>
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="md:col-span-2 px-3 py-2.5 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium"
                >
                  <option value="all">Tüm Durumlar</option>
                  <option value="open">Açık / Sırada</option>
                  <option value="in_production">Baskıda</option>
                  <option value="completed">Tamamlandı</option>
                  <option value="cancelled">İptal Edildi</option>
                </select>
                <select
                  value={orderMachineFilter}
                  onChange={(e) => setOrderMachineFilter(e.target.value)}
                  className="md:col-span-3 px-3 py-2.5 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium"
                >
                  <option value="all">Tüm Makineler</option>
                  {machines.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
                <select
                  value={orderStaffFilter}
                  onChange={(e) => setOrderStaffFilter(e.target.value)}
                  className="md:col-span-2 px-3 py-2.5 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium"
                >
                  <option value="all">Tüm Personel</option>
                  {assignableStaff.map((s) => (
                    <option key={s.uid} value={s.uid}>
                      {s.displayName || s.email}
                    </option>
                  ))}
                </select>
              </div>

              {orderView === 'kanban' ? (
                <div className="overflow-x-auto pb-2">
                  <div className="grid grid-cols-7 gap-3 min-w-[1120px]">
                    {ORDER_STAGES.map((stageName, idx) => {
                      const stageNum = idx + 1;
                      const stageOrders = filteredOrders.filter((o) => o.stage === stageNum);
                      return (
                        <div
                          key={stageName}
                          className="rounded-2xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-2.5 flex flex-col gap-2 min-h-[280px]"
                        >
                          <div className="px-1.5 py-1 flex items-center justify-between border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                            <span className="text-[11px] font-bold text-brand-navy dark:text-white truncate">
                              {stageNum}. {stageName}
                            </span>
                            <span className="font-mono text-[10px] text-primary font-bold">
                              {stageOrders.length}
                            </span>
                          </div>
                          {stageOrders.length === 0 ? (
                            <p className="text-[11px] text-slate-400 text-center py-6">—</p>
                          ) : (
                            stageOrders.map((ord) => {
                              const isCloudBacked = Boolean(ord.id);
                              return (
                                <div
                                  key={ord.code}
                                  className="p-2.5 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1.5 text-xs"
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="font-mono font-bold text-primary text-[11px]">
                                      {ord.code}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => setPrintOrder(ord)}
                                      title="İş emri yazdır"
                                      className="p-1 text-slate-400 hover:text-primary cursor-pointer"
                                    >
                                      <Printer className="w-3 h-3" />
                                    </button>
                                  </div>
                                  <p className="font-semibold text-brand-navy dark:text-white truncate">
                                    {ord.customerName || 'Müşteri'}
                                  </p>
                                  <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
                                    {ord.title}
                                  </p>
                                  {(ord.assignedMachineName || ord.assignedStaffName) && (
                                    <p className="text-[10px] text-sky-600 dark:text-sky-400 truncate">
                                      {ord.assignedMachineName || ''}
                                      {ord.assignedMachineName && ord.assignedStaffName ? ' · ' : ''}
                                      {ord.assignedStaffName || ''}
                                    </p>
                                  )}
                                  {ord.total ? (
                                    <p className="font-mono text-[11px] font-bold tabular-nums">
                                      {formatTRY(ord.total)}
                                    </p>
                                  ) : null}
                                  {stageNum < 7 && isCloudBacked && (
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await updateOrderAdmin(ord, {
                                          stage: stageNum + 1,
                                          status: stageNum + 1 === 7 ? 'completed' : 'in_production',
                                        });
                                        logAudit('Siparişler', 'Aşama İlerletildi', `${ord.code} → ${stageNum + 1}/7`);
                                        notify(`${ord.code} sonraki aşamaya alındı.`);
                                      }}
                                      className="mt-1 py-1 px-2 rounded-lg bg-primary/10 text-primary text-[10px] font-bold hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
                                    >
                                      İlerlet →
                                    </button>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {filteredOrders.map((ord) => {
                    const isCloudBacked = Boolean(ord.id);
                    const statusVal = ord.status || (ord.stage === 7 ? 'completed' : 'in_production');
                    return (
                      <div
                        key={ord.code}
                        className="rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-mono text-title-md text-primary font-bold">
                                {ord.code}
                              </span>
                              {ord.priority && ord.priority !== 'normal' && (
                                <span
                                  className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${ORDER_PRIORITY_META[ord.priority].pillClass}`}
                                >
                                  {ORDER_PRIORITY_META[ord.priority].badgeText}
                                </span>
                              )}
                              {ord.productType && (
                                <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/10 text-[10px] font-semibold">
                                  {getProductTypeLabel(ord.productType)} · {ord.quantity || 1} ad.
                                </span>
                              )}
                              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                · {ord.channel === 'b2b' ? 'B2B Bayi' : 'Müşteri'} ·{' '}
                                <strong className="text-brand-navy dark:text-white">
                                  {ord.customerName || 'Genel Müşteri'}
                                </strong>
                              </span>
                            </div>
                            <p className="text-body-md font-medium text-light-on-surface dark:text-dark-on-surface mt-1">
                              {ord.title}
                            </p>
                            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {ord.estimate}
                              {ord.dueDate ? ` · Teslim: ${formatDueDateTR(ord.dueDate)}` : ''}
                              {ord.total ? ` · ${formatTRY(ord.total)}` : ''}
                              {ord.couponCode ? ` · Kupon: ${ord.couponCode}` : ''}
                              {ord.trackingNumber ? ` · Kargo: ${ord.trackingNumber}` : ''}
                            </p>
                            {(ord.assignedMachineName || ord.assignedStaffName) && (
                              <p className="text-xs text-sky-600 dark:text-sky-400 font-medium mt-1">
                                {ord.assignedMachineName ? `Makine: ${ord.assignedMachineName}` : ''}
                                {ord.assignedMachineName && ord.assignedStaffName ? ' · ' : ''}
                                {ord.assignedStaffName ? `Sorumlu: ${ord.assignedStaffName}` : ''}
                              </p>
                            )}
                            {ord.notes && (
                              <p className="text-xs text-primary mt-1">Not: {ord.notes}</p>
                            )}
                            {/* Inline Machine / Staff / Priority Assignment */}
                            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                              <label className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-dark-surface border border-light-outline-variant/80 dark:border-white/10">
                                <Cpu className="w-3.5 h-3.5 text-primary shrink-0" />
                                <select
                                  aria-label="Üretim Makinesi"
                                  disabled={!isCloudBacked}
                                  value={ord.assignedMachineId || ''}
                                  onChange={async (e) => {
                                    const mid = e.target.value;
                                    const found = machines.find((m) => m.id === mid);
                                    await updateOrderAdmin(ord, {
                                      assignedMachineId: mid || '',
                                      assignedMachineName: found?.title || '',
                                    });
                                    logAudit('Siparişler', 'Makine Atandı', `${ord.code} → ${found?.title || 'Yok'}`);
                                    notify(`${ord.code} makine ataması güncellendi.`);
                                  }}
                                  className="flex-1 bg-transparent text-xs font-medium focus:outline-none cursor-pointer disabled:opacity-50"
                                >
                                  <option value="">Makine Seç...</option>
                                  {machines.map((m) => (
                                    <option key={m.id} value={m.id}>
                                      {m.title}
                                    </option>
                                  ))}
                                </select>
                              </label>
                              <label className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-dark-surface border border-light-outline-variant/80 dark:border-white/10">
                                <UserCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                <select
                                  aria-label="Sorumlu Personel"
                                  disabled={!isCloudBacked}
                                  value={ord.assignedStaffUid || ''}
                                  onChange={async (e) => {
                                    const uid = e.target.value;
                                    const found = assignableStaff.find((s) => s.uid === uid);
                                    await updateOrderAdmin(ord, {
                                      assignedStaffUid: uid || '',
                                      assignedStaffName: found?.displayName || found?.email || '',
                                    });
                                    logAudit('Siparişler', 'Personel Atandı', `${ord.code} → ${found?.displayName || 'Yok'}`);
                                    notify(`${ord.code} sorumlu personel güncellendi.`);
                                  }}
                                  className="flex-1 bg-transparent text-xs font-medium focus:outline-none cursor-pointer disabled:opacity-50"
                                >
                                  <option value="">Personel Seç...</option>
                                  {assignableStaff.map((s) => (
                                    <option key={s.uid} value={s.uid}>
                                      {s.displayName || s.email}
                                    </option>
                                  ))}
                                </select>
                              </label>
                              <select
                                aria-label="Öncelik"
                                disabled={!isCloudBacked}
                                value={ord.priority || 'normal'}
                                onChange={async (e) => {
                                  const nextPrio = e.target.value as 'normal' | 'high' | 'urgent';
                                  await updateOrderAdmin(ord, { priority: nextPrio });
                                  notify(`${ord.code} önceliği güncellendi.`);
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-dark-surface border border-light-outline-variant/80 dark:border-white/10 text-xs font-medium cursor-pointer disabled:opacity-50"
                              >
                                <option value="normal">{ORDER_PRIORITY_META.normal.label}</option>
                                <option value="high">{ORDER_PRIORITY_META.high.label}</option>
                                <option value="urgent">{ORDER_PRIORITY_META.urgent.label}</option>
                              </select>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setPrintOrder(ord)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary text-xs font-semibold cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span>İş Emri</span>
                            </button>
                            <select
                              disabled={!isCloudBacked}
                              value={statusVal}
                              onChange={async (e) => {
                                const next = e.target.value as NonNullable<OrderRecord['status']>;
                                await updateOrderAdmin(ord, { status: next });
                                logAudit('Siparişler', 'Durum Değişti', `${ord.code} → ${next}`);
                                notify(`${ord.code} durumu güncellendi.`);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs disabled:opacity-50 cursor-pointer"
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
                                  trackingNumber: ord.trackingNumber || '',
                                  notes: ord.notes || '',
                                })
                              }
                              className="px-3 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary text-xs font-semibold disabled:opacity-50 cursor-pointer"
                            >
                              Teslim / Not
                            </button>
                            {isCloudBacked && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await deleteOrderAdmin(ord.id || ord.code);
                                  logAudit('Siparişler', 'Silindi', ord.code);
                                  notify(`${ord.code} silindi.`);
                                }}
                                className="p-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-error text-error cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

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
                                  logAudit('Siparişler', 'Aşama Değişti', `${ord.code} → ${stageName}`);
                                  notify(`${ord.code} → ${stageName} aşamasına alındı.`);
                                }}
                                className={`px-2 py-2 rounded-lg border text-left transition-colors cursor-pointer disabled:opacity-60 ${
                                  current
                                    ? 'bg-primary text-on-primary border-primary'
                                    : done
                                      ? 'bg-primary/15 border-primary/40 text-light-on-surface dark:text-dark-on-surface'
                                      : 'bg-slate-50 dark:bg-dark-surface border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-primary'
                                }`}
                              >
                                <span className="font-mono text-[10px] block opacity-80">
                                  {stageNum}/7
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
              )}
            </div>
          )}

          {/* TAB: COUPONS */}
          {activeTab === 'coupons' && (
            <AdminCouponsTab
              coupons={coupons}
              onSave={async (cp) => {
                await upsertCoupon(cp);
                logAudit('Kuponlar', 'Kupon Kaydedildi', cp.code);
              }}
              onDelete={async (id) => {
                await deleteCoupon(id);
                logAudit('Kuponlar', 'Kupon Silindi', id);
              }}
              notify={(msg, isErr) => notify(msg, isErr ? 'err' : 'ok')}
            />
          )}

          {/* TAB: REVIEWS */}
          {activeTab === 'reviews' && (
            <AdminReviewsTab
              reviews={reviews}
              products={catalogProducts}
              onApprove={async (id, ok) => {
                await approveReview(id, ok);
                logAudit('Yorumlar', ok ? 'Onaylandı' : 'Gizlendi', id);
              }}
              onDelete={async (id) => {
                await deleteReview(id);
                logAudit('Yorumlar', 'Silindi', id);
              }}
              notify={(msg, isErr) => notify(msg, isErr ? 'err' : 'ok')}
            />
          )}

          {/* TAB: EMBEDDED STAFF & PRODUCTION MODULE */}
          {activeTab === 'staff' && (
            <StaffPortal
              embeddedInAdmin
              onOpenUsersModule={() => {
                setUserRoleFilter('staff');
                setActiveTab('users');
              }}
              onOrderCreated={(created) => {
                logAudit(
                  'Personel & Üretim',
                  'Yeni Sipariş Atandı',
                  `${created.code} · ${created.assignedMachineName || 'Atanmadı'} · ${created.assignedStaffName || ''}`
                );
              }}
            />
          )}

          {/* TAB: MACHINES */}
          {activeTab === 'machines' && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    Makine Parkuru Yönetimi
                  </h2>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Yeni endüstriyel makine ekleyin, teknik değerleri düzenleyin veya bakım durumunu değiştirin.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsNewMachine(true);
                    setEditingMachine({ ...EMPTY_MACHINE });
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-industrial-orange-hover cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Yeni Makine Ekle</span>
                </button>
              </div>

              <LiveOperationsPanel
                machines={machines}
                orders={orderList}
                onAdvanceJob={async (machineId, action) => {
                  await advanceMachineJob(machineId, action);
                  const target = machines.find((x) => x.id === machineId);
                  const label =
                    action === 'start'
                      ? 'İş başlatıldı'
                      : action === 'pause'
                        ? 'İş bekletildi'
                        : 'İş tamamlandı ve sıradakine geçildi';
                  logAudit('Makineler', label, target?.title || machineId);
                  notify(`${target?.title || 'Makine'}: ${label}.`);
                }}
                onAssignJob={(machineId) => {
                  setNewOrderDefaultMachineId(machineId);
                  setShowNewOrderModal(true);
                }}
                onOpenStaffTab={() => setActiveTab('staff')}
              />

              <MachineUtilizationChart
                machines={machines}
                orders={orderList}
                onStatusChange={async (machine, next) => {
                  await updateMachineStatus(machine, next);
                  logAudit('Makineler', 'Durum Değişti', `${machine.title} → ${next}`);
                  notify(`${machine.title} durumu güncellendi.`);
                }}
              />

              <ProductionAnalyticsCharts
                machines={machines}
                orders={orderList}
                users={allUsers}
                compact
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {machines.map((m) => {
                  const qState = computeMachineQueueState(m, orderList);
                  const liveStatusMeta =
                    qState.operationalStatus === 'running'
                      ? { label: 'Baskıda', cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/35' }
                      : qState.operationalStatus === 'maintenance'
                        ? { label: 'Bakımda', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/35' }
                        : qState.operationalStatus === 'offline'
                          ? { label: 'Devre Dışı', cls: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/35' }
                          : { label: 'Boşta', cls: 'bg-sky-500/12 text-sky-600 dark:text-sky-400 border-sky-500/30' };
                  return (
                  <div
                    key={m.id}
                    className="rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col justify-between gap-4"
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
                          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold shrink-0 ${liveStatusMeta.cls}`}>
                            {liveStatusMeta.label}
                          </span>
                        </div>
                        <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 line-clamp-2">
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

                    {/* Live Queue Preview */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-xl p-2.5 bg-slate-50 dark:bg-dark-surface border border-light-outline-variant/70 dark:border-white/10">
                        <span className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400 block">
                          Basılan İş
                        </span>
                        {qState.activeOrder ? (
                          <p className="font-semibold text-brand-navy dark:text-white truncate mt-0.5">
                            {qState.activeOrder.code} · {qState.activeOrder.customerName}
                          </p>
                        ) : (
                          <p className="text-slate-400 mt-0.5">Boşta — hazır</p>
                        )}
                      </div>
                      <div className="rounded-xl p-2.5 bg-slate-50/70 dark:bg-dark-surface/60 border border-dashed border-light-outline-variant dark:border-white/15">
                        <span className="text-[10px] font-bold uppercase text-sky-600 dark:text-sky-400 block">
                          Sıradaki İş {qState.queuedCount > 1 ? `(+${qState.queuedCount - 1})` : ''}
                        </span>
                        {qState.nextOrder ? (
                          <p className="font-semibold text-brand-navy dark:text-white truncate mt-0.5">
                            {qState.nextOrder.code} · {qState.nextOrder.customerName}
                          </p>
                        ) : (
                          <p className="text-slate-400 mt-0.5">Kuyruk boş</p>
                        )}
                      </div>
                    </div>

                    {qState.activeOrder && (m.status || 'active') === 'active' && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await advanceMachineJob(m.id, 'start');
                            logAudit('Makineler', 'İş Başlatıldı', m.title);
                            notify(`${m.title}: aktif iş başlatıldı.`);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[11px] font-bold cursor-pointer"
                        >
                          <Play className="w-3 h-3" />
                          <span>Başlat</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await advanceMachineJob(m.id, 'pause');
                            logAudit('Makineler', 'İş Bekletildi', m.title);
                            notify(`${m.title}: iş beklemeye alındı.`);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-[11px] font-bold cursor-pointer"
                        >
                          <Pause className="w-3 h-3" />
                          <span>Beklet</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await advanceMachineJob(m.id, 'complete_next');
                            logAudit('Makineler', 'Sıradaki İşe Geçildi', m.title);
                            notify(`${m.title}: aktif iş tamamlandı.`);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary/12 text-primary border border-primary/30 text-[11px] font-bold cursor-pointer ml-auto"
                        >
                          <SkipForward className="w-3 h-3" />
                          <span>Tamamla &amp; Sıradaki</span>
                        </button>
                      </div>
                    )}

                    <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-2">
                      <select
                        value={m.status || 'active'}
                        onChange={async (e) => {
                          const next = e.target.value as NonNullable<MachineItem['status']>;
                          await updateMachineStatus(m, next);
                          logAudit('Makineler', 'Durum Değişti', `${m.title} → ${next}`);
                          notify(`${m.title} durumu güncellendi.`);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs cursor-pointer"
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
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary text-xs font-semibold cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Düzenle</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteMachine(m.id);
                            logAudit('Makineler', 'Silindi', m.title);
                            notify(`${m.title} parkurdan kaldırıldı.`);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-error text-xs text-error cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Sil</span>
                        </button>
                      </div>
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB: QUOTES (WITH 1-CLICK CONVERT TO ORDER + WHATSAPP) */}
          {activeTab === 'quotes' && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    Teklif &amp; Fiyat Hesaplama Talepleri
                  </h2>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Talepleri onaylayın, WhatsApp ile hızlı yanıtlayın veya tek tıkla üretim siparişine dönüştürün.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-8 relative">
                  <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={quoteSearch}
                    onChange={(e) => setQuoteSearch(e.target.value)}
                    placeholder="Teklif kodu, firma, telefon veya teknoloji ara..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                  />
                </div>
                <select
                  value={quoteStatusFilter}
                  onChange={(e) => setQuoteStatusFilter(e.target.value)}
                  className="md:col-span-4 px-3.5 py-2.5 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium"
                >
                  <option value="all">Tüm Teklifler</option>
                  <option value="new">Yeni</option>
                  <option value="reviewed">İncelendi</option>
                  <option value="approved">Onaylandı</option>
                  <option value="rejected">Reddedildi</option>
                </select>
              </div>

              {filteredQuotes.length === 0 ? (
                <div className="rounded-2xl p-10 text-center bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Bu filtreye uygun teklif talebi bulunmuyor.
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {filteredQuotes.map((q) => {
                    const waDigits = q.phone.replace(/\D/g, '').replace(/^0/, '90');
                    return (
                      <div
                        key={q.id}
                        className="rounded-2xl p-5 bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="flex flex-col gap-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono font-bold text-primary">{q.code}</span>
                            <span className="font-bold text-brand-navy dark:text-white">{q.firmName}</span>
                            <span className="font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              · {q.phone}
                            </span>
                          </div>
                          <p className="text-sm text-light-on-surface dark:text-dark-on-surface">
                            {q.technology} — {q.summary}
                          </p>
                          {q.note && (
                            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              Not: {q.note}
                            </p>
                          )}
                          <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {q.createdAt} · Tutar: {formatTRY(q.total)}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {q.status !== 'approved' && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleConvertQuoteToOrder(q)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-industrial-orange-hover cursor-pointer disabled:opacity-50"
                            >
                              <Truck className="w-3.5 h-3.5" />
                              <span>Siparişe Çevir</span>
                            </button>
                          )}
                          {waDigits.length >= 10 && (
                            <a
                              href={`https://wa.me/${waDigits}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#25D366]/15 text-[#15803D] dark:text-[#4ADE80] text-xs font-semibold hover:bg-[#25D366] hover:text-white transition-colors"
                            >
                              WhatsApp
                            </a>
                          )}
                          <select
                            value={q.status || 'new'}
                            onChange={async (e) => {
                              const next = e.target.value as NonNullable<QuoteRecord['status']>;
                              await updateQuoteStatus(q.id, next);
                              logAudit('Teklifler', 'Durum Değişti', `${q.code} → ${next}`);
                              notify(`${q.code} teklif durumu güncellendi.`);
                            }}
                            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs cursor-pointer"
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
                              logAudit('Teklifler', 'Silindi', q.code);
                              notify(`${q.code} silindi.`);
                            }}
                            className="p-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-error text-error cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB: USERS & B2B DEALERS */}
          {activeTab === 'users' && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    Kullanıcılar &amp; B2B Bayi Yetkilendirme
                  </h2>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Bayilik başvurularını onaylayın, iskonto oranlarını ve kullanıcı rollerini yönetin.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    triggerCsvDownload(
                      'trabzon-baski-kullanicilar.csv',
                      buildCsvContent(
                        ['Ad', 'E-posta', 'Firma', 'Rol', 'B2B Durum', 'İskonto'],
                        allUsers.map((u) => [u.displayName, u.email, u.companyName || '', u.role, u.b2bStatus, u.discountRate])
                      )
                    );
                    notify('Kullanıcı listesi CSV indirildi.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-xs font-semibold hover:border-primary cursor-pointer"
                >
                  <Download className="w-4 h-4 text-primary" />
                  <span>CSV İndir</span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="İsim, e-posta veya firma ara..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                  />
                </div>
                <div className="inline-flex flex-wrap rounded-xl p-1 bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant gap-1">
                  {(
                    [
                      { id: 'all', label: 'Tümü' },
                      { id: 'pending', label: `Bekleyen (${pendingB2BCount})` },
                      { id: 'b2b', label: 'Bayiler' },
                      { id: 'staff', label: 'Personel' },
                      { id: 'customer', label: 'Müşteri' },
                      { id: 'admin', label: 'Yönetici' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setUserRoleFilter(f.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                        userRoleFilter === f.id
                          ? 'bg-brand-navy text-white dark:bg-primary'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        <th className="py-3 px-4">Kullanıcı / Firma</th>
                        <th className="py-3 px-4">Rol &amp; Personel Görevi</th>
                        <th className="py-3 px-4">B2B Durum</th>
                        <th className="py-3 px-4">İskonto (%)</th>
                        <th className="py-3 px-4 text-right">Hızlı Onay</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60 text-xs">
                      {filteredUsers.map((u) => (
                        <tr key={u.uid}>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-brand-navy dark:text-white">
                              {u.displayName}
                            </p>
                            <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {u.email} {u.companyName ? `· ${u.companyName}` : ''}
                            </p>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <select
                                value={u.role}
                                onChange={async (e) => {
                                  const nextRole = e.target.value as PortalRole;
                                  await updateUserAdmin(u.uid, {
                                    role: nextRole,
                                    ...(nextRole === 'staff' && u.staffActive === undefined
                                      ? { staffActive: true, staffTitle: u.staffTitle || 'Üretim Operatörü' }
                                      : {}),
                                  });
                                  logAudit('Kullanıcılar', 'Rol Güncellendi', `${u.displayName} → ${nextRole}`);
                                  notify(`${u.displayName} rolü güncellendi.`);
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs cursor-pointer"
                              >
                                <option value="customer">Müşteri</option>
                                <option value="b2b">B2B Bayi</option>
                                <option value="staff">Personel</option>
                                <option value="admin">Yönetici</option>
                              </select>
                              {u.role === 'staff' && (
                                <>
                                  <input
                                    type="text"
                                    defaultValue={u.staffTitle || ''}
                                    placeholder="Ünvan (ör: UV Operatörü)"
                                    onBlur={async (e) => {
                                      const val = e.target.value.trim();
                                      if (val !== (u.staffTitle || '')) {
                                        await updateUserAdmin(u.uid, { staffTitle: val });
                                        notify(`${u.displayName} ünvanı kaydedildi.`);
                                      }
                                    }}
                                    className="w-36 px-2 py-1 rounded-lg bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-[11px]"
                                  />
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const nextActive = u.staffActive === false;
                                      await updateUserAdmin(u.uid, { staffActive: nextActive });
                                      notify(
                                        `${u.displayName}: ${nextActive ? 'Aktif personel' : 'Pasif yapıldı'}`
                                      );
                                    }}
                                    className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                                      u.staffActive === false
                                        ? 'border-red-500/35 text-red-500 bg-red-500/10'
                                        : 'border-emerald-500/35 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                                    }`}
                                  >
                                    {u.staffActive === false ? 'Pasif' : 'Aktif'}
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={u.b2bStatus}
                              onChange={async (e) => {
                                const nextSt = e.target.value as typeof u.b2bStatus;
                                await updateUserAdmin(u.uid, { b2bStatus: nextSt });
                                logAudit('Kullanıcılar', 'B2B Durum', `${u.displayName} → ${nextSt}`);
                                notify(`${u.displayName} B2B durumu güncellendi.`);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs cursor-pointer"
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
                                  logAudit('Kullanıcılar', 'İskonto', `${u.displayName} → %${rate}`);
                                  notify(`${u.displayName} iskontosu %${rate} olarak güncellendi.`);
                                }
                              }}
                              className="w-20 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs"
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
                                  logAudit('Kullanıcılar', 'B2B Onaylandı', u.displayName);
                                  notify(`${u.displayName} B2B bayi olarak onaylandı.`);
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-success/15 border border-success/40 text-success hover:bg-success hover:text-white text-xs font-semibold cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Onayla</span>
                              </button>
                            ) : (
                              <span className="font-semibold text-success">Aktif Bayi</span>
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

          {/* TAB: SITE & STORE SETTINGS */}
          {activeTab === 'settings' && (
            <AdminSiteSettingsTab
              settings={siteSettings}
              onSave={async (next) => {
                await updateSiteSettings(next);
                logAudit('Ayarlar', 'Site Ayarları Güncellendi', next.brandName || 'Genel');
              }}
              notify={(msg, isErr) => notify(msg, isErr ? 'err' : 'ok')}
            />
          )}

          {/* TAB: SYSTEM TOOLS, BACKUP & AUDIT LOG */}
          {activeTab === 'tools' && (
            <AdminSystemToolsView
              products={catalogProducts}
              categories={storeCategories}
              coupons={coupons}
              machines={machines}
              orders={orderList}
              quotes={quotes}
              users={allUsers}
              settings={siteSettings}
              auditLog={auditLog}
              onClearAudit={() => {
                setAuditLog([]);
                try {
                  localStorage.removeItem(AUDIT_STORAGE_KEY);
                } catch {
                  // Ignore
                }
                notify('Oturum denetim günlüğü temizlendi.');
              }}
              onSyncSeed={handleSeed}
              busy={busy}
              notify={notify}
            />
          )}
        </div>
      </div>

      {/* CTRL+K COMMAND PALETTE */}
      <AdminCommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        modules={modules.map((m) => ({
          id: m.id,
          label: m.label,
          description: m.description,
          group: m.group,
        }))}
        products={catalogProducts}
        orders={orderList}
        onSelectModule={(id) => setActiveTab(id as AdminTab)}
        onNewProduct={() => {
          setIsNewProduct(true);
          setEditingProduct({ ...EMPTY_PRODUCT });
        }}
        onNewOrder={() => setShowNewOrderModal(true)}
        onOpenStore={() => navigate('store')}
      />

      {/* PRINTABLE WORK ORDER MODAL */}
      <AdminOrderPrintModal
        order={printOrder}
        settings={siteSettings}
        onClose={() => setPrintOrder(null)}
      />

      {/* PRODUCT ADD/EDIT MODAL */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingProduct(null);
          }}
        >
          <form
            onSubmit={handleSaveProduct}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
              <h3 className="font-headline text-title-lg text-brand-navy dark:text-white">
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="md:col-span-2">
                <label className="block font-semibold mb-1">Ürün Adı *</label>
                <input
                  required
                  type="text"
                  value={editingProduct.title}
                  onChange={(e) =>
                    setEditingProduct((prev) => (prev ? { ...prev, title: e.target.value } : prev))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-semibold mb-1">Kısa Açıklama *</label>
                <input
                  required
                  type="text"
                  value={editingProduct.subtitle}
                  onChange={(e) =>
                    setEditingProduct((prev) =>
                      prev ? { ...prev, subtitle: e.target.value } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Kategori</label>
                <select
                  value={editingProduct.category}
                  onChange={(e) =>
                    setEditingProduct((prev) =>
                      prev ? { ...prev, category: e.target.value } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
                >
                  {(storeCategories.length > 0
                    ? storeCategories.map((c) => ({ id: c.slug, title: c.name }))
                    : CATEGORIES
                  ).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Baskı Tekniği</label>
                <input
                  required
                  type="text"
                  value={editingProduct.tech}
                  onChange={(e) =>
                    setEditingProduct((prev) => (prev ? { ...prev, tech: e.target.value } : prev))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Perakende Fiyat (₺)</label>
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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">B2B Bayi Fiyatı (₺)</label>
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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Birim</label>
                <input
                  required
                  type="text"
                  value={editingProduct.unit}
                  onChange={(e) =>
                    setEditingProduct((prev) => (prev ? { ...prev, unit: e.target.value } : prev))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Stok Durumu</label>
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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
                >
                  <option value="in_stock">Stokta</option>
                  <option value="low_stock">Kritik Stok</option>
                  <option value="out_of_stock">Tükendi</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">SKU / Stok Kodu</label>
                <input
                  type="text"
                  value={editingProduct.sku || ''}
                  onChange={(e) =>
                    setEditingProduct((prev) => (prev ? { ...prev, sku: e.target.value } : prev))
                  }
                  placeholder="TBM-KUP-001"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Stok Adedi</label>
                <input
                  type="number"
                  min={0}
                  value={editingProduct.stockQty ?? 50}
                  onChange={(e) =>
                    setEditingProduct((prev) =>
                      prev ? { ...prev, stockQty: Number(e.target.value) || 0 } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">İndirim Öncesi Fiyat (₺)</label>
                <input
                  type="number"
                  min={0}
                  value={editingProduct.compareAtPrice || ''}
                  onChange={(e) =>
                    setEditingProduct((prev) =>
                      prev
                        ? {
                            ...prev,
                            compareAtPrice: e.target.value ? Number(e.target.value) : undefined,
                          }
                        : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Yönlendirme</label>
                <select
                  value={editingProduct.targetPage}
                  onChange={(e) =>
                    setEditingProduct((prev) =>
                      prev ? { ...prev, targetPage: e.target.value as PageId } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
                >
                  <option value="store">Online Mağaza</option>
                  <option value="calculator">Fiyat Hesaplama</option>
                  <option value="contact">İletişim</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block font-semibold mb-1">Görsel Seçimi</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    value={
                      IMAGE_PRESETS.some((pr) => pr.url === editingProduct.image)
                        ? editingProduct.image
                        : ''
                    }
                    onChange={(e) => {
                      if (e.target.value) {
                        setEditingProduct((prev) =>
                          prev ? { ...prev, image: e.target.value } : prev
                        );
                      }
                    }}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
                  >
                    <option value="">Özel URL...</option>
                    {IMAGE_PRESETS.map((preset) => (
                      <option key={preset.label} value={preset.url}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={editingProduct.image}
                    onChange={(e) =>
                      setEditingProduct((prev) => (prev ? { ...prev, image: e.target.value } : prev))
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-industrial-orange-hover cursor-pointer"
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
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingMachine(null);
          }}
        >
          <form
            onSubmit={handleSaveMachine}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
              <h3 className="font-headline text-title-lg text-brand-navy dark:text-white">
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="md:col-span-2">
                <label className="block font-semibold mb-1">Makine Adı *</label>
                <input
                  required
                  type="text"
                  value={editingMachine.title}
                  onChange={(e) =>
                    setEditingMachine((prev) => (prev ? { ...prev, title: e.target.value } : prev))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-semibold mb-1">Teknik Açıklama *</label>
                <textarea
                  required
                  rows={2}
                  value={editingMachine.description}
                  onChange={(e) =>
                    setEditingMachine((prev) =>
                      prev ? { ...prev, description: e.target.value } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Kategori</label>
                <select
                  value={editingMachine.category}
                  onChange={(e) =>
                    setEditingMachine((prev) =>
                      prev ? { ...prev, category: e.target.value as MachineItem['category'] } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
                >
                  <option value="uv">UV Baskı</option>
                  <option value="laser">Lazer &amp; CNC</option>
                  <option value="textile">Tekstil &amp; DTF</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Hat Durumu</label>
                <select
                  value={editingMachine.status || 'active'}
                  onChange={(e) =>
                    setEditingMachine((prev) =>
                      prev
                        ? { ...prev, status: e.target.value as NonNullable<MachineItem['status']> }
                        : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
                >
                  <option value="active">Aktif Hat</option>
                  <option value="maintenance">Bakımda</option>
                  <option value="offline">Devre Dışı</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Özellik 1 Etiket</label>
                <input
                  required
                  type="text"
                  value={editingMachine.spec1Label}
                  onChange={(e) =>
                    setEditingMachine((prev) =>
                      prev ? { ...prev, spec1Label: e.target.value } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Özellik 1 Değer</label>
                <input
                  required
                  type="text"
                  value={editingMachine.spec1Value}
                  onChange={(e) =>
                    setEditingMachine((prev) =>
                      prev ? { ...prev, spec1Value: e.target.value } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Özellik 2 Etiket</label>
                <input
                  required
                  type="text"
                  value={editingMachine.spec2Label}
                  onChange={(e) =>
                    setEditingMachine((prev) =>
                      prev ? { ...prev, spec2Label: e.target.value } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Özellik 2 Değer</label>
                <input
                  required
                  type="text"
                  value={editingMachine.spec2Value}
                  onChange={(e) =>
                    setEditingMachine((prev) =>
                      prev ? { ...prev, spec2Value: e.target.value } : prev
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-mono"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-semibold mb-1">Makine Görseli</label>
                <select
                  value={editingMachine.image || IMAGES.heroRealFlatbed}
                  onChange={(e) =>
                    setEditingMachine((prev) => (prev ? { ...prev, image: e.target.value } : prev))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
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
                className="px-4 py-2 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-industrial-orange-hover cursor-pointer"
              >
                Kaydet
              </button>
            </div>
          </form>
        </div>
      )}

      {/* NEW ORDER MODAL (4-Section Industrial Panel) */}
      <NewOrderModal
        open={showNewOrderModal}
        defaultMachineId={newOrderDefaultMachineId}
        onClose={() => {
          setShowNewOrderModal(false);
          setNewOrderDefaultMachineId(undefined);
        }}
        onCreated={(created) => {
          logAudit(
            'Siparişler',
            'Yeni Sipariş',
            `${created.code} · ${created.assignedMachineName || 'Atanmadı'} · ${created.assignedStaffName || ''}`
          );
          notify(
            `${created.code} oluşturuldu ve ${created.assignedMachineName || 'makine'} kuyruğuna gönderildi.`
          );
        }}
      />

      {/* EDIT ORDER NOTE MODAL */}
      {editingOrderNote && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingOrderNote(null);
          }}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await updateOrderAdmin(editingOrderNote.order, {
                estimate: editingOrderNote.estimate,
                trackingNumber: editingOrderNote.trackingNumber,
                notes: editingOrderNote.notes,
              });
              logAudit('Siparişler', 'Not Güncellendi', editingOrderNote.order.code);
              setEditingOrderNote(null);
              notify(`${editingOrderNote.order.code} teslim bilgisi güncellendi.`);
            }}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4 text-xs"
          >
            <h3 className="font-headline text-title-lg text-brand-navy dark:text-white">
              {editingOrderNote.order.code} Teslimat &amp; Not
            </h3>
            <div>
              <label className="block font-semibold mb-1">Tahmini Teslim</label>
              <input
                type="text"
                value={editingOrderNote.estimate}
                onChange={(e) =>
                  setEditingOrderNote((prev) =>
                    prev ? { ...prev, estimate: e.target.value } : prev
                  )
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Kargo Takip Numarası</label>
              <input
                type="text"
                value={editingOrderNote.trackingNumber}
                placeholder="Örn: YK-61489201"
                onChange={(e) =>
                  setEditingOrderNote((prev) =>
                    prev ? { ...prev, trackingNumber: e.target.value } : prev
                  )
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Üretim Notu</label>
              <textarea
                rows={3}
                value={editingOrderNote.notes}
                onChange={(e) =>
                  setEditingOrderNote((prev) => (prev ? { ...prev, notes: e.target.value } : prev))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingOrderNote(null)}
                className="px-4 py-2 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant font-semibold cursor-pointer"
              >
                Kapat
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-primary text-on-primary font-semibold cursor-pointer"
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
