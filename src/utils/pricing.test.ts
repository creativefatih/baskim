import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateProductOrderPrice, getVolumeDiscountPercent } from './pricing';

test('getVolumeDiscountPercent returns expected tier brackets', () => {
  assert.equal(getVolumeDiscountPercent(1), 0);
  assert.equal(getVolumeDiscountPercent(9), 0);
  assert.equal(getVolumeDiscountPercent(10), 7);
  assert.equal(getVolumeDiscountPercent(25), 12);
  assert.equal(getVolumeDiscountPercent(50), 18);
  assert.equal(getVolumeDiscountPercent(200), 18);
});

test('calculateProductOrderPrice applies retail volume discount and finish multiplier', () => {
  const single = calculateProductOrderPrice({
    retailPrice: 200,
    b2bPrice: 150,
    isB2B: false,
    qty: 1,
    finishId: 'standard',
  });
  assert.equal(single.effectiveUnitPrice, 200);
  assert.equal(single.subtotal, 200);
  assert.equal(single.savings, 0);

  const bulk = calculateProductOrderPrice({
    retailPrice: 200,
    b2bPrice: 150,
    isB2B: false,
    qty: 50,
    finishId: 'standard',
  });
  assert.equal(bulk.tierDiscountPercent, 18);
  assert.equal(bulk.effectiveUnitPrice, 164);
  assert.equal(bulk.subtotal, 8200);
  assert.equal(bulk.savings, 1800);

  const express = calculateProductOrderPrice({
    retailPrice: 200,
    b2bPrice: 150,
    isB2B: false,
    qty: 1,
    finishId: 'express',
  });
  assert.equal(express.effectiveUnitPrice, 220);
  assert.equal(express.subtotal, 220);
});

test('calculateProductOrderPrice applies B2B wholesale pricing and 50+ extra tier', () => {
  const b2bSmall = calculateProductOrderPrice({
    retailPrice: 400,
    b2bPrice: 300,
    isB2B: true,
    qty: 10,
    finishId: 'standard',
  });
  assert.equal(b2bSmall.effectiveUnitPrice, 300);
  assert.equal(b2bSmall.subtotal, 3000);
  assert.equal(b2bSmall.savings, 1000);

  const b2bLarge = calculateProductOrderPrice({
    retailPrice: 400,
    b2bPrice: 300,
    isB2B: true,
    qty: 60,
    finishId: 'double_side',
  });
  assert.equal(b2bLarge.tierDiscountPercent, 5);
  assert.equal(b2bLarge.effectiveUnitPrice, Math.round(300 * 0.95 * 1.15));
  assert.equal(b2bLarge.subtotal, b2bLarge.effectiveUnitPrice * 60);
});
