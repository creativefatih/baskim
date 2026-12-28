import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import {
  CartItem,
  CatalogProductRecord,
  DEFAULT_CART,
  DEFAULT_CATALOG_PRODUCTS,
  DEFAULT_SITE_SETTINGS,
  IMAGES,
  INITIAL_ORDERS,
  MACHINES,
  MachineItem,
  OrderRecord,
  PageId,
  PortalRole,
  QuoteRecord,
  SiteSettingsRecord,
  UserProfileRecord,
} from '../data/siteData';
import {
  DEFAULT_COUPONS,
  DEFAULT_REVIEWS,
  DEFAULT_STORE_CATEGORIES,
  PRODUCT_ENRICHMENT,
  StoreCategoryRecord,
  StoreReviewRecord,
} from '../data/storeData';
import {
  computeCartTotals,
  normalizeCouponCode,
  PaymentMethodId,
  ShippingConfig,
  ShippingMethodId,
  StoreCouponRecord,
  validateAndApplyCoupon,
} from '../utils/ecommerce';
import {
  buildJobSummary,
  computeMachineQueueState,
  formatDueDateTR,
  maskCustomerName,
} from '../utils/productionWorkflow';
import { OrderAttachmentMeta } from '../data/siteData';

const CART_KEY = 'ydb-cart-v1';
const THEME_KEY = 'ydb-theme-v2';
const FAV_KEY = 'ydb-favorites-v1';
const QUOTES_KEY = 'ydb-quotes-v1';
const ORDERS_KEY = 'ydb-orders-v1';
const RECENT_KEY = 'ydb-recent-v1';
const LOCAL_REVIEWS_KEY = 'ydb-reviews-local-v1';

const MACHINE_IMAGE_FALLBACKS: Record<string, string> = {
  'm-flatbed': IMAGES.heroRealFlatbed,
  'm-roll-uv': IMAGES.heroRealUvPress,
  'm-cnc-laser': IMAGES.heroRealLaser,
  'm-fiber-laser': IMAGES.catPromo,
  'm-dtf': IMAGES.catTextile,
  'm-sublimation': IMAGES.catGifts,
  'm-lamination': IMAGES.catDigital,
  'm-router': IMAGES.catSignage,
};

function sanitizeDocId(raw: string, prefix = 'id'): string {
  const cleaned = raw
    .trim()
    .replace(/^#/, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned.length > 0 ? cleaned : `${prefix}-${Date.now()}`;
}

function formatTimestamp(ts: unknown): string {
  if (ts instanceof Timestamp) {
    return ts.toDate().toLocaleDateString('tr-TR');
  }
  if (typeof ts === 'string' && ts.trim()) {
    return ts;
  }
  return new Date().toLocaleDateString('tr-TR');
}

const LEGACY_PRODUCT_IMAGE_FRAGMENTS: string[] = [
  'sublimation_mug_press',
  'dtf_textile_print',
  'banner_vinyl_print',
  'fiber_laser_marking',
  'laser_cutting_acrylic',
  'lamination_roll_unit',
  'hero_uv_press',
  'hero_flatbed_laser',
  'hero_laser_workshop',
  'hero_creative_cmyk',
  'hero_creative_flatbed',
  'hero_creative_laser',
  'hero_creative_custom360',
];

const REAL_PRODUCT_IMAGE_BY_ID: Record<string, string> = {
  'p-magic-mug': IMAGES.prodMagicMug,
  'p-steel-thermos': IMAGES.prodSteelThermos,
  'p-dtf-hoodie': IMAGES.prodOversizeHoodie,
  'p-dtf-tee': IMAGES.prodCottonTshirt,
  'p-plexiglass-sign': IMAGES.prodLedSignage,
  'p-vinyl-banner': IMAGES.prodVinylBanner,
  'p-walnut-plaque': IMAGES.catTrabzon,
  'p-acrylic-display': IMAGES.prodAcrylicQrStand,
  'p-graduation-set': IMAGES.catSchool,
  'p-lamination-foil': IMAGES.prodLaminationFoil,
  'p-corp-kit': IMAGES.prodCorpWelcomeKit,
  'p-canvas-wall': IMAGES.prodUvWallArt,
};

function isLegacyProductImage(url: string | undefined): boolean {
  if (!url || !url.trim()) return true;
  const lower = url.toLowerCase();
  return LEGACY_PRODUCT_IMAGE_FRAGMENTS.some((frag) => lower.includes(frag));
}

function enrichProduct(prod: CatalogProductRecord): CatalogProductRecord {
  const realImg = REAL_PRODUCT_IMAGE_BY_ID[prod.id];
  const resolvedImage = realImg && isLegacyProductImage(prod.image) ? realImg : prod.image;
  const resolvedGallery = Array.isArray(prod.gallery)
    ? prod.gallery.map((g) => (realImg && isLegacyProductImage(g) ? realImg : g)).filter(Boolean)
    : prod.gallery;
  const e = PRODUCT_ENRICHMENT[prod.id];
  if (!e) {
    return resolvedImage !== prod.image || resolvedGallery !== prod.gallery
      ? { ...prod, image: resolvedImage, gallery: resolvedGallery }
      : prod;
  }
  return {
    ...prod,
    image: resolvedImage,
    gallery: resolvedGallery,
    sku: prod.sku || e.sku,
    compareAtPrice: prod.compareAtPrice ?? e.compareAtPrice,
    stockQty: prod.stockQty ?? e.stockQty,
    rating: prod.rating ?? e.rating,
    reviewCount: prod.reviewCount ?? e.reviewCount,
    featured: prod.featured ?? e.featured,
    bestSeller: prod.bestSeller ?? e.bestSeller,
    tags: prod.tags && prod.tags.length > 0 ? prod.tags : e.tags,
    description: prod.description || e.description,
    variants: prod.variants && prod.variants.length > 0 ? prod.variants : e.variants,
    sortOrder: prod.sortOrder ?? e.sortOrder,
  };
}

export interface CheckoutDetailsInput {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  shippingCity: string;
  shippingAddress: string;
  shippingMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
  invoiceType: 'individual' | 'corporate';
  taxOffice?: string;
  taxNumber?: string;
  notes?: string;
}

export interface AppContextValue {
  page: PageId;
  navigate: (nextPage: PageId, anchorId?: string, preselectCalcId?: string) => void;
  preselectedCalcId: string | null;
  clearPreselectedCalcId: () => void;
  isDark: boolean;
  toggleTheme: () => void;
  cart: CartItem[];
  addToCart: (
    title: string,
    subtitle: string,
    price: number,
    options?: { productId?: string; variantLabel?: string; image?: string; qty?: number; openDrawer?: boolean }
  ) => void;
  removeFromCart: (id: string) => void;
  updateCartQty: (id: string, delta: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  checkoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  favoritesOpen: boolean;
  setFavoritesOpen: (open: boolean) => void;
  compareIds: string[];
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;
  recentlyViewedIds: string[];
  markProductViewed: (productId: string) => void;

  // Storefront Coupon & Shipping
  appliedCoupon: StoreCouponRecord | null;
  applyCouponCode: (rawCode: string) => Promise<{ valid: boolean; message: string }>;
  removeCoupon: () => void;
  shippingConfig: ShippingConfig;

  // Auth & 3-Role Portal
  authReady: boolean;
  firebaseUser: User | null;
  userProfile: UserProfileRecord | null;
  portalMode: PortalRole;
  setPortalMode: (mode: PortalRole) => void;
  authLoading: boolean;
  authError: string | null;
  signInWithGoogle: (mode: PortalRole) => Promise<void>;
  signOutUser: () => Promise<void>;
  isAdmin: boolean;
  isStaff: boolean;
  isApprovedB2B: boolean;

  // Live CMS Data
  catalogProducts: CatalogProductRecord[];
  productsFromCloud: boolean;
  storeCategories: StoreCategoryRecord[];
  coupons: StoreCouponRecord[];
  reviews: StoreReviewRecord[];
  machines: MachineItem[];
  machinesFromCloud: boolean;
  siteSettings: SiteSettingsRecord;
  orders: Record<string, OrderRecord>;
  quotes: QuoteRecord[];
  allUsers: UserProfileRecord[];

  // Storefront & Customer Actions
  createOrderFromCart: (details?: CheckoutDetailsInput) => OrderRecord;
  saveQuote: (quote: Omit<QuoteRecord, 'id' | 'code' | 'createdAt'>) => QuoteRecord;
  submitProductReview: (input: {
    productId: string;
    authorName: string;
    rating: number;
    comment: string;
  }) => Promise<{ ok: boolean; message: string }>;
  updateUserProfileSelf: (updates: {
    displayName: string;
    phone?: string;
    companyName?: string;
  }) => Promise<void>;
  requestB2BUpgrade: (companyName: string, phone: string) => Promise<void>;
  updateOrderNoteSelf: (orderDocId: string, notes: string) => Promise<void>;

  // Admin Console CRUD Actions
  upsertProduct: (product: CatalogProductRecord) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  toggleProductActive: (product: CatalogProductRecord) => Promise<void>;
  updateProductStock: (
    product: CatalogProductRecord,
    stockStatus: CatalogProductRecord['stockStatus']
  ) => Promise<void>;
  upsertCategory: (category: StoreCategoryRecord) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  upsertCoupon: (coupon: StoreCouponRecord) => Promise<void>;
  deleteCoupon: (couponId: string) => Promise<void>;
  approveReview: (reviewId: string, approved: boolean) => Promise<void>;
  deleteReview: (reviewId: string) => Promise<void>;
  upsertMachine: (machine: MachineItem) => Promise<void>;
  deleteMachine: (machineId: string) => Promise<void>;
  updateMachineStatus: (
    machine: MachineItem,
    status: NonNullable<MachineItem['status']>
  ) => Promise<void>;
  createAdminOrder: (input: {
    code?: string;
    customerName: string;
    channel: 'customer' | 'b2b';
    title: string;
    estimate: string;
    stage: number;
    total: number;
    status: NonNullable<OrderRecord['status']>;
    trackingNumber?: string;
    notes?: string;
  }) => Promise<void>;
  createWorkflowOrder: (input: {
    code?: string;
    productType: string;
    title: string;
    quantity: number;
    priority: 'normal' | 'high' | 'urgent';
    dueDate: string;
    notes?: string;
    attachmentsMeta?: OrderAttachmentMeta[];
    customerName: string;
    customerPhone?: string;
    customerEmail?: string;
    channel: 'customer' | 'b2b';
    total?: number;
    assignedStaffUid?: string;
    assignedStaffName?: string;
    assignedMachineId?: string;
    assignedMachineName?: string;
  }) => Promise<OrderRecord | null>;
  advanceMachineJob: (
    machineId: string,
    action: 'start' | 'pause' | 'complete_next'
  ) => Promise<void>;
  updateOrderAdmin: (
    order: OrderRecord,
    patch: Partial<
      Pick<
        OrderRecord,
        | 'stage'
        | 'status'
        | 'estimate'
        | 'notes'
        | 'total'
        | 'title'
        | 'trackingNumber'
        | 'priority'
        | 'dueDate'
        | 'productType'
        | 'quantity'
        | 'assignedStaffUid'
        | 'assignedStaffName'
        | 'assignedMachineId'
        | 'assignedMachineName'
        | 'queueOrder'
      >
    >
  ) => Promise<void>;
  deleteOrderAdmin: (orderDocId: string) => Promise<void>;
  updateQuoteStatus: (
    quoteId: string,
    status: NonNullable<QuoteRecord['status']>
  ) => Promise<void>;
  deleteQuoteAdmin: (quoteId: string) => Promise<void>;
  updateUserAdmin: (
    targetUid: string,
    patch: Partial<
      Pick<
        UserProfileRecord,
        'role' | 'b2bStatus' | 'discountRate' | 'companyName' | 'phone' | 'staffTitle' | 'staffActive'
      >
    >
  ) => Promise<void>;
  updateSiteSettings: (settings: SiteSettingsRecord) => Promise<void>;
  seedInitialCmsData: () => Promise<{
    products: number;
    categories: number;
    coupons: number;
    machines: number;
    orders: number;
  }>;
}

const AppContext = createContext<AppContextValue | null>(null);

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or private-mode errors
  }
}

function buildProductPayload(product: CatalogProductRecord) {
  const cleanId = sanitizeDocId(product.id || product.title, 'prod');
  const payload: Record<string, unknown> = {
    id: cleanId,
    category: (product.category || 'hediyelik').trim().slice(0, 64),
    title: (product.title || 'Yeni Ürün').trim().slice(0, 140),
    subtitle: (product.subtitle || 'Endüstriyel dijital baskı ürünü').trim().slice(0, 360),
    price: Math.max(0, Math.min(1000000, Math.round(Number(product.price) || 0))),
    b2bPrice: Math.max(0, Math.min(1000000, Math.round(Number(product.b2bPrice) || 0))),
    unit: (product.unit || 'adet').trim().slice(0, 32),
    tech: (product.tech || 'UV Baskı').trim().slice(0, 80),
    image: (product.image || IMAGES.catGifts).trim().slice(0, 512),
    icon: product.icon || 'package',
    targetPage: product.targetPage || 'store',
    stockStatus: product.stockStatus || 'in_stock',
    active: Boolean(product.active),
    updatedAt: serverTimestamp(),
  };
  if (product.description && product.description.trim()) {
    payload.description = product.description.trim().slice(0, 1800);
  }
  if (product.sku && product.sku.trim()) {
    payload.sku = product.sku.trim().slice(0, 64);
  }
  if (product.compareAtPrice !== undefined && Number(product.compareAtPrice) > 0) {
    payload.compareAtPrice = Math.max(0, Math.min(2000000, Math.round(Number(product.compareAtPrice))));
  }
  if (product.stockQty !== undefined && Number.isFinite(Number(product.stockQty))) {
    payload.stockQty = Math.max(0, Math.min(1000000, Math.round(Number(product.stockQty))));
  }
  if (product.calcId && product.calcId.trim()) {
    payload.calcId = product.calcId.trim().slice(0, 64);
  }
  if (product.badge && product.badge.trim()) {
    payload.badge = product.badge.trim().slice(0, 48);
  }
  if (product.featured !== undefined) payload.featured = Boolean(product.featured);
  if (product.bestSeller !== undefined) payload.bestSeller = Boolean(product.bestSeller);
  if (Array.isArray(product.tags) && product.tags.length > 0) {
    payload.tags = product.tags.map((t) => String(t).trim().slice(0, 32)).filter(Boolean).slice(0, 16);
  }
  if (Array.isArray(product.variants) && product.variants.length > 0) {
    payload.variants = product.variants.slice(0, 20).map((v, idx) => ({
      id: sanitizeDocId(v.id || `v-${idx}`, 'v'),
      label: String(v.label || 'Standart').trim().slice(0, 64),
      priceDelta: Math.round(Number(v.priceDelta) || 0),
      stockQty: Math.max(0, Math.round(Number(v.stockQty) || 0)),
    }));
  }
  if (product.rating !== undefined && Number.isFinite(Number(product.rating))) {
    payload.rating = Math.max(0, Math.min(5, Number(product.rating)));
  }
  if (product.reviewCount !== undefined && Number.isFinite(Number(product.reviewCount))) {
    payload.reviewCount = Math.max(0, Math.min(100000, Math.round(Number(product.reviewCount))));
  }
  if (product.sortOrder !== undefined && Number.isFinite(Number(product.sortOrder))) {
    payload.sortOrder = Math.max(0, Math.min(9999, Math.round(Number(product.sortOrder))));
  }
  return { cleanId, payload };
}

function buildMachinePayload(machine: MachineItem) {
  const cleanId = sanitizeDocId(machine.id || machine.title, 'mach');
  const payload: Record<string, unknown> = {
    id: cleanId,
    title: (machine.title || 'Yeni Makine').trim().slice(0, 140),
    description: (machine.description || 'Endüstriyel üretim hattı').trim().slice(0, 400),
    category: machine.category || 'uv',
    spec1Label: (machine.spec1Label || 'Hız').trim().slice(0, 48),
    spec1Value: (machine.spec1Value || 'Standart').trim().slice(0, 64),
    spec2Label: (machine.spec2Label || 'Kapasite').trim().slice(0, 48),
    spec2Value: (machine.spec2Value || '7/24').trim().slice(0, 64),
    ctaLabel: (machine.ctaLabel || 'Bu Makineden Teklif Al').trim().slice(0, 64),
    targetPage: machine.targetPage || 'calculator',
    icon: machine.icon || 'layers',
    image: (machine.image || MACHINE_IMAGE_FALLBACKS[cleanId] || IMAGES.heroRealFlatbed)
      .trim()
      .slice(0, 512),
    status: machine.status || 'active',
    updatedAt: serverTimestamp(),
  };
  if (machine.calcId && machine.calcId.trim()) {
    payload.calcId = machine.calcId.trim().slice(0, 64);
  }
  if (machine.operationalStatus) {
    payload.operationalStatus = machine.operationalStatus;
  }
  if (machine.activeJob !== undefined) {
    payload.activeJob = machine.activeJob;
  }
  if (machine.nextJob !== undefined) {
    payload.nextJob = machine.nextJob;
  }
  if (typeof machine.queuedCount === 'number' && Number.isFinite(machine.queuedCount)) {
    payload.queuedCount = Math.max(0, Math.min(500, Math.round(machine.queuedCount)));
  }
  return { cleanId, payload };
}

function buildSiteSettingsPayload(settings: SiteSettingsRecord): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    brandName: (settings.brandName || 'Trabzon Baskı Merkezi').trim().slice(0, 100),
    tagline: (settings.tagline || '').trim().slice(0, 180),
    headerLogoUrl: (settings.headerLogoUrl || '').trim().slice(0, 512),
    footerLogoUrl: (settings.footerLogoUrl || '').trim().slice(0, 512),
    logoHeightPx: Math.max(40, Math.min(110, Math.round(Number(settings.logoHeightPx) || 68))),
    footerBio: (settings.footerBio || '').trim().slice(0, 500),
    copyrightText: (settings.copyrightText || '').trim().slice(0, 200),
    metaDescription: (settings.metaDescription || '').trim().slice(0, 320),
    announcement: settings.announcement.trim().slice(0, 220),
    showAnnouncement: Boolean(settings.showAnnouncement),
    address: settings.address.trim().slice(0, 240),
    phone: settings.phone.trim().slice(0, 40),
    mobile: settings.mobile.trim().slice(0, 40),
    whatsapp: settings.whatsapp.trim().slice(0, 40),
    email: settings.email.trim().slice(0, 140),
    workingHours: settings.workingHours.trim().slice(0, 100),
    b2bDefaultDiscount: Math.max(0, Math.min(50, Math.round(Number(settings.b2bDefaultDiscount) || 0))),
    storeOpen: settings.storeOpen !== false,
    storeBannerTitle: (settings.storeBannerTitle || '').trim().slice(0, 140),
    storeBannerSubtitle: (settings.storeBannerSubtitle || '').trim().slice(0, 320),
    freeShippingThreshold: Math.max(
      0,
      Math.min(1000000, Math.round(Number(settings.freeShippingThreshold ?? 1500)))
    ),
    standardShippingFee: Math.max(
      0,
      Math.min(10000, Math.round(Number(settings.standardShippingFee ?? 89)))
    ),
    expressShippingFee: Math.max(
      0,
      Math.min(10000, Math.round(Number(settings.expressShippingFee ?? 179)))
    ),
    codFee: Math.max(0, Math.min(10000, Math.round(Number(settings.codFee ?? 45)))),
    taxRate: Math.max(0, Math.min(40, Math.round(Number(settings.taxRate ?? 20)))),
    bankAccountName: (settings.bankAccountName || '').trim().slice(0, 140),
    bankIban: (settings.bankIban || '').trim().slice(0, 64),
    socialLinks: {
      instagram: (settings.socialLinks?.instagram || '').trim().slice(0, 200),
      facebook: (settings.socialLinks?.facebook || '').trim().slice(0, 200),
      youtube: (settings.socialLinks?.youtube || '').trim().slice(0, 200),
      linkedin: (settings.socialLinks?.linkedin || '').trim().slice(0, 200),
      x: (settings.socialLinks?.x || '').trim().slice(0, 200),
    },
    updatedAt: serverTimestamp(),
  };
  if (Array.isArray(settings.heroSlides) && settings.heroSlides.length > 0) {
    payload.heroSlides = settings.heroSlides.slice(0, 8).map((s) => ({
      src: String(s.src || IMAGES.heroRealCmykStudio).trim().slice(0, 512),
      alt: String(s.alt || '').trim().slice(0, 240),
      badge: String(s.badge || '').trim().slice(0, 100),
      headline: String(s.headline || '').trim().slice(0, 120),
      subtitle: String(s.subtitle || '').trim().slice(0, 280),
    }));
  }
  return payload;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [page, setPage] = useState<PageId>(() => {
    if (typeof window !== 'undefined' && window.location.hash.startsWith('#design=')) {
      return 'studio';
    }
    return 'home';
  });
  const [preselectedCalcId, setPreselectedCalcId] = useState<string | null>(null);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = safeRead<CartItem[]>(CART_KEY, DEFAULT_CART);
    if (!Array.isArray(saved)) return DEFAULT_CART;
    const merged: CartItem[] = [];
    for (const raw of saved) {
      if (!raw || !raw.title) continue;
      const normTitle = raw.title.trim().toLowerCase();
      const normVariant = (raw.variantLabel || '').trim().toLowerCase();
      const unitPrice = Math.round(Number(raw.price) || 0);
      const qty = Math.max(1, Math.round(Number(raw.qty) || 1));
      const idx = merged.findIndex(
        (m) =>
          ((raw.productId && m.productId && m.productId === raw.productId) ||
            m.title.trim().toLowerCase() === normTitle) &&
          (m.variantLabel || '').trim().toLowerCase() === normVariant &&
          m.price === unitPrice
      );
      if (idx >= 0) {
        merged[idx] = {
          ...merged[idx],
          qty: merged[idx].qty + qty,
          image: merged[idx].image || raw.image,
        };
      } else {
        merged.push({ ...raw, price: unitPrice, qty });
      }
    }
    return merged;
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = safeRead<string[]>(FAV_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => {
    const saved = safeRead<string[]>(RECENT_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });
  const [appliedCoupon, setAppliedCoupon] = useState<StoreCouponRecord | null>(null);

  const [localOrders, setLocalOrders] = useState<Record<string, OrderRecord>>(() => {
    const saved = safeRead<Record<string, OrderRecord>>(ORDERS_KEY, {});
    return { ...INITIAL_ORDERS, ...saved };
  });

  const [localQuotes, setLocalQuotes] = useState<QuoteRecord[]>(() => {
    const saved = safeRead<QuoteRecord[]>(QUOTES_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [localReviews, setLocalReviews] = useState<StoreReviewRecord[]>(() => {
    const saved = safeRead<StoreReviewRecord[]>(LOCAL_REVIEWS_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });

  // Cloud state
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileRecord | null>(null);
  const [portalMode, setPortalMode] = useState<PortalRole>('customer');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [cloudProducts, setCloudProducts] = useState<CatalogProductRecord[]>([]);
  const [cloudCategories, setCloudCategories] = useState<StoreCategoryRecord[]>([]);
  const [cloudCoupons, setCloudCoupons] = useState<StoreCouponRecord[]>([]);
  const [cloudReviews, setCloudReviews] = useState<StoreReviewRecord[]>([]);
  const [cloudMachines, setCloudMachines] = useState<MachineItem[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettingsRecord>(DEFAULT_SITE_SETTINGS);
  const [cloudOrders, setCloudOrders] = useState<Record<string, OrderRecord>>({});
  const [cloudQuotes, setCloudQuotes] = useState<QuoteRecord[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfileRecord[]>([]);

  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);

  const isAdmin = useMemo(() => {
    if (!firebaseUser || !firebaseUser.emailVerified) return false;
    return (
      firebaseUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() ||
      userProfile?.role === 'admin'
    );
  }, [firebaseUser, userProfile]);

  const isStaff = useMemo(() => {
    if (isAdmin) return true;
    if (!firebaseUser || !firebaseUser.emailVerified) return false;
    return userProfile?.role === 'staff' && userProfile?.staffActive !== false;
  }, [isAdmin, firebaseUser, userProfile]);

  const isApprovedB2B = useMemo(() => {
    return isAdmin || userProfile?.role === 'b2b' || userProfile?.b2bStatus === 'approved';
  }, [isAdmin, userProfile]);

  const catalogProducts = useMemo(() => {
    const base = cloudProducts.length > 0 ? cloudProducts : DEFAULT_CATALOG_PRODUCTS;
    return base.map(enrichProduct);
  }, [cloudProducts]);

  const storeCategories = useMemo(() => {
    const base = cloudCategories.length > 0 ? cloudCategories : DEFAULT_STORE_CATEGORIES;
    return [...base].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  }, [cloudCategories]);

  const coupons = useMemo(() => {
    return cloudCoupons.length > 0 ? cloudCoupons : DEFAULT_COUPONS;
  }, [cloudCoupons]);

  const reviews = useMemo(() => {
    const cloudSeen = new Set(cloudReviews.map((r) => r.id));
    const merged = [
      ...cloudReviews,
      ...localReviews.filter((r) => !cloudSeen.has(r.id)),
      ...(cloudReviews.length === 0 ? DEFAULT_REVIEWS : []),
    ];
    return merged;
  }, [cloudReviews, localReviews]);

  const machines = useMemo(() => {
    if (cloudMachines.length > 0) return cloudMachines;
    return MACHINES.map((m) => ({
      ...m,
      image: m.image || MACHINE_IMAGE_FALLBACKS[m.id] || IMAGES.heroRealFlatbed,
      status: m.status || 'active',
    }));
  }, [cloudMachines]);

  const orders = useMemo(() => {
    return { ...localOrders, ...cloudOrders };
  }, [localOrders, cloudOrders]);

  const quotes = useMemo(() => {
    if (!firebaseUser) return localQuotes;
    const seen = new Set(cloudQuotes.map((q) => q.code));
    const merged = [...cloudQuotes, ...localQuotes.filter((q) => !seen.has(q.code))];
    return merged;
  }, [firebaseUser, cloudQuotes, localQuotes]);

  const shippingConfig = useMemo<ShippingConfig>(
    () => ({
      freeShippingThreshold: Number(siteSettings.freeShippingThreshold ?? 1500),
      standardShippingFee: Number(siteSettings.standardShippingFee ?? 89),
      expressShippingFee: Number(siteSettings.expressShippingFee ?? 179),
      codFee: Number(siteSettings.codFee ?? 45),
      taxRate: Number(siteSettings.taxRate ?? 20),
    }),
    [siteSettings]
  );

  // Persist local preferences
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    safeWrite(CART_KEY, cart);
  }, [cart]);

  useEffect(() => {
    safeWrite(FAV_KEY, favorites);
  }, [favorites]);

  useEffect(() => {
    safeWrite(RECENT_KEY, recentlyViewedIds);
  }, [recentlyViewedIds]);

  useEffect(() => {
    safeWrite(QUOTES_KEY, localQuotes);
  }, [localQuotes]);

  useEffect(() => {
    safeWrite(ORDERS_KEY, localOrders);
  }, [localOrders]);

  useEffect(() => {
    safeWrite(LOCAL_REVIEWS_KEY, localReviews);
  }, [localReviews]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setCartOpen(false);
        setCheckoutOpen(false);
        setMobileMenuOpen(false);
        setFavoritesOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const profileBootstrapRef = useRef<Map<string, Promise<void>>>(new Map());

  const ensureUserProfileDoc = useCallback(async (user: User, preferredMode: PortalRole) => {
    const existingPromise = profileBootstrapRef.current.get(user.uid);
    if (existingPromise) return existingPromise;

    const task = (async () => {
      const userRef = doc(db, 'users', user.uid);
      try {
        const snap = await getDoc(userRef);
        if (snap.exists()) return;
        const safeEmail = (user.email || 'user@trabzonbaski.com').trim().slice(0, 180) || 'user@trabzonbaski.com';
        const fallbackName = safeEmail.includes('@') ? safeEmail.split('@')[0] : 'Kullanıcı';
        const safeDisplayName = (user.displayName || '').trim().slice(0, 120) || fallbackName.slice(0, 120) || 'Kullanıcı';
        const isBootstrapAdmin =
          user.emailVerified && safeEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase();
        const newProfile: Record<string, unknown> = {
          uid: user.uid,
          displayName: safeDisplayName,
          email: safeEmail,
          role: isBootstrapAdmin ? 'admin' : 'customer',
          b2bStatus: isBootstrapAdmin ? 'approved' : preferredMode === 'b2b' ? 'pending' : 'none',
          discountRate: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        try {
          await setDoc(userRef, newProfile);
        } catch (writeError) {
          const code =
            typeof writeError === 'object' && writeError !== null && 'code' in writeError
              ? String((writeError as { code?: unknown }).code)
              : '';
          if (code === 'permission-denied') {
            const checkSnap = await getDocFromServer(userRef).catch(() => null);
            if (checkSnap?.exists()) return;
          }
          throw writeError;
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
      } finally {
        profileBootstrapRef.current.delete(user.uid);
      }
    })();

    profileBootstrapRef.current.set(user.uid, task);
    return task;
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setUserProfile(null);
        setCloudOrders({});
        setCloudQuotes([]);
        setAllUsers([]);
        setCloudCoupons([]);
      } else if (user.emailVerified) {
        void ensureUserProfileDoc(user, 'customer').catch((err) => {
          console.error('Profile bootstrap skipped:', err);
        });
      }
    });
    return () => unsubscribe();
  }, [ensureUserProfileDoc]);

  // Public Firestore listeners: catalogProducts, storeCategories, machines, siteSettings/main
  useEffect(() => {
    const productsQ = query(collection(db, 'catalogProducts'), limit(150));
    const unsubProducts = onSnapshot(
      productsQ,
      (snap) => {
        const items: CatalogProductRecord[] = snap.docs.map((d) => {
          const data = d.data() as CatalogProductRecord;
          return { ...data, id: d.id };
        });
        setCloudProducts(items);
      },
      (err) => console.error('catalogProducts listener error:', err)
    );

    const catQ = query(collection(db, 'storeCategories'), limit(60));
    const unsubCategories = onSnapshot(
      catQ,
      (snap) => {
        const items: StoreCategoryRecord[] = snap.docs.map((d) => {
          const data = d.data() as StoreCategoryRecord;
          return { ...data, id: d.id };
        });
        setCloudCategories(items);
      },
      (err) => console.error('storeCategories listener error:', err)
    );

    const machinesQ = query(collection(db, 'machines'), limit(100));
    const unsubMachines = onSnapshot(
      machinesQ,
      (snap) => {
        const items: MachineItem[] = snap.docs.map((d) => {
          const data = d.data() as MachineItem;
          return { ...data, id: d.id };
        });
        setCloudMachines(items);
      },
      (err) => console.error('machines listener error:', err)
    );

    const settingsRef = doc(db, 'siteSettings', 'main');
    const unsubSettings = onSnapshot(
      settingsRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<SiteSettingsRecord>;
          setSiteSettings({
            ...DEFAULT_SITE_SETTINGS,
            ...data,
            socialLinks: {
              ...DEFAULT_SITE_SETTINGS.socialLinks,
              ...(data.socialLinks || {}),
            },
          });
        }
      },
      (err) => console.error('siteSettings listener error:', err)
    );

    return () => {
      unsubProducts();
      unsubCategories();
      unsubMachines();
      unsubSettings();
    };
  }, []);

  // Reviews listener: approved-only for public, all for admin
  useEffect(() => {
    const revQ = isAdmin
      ? query(collection(db, 'reviews'), limit(200))
      : query(collection(db, 'reviews'), where('approved', '==', true), limit(150));
    const unsub = onSnapshot(
      revQ,
      (snap) => {
        const list: StoreReviewRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            productId: String(data.productId || ''),
            ownerUid: data.ownerUid ? String(data.ownerUid) : undefined,
            authorName: String(data.authorName || 'Müşteri'),
            rating: Number(data.rating || 5),
            comment: String(data.comment || ''),
            approved: Boolean(data.approved),
            createdAt: formatTimestamp(data.createdAt),
          };
        });
        setCloudReviews(list);
      },
      (err) => console.error('reviews listener error:', err)
    );
    return () => unsub();
  }, [isAdmin]);

  // Auth-gated listener: current user's profile
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    const profileRef = doc(db, 'users', firebaseUser.uid);
    const unsub = onSnapshot(
      profileRef,
      (snap) => {
        if (snap.exists()) {
          setUserProfile(snap.data() as UserProfileRecord);
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`);
      }
    );
    return () => unsub();
  }, [authReady, firebaseUser]);

  // Auth-gated listeners: orders, quotes, staff/admin allUsers, admin-only coupons
  useEffect(() => {
    if (!authReady || !firebaseUser) return;

    const ordersQ = isStaff
      ? query(collection(db, 'orders'), limit(200))
      : query(collection(db, 'orders'), where('ownerUid', '==', firebaseUser.uid), limit(50));

    const unsubOrders = onSnapshot(
      ordersQ,
      (snap) => {
        const map: Record<string, OrderRecord> = {};
        snap.docs.forEach((d) => {
          const data = d.data() as OrderRecord;
          map[data.code] = { ...data, id: d.id };
        });
        setCloudOrders(map);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const quotesQ = isAdmin
      ? query(collection(db, 'quotes'), limit(150))
      : query(collection(db, 'quotes'), where('ownerUid', '==', firebaseUser.uid), limit(50));

    const unsubQuotes = onSnapshot(
      quotesQ,
      (snap) => {
        const list: QuoteRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            code: String(data.code || '#TKL'),
            ownerUid: data.ownerUid ? String(data.ownerUid) : undefined,
            firmName: String(data.firmName || ''),
            phone: String(data.phone || ''),
            note: String(data.note || ''),
            technology: String(data.technology || ''),
            summary: String(data.summary || ''),
            total: Number(data.total || 0),
            status: (data.status as QuoteRecord['status']) || 'new',
            createdAt: formatTimestamp(data.createdAt),
          };
        });
        setCloudQuotes(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'quotes')
    );

    let unsubUsers: (() => void) | null = null;
    let unsubCoupons: (() => void) | null = null;
    if (isStaff) {
      unsubUsers = onSnapshot(
        query(collection(db, 'users'), limit(150)),
        (snap) => {
          setAllUsers(snap.docs.map((d) => ({ ...(d.data() as UserProfileRecord), uid: d.id })));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'users')
      );
    } else {
      setAllUsers([]);
    }

    if (isAdmin) {
      unsubCoupons = onSnapshot(
        query(collection(db, 'coupons'), limit(100)),
        (snap) => {
          setCloudCoupons(snap.docs.map((d) => ({ ...(d.data() as StoreCouponRecord), id: d.id })));
        },
        (err) => console.error('coupons listener error:', err)
      );
    } else {
      setCloudCoupons([]);
    }

    return () => {
      unsubOrders();
      unsubQuotes();
      if (unsubUsers) unsubUsers();
      if (unsubCoupons) unsubCoupons();
    };
  }, [authReady, firebaseUser, isAdmin, isStaff]);

  // Auth actions
  const signInWithGoogle = useCallback(
    async (mode: PortalRole) => {
      setPortalMode(mode);
      setAuthError(null);
      setAuthLoading(true);
      try {
        const cred = await signInWithPopup(auth, googleProvider);
        if (cred.user) {
          await ensureUserProfileDoc(cred.user, mode);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Giriş yapılamadı.';
        if (!message.includes('popup-closed-by-user')) {
          setAuthError('Google ile giriş sırasında bir hata oluştu. Lütfen tekrar deneyin.');
        }
      } finally {
        setAuthLoading(false);
      }
    },
    [ensureUserProfileDoc]
  );

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Sign out error:', err);
    }
  }, []);

  // Navigation & UI actions
  const toggleTheme = useCallback(() => setIsDark((prev) => !prev), []);

  const navigate = useCallback(
    (nextPage: PageId, anchorId?: string, calcId?: string) => {
      setPage(nextPage);
      setMobileMenuOpen(false);
      setSearchOpen(false);
      setFavoritesOpen(false);
      if (calcId) setPreselectedCalcId(calcId);
      if (anchorId) {
        window.setTimeout(() => {
          const el = document.getElementById(anchorId);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          else window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  const clearPreselectedCalcId = useCallback(() => setPreselectedCalcId(null), []);

  const addToCart = useCallback(
    (
      title: string,
      subtitle: string,
      price: number,
      options?: { productId?: string; variantLabel?: string; image?: string; qty?: number; openDrawer?: boolean }
    ) => {
      const addQty = Math.max(1, Math.round(Number(options?.qty) || 1));
      const unitPrice = Math.round(Number(price) || 0);
      const variantLabel = options?.variantLabel?.trim() || undefined;
      const cleanTitle = title.trim();
      const normTitle = cleanTitle.toLowerCase();
      const normVariant = (variantLabel || '').toLowerCase();
      setCart((prev) => {
        const matchIdx = prev.findIndex(
          (item) =>
            ((options?.productId && item.productId && item.productId === options.productId) ||
              item.title.trim().toLowerCase() === normTitle) &&
            (item.variantLabel || '').trim().toLowerCase() === normVariant &&
            item.price === unitPrice
        );
        if (matchIdx >= 0) {
          const copy = [...prev];
          copy[matchIdx] = {
            ...copy[matchIdx],
            qty: copy[matchIdx].qty + addQty,
            image: copy[matchIdx].image || options?.image,
          };
          return copy;
        }
        const newItem: CartItem = {
          id: `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          productId: options?.productId,
          title: cleanTitle,
          subtitle,
          variantLabel,
          image: options?.image,
          price: unitPrice,
          qty: addQty,
        };
        return [newItem, ...prev];
      });
      if (options?.openDrawer !== false) {
        setCartOpen(true);
      }
    },
    []
  );

  const removeFromCart = useCallback((id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateCartQty = useCallback((id: string, delta: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id !== id ? item : { ...item, qty: Math.max(1, item.qty + delta) }
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const toggleCompare = useCallback((productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) return prev.filter((id) => id !== productId);
      if (prev.length >= 3) return [...prev.slice(1), productId];
      return [...prev, productId];
    });
  }, []);

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const markProductViewed = useCallback((productId: string) => {
    setRecentlyViewedIds((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 8));
  }, []);

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  // Coupon lookup via exact-ID getDoc (admin-free enumeration safe) + default fallback
  const applyCouponCode = useCallback(
    async (rawCode: string): Promise<{ valid: boolean; message: string }> => {
      const code = normalizeCouponCode(rawCode);
      if (!code || code.length < 3) {
        return { valid: false, message: 'Lütfen geçerli bir kupon kodu girin.' };
      }

      let found: StoreCouponRecord | null = null;
      try {
        const snap = await getDoc(doc(db, 'coupons', code));
        if (snap.exists()) {
          found = { ...(snap.data() as StoreCouponRecord), id: snap.id };
        }
      } catch {
        // Fallback to local defaults if rules not yet deployed or offline
      }

      if (!found) {
        found = DEFAULT_COUPONS.find((c) => c.code === code) || null;
      }

      const b2bPct = isApprovedB2B ? Number(userProfile?.discountRate ?? siteSettings.b2bDefaultDiscount ?? 0) : 0;
      const afterB2b = Math.max(0, cartTotal - Math.round((cartTotal * b2bPct) / 100));
      const check = validateAndApplyCoupon(found, afterB2b);
      if (check.valid && found) {
        setAppliedCoupon(found);
      }
      return { valid: check.valid, message: check.message };
    },
    [cartTotal, isApprovedB2B, userProfile?.discountRate, siteSettings.b2bDefaultDiscount]
  );

  const removeCoupon = useCallback(() => setAppliedCoupon(null), []);

  // Order creation (works offline/guest + syncs to Firestore when signed in)
  const createOrderFromCart = useCallback(
    (details?: CheckoutDetailsInput): OrderRecord => {
      const rand = Math.floor(1100 + Math.random() * 8800);
      const code = `#YDB-${rand}`;
      const docId = sanitizeDocId(code, 'order');
      const primaryTitle =
        cart.length > 0
          ? `${cart[0].title}${cart.length > 1 ? ` + ${cart.length - 1} kalem` : ''}`
          : 'Özel Üretim Siparişi';

      const b2bPct = isApprovedB2B
        ? Math.max(0, Math.min(50, Number(userProfile?.discountRate ?? 0)))
        : 0;
      const shipMethod: ShippingMethodId = details?.shippingMethod || 'standard';
      const payMethod: PaymentMethodId = details?.paymentMethod || 'card';

      const totals = computeCartTotals({
        items: cart.map((i) => ({ price: i.price, qty: i.qty })),
        b2bDiscountRate: b2bPct,
        coupon: appliedCoupon,
        shippingMethod: shipMethod,
        paymentMethod: payMethod,
        config: shippingConfig,
      });

      const itemsSummary = cart
        .map(
          (i) =>
            `${i.qty}× ${i.title}${i.variantLabel ? ` (${i.variantLabel})` : ''} - ${(
              i.price * i.qty
            ).toLocaleString('tr-TR')}₺`
        )
        .join(' | ')
        .slice(0, 1200);

      const channel: 'customer' | 'b2b' =
        portalMode === 'b2b' || isApprovedB2B || details?.invoiceType === 'corporate'
          ? 'b2b'
          : 'customer';

      const estimateLabel =
        shipMethod === 'pickup'
          ? 'Tesisten Teslim: Aynı Gün'
          : shipMethod === 'express'
            ? 'Ekspres Kargo: 1-2 İş Günü'
            : 'Tahmini Teslim: 2-3 İş Günü';

      const customerName = (
        details?.customerName ||
        userProfile?.companyName ||
        userProfile?.displayName ||
        firebaseUser?.displayName ||
        'Misafir Müşteri'
      )
        .trim()
        .slice(0, 120);

      const record: OrderRecord = {
        id: docId,
        code,
        ownerUid: firebaseUser?.uid,
        customerName,
        channel,
        title: primaryTitle.slice(0, 200),
        estimate: estimateLabel,
        stage: 1,
        subtotal: totals.subtotal,
        discountAmount: totals.b2bDiscountAmount + totals.couponDiscountAmount,
        couponCode: totals.couponDiscountAmount > 0 ? appliedCoupon?.code : undefined,
        shippingFee: totals.shippingFee + totals.codFee,
        taxAmount: totals.taxAmount,
        total: totals.grandTotal,
        shippingMethod: shipMethod,
        paymentMethod: payMethod,
        customerPhone: details?.customerPhone?.trim().slice(0, 32),
        customerEmail: details?.customerEmail?.trim().slice(0, 140),
        shippingAddress: details?.shippingAddress?.trim().slice(0, 360),
        shippingCity: details?.shippingCity?.trim().slice(0, 64),
        invoiceType: details?.invoiceType || 'individual',
        taxOffice: details?.taxOffice?.trim().slice(0, 100),
        taxNumber: details?.taxNumber?.trim().slice(0, 32),
        itemsSummary,
        items: cart.map((i) => ({
          title: i.title,
          subtitle: i.subtitle,
          variantLabel: i.variantLabel,
          qty: i.qty,
          unitPrice: i.price,
        })),
        status: 'open',
        notes: details?.notes?.trim().slice(0, 500),
        createdAtLabel: new Date().toLocaleDateString('tr-TR'),
      };

      setLocalOrders((prev) => ({ ...prev, [code]: record }));
      setCart([]);
      setAppliedCoupon(null);

      if (firebaseUser && firebaseUser.emailVerified) {
        const payload: Record<string, unknown> = {
          code,
          ownerUid: firebaseUser.uid,
          customerName,
          channel,
          title: record.title,
          estimate: record.estimate,
          stage: 1,
          total: totals.grandTotal,
          subtotal: totals.subtotal,
          discountAmount: totals.b2bDiscountAmount + totals.couponDiscountAmount,
          shippingFee: totals.shippingFee + totals.codFee,
          taxAmount: totals.taxAmount,
          shippingMethod: shipMethod,
          paymentMethod: payMethod,
          itemsSummary,
          status: 'open',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (record.couponCode) payload.couponCode = record.couponCode;
        if (record.customerPhone) payload.customerPhone = record.customerPhone;
        if (record.customerEmail) payload.customerEmail = record.customerEmail;
        if (record.shippingAddress) payload.shippingAddress = record.shippingAddress;
        if (record.shippingCity) payload.shippingCity = record.shippingCity;
        if (record.invoiceType) payload.invoiceType = record.invoiceType;
        if (record.taxOffice) payload.taxOffice = record.taxOffice;
        if (record.taxNumber) payload.taxNumber = record.taxNumber;
        if (record.notes) payload.notes = record.notes;

        void setDoc(doc(db, 'orders', docId), payload).catch((err) => {
          console.error('Order cloud sync failed:', err);
        });
      }

      return record;
    },
    [cart, appliedCoupon, shippingConfig, firebaseUser, userProfile, portalMode, isApprovedB2B]
  );

  // Quote submission
  const saveQuote = useCallback(
    (quoteInput: Omit<QuoteRecord, 'id' | 'code' | 'createdAt'>): QuoteRecord => {
      const num = Math.floor(843 + quotes.length + Math.random() * 500);
      const code = `#TKL-2026-${num}`;
      const docId = sanitizeDocId(`q-${Date.now()}-${num}`, 'quote');
      const record: QuoteRecord = {
        ...quoteInput,
        id: docId,
        code,
        ownerUid: firebaseUser?.uid,
        status: 'new',
        createdAt: new Date().toLocaleDateString('tr-TR'),
      };
      setLocalQuotes((prev) => [record, ...prev]);

      if (firebaseUser && firebaseUser.emailVerified) {
        const payload = {
          code,
          ownerUid: firebaseUser.uid,
          firmName: (quoteInput.firmName || 'Kurumsal Müşteri').trim().slice(0, 140),
          phone: (quoteInput.phone || '05310106561').trim().slice(0, 32),
          note: (quoteInput.note || '').trim().slice(0, 600),
          technology: (quoteInput.technology || 'Genel Baskı').trim().slice(0, 120),
          summary: (quoteInput.summary || 'Teklif Talebi').trim().slice(0, 240),
          total: Math.max(0, Math.min(10000000, Math.round(Number(quoteInput.total) || 0))),
          status: 'new',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        void setDoc(doc(db, 'quotes', docId), payload).catch((err) => {
          console.error('Quote cloud sync failed:', err);
        });
      }

      return record;
    },
    [quotes.length, firebaseUser]
  );

  // Product Review submission
  const submitProductReview = useCallback(
    async (input: {
      productId: string;
      authorName: string;
      rating: number;
      comment: string;
    }): Promise<{ ok: boolean; message: string }> => {
      const author = input.authorName.trim().slice(0, 80);
      const comment = input.comment.trim().slice(0, 800);
      const rating = Math.max(1, Math.min(5, Math.round(Number(input.rating) || 5)));
      if (author.length < 2 || comment.length < 4) {
        return { ok: false, message: 'Lütfen adınızı ve en az 4 karakterli yorumunuzu girin.' };
      }
      const reviewId = sanitizeDocId(`rev-${Date.now()}-${Math.floor(Math.random() * 999)}`, 'rev');
      const localRecord: StoreReviewRecord = {
        id: reviewId,
        productId: sanitizeDocId(input.productId, 'prod'),
        ownerUid: firebaseUser?.uid,
        authorName: author,
        rating,
        comment,
        approved: false,
        createdAt: new Date().toLocaleDateString('tr-TR'),
      };

      if (firebaseUser && firebaseUser.emailVerified) {
        try {
          await setDoc(doc(db, 'reviews', reviewId), {
            productId: localRecord.productId,
            ownerUid: firebaseUser.uid,
            authorName: author,
            rating,
            comment,
            approved: isAdmin,
            createdAt: serverTimestamp(),
          });
          return {
            ok: true,
            message: isAdmin
              ? 'Yorumunuz yayınlandı.'
              : 'Teşekkürler! Yorumunuz yönetici onayından sonra yayınlanacaktır.',
          };
        } catch (err) {
          console.error('Review cloud write failed:', err);
        }
      }

      setLocalReviews((prev) => [{ ...localRecord, approved: true }, ...prev]);
      return {
        ok: true,
        message: 'Teşekkürler! Yorumunuz bu cihazda kaydedildi.',
      };
    },
    [firebaseUser, isAdmin]
  );

  // Customer/B2B Self Actions
  const updateUserProfileSelf = useCallback(
    async (updates: { displayName: string; phone?: string; companyName?: string }) => {
      if (!firebaseUser || !firebaseUser.emailVerified) return;
      const ref = doc(db, 'users', firebaseUser.uid);
      const payload: Record<string, unknown> = {
        displayName: updates.displayName.trim().slice(0, 120) || 'Kullanıcı',
        updatedAt: serverTimestamp(),
      };
      if (updates.phone !== undefined) payload.phone = updates.phone.trim().slice(0, 32);
      if (updates.companyName !== undefined) payload.companyName = updates.companyName.trim().slice(0, 140);
      try {
        await updateDoc(ref, payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    },
    [firebaseUser]
  );

  const requestB2BUpgrade = useCallback(
    async (companyName: string, phone: string) => {
      if (!firebaseUser || !firebaseUser.emailVerified) return;
      const safeCompany = companyName.trim().slice(0, 140);
      const safePhone = phone.trim().slice(0, 32);
      if (!safeCompany || !safePhone) return;
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          companyName: safeCompany,
          phone: safePhone,
          b2bStatus: 'pending',
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    },
    [firebaseUser]
  );

  const updateOrderNoteSelf = useCallback(async (orderDocId: string, notes: string) => {
    const cleanId = sanitizeDocId(orderDocId, 'order');
    try {
      await updateDoc(doc(db, 'orders', cleanId), {
        notes: notes.trim().slice(0, 500),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${cleanId}`);
    }
  }, []);

  // Admin CRUD: Products
  const upsertProduct = useCallback(async (product: CatalogProductRecord) => {
    const { cleanId, payload } = buildProductPayload(product);
    try {
      await setDoc(doc(db, 'catalogProducts', cleanId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `catalogProducts/${cleanId}`);
    }
  }, []);

  const deleteProduct = useCallback(async (productId: string) => {
    const cleanId = sanitizeDocId(productId, 'prod');
    try {
      await deleteDoc(doc(db, 'catalogProducts', cleanId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `catalogProducts/${cleanId}`);
    }
  }, []);

  const toggleProductActive = useCallback(
    async (product: CatalogProductRecord) => upsertProduct({ ...product, active: !product.active }),
    [upsertProduct]
  );

  const updateProductStock = useCallback(
    async (product: CatalogProductRecord, stockStatus: CatalogProductRecord['stockStatus']) =>
      upsertProduct({ ...product, stockStatus }),
    [upsertProduct]
  );

  // Admin CRUD: Categories
  const upsertCategory = useCallback(async (cat: StoreCategoryRecord) => {
    const cleanId = sanitizeDocId(cat.id || cat.slug || cat.name, 'cat').toLowerCase();
    const payload = {
      id: cleanId,
      name: (cat.name || 'Kategori').trim().slice(0, 80),
      slug: sanitizeDocId(cat.slug || cleanId, 'cat').toLowerCase().slice(0, 64),
      description: (cat.description || '').trim().slice(0, 240),
      accentColor: (cat.accentColor || '#0098E5').trim().slice(0, 20),
      sortOrder: Math.max(0, Math.min(9999, Math.round(Number(cat.sortOrder) || 0))),
      active: Boolean(cat.active),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'storeCategories', cleanId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `storeCategories/${cleanId}`);
    }
  }, []);

  const deleteCategory = useCallback(async (categoryId: string) => {
    const cleanId = sanitizeDocId(categoryId, 'cat');
    try {
      await deleteDoc(doc(db, 'storeCategories', cleanId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `storeCategories/${cleanId}`);
    }
  }, []);

  // Admin CRUD: Coupons
  const upsertCoupon = useCallback(async (coupon: StoreCouponRecord) => {
    const code = normalizeCouponCode(coupon.code || coupon.id);
    if (code.length < 3) throw new Error('Kupon kodu en az 3 karakter olmalıdır.');
    const payload: Record<string, unknown> = {
      id: code,
      code,
      title: (coupon.title || code).trim().slice(0, 100),
      discountType: coupon.discountType === 'fixed' ? 'fixed' : 'percent',
      value: Math.max(1, Math.min(100000, Math.round(Number(coupon.value) || 1))),
      minOrderTotal: Math.max(0, Math.min(1000000, Math.round(Number(coupon.minOrderTotal) || 0))),
      usageLimit: Math.max(0, Math.min(1000000, Math.round(Number(coupon.usageLimit) || 0))),
      usedCount: Math.max(0, Math.min(1000000, Math.round(Number(coupon.usedCount) || 0))),
      active: Boolean(coupon.active),
      updatedAt: serverTimestamp(),
    };
    if (coupon.expiresAt && coupon.expiresAt.trim()) {
      payload.expiresAt = coupon.expiresAt.trim().slice(0, 20);
    }
    try {
      await setDoc(doc(db, 'coupons', code), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `coupons/${code}`);
    }
  }, []);

  const deleteCoupon = useCallback(async (couponId: string) => {
    const code = normalizeCouponCode(couponId);
    try {
      await deleteDoc(doc(db, 'coupons', code));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `coupons/${code}`);
    }
  }, []);

  // Admin CRUD: Reviews
  const approveReview = useCallback(async (reviewId: string, approved: boolean) => {
    const cleanId = sanitizeDocId(reviewId, 'rev');
    try {
      await updateDoc(doc(db, 'reviews', cleanId), { approved });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reviews/${cleanId}`);
    }
  }, []);

  const deleteReview = useCallback(async (reviewId: string) => {
    const cleanId = sanitizeDocId(reviewId, 'rev');
    try {
      await deleteDoc(doc(db, 'reviews', cleanId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reviews/${cleanId}`);
    }
  }, []);

  // Admin CRUD: Machines
  const upsertMachine = useCallback(async (machine: MachineItem) => {
    const { cleanId, payload } = buildMachinePayload(machine);
    try {
      await setDoc(doc(db, 'machines', cleanId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `machines/${cleanId}`);
    }
  }, []);

  const deleteMachine = useCallback(async (machineId: string) => {
    const cleanId = sanitizeDocId(machineId, 'mach');
    try {
      await deleteDoc(doc(db, 'machines', cleanId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `machines/${cleanId}`);
    }
  }, []);

  const updateMachineStatus = useCallback(
    async (machine: MachineItem, status: NonNullable<MachineItem['status']>) =>
      upsertMachine({ ...machine, status }),
    [upsertMachine]
  );

  // Admin CRUD: Orders
  const createAdminOrder = useCallback(
    async (input: {
      code?: string;
      customerName: string;
      channel: 'customer' | 'b2b';
      title: string;
      estimate: string;
      stage: number;
      total: number;
      status: NonNullable<OrderRecord['status']>;
      trackingNumber?: string;
      notes?: string;
    }) => {
      if (!firebaseUser) return;
      const rand = Math.floor(1100 + Math.random() * 8800);
      const formattedCode = input.code?.trim()
        ? input.code.trim().startsWith('#')
          ? input.code.trim()
          : `#${input.code.trim()}`
        : `#YDB-${rand}`;
      const docId = sanitizeDocId(formattedCode, 'order');
      const payload: Record<string, unknown> = {
        code: formattedCode.slice(0, 32),
        ownerUid: firebaseUser.uid,
        customerName: input.customerName.trim().slice(0, 120) || 'Kurumsal Müşteri',
        channel: input.channel,
        title: input.title.trim().slice(0, 200),
        estimate: input.estimate.trim().slice(0, 160) || 'Tahmini Teslim: 2 İş Günü',
        stage: Math.max(1, Math.min(7, Math.round(input.stage))),
        total: Math.max(0, Math.min(10000000, Math.round(Number(input.total) || 0))),
        status: input.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (input.trackingNumber?.trim()) payload.trackingNumber = input.trackingNumber.trim().slice(0, 64);
      if (input.notes?.trim()) payload.notes = input.notes.trim().slice(0, 500);
      try {
        await setDoc(doc(db, 'orders', docId), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `orders/${docId}`);
      }
    },
    [firebaseUser]
  );

  // Helper: sync compact, PII-free live job summaries to machines/{id}
  const syncMachineQueues = useCallback(
    async (allOrdersList: OrderRecord[], affectedMachineIds: string[]) => {
      const uniqueIds = Array.from(new Set(affectedMachineIds.filter(Boolean)));
      if (uniqueIds.length === 0 || cloudMachines.length === 0) return;
      const batch = writeBatch(db);
      let hasWrite = false;
      for (const machineId of uniqueIds) {
        const machine = cloudMachines.find((m) => m.id === machineId);
        if (!machine) continue;
        const computed = computeMachineQueueState(machine, allOrdersList);
        batch.update(doc(db, 'machines', machineId), {
          operationalStatus: computed.operationalStatus,
          activeJob: computed.activeJob,
          nextJob: computed.nextJob,
          queuedCount: computed.queuedCount,
          updatedAt: serverTimestamp(),
        });
        hasWrite = true;
      }
      if (!hasWrite) return;
      try {
        await batch.commit();
      } catch (error) {
        console.error('syncMachineQueues error:', error);
      }
    },
    [cloudMachines]
  );

  // Staff / Admin: Create structured workflow order & sync target machine queue
  const createWorkflowOrder = useCallback(
    async (input: {
      code?: string;
      productType: string;
      title: string;
      quantity: number;
      priority: 'normal' | 'high' | 'urgent';
      dueDate: string;
      notes?: string;
      attachmentsMeta?: OrderAttachmentMeta[];
      customerName: string;
      customerPhone?: string;
      customerEmail?: string;
      channel: 'customer' | 'b2b';
      total?: number;
      assignedStaffUid?: string;
      assignedStaffName?: string;
      assignedMachineId?: string;
      assignedMachineName?: string;
    }): Promise<OrderRecord | null> => {
      if (!firebaseUser) return null;
      const rand = Math.floor(1100 + Math.random() * 8800);
      const formattedCode = input.code?.trim()
        ? input.code.trim().startsWith('#')
          ? input.code.trim()
          : `#${input.code.trim()}`
        : `#TRB-${rand}`;
      const docId = sanitizeDocId(formattedCode, 'order');
      const qty = Math.max(1, Math.min(1000000, Math.round(Number(input.quantity) || 1)));
      const cleanCustomer = input.customerName.trim().slice(0, 120) || 'Kurumsal Müşteri';
      const maskedClient = maskCustomerName(cleanCustomer);
      const targetMachine = input.assignedMachineId
        ? machines.find((m) => m.id === input.assignedMachineId)
        : undefined;

      const currentOrdersList = Object.values(orders);
      const machineHasActive = targetMachine
        ? currentOrdersList.some(
            (o) =>
              o.assignedMachineId === targetMachine.id &&
              o.status !== 'completed' &&
              o.status !== 'cancelled'
          ) || Boolean(targetMachine.activeJob)
        : false;

      const initialStatus: NonNullable<OrderRecord['status']> =
        targetMachine && !machineHasActive ? 'in_production' : 'open';
      const initialStage = initialStatus === 'in_production' ? 3 : 1;
      const estimateLabel = input.dueDate
        ? `Teslim: ${formatDueDateTR(input.dueDate)}`
        : 'Tahmini Teslim: 2 İş Günü';

      const cleanAttachments = (input.attachmentsMeta || [])
        .slice(0, 10)
        .map((a) => ({
          name: String(a.name || 'dosya').slice(0, 120),
          sizeKb: Math.max(0, Math.round(Number(a.sizeKb) || 0)),
          ...(a.type ? { type: String(a.type).slice(0, 64) } : {}),
          ...(a.url ? { url: String(a.url).slice(0, 300) } : {}),
        }));

      const payload: Record<string, unknown> = {
        code: formattedCode.slice(0, 32),
        ownerUid: firebaseUser.uid,
        customerName: cleanCustomer,
        customerLabelMasked: maskedClient,
        channel: input.channel,
        title: input.title.trim().slice(0, 200),
        estimate: estimateLabel.slice(0, 160),
        stage: initialStage,
        total: Math.max(0, Math.min(10000000, Math.round(Number(input.total) || 0))),
        status: initialStatus,
        productType: input.productType.trim().slice(0, 48),
        quantity: qty,
        priority: input.priority || 'normal',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (input.dueDate?.trim()) payload.dueDate = input.dueDate.trim().slice(0, 20);
      if (input.notes?.trim()) payload.notes = input.notes.trim().slice(0, 500);
      if (input.customerPhone?.trim()) payload.customerPhone = input.customerPhone.trim().slice(0, 32);
      if (input.customerEmail?.trim()) payload.customerEmail = input.customerEmail.trim().slice(0, 140);
      if (cleanAttachments.length > 0) payload.attachmentsMeta = cleanAttachments;
      if (input.assignedStaffUid?.trim()) payload.assignedStaffUid = input.assignedStaffUid.trim().slice(0, 128);
      if (input.assignedStaffName?.trim()) payload.assignedStaffName = input.assignedStaffName.trim().slice(0, 120);
      if (input.assignedMachineId?.trim()) payload.assignedMachineId = input.assignedMachineId.trim().slice(0, 128);
      if (input.assignedMachineName?.trim() || targetMachine?.title) {
        payload.assignedMachineName = (input.assignedMachineName || targetMachine?.title || '').trim().slice(0, 140);
      }

      const localRecord: OrderRecord = {
        id: docId,
        code: formattedCode.slice(0, 32),
        ownerUid: firebaseUser.uid,
        customerName: cleanCustomer,
        customerLabelMasked: maskedClient,
        channel: input.channel,
        title: input.title.trim().slice(0, 200),
        estimate: estimateLabel,
        stage: initialStage,
        total: Math.max(0, Math.min(10000000, Math.round(Number(input.total) || 0))),
        status: initialStatus,
        notes: input.notes?.trim() || undefined,
        customerPhone: input.customerPhone?.trim() || undefined,
        customerEmail: input.customerEmail?.trim() || undefined,
        productType: input.productType,
        quantity: qty,
        priority: input.priority || 'normal',
        dueDate: input.dueDate?.trim() || undefined,
        attachmentsMeta: cleanAttachments.length > 0 ? cleanAttachments : undefined,
        assignedStaffUid: input.assignedStaffUid?.trim() || undefined,
        assignedStaffName: input.assignedStaffName?.trim() || undefined,
        assignedMachineId: input.assignedMachineId?.trim() || undefined,
        assignedMachineName: (input.assignedMachineName || targetMachine?.title || '').trim() || undefined,
        createdAtLabel: new Date().toLocaleDateString('tr-TR'),
      };

      try {
        await setDoc(doc(db, 'orders', docId), payload);
        if (targetMachine) {
          const nextAllOrders = [...currentOrdersList.filter((o) => o.code !== localRecord.code), localRecord];
          await syncMachineQueues(nextAllOrders, [targetMachine.id]);
        }
        return localRecord;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `orders/${docId}`);
        return null;
      }
    },
    [firebaseUser, machines, orders, syncMachineQueues]
  );

  // Staff / Admin: Machine queue actions (start, pause, complete & promote next)
  const advanceMachineJob = useCallback(
    async (machineId: string, action: 'start' | 'pause' | 'complete_next') => {
      const machine = machines.find((m) => m.id === machineId);
      if (!machine) return;
      const allOrdersList = Object.values(orders);
      const state = computeMachineQueueState(machine, allOrdersList);
      const active = state.activeOrder;
      const next = state.nextOrder;

      const batch = writeBatch(db);
      const updatedLocal: OrderRecord[] = allOrdersList.map((o) => ({ ...o }));
      const applyUpdate = (target: OrderRecord, patch: Partial<OrderRecord>) => {
        const docId = sanitizeDocId(target.id || target.code, 'order');
        batch.update(doc(db, 'orders', docId), {
          ...patch,
          updatedAt: serverTimestamp(),
        });
        const idx = updatedLocal.findIndex((o) => o.code === target.code);
        if (idx >= 0) updatedLocal[idx] = { ...updatedLocal[idx], ...patch };
      };

      if (action === 'start' && active) {
        applyUpdate(active, { status: 'in_production', stage: Math.max(active.stage || 1, 3) });
      } else if (action === 'pause' && active) {
        applyUpdate(active, { status: 'open' });
      } else if (action === 'complete_next' && active) {
        applyUpdate(active, { status: 'completed', stage: 7 });
        if (next) {
          applyUpdate(next, { status: 'in_production', stage: Math.max(next.stage || 1, 3) });
        }
      }

      if (cloudMachines.some((m) => m.id === machineId)) {
        const nextState = computeMachineQueueState(machine, updatedLocal);
        const forcedStatus =
          action === 'pause' && nextState.operationalStatus === 'running'
            ? 'idle'
            : nextState.operationalStatus;
        batch.update(doc(db, 'machines', machineId), {
          operationalStatus: forcedStatus,
          activeJob: nextState.activeJob ? buildJobSummary(nextState.activeOrder!) : null,
          nextJob: nextState.nextJob,
          queuedCount: nextState.queuedCount,
          updatedAt: serverTimestamp(),
        });
      }

      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `machines/${machineId}/queue`);
      }
    },
    [cloudMachines, machines, orders]
  );

  const updateOrderAdmin = useCallback(
    async (
      order: OrderRecord,
      patch: Partial<
        Pick<
          OrderRecord,
          | 'stage'
          | 'status'
          | 'estimate'
          | 'notes'
          | 'total'
          | 'title'
          | 'trackingNumber'
          | 'priority'
          | 'dueDate'
          | 'productType'
          | 'quantity'
          | 'assignedStaffUid'
          | 'assignedStaffName'
          | 'assignedMachineId'
          | 'assignedMachineName'
          | 'queueOrder'
        >
      >
    ) => {
      const docId = sanitizeDocId(order.id || order.code, 'order');
      const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
      if (patch.stage !== undefined) payload.stage = Math.max(1, Math.min(7, Math.round(patch.stage)));
      if (patch.status !== undefined) payload.status = patch.status;
      if (patch.estimate !== undefined) payload.estimate = patch.estimate.trim().slice(0, 160);
      if (patch.notes !== undefined) payload.notes = patch.notes.trim().slice(0, 500);
      if (patch.trackingNumber !== undefined) payload.trackingNumber = patch.trackingNumber.trim().slice(0, 64);
      if (patch.total !== undefined) payload.total = Math.max(0, Math.min(10000000, Math.round(Number(patch.total) || 0)));
      if (patch.title !== undefined) payload.title = patch.title.trim().slice(0, 200);
      if (patch.priority !== undefined) payload.priority = patch.priority;
      if (patch.dueDate !== undefined) payload.dueDate = patch.dueDate.trim().slice(0, 20);
      if (patch.productType !== undefined) payload.productType = patch.productType.trim().slice(0, 48);
      if (patch.quantity !== undefined) payload.quantity = Math.max(1, Math.min(1000000, Math.round(Number(patch.quantity) || 1)));
      if (patch.assignedStaffUid !== undefined) payload.assignedStaffUid = patch.assignedStaffUid.trim().slice(0, 128);
      if (patch.assignedStaffName !== undefined) payload.assignedStaffName = patch.assignedStaffName.trim().slice(0, 120);
      if (patch.assignedMachineId !== undefined) payload.assignedMachineId = patch.assignedMachineId.trim().slice(0, 128);
      if (patch.assignedMachineName !== undefined) payload.assignedMachineName = patch.assignedMachineName.trim().slice(0, 140);
      if (patch.queueOrder !== undefined) payload.queueOrder = Math.max(0, Math.min(100000, Math.round(patch.queueOrder)));

      try {
        await updateDoc(doc(db, 'orders', docId), payload);
        const affectedMachines = [order.assignedMachineId, patch.assignedMachineId].filter(
          (v): v is string => Boolean(v)
        );
        if (affectedMachines.length > 0) {
          const mergedOrder: OrderRecord = { ...order, ...patch };
          const nextAll = Object.values(orders).map((o) =>
            o.code === order.code ? mergedOrder : o
          );
          await syncMachineQueues(nextAll, affectedMachines);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `orders/${docId}`);
      }
    },
    [orders, syncMachineQueues]
  );

  const deleteOrderAdmin = useCallback(
    async (orderDocId: string) => {
      const cleanId = sanitizeDocId(orderDocId, 'order');
      const target = Object.values(orders).find(
        (o) => sanitizeDocId(o.id || o.code, 'order') === cleanId
      );
      try {
        await deleteDoc(doc(db, 'orders', cleanId));
        if (target?.assignedMachineId) {
          const remaining = Object.values(orders).filter(
            (o) => sanitizeDocId(o.id || o.code, 'order') !== cleanId
          );
          await syncMachineQueues(remaining, [target.assignedMachineId]);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `orders/${cleanId}`);
      }
    },
    [orders, syncMachineQueues]
  );

  // Admin CRUD: Quotes
  const updateQuoteStatus = useCallback(
    async (quoteId: string, status: NonNullable<QuoteRecord['status']>) => {
      const cleanId = sanitizeDocId(quoteId, 'quote');
      try {
        await updateDoc(doc(db, 'quotes', cleanId), { status, updatedAt: serverTimestamp() });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `quotes/${cleanId}`);
      }
    },
    []
  );

  const deleteQuoteAdmin = useCallback(async (quoteId: string) => {
    const cleanId = sanitizeDocId(quoteId, 'quote');
    try {
      await deleteDoc(doc(db, 'quotes', cleanId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `quotes/${cleanId}`);
    }
  }, []);

  // Admin CRUD: Users & Staff
  const updateUserAdmin = useCallback(
    async (
      targetUid: string,
      patch: Partial<
        Pick<
          UserProfileRecord,
          'role' | 'b2bStatus' | 'discountRate' | 'companyName' | 'phone' | 'staffTitle' | 'staffActive'
        >
      >
    ) => {
      const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
      if (patch.role !== undefined) payload.role = patch.role;
      if (patch.b2bStatus !== undefined) payload.b2bStatus = patch.b2bStatus;
      if (patch.discountRate !== undefined) {
        payload.discountRate = Math.max(0, Math.min(50, Math.round(Number(patch.discountRate) || 0)));
      }
      if (patch.companyName !== undefined) payload.companyName = patch.companyName.trim().slice(0, 140);
      if (patch.phone !== undefined) payload.phone = patch.phone.trim().slice(0, 32);
      if (patch.staffTitle !== undefined) payload.staffTitle = patch.staffTitle.trim().slice(0, 80);
      if (patch.staffActive !== undefined) payload.staffActive = Boolean(patch.staffActive);
      try {
        await updateDoc(doc(db, 'users', targetUid), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${targetUid}`);
      }
    },
    []
  );

  // Admin Console: Site Settings
  const updateSiteSettings = useCallback(async (settings: SiteSettingsRecord) => {
    const payload = buildSiteSettingsPayload(settings);
    try {
      await setDoc(doc(db, 'siteSettings', 'main'), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'siteSettings/main');
    }
  }, []);

  // Explicit Admin Seed Action
  const seedInitialCmsData = useCallback(async () => {
    if (!firebaseUser) {
      return { products: 0, categories: 0, coupons: 0, machines: 0, orders: 0 };
    }
    const batch = writeBatch(db);
    DEFAULT_CATALOG_PRODUCTS.forEach((prod) => {
      const { cleanId, payload } = buildProductPayload(enrichProduct(prod));
      batch.set(doc(db, 'catalogProducts', cleanId), payload);
    });
    DEFAULT_STORE_CATEGORIES.forEach((cat) => {
      batch.set(doc(db, 'storeCategories', cat.id), {
        ...cat,
        updatedAt: serverTimestamp(),
      });
    });
    DEFAULT_COUPONS.forEach((cp) => {
      batch.set(doc(db, 'coupons', cp.code), {
        ...cp,
        updatedAt: serverTimestamp(),
      });
    });
    MACHINES.forEach((mach) => {
      const { cleanId, payload } = buildMachinePayload({
        ...mach,
        image: mach.image || MACHINE_IMAGE_FALLBACKS[mach.id] || IMAGES.heroRealFlatbed,
        status: 'active',
      });
      batch.set(doc(db, 'machines', cleanId), payload);
    });

    const sampleOrders = Object.values(INITIAL_ORDERS);
    sampleOrders.forEach((ord, idx) => {
      const docId = sanitizeDocId(ord.code, 'order');
      batch.set(doc(db, 'orders', docId), {
        code: ord.code,
        ownerUid: firebaseUser.uid,
        customerName:
          idx === 0
            ? 'Karadeniz Yapı A.Ş.'
            : idx === 1
              ? 'Trabzon Fen Lisesi'
              : 'Kuzey Lojistik',
        channel: idx === 0 ? 'customer' : 'b2b',
        title: ord.title,
        estimate: ord.estimate,
        stage: ord.stage,
        total: idx === 0 ? 4850 : idx === 1 ? 62500 : 18900,
        status: ord.stage === 7 ? 'completed' : 'in_production',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    batch.set(doc(db, 'siteSettings', 'main'), buildSiteSettingsPayload(DEFAULT_SITE_SETTINGS));

    try {
      await batch.commit();
      return {
        products: DEFAULT_CATALOG_PRODUCTS.length,
        categories: DEFAULT_STORE_CATEGORIES.length,
        coupons: DEFAULT_COUPONS.length,
        machines: MACHINES.length,
        orders: sampleOrders.length,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'seedInitialCmsData');
    }
  }, [firebaseUser]);

  return (
    <AppContext.Provider
      value={{
        page,
        navigate,
        preselectedCalcId,
        clearPreselectedCalcId,
        isDark,
        toggleTheme,
        cart,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        cartTotal,
        cartOpen,
        setCartOpen,
        checkoutOpen,
        setCheckoutOpen,
        searchOpen,
        setSearchOpen,
        mobileMenuOpen,
        setMobileMenuOpen,
        favorites,
        toggleFavorite,
        favoritesOpen,
        setFavoritesOpen,
        compareIds,
        toggleCompare,
        clearCompare,
        recentlyViewedIds,
        markProductViewed,
        appliedCoupon,
        applyCouponCode,
        removeCoupon,
        shippingConfig,
        authReady,
        firebaseUser,
        userProfile,
        portalMode,
        setPortalMode,
        authLoading,
        authError,
        signInWithGoogle,
        signOutUser,
        isAdmin,
        isStaff,
        isApprovedB2B,
        catalogProducts,
        productsFromCloud: cloudProducts.length > 0,
        storeCategories,
        coupons,
        reviews,
        machines,
        machinesFromCloud: cloudMachines.length > 0,
        siteSettings,
        orders,
        quotes,
        allUsers,
        createOrderFromCart,
        saveQuote,
        submitProductReview,
        updateUserProfileSelf,
        requestB2BUpgrade,
        updateOrderNoteSelf,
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
        createAdminOrder,
        createWorkflowOrder,
        advanceMachineJob,
        updateOrderAdmin,
        deleteOrderAdmin,
        updateQuoteStatus,
        deleteQuoteAdmin,
        updateUserAdmin,
        updateSiteSettings,
        seedInitialCmsData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
