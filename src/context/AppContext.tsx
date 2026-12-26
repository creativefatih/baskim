import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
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

const CART_KEY = 'ydb-cart-v1';
const THEME_KEY = 'ydb-theme';
const FAV_KEY = 'ydb-favorites-v1';
const QUOTES_KEY = 'ydb-quotes-v1';
const ORDERS_KEY = 'ydb-orders-v1';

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

export interface AppContextValue {
  page: PageId;
  navigate: (nextPage: PageId, anchorId?: string, preselectCalcId?: string) => void;
  preselectedCalcId: string | null;
  clearPreselectedCalcId: () => void;
  isDark: boolean;
  toggleTheme: () => void;
  cart: CartItem[];
  addToCart: (title: string, subtitle: string, price: number) => void;
  removeFromCart: (id: string) => void;
  updateCartQty: (id: string, delta: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  favoritesOpen: boolean;
  setFavoritesOpen: (open: boolean) => void;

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
  isApprovedB2B: boolean;

  // Live CMS Data
  catalogProducts: CatalogProductRecord[];
  productsFromCloud: boolean;
  machines: MachineItem[];
  machinesFromCloud: boolean;
  siteSettings: SiteSettingsRecord;
  orders: Record<string, OrderRecord>;
  quotes: QuoteRecord[];
  allUsers: UserProfileRecord[];

  // Storefront & Customer Actions
  createOrderFromCart: () => OrderRecord;
  saveQuote: (quote: Omit<QuoteRecord, 'id' | 'code' | 'createdAt'>) => QuoteRecord;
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
    notes?: string;
  }) => Promise<void>;
  updateOrderAdmin: (
    order: OrderRecord,
    patch: Partial<Pick<OrderRecord, 'stage' | 'status' | 'estimate' | 'notes' | 'total' | 'title'>>
  ) => Promise<void>;
  deleteOrderAdmin: (orderDocId: string) => Promise<void>;
  updateQuoteStatus: (
    quoteId: string,
    status: NonNullable<QuoteRecord['status']>
  ) => Promise<void>;
  deleteQuoteAdmin: (quoteId: string) => Promise<void>;
  updateUserAdmin: (
    targetUid: string,
    patch: Partial<Pick<UserProfileRecord, 'role' | 'b2bStatus' | 'discountRate' | 'companyName' | 'phone'>>
  ) => Promise<void>;
  updateSiteSettings: (settings: SiteSettingsRecord) => Promise<void>;
  seedInitialCmsData: () => Promise<{ products: number; machines: number; orders: number }>;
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
    targetPage: product.targetPage || 'calculator',
    stockStatus: product.stockStatus || 'in_stock',
    active: Boolean(product.active),
    updatedAt: serverTimestamp(),
  };
  if (product.calcId && product.calcId.trim()) {
    payload.calcId = product.calcId.trim().slice(0, 64);
  }
  if (product.badge && product.badge.trim()) {
    payload.badge = product.badge.trim().slice(0, 48);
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
  return { cleanId, payload };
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
      return localStorage.getItem(THEME_KEY) !== 'light';
    } catch {
      return true;
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = safeRead<CartItem[]>(CART_KEY, DEFAULT_CART);
    return Array.isArray(saved) ? saved : DEFAULT_CART;
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = safeRead<string[]>(FAV_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [localOrders, setLocalOrders] = useState<Record<string, OrderRecord>>(() => {
    const saved = safeRead<Record<string, OrderRecord>>(ORDERS_KEY, {});
    return { ...INITIAL_ORDERS, ...saved };
  });

  const [localQuotes, setLocalQuotes] = useState<QuoteRecord[]>(() => {
    const saved = safeRead<QuoteRecord[]>(QUOTES_KEY, []);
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
  const [cloudMachines, setCloudMachines] = useState<MachineItem[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettingsRecord>(DEFAULT_SITE_SETTINGS);
  const [cloudOrders, setCloudOrders] = useState<Record<string, OrderRecord>>({});
  const [cloudQuotes, setCloudQuotes] = useState<QuoteRecord[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfileRecord[]>([]);

  const [cartOpen, setCartOpen] = useState(false);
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

  const isApprovedB2B = useMemo(() => {
    return isAdmin || userProfile?.role === 'b2b' || userProfile?.b2bStatus === 'approved';
  }, [isAdmin, userProfile]);

  const catalogProducts = useMemo(
    () => (cloudProducts.length > 0 ? cloudProducts : DEFAULT_CATALOG_PRODUCTS),
    [cloudProducts]
  );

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
    safeWrite(QUOTES_KEY, localQuotes);
  }, [localQuotes]);

  useEffect(() => {
    safeWrite(ORDERS_KEY, localOrders);
  }, [localOrders]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setCartOpen(false);
        setMobileMenuOpen(false);
        setFavoritesOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  // Ensure user profile document exists in Firestore
  const ensureUserProfileDoc = useCallback(async (user: User, preferredMode: PortalRole) => {
    const userRef = doc(db, 'users', user.uid);
    try {
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        return;
      }
      const isBootstrapAdmin =
        user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
      const newProfile: Record<string, unknown> = {
        uid: user.uid,
        displayName: (user.displayName || user.email?.split('@')[0] || 'Kullanıcı').slice(0, 120),
        email: (user.email || 'user@trabzonbaski.com').slice(0, 180),
        role: isBootstrapAdmin ? 'admin' : 'customer',
        b2bStatus: isBootstrapAdmin ? 'approved' : preferredMode === 'b2b' ? 'pending' : 'none',
        discountRate: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(userRef, newProfile);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
    }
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
      } else if (user.emailVerified) {
        void ensureUserProfileDoc(user, 'customer').catch((err) => {
          console.error('Profile bootstrap skipped:', err);
        });
      }
    });
    return () => unsubscribe();
  }, [ensureUserProfileDoc]);

  // Public Firestore listeners: catalogProducts, machines, siteSettings/main
  useEffect(() => {
    const productsQ = query(collection(db, 'catalogProducts'), limit(100));
    const unsubProducts = onSnapshot(
      productsQ,
      (snap) => {
        const items: CatalogProductRecord[] = snap.docs.map((d) => {
          const data = d.data() as CatalogProductRecord;
          return { ...data, id: d.id };
        });
        setCloudProducts(items);
      },
      (err) => {
        console.error('catalogProducts listener error:', err);
      }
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
      (err) => {
        console.error('machines listener error:', err);
      }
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
          });
        }
      },
      (err) => {
        console.error('siteSettings listener error:', err);
      }
    );

    return () => {
      unsubProducts();
      unsubMachines();
      unsubSettings();
    };
  }, []);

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

  // Auth-gated listeners: orders, quotes, and admin-only allUsers
  useEffect(() => {
    if (!authReady || !firebaseUser) return;

    const ordersQ = isAdmin
      ? query(collection(db, 'orders'), limit(100))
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
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'orders');
      }
    );

    const quotesQ = isAdmin
      ? query(collection(db, 'quotes'), limit(100))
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
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'quotes');
      }
    );

    let unsubUsers: (() => void) | null = null;
    if (isAdmin) {
      const usersQ = query(collection(db, 'users'), limit(100));
      unsubUsers = onSnapshot(
        usersQ,
        (snap) => {
          const list: UserProfileRecord[] = snap.docs.map((d) => {
            const data = d.data() as UserProfileRecord;
            return { ...data, uid: d.id };
          });
          setAllUsers(list);
        },
        (err) => {
          handleFirestoreError(err, OperationType.LIST, 'users');
        }
      );
    } else {
      setAllUsers([]);
    }

    return () => {
      unsubOrders();
      unsubQuotes();
      if (unsubUsers) unsubUsers();
    };
  }, [authReady, firebaseUser, isAdmin]);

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
  const toggleTheme = useCallback(() => {
    setIsDark((prev) => !prev);
  }, []);

  const navigate = useCallback(
    (nextPage: PageId, anchorId?: string, calcId?: string) => {
      setPage(nextPage);
      setMobileMenuOpen(false);
      setSearchOpen(false);
      setFavoritesOpen(false);
      if (calcId) {
        setPreselectedCalcId(calcId);
      }
      if (anchorId) {
        window.setTimeout(() => {
          const el = document.getElementById(anchorId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  const clearPreselectedCalcId = useCallback(() => {
    setPreselectedCalcId(null);
  }, []);

  const addToCart = useCallback((title: string, subtitle: string, price: number) => {
    const newItem: CartItem = {
      id: `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title,
      subtitle,
      price: Math.round(Number(price) || 0),
      qty: 1,
    };
    setCart((prev) => [newItem, ...prev]);
    setCartOpen(true);
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateCartQty = useCallback((id: string, delta: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextQty = Math.max(1, item.qty + delta);
        return { ...item, qty: nextQty };
      })
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  // Order creation (works offline/guest + syncs to Firestore when signed in)
  const createOrderFromCart = useCallback((): OrderRecord => {
    const rand = Math.floor(1100 + Math.random() * 8800);
    const code = `#YDB-${rand}`;
    const docId = sanitizeDocId(code, 'order');
    const primaryTitle =
      cart.length > 0
        ? `${cart[0].title}${cart.length > 1 ? ` + ${cart.length - 1} kalem` : ''}`
        : 'Özel Üretim Siparişi';
    const orderTotal = Math.max(0, Math.round(cartTotal));
    const channel: 'customer' | 'b2b' =
      portalMode === 'b2b' || isApprovedB2B ? 'b2b' : 'customer';

    const record: OrderRecord = {
      id: docId,
      code,
      ownerUid: firebaseUser?.uid,
      customerName: userProfile?.companyName || userProfile?.displayName || firebaseUser?.displayName || 'Misafir Müşteri',
      channel,
      title: primaryTitle.slice(0, 200),
      estimate: 'Tahmini Teslim: 2-3 İş Günü',
      stage: 1,
      total: orderTotal,
      status: 'open',
    };

    setLocalOrders((prev) => ({ ...prev, [code]: record }));
    setCart([]);

    if (firebaseUser && firebaseUser.emailVerified) {
      const payload = {
        code,
        ownerUid: firebaseUser.uid,
        customerName: (record.customerName || 'Müşteri').slice(0, 120),
        channel,
        title: record.title,
        estimate: record.estimate,
        stage: 1,
        total: orderTotal,
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      void setDoc(doc(db, 'orders', docId), payload).catch((err) => {
        console.error('Order cloud sync failed:', err);
      });
    }

    return record;
  }, [cart, cartTotal, firebaseUser, userProfile, portalMode, isApprovedB2B]);

  // Quote submission (works offline/guest + syncs to Firestore when signed in)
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

  // Customer/B2B Self Actions
  const updateUserProfileSelf = useCallback(
    async (updates: { displayName: string; phone?: string; companyName?: string }) => {
      if (!firebaseUser) return;
      const ref = doc(db, 'users', firebaseUser.uid);
      const payload: Record<string, unknown> = {
        displayName: updates.displayName.trim().slice(0, 120) || 'Kullanıcı',
        updatedAt: serverTimestamp(),
      };
      if (updates.phone !== undefined) {
        payload.phone = updates.phone.trim().slice(0, 32);
      }
      if (updates.companyName !== undefined) {
        payload.companyName = updates.companyName.trim().slice(0, 140);
      }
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
      if (!firebaseUser) return;
      const ref = doc(db, 'users', firebaseUser.uid);
      try {
        await updateDoc(ref, {
          companyName: companyName.trim().slice(0, 140),
          phone: phone.trim().slice(0, 32),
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
    const ref = doc(db, 'orders', cleanId);
    try {
      await updateDoc(ref, {
        notes: notes.trim().slice(0, 500),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${cleanId}`);
    }
  }, []);

  // Admin Console CRUD: Products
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
    async (product: CatalogProductRecord) => {
      await upsertProduct({ ...product, active: !product.active });
    },
    [upsertProduct]
  );

  const updateProductStock = useCallback(
    async (product: CatalogProductRecord, stockStatus: CatalogProductRecord['stockStatus']) => {
      await upsertProduct({ ...product, stockStatus });
    },
    [upsertProduct]
  );

  // Admin Console CRUD: Machines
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
    async (machine: MachineItem, status: NonNullable<MachineItem['status']>) => {
      await upsertMachine({ ...machine, status });
    },
    [upsertMachine]
  );

  // Admin Console CRUD: Orders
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
      if (input.notes && input.notes.trim()) {
        payload.notes = input.notes.trim().slice(0, 500);
      }
      try {
        await setDoc(doc(db, 'orders', docId), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `orders/${docId}`);
      }
    },
    [firebaseUser]
  );

  const updateOrderAdmin = useCallback(
    async (
      order: OrderRecord,
      patch: Partial<Pick<OrderRecord, 'stage' | 'status' | 'estimate' | 'notes' | 'total' | 'title'>>
    ) => {
      const docId = sanitizeDocId(order.id || order.code, 'order');
      const ref = doc(db, 'orders', docId);
      const payload: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };
      if (patch.stage !== undefined) {
        payload.stage = Math.max(1, Math.min(7, Math.round(patch.stage)));
      }
      if (patch.status !== undefined) {
        payload.status = patch.status;
      }
      if (patch.estimate !== undefined) {
        payload.estimate = patch.estimate.trim().slice(0, 160);
      }
      if (patch.notes !== undefined) {
        payload.notes = patch.notes.trim().slice(0, 500);
      }
      if (patch.total !== undefined) {
        payload.total = Math.max(0, Math.min(10000000, Math.round(Number(patch.total) || 0)));
      }
      if (patch.title !== undefined) {
        payload.title = patch.title.trim().slice(0, 200);
      }
      try {
        await updateDoc(ref, payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `orders/${docId}`);
      }
    },
    []
  );

  const deleteOrderAdmin = useCallback(async (orderDocId: string) => {
    const cleanId = sanitizeDocId(orderDocId, 'order');
    try {
      await deleteDoc(doc(db, 'orders', cleanId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `orders/${cleanId}`);
    }
  }, []);

  // Admin Console CRUD: Quotes
  const updateQuoteStatus = useCallback(
    async (quoteId: string, status: NonNullable<QuoteRecord['status']>) => {
      const cleanId = sanitizeDocId(quoteId, 'quote');
      try {
        await updateDoc(doc(db, 'quotes', cleanId), {
          status,
          updatedAt: serverTimestamp(),
        });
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

  // Admin Console CRUD: Users & B2B Approvals
  const updateUserAdmin = useCallback(
    async (
      targetUid: string,
      patch: Partial<
        Pick<UserProfileRecord, 'role' | 'b2bStatus' | 'discountRate' | 'companyName' | 'phone'>
      >
    ) => {
      const ref = doc(db, 'users', targetUid);
      const payload: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };
      if (patch.role !== undefined) payload.role = patch.role;
      if (patch.b2bStatus !== undefined) payload.b2bStatus = patch.b2bStatus;
      if (patch.discountRate !== undefined) {
        payload.discountRate = Math.max(0, Math.min(50, Math.round(Number(patch.discountRate) || 0)));
      }
      if (patch.companyName !== undefined) {
        payload.companyName = patch.companyName.trim().slice(0, 140);
      }
      if (patch.phone !== undefined) {
        payload.phone = patch.phone.trim().slice(0, 32);
      }
      try {
        await updateDoc(ref, payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${targetUid}`);
      }
    },
    []
  );

  // Admin Console: Site Settings
  const updateSiteSettings = useCallback(async (settings: SiteSettingsRecord) => {
    const payload = {
      announcement: settings.announcement.trim().slice(0, 220),
      showAnnouncement: Boolean(settings.showAnnouncement),
      address: settings.address.trim().slice(0, 240),
      phone: settings.phone.trim().slice(0, 40),
      mobile: settings.mobile.trim().slice(0, 40),
      whatsapp: settings.whatsapp.trim().slice(0, 40),
      email: settings.email.trim().slice(0, 140),
      workingHours: settings.workingHours.trim().slice(0, 100),
      b2bDefaultDiscount: Math.max(0, Math.min(50, Math.round(Number(settings.b2bDefaultDiscount) || 0))),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'siteSettings', 'main'), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'siteSettings/main');
    }
  }, []);

  // Explicit Admin Seed Action (Never auto-run on mount)
  const seedInitialCmsData = useCallback(async () => {
    if (!firebaseUser) {
      return { products: 0, machines: 0, orders: 0 };
    }
    const batch = writeBatch(db);
    DEFAULT_CATALOG_PRODUCTS.forEach((prod) => {
      const { cleanId, payload } = buildProductPayload(prod);
      batch.set(doc(db, 'catalogProducts', cleanId), payload);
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

    batch.set(doc(db, 'siteSettings', 'main'), {
      ...DEFAULT_SITE_SETTINGS,
      updatedAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      return {
        products: DEFAULT_CATALOG_PRODUCTS.length,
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
        searchOpen,
        setSearchOpen,
        mobileMenuOpen,
        setMobileMenuOpen,
        favorites,
        toggleFavorite,
        favoritesOpen,
        setFavoritesOpen,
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
        isApprovedB2B,
        catalogProducts,
        productsFromCloud: cloudProducts.length > 0,
        machines,
        machinesFromCloud: cloudMachines.length > 0,
        siteSettings,
        orders,
        quotes,
        allUsers,
        createOrderFromCart,
        saveQuote,
        updateUserProfileSelf,
        requestB2BUpgrade,
        updateOrderNoteSelf,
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
