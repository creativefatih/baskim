import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCsvContent,
  computeCartTotals,
  filterAndSortProducts,
  getDiscountPercent,
  normalizeCouponCode,
  StoreCouponRecord,
  StoreFilterableProduct,
  validateAndApplyCoupon,
} from './ecommerce';

const SAMPLE_CONFIG = {
  freeShippingThreshold: 1500,
  standardShippingFee: 89,
  expressShippingFee: 179,
  codFee: 45,
  taxRate: 20,
};

const PERCENT_COUPON: StoreCouponRecord = {
  id: 'c-10',
  code: 'TRABZON10',
  title: '%10 İndirim',
  discountType: 'percent',
  value: 10,
  minOrderTotal: 500,
  usageLimit: 100,
  usedCount: 5,
  expiresAt: '2099-12-31',
  active: true,
};

const FIXED_COUPON: StoreCouponRecord = {
  id: 'c-150',
  code: 'BASKI150',
  title: '150 TL İndirim',
  discountType: 'fixed',
  value: 150,
  minOrderTotal: 1000,
  usageLimit: 0,
  usedCount: 0,
  active: true,
};

describe('ecommerce utilities', () => {
  it('computes discount percentages safely', () => {
    assert.equal(getDiscountPercent(210, 280), 25);
    assert.equal(getDiscountPercent(200, 200), 0);
    assert.equal(getDiscountPercent(200, 150), 0);
    assert.equal(getDiscountPercent(0, 100), 0);
  });

  it('normalizes coupon codes', () => {
    assert.equal(normalizeCouponCode('  trabzon10! '), 'TRABZON10');
  });

  it('validates percent, fixed, min total, expired, and exhausted coupons', () => {
    const ok = validateAndApplyCoupon(PERCENT_COUPON, 1000, '2026-12-27');
    assert.equal(ok.valid, true);
    assert.equal(ok.discountAmount, 100);

    const tooLow = validateAndApplyCoupon(PERCENT_COUPON, 300, '2026-12-27');
    assert.equal(tooLow.valid, false);

    const expired = validateAndApplyCoupon(
      { ...PERCENT_COUPON, expiresAt: '2020-01-01' },
      1000,
      '2026-12-27'
    );
    assert.equal(expired.valid, false);

    const exhausted = validateAndApplyCoupon(
      { ...PERCENT_COUPON, usageLimit: 5, usedCount: 5 },
      1000,
      '2026-12-27'
    );
    assert.equal(exhausted.valid, false);

    const fixedOk = validateAndApplyCoupon(FIXED_COUPON, 1200, '2026-12-27');
    assert.equal(fixedOk.valid, true);
    assert.equal(fixedOk.discountAmount, 150);
  });

  it('computes cart totals with B2B discount, coupon, KDV, shipping and COD', () => {
    const res = computeCartTotals({
      items: [{ price: 1000, qty: 2 }], // 2000
      b2bDiscountRate: 10, // -200 -> 1800
      coupon: PERCENT_COUPON, // -180 -> 1620
      shippingMethod: 'standard', // >= 1500 -> free
      paymentMethod: 'cod', // +45
      config: SAMPLE_CONFIG,
    });
    assert.equal(res.subtotal, 2000);
    assert.equal(res.b2bDiscountAmount, 200);
    assert.equal(res.couponDiscountAmount, 180);
    assert.equal(res.discountedSubtotal, 1620);
    assert.equal(res.taxAmount, 324);
    assert.equal(res.shippingFee, 0);
    assert.equal(res.codFee, 45);
    assert.equal(res.qualifiesFreeShipping, true);
    assert.equal(res.grandTotal, 1989);
  });

  it('charges standard shipping under threshold and free for pickup', () => {
    const std = computeCartTotals({
      items: [{ price: 500, qty: 1 }],
      shippingMethod: 'standard',
      paymentMethod: 'card',
      config: SAMPLE_CONFIG,
    });
    assert.equal(std.shippingFee, 89);
    assert.equal(std.freeShippingRemaining, 1000);

    const pickup = computeCartTotals({
      items: [{ price: 500, qty: 1 }],
      shippingMethod: 'pickup',
      paymentMethod: 'transfer',
      config: SAMPLE_CONFIG,
    });
    assert.equal(pickup.shippingFee, 0);
    assert.equal(pickup.codFee, 0);
  });

  it('filters and sorts products accurately', () => {
    const items: StoreFilterableProduct[] = [
      {
        id: 'a',
        category: 'hediyelik',
        title: 'Sihirli Kupa',
        subtitle: 'Seramik',
        tech: 'Süblimasyon',
        price: 210,
        b2bPrice: 170,
        compareAtPrice: 280,
        stockStatus: 'in_stock',
        rating: 4.9,
        featured: true,
        active: true,
      },
      {
        id: 'b',
        category: 'tekstil',
        title: 'Hoodie',
        subtitle: 'Pamuk',
        tech: 'DTF',
        price: 680,
        b2bPrice: 545,
        stockStatus: 'out_of_stock',
        rating: 4.5,
        active: true,
      },
      {
        id: 'c',
        category: 'hediyelik',
        title: 'Pasif Ürün',
        subtitle: 'Gizli',
        tech: 'UV',
        price: 100,
        b2bPrice: 80,
        stockStatus: 'in_stock',
        active: false,
      },
    ];

    const onlyCat = filterAndSortProducts(items, {
      category: 'hediyelik',
      query: '',
      sort: 'price_asc',
    });
    assert.deepEqual(
      onlyCat.map((p) => p.id),
      ['a']
    );

    const inStockDiscounted = filterAndSortProducts(items, {
      category: 'all',
      query: '',
      onlyInStock: true,
      onlyDiscounted: true,
      sort: 'discount',
    });
    assert.deepEqual(
      inStockDiscounted.map((p) => p.id),
      ['a']
    );
  });

  it('neutralizes CSV formula injection and escapes quotes', () => {
    const csv = buildCsvContent(['Ad', 'Not'], [['=SUM(A1)', 'Test "A"']]);
    assert.equal(csv, '"Ad";"Not"\n"\'=SUM(A1)";"Test ""A"""');
  });
});
