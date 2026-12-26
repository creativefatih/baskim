export type CustomizerProductId =
  | 'mug'
  | 'magic-mug'
  | 'tee'
  | 'tote'
  | 'phonecase'
  | 'plaque'
  | 'keychain'
  | 'puzzle'
  | 'thermos';

export type PrintEffectId = 'standard' | 'varak' | 'kabartma' | 'magic-heat';

export type TextEffectId = 'none' | 'shadow' | 'outline' | 'retro3d';

export type BlendModeId = 'source-over' | 'multiply' | 'overlay' | 'screen';

export type LayerKind =
  | 'text'
  | 'image'
  | 'shape'
  | 'svg'
  | 'waveform'
  | 'qrcode'
  | 'starmap'
  | 'coordinates';

export type ShapeType = 'circle' | 'rounded-rect' | 'diamond' | 'star' | 'wave' | 'badge';

export interface PrintAreaSpec {
  id: string;
  label: string;
  shortLabel: string;
  widthCm: number;
  heightCm: number;
  aspect: number; // width / height
  canvasW: number;
  canvasH: number;
  safeMarginRatio: number; // 0..0.2
  bleedRatio: number; // 0..0.08
  extraPrice: number;
  riskZones?: Array<{
    label: string;
    x: number; // 0..1
    y: number;
    w: number;
    h: number;
  }>;
  materialTexture: 'ceramic' | 'cotton' | 'canvas' | 'matte-plastic' | 'crystal' | 'metal' | 'cardboard';
}

export interface ProductSpec {
  id: CustomizerProductId;
  label: string;
  shortLabel: string;
  basePrice: number;
  defaultColor: string;
  palette: Array<{ name: string; hex: string }>;
  printAreas: PrintAreaSpec[];
  supportedEffects: PrintEffectId[];
  supportsMagicHeat?: boolean;
  defaultEffect: PrintEffectId;
}

export interface BaseLayer {
  id: string;
  areaId: string;
  kind: LayerKind;
  name: string;
  x: number; // normalized 0..1 center in canvas
  y: number; // normalized 0..1 center in canvas
  width: number; // normalized 0..1 relative to canvasW
  height: number; // normalized 0..1 relative to canvasH
  rotation: number; // degrees
  opacity: number; // 0..1
  visible: boolean;
  locked: boolean;
  groupId?: string | null;
  blendMode?: BlendModeId;
  authorTag?: string; // used by collab mode
}

export interface TextLayer extends BaseLayer {
  kind: 'text';
  text: string;
  fontFamily: string;
  fontSize: number; // relative to canvasH (e.g., 0.08)
  fontWeight: 400 | 600 | 700 | 800;
  color: string;
  align: 'left' | 'center' | 'right';
  letterSpacing: number; // px on canvas
  lineHeight: number; // multiplier
  curved: boolean;
  curveRadius: number; // 0.15..0.6 relative to canvas min dimension
  textEffect: TextEffectId;
  strokeColor: string;
  strokeWidth: number;
  shadowColor: string;
}

export interface ImageLayer extends BaseLayer {
  kind: 'image';
  src: string;
  originalWidth: number;
  originalHeight: number;
  bgRemoved?: boolean;
  filter?: 'none' | 'grayscale' | 'vintage' | 'vivid' | 'high-contrast';
}

export interface ShapeLayer extends BaseLayer {
  kind: 'shape';
  shapeType: ShapeType;
  fillColor: string;
  strokeColor: string;
  strokeWidth: number;
  filled: boolean;
}

export interface SvgLayer extends BaseLayer {
  kind: 'svg';
  svgMarkup: string;
  tintColor?: string;
}

export interface WaveformLayer extends BaseLayer {
  kind: 'waveform';
  bars: number[];
  color: string;
  caption: string;
  showMirror: boolean;
}

export interface QrCodeLayer extends BaseLayer {
  kind: 'qrcode';
  payload: string;
  dataUrl: string;
  fgColor: string;
  bgColor: string;
  label: string;
}

export interface StarMapLayer extends BaseLayer {
  kind: 'starmap';
  svgMarkup: string;
  dateStr: string;
  cityLabel: string;
  lat: number;
  lng: number;
  themeColor: string;
  accentColor: string;
}

export interface CoordinatesLayer extends BaseLayer {
  kind: 'coordinates';
  cityLabel: string;
  lat: number;
  lng: number;
  color: string;
  dateStr: string;
}

export type DesignLayer =
  | TextLayer
  | ImageLayer
  | ShapeLayer
  | SvgLayer
  | WaveformLayer
  | QrCodeLayer
  | StarMapLayer
  | CoordinatesLayer;

export interface CustomizerDoc {
  productId: CustomizerProductId;
  baseColor: string;
  effectId: PrintEffectId;
  activeAreaId: string;
  layers: DesignLayer[];
  qty: number;
  updatedAt: number;
}

export interface SnapGuide {
  axis: 'x' | 'y';
  pos: number; // normalized 0..1
  kind: 'center' | 'golden' | 'layer';
}

export interface PreflightIssue {
  id: string;
  layerId?: string;
  severity: 'ok' | 'warn' | 'error';
  code: 'dpi' | 'contrast' | 'safe-zone' | 'bleed' | 'handle-risk' | 'empty';
  title: string;
  detail: string;
}

export interface PreflightReport {
  score: number; // 0..100
  status: 'ready' | 'warn' | 'error';
  minDpi: number | null;
  issues: PreflightIssue[];
  imageMetrics: Array<{
    layerId: string;
    name: string;
    dpi: number;
    printedCmW: number;
    printedCmH: number;
    status: 'ok' | 'warn' | 'error';
  }>;
}

export interface PriceBreakdown {
  baseUnit: number;
  extraAreasUnit: number;
  effectUnit: number;
  unitTotal: number;
  discountRate: number;
  subtotal: number;
  discountAmount: number;
  grandTotal: number;
  usedAreaLabels: string[];
}

export interface AiVibeVariant {
  title: string;
  description: string;
  headline: string;
  subline: string;
  badgeText: string;
  recommendedBaseColor: string;
  accentColor: string;
  textColor: string;
  fontFamily: string;
  textEffect: TextEffectId;
  curved: boolean;
  includeStarFrame: boolean;
  shapeMotif: 'circle' | 'badge' | 'wave' | 'star' | 'none';
}

export interface AiVectorConcept {
  title: string;
  styleNote: string;
  svgMarkup: string;
  palette: string[];
}

export const PRINT_EFFECTS: Record<
  PrintEffectId,
  { id: PrintEffectId; label: string; description: string; extraPrice: number }
> = {
  standard: {
    id: 'standard',
    label: 'Standart HD',
    description: 'Süblimasyon / DTF / UV 1440 DPI canlı renk baskı',
    extraPrice: 0,
  },
  varak: {
    id: 'varak',
    label: 'Altın Varak',
    description: 'Metalik yansımalı altın/gümüş folyo transfer katmanı',
    extraPrice: 55,
  },
  kabartma: {
    id: 'kabartma',
    label: '3D Kabartma Lak',
    description: 'Dokunsal UV yüksek lak ve spot parlaklık efekti',
    extraPrice: 45,
  },
  'magic-heat': {
    id: 'magic-heat',
    label: 'Isıya Duyarlı Sihirli',
    description: 'Soğukta mat siyah, sıcak suyla beliren termokromik kaplama',
    extraPrice: 70,
  },
};

export const PRODUCT_SPECS: Record<CustomizerProductId, ProductSpec> = {
  mug: {
    id: 'mug',
    label: 'Seramik Kupa',
    shortLabel: 'Kupa',
    basePrice: 145,
    defaultColor: '#FFFFFF',
    palette: [
      { name: 'Porselen Beyaz', hex: '#FFFFFF' },
      { name: 'Mat Siyah', hex: '#141417' },
      { name: 'Lacivert', hex: '#1E293B' },
      { name: 'Turuncu', hex: '#F97316' },
      { name: 'Krem', hex: '#F5EFE6' },
      { name: 'Bordo', hex: '#6B1F2A' },
    ],
    printAreas: [
      {
        id: 'wrap',
        label: '360° Tam Sarma',
        shortLabel: '360° Sarma',
        widthCm: 20,
        heightCm: 9.2,
        aspect: 20 / 9.2,
        canvasW: 1024,
        canvasH: 472,
        safeMarginRatio: 0.06,
        bleedRatio: 0.025,
        extraPrice: 0,
        riskZones: [
          { label: 'Kulp Sol', x: 0, y: 0, w: 0.055, h: 1 },
          { label: 'Kulp Sağ', x: 0.945, y: 0, w: 0.055, h: 1 },
        ],
        materialTexture: 'ceramic',
      },
    ],
    supportedEffects: ['standard', 'varak', 'kabartma'],
    defaultEffect: 'standard',
  },
  'magic-mug': {
    id: 'magic-mug',
    label: 'Isıya Duyarlı Sihirli Kupa',
    shortLabel: 'Sihirli Kupa',
    basePrice: 215,
    defaultColor: '#FFFFFF',
    palette: [
      { name: 'İç Beyaz', hex: '#FFFFFF' },
      { name: 'İç Krem', hex: '#F7F1E3' },
      { name: 'İç Kırmızı', hex: '#991B1B' },
      { name: 'İç Turuncu', hex: '#EA580C' },
    ],
    printAreas: [
      {
        id: 'wrap',
        label: '360° Sihirli Sarma',
        shortLabel: '360° Sarma',
        widthCm: 20,
        heightCm: 9.2,
        aspect: 20 / 9.2,
        canvasW: 1024,
        canvasH: 472,
        safeMarginRatio: 0.06,
        bleedRatio: 0.025,
        extraPrice: 0,
        riskZones: [
          { label: 'Kulp Sol', x: 0, y: 0, w: 0.055, h: 1 },
          { label: 'Kulp Sağ', x: 0.945, y: 0, w: 0.055, h: 1 },
        ],
        materialTexture: 'ceramic',
      },
    ],
    supportedEffects: ['magic-heat', 'varak'],
    supportsMagicHeat: true,
    defaultEffect: 'magic-heat',
  },
  tee: {
    id: 'tee',
    label: 'DTF Pamuk Tişört',
    shortLabel: 'Tişört',
    basePrice: 290,
    defaultColor: '#141417',
    palette: [
      { name: 'Antrasit Siyah', hex: '#141417' },
      { name: 'Optik Beyaz', hex: '#F4F4F5' },
      { name: 'Gece Lacivert', hex: '#1E293B' },
      { name: 'Kül Gri', hex: '#475569' },
      { name: 'Bordo', hex: '#6B1F2A' },
      { name: 'Karadeniz Yeşili', hex: '#14532D' },
    ],
    printAreas: [
      {
        id: 'front',
        label: 'Ön Gövde (28×36 cm)',
        shortLabel: 'Ön',
        widthCm: 28,
        heightCm: 36,
        aspect: 28 / 36,
        canvasW: 700,
        canvasH: 900,
        safeMarginRatio: 0.07,
        bleedRatio: 0.03,
        extraPrice: 0,
        riskZones: [{ label: 'Yaka Dikişi', x: 0.25, y: 0, w: 0.5, h: 0.055 }],
        materialTexture: 'cotton',
      },
      {
        id: 'back',
        label: 'Arka Sırt (28×36 cm)',
        shortLabel: 'Arka',
        widthCm: 28,
        heightCm: 36,
        aspect: 28 / 36,
        canvasW: 700,
        canvasH: 900,
        safeMarginRatio: 0.07,
        bleedRatio: 0.03,
        extraPrice: 65,
        riskZones: [{ label: 'Ense Dikişi', x: 0.28, y: 0, w: 0.44, h: 0.05 }],
        materialTexture: 'cotton',
      },
      {
        id: 'left-chest',
        label: 'Sol Göğüs Arma (10×10 cm)',
        shortLabel: 'Sol Göğüs',
        widthCm: 10,
        heightCm: 10,
        aspect: 1,
        canvasW: 600,
        canvasH: 600,
        safeMarginRatio: 0.08,
        bleedRatio: 0.03,
        extraPrice: 35,
        materialTexture: 'cotton',
      },
      {
        id: 'right-sleeve',
        label: 'Sağ Kol (8×10 cm)',
        shortLabel: 'Sağ Kol',
        widthCm: 8,
        heightCm: 10,
        aspect: 0.8,
        canvasW: 512,
        canvasH: 640,
        safeMarginRatio: 0.08,
        bleedRatio: 0.03,
        extraPrice: 30,
        materialTexture: 'cotton',
      },
      {
        id: 'left-sleeve',
        label: 'Sol Kol (8×10 cm)',
        shortLabel: 'Sol Kol',
        widthCm: 8,
        heightCm: 10,
        aspect: 0.8,
        canvasW: 512,
        canvasH: 640,
        safeMarginRatio: 0.08,
        bleedRatio: 0.03,
        extraPrice: 30,
        materialTexture: 'cotton',
      },
      {
        id: 'neck',
        label: 'Ense Etiketi (7×4 cm)',
        shortLabel: 'Ense',
        widthCm: 7,
        heightCm: 4,
        aspect: 7 / 4,
        canvasW: 700,
        canvasH: 400,
        safeMarginRatio: 0.1,
        bleedRatio: 0.04,
        extraPrice: 25,
        materialTexture: 'cotton',
      },
    ],
    supportedEffects: ['standard', 'varak', 'kabartma'],
    defaultEffect: 'standard',
  },
  tote: {
    id: 'tote',
    label: 'Ham Bez Çanta',
    shortLabel: 'Bez Çanta',
    basePrice: 175,
    defaultColor: '#EFE6D5',
    palette: [
      { name: 'Ham Pamuk', hex: '#EFE6D5' },
      { name: 'Siyah Kanvas', hex: '#141417' },
      { name: 'Lacivert', hex: '#1E293B' },
      { name: 'Terracotta', hex: '#C2410C' },
      { name: 'Zeytin', hex: '#3F6212' },
    ],
    printAreas: [
      {
        id: 'front',
        label: 'Ön Yüz (26×30 cm)',
        shortLabel: 'Ön Yüz',
        widthCm: 26,
        heightCm: 30,
        aspect: 26 / 30,
        canvasW: 650,
        canvasH: 750,
        safeMarginRatio: 0.07,
        bleedRatio: 0.03,
        extraPrice: 0,
        riskZones: [{ label: 'Sap Dikişi', x: 0.2, y: 0, w: 0.6, h: 0.06 }],
        materialTexture: 'canvas',
      },
      {
        id: 'back',
        label: 'Arka Yüz (26×30 cm)',
        shortLabel: 'Arka Yüz',
        widthCm: 26,
        heightCm: 30,
        aspect: 26 / 30,
        canvasW: 650,
        canvasH: 750,
        safeMarginRatio: 0.07,
        bleedRatio: 0.03,
        extraPrice: 45,
        materialTexture: 'canvas',
      },
    ],
    supportedEffects: ['standard', 'varak'],
    defaultEffect: 'standard',
  },
  phonecase: {
    id: 'phonecase',
    label: 'UV Telefon Kılıfı',
    shortLabel: 'Kılıf',
    basePrice: 190,
    defaultColor: '#1E293B',
    palette: [
      { name: 'Gece Lacivert', hex: '#1E293B' },
      { name: 'Mat Siyah', hex: '#141417' },
      { name: 'Buz Beyaz', hex: '#F4F4F5' },
      { name: 'Kiremit', hex: '#9A3412' },
      { name: 'Adaçayı', hex: '#3F6251' },
    ],
    printAreas: [
      {
        id: 'back',
        label: 'Arka Panel (7.4×15.2 cm)',
        shortLabel: 'Arka',
        widthCm: 7.4,
        heightCm: 15.2,
        aspect: 7.4 / 15.2,
        canvasW: 512,
        canvasH: 1052,
        safeMarginRatio: 0.07,
        bleedRatio: 0.035,
        extraPrice: 0,
        riskZones: [{ label: 'Kamera Adası', x: 0.05, y: 0.03, w: 0.43, h: 0.23 }],
        materialTexture: 'matte-plastic',
      },
    ],
    supportedEffects: ['standard', 'kabartma', 'varak'],
    defaultEffect: 'kabartma',
  },
  plaque: {
    id: 'plaque',
    label: 'Kristal Plaket',
    shortLabel: 'Plaket',
    basePrice: 450,
    defaultColor: '#141417',
    palette: [
      { name: 'Obsidyen Siyah', hex: '#141417' },
      { name: 'Koyu Lacivert', hex: '#0F172A' },
      { name: 'Saf Kristal', hex: '#E2E8F0' },
      { name: 'Bordo Kadife', hex: '#4C1D24' },
    ],
    printAreas: [
      {
        id: 'front',
        label: 'Ön Yüzey (15×20 cm)',
        shortLabel: 'Ön',
        widthCm: 15,
        heightCm: 20,
        aspect: 15 / 20,
        canvasW: 600,
        canvasH: 800,
        safeMarginRatio: 0.08,
        bleedRatio: 0.03,
        extraPrice: 0,
        materialTexture: 'crystal',
      },
    ],
    supportedEffects: ['standard', 'varak', 'kabartma'],
    defaultEffect: 'varak',
  },
  keychain: {
    id: 'keychain',
    label: 'Lazer Anahtarlık',
    shortLabel: 'Anahtarlık',
    basePrice: 85,
    defaultColor: '#8B5A2B',
    palette: [
      { name: 'Ceviz Ahşap', hex: '#8B5A2B' },
      { name: 'Meşe', hex: '#C19A6B' },
      { name: 'Füme Metal', hex: '#27272A' },
      { name: 'Siyah Deri', hex: '#141417' },
    ],
    printAreas: [
      {
        id: 'front',
        label: 'Ön Yüz (5×5 cm)',
        shortLabel: 'Ön',
        widthCm: 5,
        heightCm: 5,
        aspect: 1,
        canvasW: 512,
        canvasH: 512,
        safeMarginRatio: 0.1,
        bleedRatio: 0.04,
        extraPrice: 0,
        riskZones: [{ label: 'Halka Deliği', x: 0.4, y: 0, w: 0.2, h: 0.16 }],
        materialTexture: 'metal',
      },
      {
        id: 'back',
        label: 'Arka Yüz (5×5 cm)',
        shortLabel: 'Arka',
        widthCm: 5,
        heightCm: 5,
        aspect: 1,
        canvasW: 512,
        canvasH: 512,
        safeMarginRatio: 0.1,
        bleedRatio: 0.04,
        extraPrice: 20,
        materialTexture: 'metal',
      },
    ],
    supportedEffects: ['standard', 'varak'],
    defaultEffect: 'standard',
  },
  puzzle: {
    id: 'puzzle',
    label: 'Özel Puzzle (A4)',
    shortLabel: 'Puzzle',
    basePrice: 195,
    defaultColor: '#FFFFFF',
    palette: [
      { name: 'Parlak Beyaz', hex: '#FFFFFF' },
      { name: 'Krem Karton', hex: '#F5EFE6' },
      { name: 'Mat Siyah', hex: '#141417' },
    ],
    printAreas: [
      {
        id: 'front',
        label: 'Tam Yüzey (29×20 cm)',
        shortLabel: 'Tam',
        widthCm: 29,
        heightCm: 20,
        aspect: 29 / 20,
        canvasW: 870,
        canvasH: 600,
        safeMarginRatio: 0.05,
        bleedRatio: 0.03,
        extraPrice: 0,
        materialTexture: 'cardboard',
      },
    ],
    supportedEffects: ['standard', 'kabartma'],
    defaultEffect: 'standard',
  },
  thermos: {
    id: 'thermos',
    label: 'Lazer Termos (500 ml)',
    shortLabel: 'Termos',
    basePrice: 380,
    defaultColor: '#141417',
    palette: [
      { name: 'Mat Siyah', hex: '#141417' },
      { name: 'Fırçalanmış Çelik', hex: '#94A3B8' },
      { name: 'Gece Lacivert', hex: '#1E293B' },
      { name: 'Endüstriyel Turuncu', hex: '#EA580C' },
      { name: 'Haki Yeşil', hex: '#365314' },
    ],
    printAreas: [
      {
        id: 'wrap',
        label: 'Döner Silindir (21×14 cm)',
        shortLabel: 'Silindir',
        widthCm: 21,
        heightCm: 14,
        aspect: 21 / 14,
        canvasW: 960,
        canvasH: 640,
        safeMarginRatio: 0.07,
        bleedRatio: 0.03,
        extraPrice: 0,
        materialTexture: 'metal',
      },
    ],
    supportedEffects: ['standard', 'varak'],
    defaultEffect: 'standard',
  },
};

export const FONT_OPTIONS = [
  { label: 'Plus Jakarta Sans', value: 'Plus Jakarta Sans' },
  { label: 'Inter', value: 'Inter' },
  { label: 'Spline Sans Mono', value: 'Spline Sans Mono' },
  { label: 'Georgia (Klasik)', value: 'Georgia' },
];

export function calculateDynamicPrice(doc: CustomizerDoc): PriceBreakdown {
  const spec = PRODUCT_SPECS[doc.productId];
  const primaryAreaId = spec.printAreas[0]?.id;
  const usedAreaIds = new Set<string>();
  for (const layer of doc.layers) {
    if (layer.visible) usedAreaIds.add(layer.areaId);
  }

  let extraAreasUnit = 0;
  const usedAreaLabels: string[] = [];
  for (const area of spec.printAreas) {
    if (usedAreaIds.has(area.id)) {
      usedAreaLabels.push(area.shortLabel);
      if (area.id !== primaryAreaId) {
        extraAreasUnit += area.extraPrice;
      }
    }
  }
  if (usedAreaLabels.length === 0 && spec.printAreas[0]) {
    usedAreaLabels.push(spec.printAreas[0].shortLabel);
  }

  const effectDef = PRINT_EFFECTS[doc.effectId];
  const effectUnit =
    doc.productId === 'magic-mug' && doc.effectId === 'magic-heat' ? 0 : effectDef.extraPrice;

  const baseUnit = spec.basePrice;
  const unitTotal = baseUnit + extraAreasUnit + effectUnit;
  const qty = Math.max(1, doc.qty);

  let discountRate = 0;
  if (qty >= 100) discountRate = 0.25;
  else if (qty >= 50) discountRate = 0.18;
  else if (qty >= 20) discountRate = 0.12;
  else if (qty >= 10) discountRate = 0.08;
  else if (qty >= 5) discountRate = 0.04;

  const subtotal = unitTotal * qty;
  const discountAmount = Math.round(subtotal * discountRate);
  const grandTotal = subtotal - discountAmount;

  return {
    baseUnit,
    extraAreasUnit,
    effectUnit,
    unitTotal,
    discountRate,
    subtotal,
    discountAmount,
    grandTotal,
    usedAreaLabels,
  };
}

export function createLayerId(prefix = 'lyr'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
