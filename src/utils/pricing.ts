export type ProductFinishId = 'standard' | 'double_side' | 'express';

export interface ProductFinishOption {
  id: ProductFinishId;
  label: string;
  description: string;
  multiplier: number;
}

export const PRODUCT_FINISH_OPTIONS: ProductFinishOption[] = [
  {
    id: 'standard',
    label: 'Standart Üretim',
    description: '300 DPI renk kontrollü standart teslim (2-3 iş günü)',
    multiplier: 1,
  },
  {
    id: 'double_side',
    label: 'Çift Yüz / Özel Katman',
    description: 'Ek baskı yüzeyi, kabartma lak veya çift taraflı uygulama (+%15)',
    multiplier: 1.15,
  },
  {
    id: 'express',
    label: 'Aynı Gün Ekspres Hat',
    description: 'Öncelikli üretim sırası ve hızlı çıkış (+%10)',
    multiplier: 1.1,
  },
];

export interface ProductPriceCalculation {
  qty: number;
  baseUnitPrice: number;
  tierDiscountPercent: number;
  finishMultiplier: number;
  effectiveUnitPrice: number;
  subtotal: number;
  savings: number;
}

export function getVolumeDiscountPercent(qty: number): number {
  const safeQty = Math.max(1, Math.floor(qty));
  if (safeQty >= 50) return 18;
  if (safeQty >= 25) return 12;
  if (safeQty >= 10) return 7;
  return 0;
}

export function calculateProductOrderPrice(params: {
  retailPrice: number;
  b2bPrice: number;
  isB2B: boolean;
  qty: number;
  finishId?: ProductFinishId;
}): ProductPriceCalculation {
  const safeQty = Math.max(1, Math.min(5000, Math.floor(Number(params.qty) || 1)));
  const retail = Math.max(0, Number(params.retailPrice) || 0);
  const b2b = Math.max(0, Number(params.b2bPrice) || retail);
  const baseUnitPrice = params.isB2B ? Math.min(retail, b2b) : retail;

  const finishOpt =
    PRODUCT_FINISH_OPTIONS.find((opt) => opt.id === params.finishId) ?? PRODUCT_FINISH_OPTIONS[0];

  // B2B users already receive wholesale pricing; volume discount applies cleanly for retail orders
  // and additional 5% bulk discount for 50+ B2B orders.
  const tierDiscountPercent = params.isB2B
    ? safeQty >= 50
      ? 5
      : 0
    : getVolumeDiscountPercent(safeQty);

  const discountedUnit = baseUnitPrice * (1 - tierDiscountPercent / 100);
  const effectiveUnitPrice = Math.round(discountedUnit * finishOpt.multiplier);
  const subtotal = effectiveUnitPrice * safeQty;
  const undiscountedTotal = Math.round(retail * finishOpt.multiplier) * safeQty;
  const savings = Math.max(0, undiscountedTotal - subtotal);

  return {
    qty: safeQty,
    baseUnitPrice,
    tierDiscountPercent,
    finishMultiplier: finishOpt.multiplier,
    effectiveUnitPrice,
    subtotal,
    savings,
  };
}
