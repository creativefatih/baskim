export type StoreCouponType = 'percent' | 'fixed';

export interface StoreCouponRecord {
  id: string;
  code: string;
  title: string;
  discountType: StoreCouponType;
  value: number;
  minOrderTotal: number;
  usageLimit: number;
  usedCount: number;
  expiresAt?: string;
  active: boolean;
}

export type ShippingMethodId = 'pickup' | 'standard' | 'express';
export type PaymentMethodId = 'card' | 'transfer' | 'cod';

export interface ShippingConfig {
  freeShippingThreshold: number;
  standardShippingFee: number;
  expressShippingFee: number;
  codFee: number;
  taxRate: number; // percentage e.g. 20
}

export interface AppliedCouponSummary {
  code: string;
  title: string;
  discountType: StoreCouponType;
  value: number;
  discountAmount: number;
}

export interface CartTotalsInput {
  items: { price: number; qty: number }[];
  b2bDiscountRate?: number;
  coupon?: StoreCouponRecord | null;
  shippingMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
  config: ShippingConfig;
}

export interface CartTotalsResult {
  subtotal: number;
  b2bDiscountAmount: number;
  afterB2bSubtotal: number;
  couponDiscountAmount: number;
  discountedSubtotal: number;
  taxAmount: number;
  shippingFee: number;
  codFee: number;
  grandTotal: number;
  freeShippingRemaining: number;
  freeShippingProgress: number; // 0..100
  qualifiesFreeShipping: boolean;
}

export type StoreSortKey =
  | 'featured'
  | 'price_asc'
  | 'price_desc'
  | 'newest'
  | 'rating'
  | 'discount';

export interface StoreFilterableProduct {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  tech: string;
  price: number;
  b2bPrice: number;
  compareAtPrice?: number;
  sku?: string;
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock';
  stockQty?: number;
  rating?: number;
  featured?: boolean;
  bestSeller?: boolean;
  tags?: string[];
  active: boolean;
  sortOrder?: number;
}

export interface StoreFilterCriteria {
  category: string; // 'all' or category id
  query: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  onlyInStock?: boolean;
  onlyDiscounted?: boolean;
  onlyFeatured?: boolean;
  sort: StoreSortKey;
  useB2BPrice?: boolean;
}

export function formatTRY(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${safe.toLocaleString('tr-TR')} ₺`;
}

export function getDiscountPercent(price: number, compareAtPrice?: number): number {
  if (!compareAtPrice || compareAtPrice <= price || price <= 0) return 0;
  return Math.min(90, Math.round(((compareAtPrice - price) / compareAtPrice) * 100));
}

export function normalizeCouponCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 32);
}

export interface CouponValidationResult {
  valid: boolean;
  discountAmount: number;
  message: string;
}

export function validateAndApplyCoupon(
  coupon: StoreCouponRecord | null | undefined,
  subtotal: number,
  nowIsoDate?: string
): CouponValidationResult {
  if (!coupon) {
    return { valid: false, discountAmount: 0, message: 'Kupon kodu bulunamadı.' };
  }
  if (!coupon.active) {
    return { valid: false, discountAmount: 0, message: 'Bu kupon kodu artık aktif değil.' };
  }
  if (coupon.expiresAt && coupon.expiresAt.trim()) {
    const today = (nowIsoDate || new Date().toISOString()).slice(0, 10);
    if (coupon.expiresAt.slice(0, 10) < today) {
      return { valid: false, discountAmount: 0, message: 'Bu kupon kodunun süresi dolmuştur.' };
    }
  }
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, discountAmount: 0, message: 'Bu kupon kodunun kullanım limiti dolmuştur.' };
  }
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);
  if (coupon.minOrderTotal > 0 && safeSubtotal < coupon.minOrderTotal) {
    return {
      valid: false,
      discountAmount: 0,
      message: `Bu kupon en az ${formatTRY(coupon.minOrderTotal)} tutarındaki siparişlerde geçerlidir.`,
    };
  }
  let discount = 0;
  if (coupon.discountType === 'percent') {
    const pct = Math.max(0, Math.min(90, Number(coupon.value) || 0));
    discount = Math.round((safeSubtotal * pct) / 100);
  } else {
    discount = Math.round(Math.max(0, Number(coupon.value) || 0));
  }
  discount = Math.min(safeSubtotal, discount);
  return {
    valid: true,
    discountAmount: discount,
    message: `${coupon.code} kuponu uygulandı (-${formatTRY(discount)}).`,
  };
}

export function computeCartTotals(input: CartTotalsInput): CartTotalsResult {
  const subtotal = Math.max(
    0,
    Math.round(
      input.items.reduce(
        (sum, item) => sum + Math.max(0, Number(item.price) || 0) * Math.max(0, Number(item.qty) || 0),
        0
      )
    )
  );

  const b2bPct = Math.max(0, Math.min(50, Number(input.b2bDiscountRate) || 0));
  const b2bDiscountAmount = b2bPct > 0 ? Math.round((subtotal * b2bPct) / 100) : 0;
  const afterB2bSubtotal = Math.max(0, subtotal - b2bDiscountAmount);

  let couponDiscountAmount = 0;
  if (input.coupon) {
    const check = validateAndApplyCoupon(input.coupon, afterB2bSubtotal);
    if (check.valid) {
      couponDiscountAmount = check.discountAmount;
    }
  }
  const discountedSubtotal = Math.max(0, afterB2bSubtotal - couponDiscountAmount);

  const threshold = Math.max(0, Number(input.config.freeShippingThreshold) || 0);
  const qualifiesFreeShipping = threshold > 0 && discountedSubtotal >= threshold;
  const freeShippingRemaining = qualifiesFreeShipping ? 0 : Math.max(0, threshold - discountedSubtotal);
  const freeShippingProgress =
    threshold > 0 ? Math.min(100, Math.round((discountedSubtotal / threshold) * 100)) : 100;

  let shippingFee = 0;
  if (discountedSubtotal > 0) {
    if (input.shippingMethod === 'pickup') {
      shippingFee = 0;
    } else if (input.shippingMethod === 'express') {
      shippingFee = Math.max(0, Math.round(Number(input.config.expressShippingFee) || 0));
    } else {
      shippingFee = qualifiesFreeShipping
        ? 0
        : Math.max(0, Math.round(Number(input.config.standardShippingFee) || 0));
    }
  }

  const codFee =
    discountedSubtotal > 0 && input.paymentMethod === 'cod'
      ? Math.max(0, Math.round(Number(input.config.codFee) || 0))
      : 0;

  const taxRate = Math.max(0, Math.min(40, Number(input.config.taxRate) || 0));
  const taxAmount = Math.round((discountedSubtotal * taxRate) / 100);
  const grandTotal = discountedSubtotal + taxAmount + shippingFee + codFee;

  return {
    subtotal,
    b2bDiscountAmount,
    afterB2bSubtotal,
    couponDiscountAmount,
    discountedSubtotal,
    taxAmount,
    shippingFee,
    codFee,
    grandTotal,
    freeShippingRemaining,
    freeShippingProgress,
    qualifiesFreeShipping,
  };
}

export function filterAndSortProducts<T extends StoreFilterableProduct>(
  products: T[],
  criteria: StoreFilterCriteria
): T[] {
  const q = criteria.query.trim().toLocaleLowerCase('tr-TR');
  const getEffectivePrice = (p: T) => (criteria.useB2BPrice && p.b2bPrice > 0 ? p.b2bPrice : p.price);

  const filtered = products.filter((p) => {
    if (!p.active) return false;
    if (criteria.category && criteria.category !== 'all' && p.category !== criteria.category) {
      return false;
    }
    const price = getEffectivePrice(p);
    if (criteria.minPrice !== null && criteria.minPrice !== undefined && price < criteria.minPrice) {
      return false;
    }
    if (criteria.maxPrice !== null && criteria.maxPrice !== undefined && price > criteria.maxPrice) {
      return false;
    }
    if (criteria.onlyInStock && p.stockStatus === 'out_of_stock') {
      return false;
    }
    if (criteria.onlyDiscounted && getDiscountPercent(p.price, p.compareAtPrice) <= 0) {
      return false;
    }
    if (criteria.onlyFeatured && !p.featured && !p.bestSeller) {
      return false;
    }
    if (q) {
      const haystack = [
        p.title,
        p.subtitle,
        p.tech,
        p.category,
        p.sku || '',
        ...(p.tags || []),
      ]
        .join(' ')
        .toLocaleLowerCase('tr-TR');
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (criteria.sort) {
      case 'price_asc':
        return getEffectivePrice(a) - getEffectivePrice(b);
      case 'price_desc':
        return getEffectivePrice(b) - getEffectivePrice(a);
      case 'rating':
        return (b.rating || 0) - (a.rating || 0);
      case 'discount':
        return (
          getDiscountPercent(b.price, b.compareAtPrice) -
          getDiscountPercent(a.price, a.compareAtPrice)
        );
      case 'newest':
        return (b.sortOrder ?? 0) - (a.sortOrder ?? 0);
      case 'featured':
      default: {
        const scoreA = (a.featured ? 4 : 0) + (a.bestSeller ? 2 : 0);
        const scoreB = (b.featured ? 4 : 0) + (b.bestSeller ? 2 : 0);
        if (scoreB !== scoreA) return scoreB - scoreA;
        return (a.sortOrder ?? 99) - (b.sortOrder ?? 99);
      }
    }
  });
  return sorted;
}

export function sanitizeCsvCell(value: unknown): string {
  const raw = String(value ?? '').replace(/\r?\n/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  const escaped = neutralized.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildCsvContent(headers: string[], rows: unknown[][]): string {
  const headerLine = headers.map(sanitizeCsvCell).join(';');
  const bodyLines = rows.map((row) => row.map(sanitizeCsvCell).join(';'));
  return [headerLine, ...bodyLines].join('\n');
}
