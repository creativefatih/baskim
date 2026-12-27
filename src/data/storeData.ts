import { PaymentMethodId, ShippingMethodId, StoreCouponRecord } from '../utils/ecommerce';

export interface ProductVariant {
  id: string;
  label: string;
  priceDelta: number;
  stockQty?: number;
}

export interface StoreCategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  accentColor: string;
  sortOrder: number;
  active: boolean;
}

export interface StoreReviewRecord {
  id: string;
  productId: string;
  authorName: string;
  ownerUid?: string;
  rating: number; // 1..5
  comment: string;
  approved: boolean;
  createdAt: string;
}

export interface HeroSlideRecord {
  src: string;
  alt: string;
  badge: string;
  headline: string;
  subtitle: string;
}

export interface SocialLinksRecord {
  instagram?: string;
  facebook?: string;
  youtube?: string;
  linkedin?: string;
  x?: string;
}

export const DEFAULT_SOCIAL_LINKS: SocialLinksRecord = {
  instagram: '',
  facebook: '',
  youtube: '',
  linkedin: '',
  x: '',
};

export const DEFAULT_STORE_CATEGORIES: StoreCategoryRecord[] = [
  {
    id: 'hediyelik',
    name: 'Kişiye Özel Hediyelik',
    slug: 'hediyelik',
    description: 'Sihirli kupa, termos, tablo ve özel kutulu hediyelikler',
    accentColor: '#0098E5',
    sortOrder: 1,
    active: true,
  },
  {
    id: 'tekstil',
    name: 'Tekstil & Giyim',
    slug: 'tekstil',
    description: 'DTF baskılı tişört, oversize hoodie ve iş kıyafetleri',
    accentColor: '#F4006B',
    sortOrder: 2,
    active: true,
  },
  {
    id: 'tabela',
    name: 'Tabela & Reklam',
    slug: 'tabela',
    description: 'Işıklı kutu harf, kompozit cephe ve yönlendirme levhaları',
    accentColor: '#001C3E',
    sortOrder: 3,
    active: true,
  },
  {
    id: 'promosyon',
    name: 'Kurumsal Promosyon',
    slug: 'promosyon',
    description: 'Lazer kazımalı termos, VIP hoş geldin kiti ve ofis setleri',
    accentColor: '#B48A00',
    sortOrder: 4,
    active: true,
  },
  {
    id: 'lazer',
    name: 'Lazer Kesim & Pleksi',
    slug: 'lazer',
    description: 'CNC optik kesim pleksi stand, QR masa kartı ve dekorlar',
    accentColor: '#0098E5',
    sortOrder: 5,
    active: true,
  },
  {
    id: 'matbaa',
    name: 'Dijital Baskı & Matbaa',
    slug: 'matbaa',
    description: 'Vinil branda, afiş, laminasyonlu folyo ve etiket çözümleri',
    accentColor: '#F4006B',
    sortOrder: 6,
    active: true,
  },
  {
    id: 'okul',
    name: 'Okul & Mezuniyet',
    slug: 'okul',
    description: 'Kolej montu, mezuniyet şalı ve kurumsal öğrenci setleri',
    accentColor: '#001C3E',
    sortOrder: 7,
    active: true,
  },
  {
    id: 'trabzon',
    name: 'Trabzon Özel Seri',
    slug: 'trabzon',
    description: 'Karadeniz motifli ceviz plaket, kupa ve yöresel hatıra ürünleri',
    accentColor: '#FCD400',
    sortOrder: 8,
    active: true,
  },
];

export const DEFAULT_COUPONS: StoreCouponRecord[] = [
  {
    id: 'TRABZON10',
    code: 'TRABZON10',
    title: 'Trabzon Özel %10 İndirim',
    discountType: 'percent',
    value: 10,
    minOrderTotal: 500,
    usageLimit: 500,
    usedCount: 38,
    expiresAt: '2027-12-31',
    active: true,
  },
  {
    id: 'HOSGELDIN15',
    code: 'HOSGELDIN15',
    title: 'İlk Siparişe %15 İndirim',
    discountType: 'percent',
    value: 15,
    minOrderTotal: 750,
    usageLimit: 250,
    usedCount: 19,
    expiresAt: '2027-12-31',
    active: true,
  },
  {
    id: 'BASKI150',
    code: 'BASKI150',
    title: '1.250 ₺ Üzerine 150 ₺ İndirim',
    discountType: 'fixed',
    value: 150,
    minOrderTotal: 1250,
    usageLimit: 150,
    usedCount: 11,
    expiresAt: '2027-12-31',
    active: true,
  },
];

export const DEFAULT_REVIEWS: StoreReviewRecord[] = [
  {
    id: 'rev-1',
    productId: 'p-magic-mug',
    authorName: 'Murat Kaya',
    rating: 5,
    comment: 'Sihirli kupalarda baskı kalitesi çok net, sıcak suyla renkler canlı şekilde çıkıyor.',
    approved: true,
    createdAt: '14.12.2026',
  },
  {
    id: 'rev-2',
    productId: 'p-steel-thermos',
    authorName: 'Selin Demir',
    rating: 5,
    comment: 'Şirket ekibimiz için 40 adet isim yazılı termos yaptırdık. Fiber lazer kazıma kusursuz.',
    approved: true,
    createdAt: '10.12.2026',
  },
  {
    id: 'rev-3',
    productId: 'p-dtf-hoodie',
    authorName: 'Emre Aydın',
    rating: 5,
    comment: 'Defalarca yıkamamıza rağmen DTF baskıda hiçbir çatlama ya da solma olmadı.',
    approved: true,
    createdAt: '05.12.2026',
  },
  {
    id: 'rev-4',
    productId: 'p-walnut-plaque',
    authorName: 'Hakan Yılmaz',
    rating: 5,
    comment: 'Trabzon motifli ceviz plaket tam hediyelik. Aynı gün teslim aldık.',
    approved: true,
    createdAt: '28.11.2026',
  },
  {
    id: 'rev-5',
    productId: 'p-corp-kit',
    authorName: 'Zeynep Öztürk',
    rating: 4,
    comment: 'Kurumsal karşılama kutularımız özenli paketlenmiş şekilde elimize ulaştı.',
    approved: true,
    createdAt: '21.11.2026',
  },
];

export const SHIPPING_OPTIONS: {
  id: ShippingMethodId;
  title: string;
  desc: string;
  eta: string;
}[] = [
  {
    id: 'standard',
    title: 'Standart Sigortalı Kargo',
    desc: '81 ile korumalı ambalajla teslimat',
    eta: '2-3 İş Günü',
  },
  {
    id: 'express',
    title: 'Ekspres Öncelikli Kargo',
    desc: 'Aynı gün baskı önceliği ve hızlı çıkış',
    eta: '1-2 İş Günü',
  },
  {
    id: 'pickup',
    title: 'Ortahisar Tesisinden Teslim',
    desc: 'Kargo ücreti yok, hazır olunca bildirim',
    eta: 'Aynı Gün',
  },
];

export const PAYMENT_OPTIONS: {
  id: PaymentMethodId;
  title: string;
  desc: string;
}[] = [
  {
    id: 'card',
    title: 'Kredi / Banka Kartı (Güvenli Talep)',
    desc: 'Sipariş sonrası güvenli ödeme bağlantısı SMS/e-posta ile iletilir',
  },
  {
    id: 'transfer',
    title: 'Havale / EFT',
    desc: 'Onay ekranındaki kurumsal IBAN bilgisine açıklama koduyla ödeme',
  },
  {
    id: 'cod',
    title: 'Kapıda Ödeme',
    desc: 'Teslimat sırasında nakit veya kart ile ödeme',
  },
];

export interface ProductEnrichment {
  sku: string;
  compareAtPrice?: number;
  stockQty: number;
  rating: number;
  reviewCount: number;
  featured?: boolean;
  bestSeller?: boolean;
  tags: string[];
  description: string;
  variants?: ProductVariant[];
  sortOrder: number;
}

export const PRODUCT_ENRICHMENT: Record<string, ProductEnrichment> = {
  'p-magic-mug': {
    sku: 'TBM-KUP-001',
    compareAtPrice: 275,
    stockQty: 185,
    rating: 4.9,
    reviewCount: 42,
    featured: true,
    bestSeller: true,
    tags: ['kupa', 'süblimasyon', 'hediyelik', 'kişiye özel'],
    description:
      '330 ml 1. kalite seramik gövde üzerine yüksek ısıda transfer edilen süblimasyon baskı. Oda sıcaklığında mat siyah görünür, sıcak içecek döküldüğünde tasarımınız yüksek canlılıkla belirir.',
    variants: [
      { id: 'v-single', label: 'Tekli (1 Adet)', priceDelta: 0, stockQty: 120 },
      { id: 'v-pack5', label: '5’li Avantaj Seti', priceDelta: 740, stockQty: 40 },
      { id: 'v-box', label: 'Özel Hediye Kutulu', priceDelta: 65, stockQty: 65 },
    ],
    sortOrder: 1,
  },
  'p-steel-thermos': {
    sku: 'TBM-TRM-002',
    compareAtPrice: 520,
    stockQty: 94,
    rating: 4.9,
    reviewCount: 31,
    featured: true,
    bestSeller: true,
    tags: ['termos', 'lazer kazıma', 'promosyon', 'çelik'],
    description:
      '304 paslanmaz çift duvarlı vakumlu çelik termos. 12 saat sıcak / 24 saat soğuk tutma özelliği ve 50W fiber lazerle ömür boyu silinmeyen logo veya isim kazıma.',
    variants: [
      { id: 'v-black', label: 'Mat Siyah 500 ml', priceDelta: 0, stockQty: 50 },
      { id: 'v-navy', label: 'Lacivert 500 ml', priceDelta: 25, stockQty: 24 },
      { id: 'v-steel', label: '750 ml Kurumsal', priceDelta: 140, stockQty: 20 },
    ],
    sortOrder: 2,
  },
  'p-dtf-hoodie': {
    sku: 'TBM-TKS-003',
    compareAtPrice: 820,
    stockQty: 62,
    rating: 4.8,
    reviewCount: 27,
    featured: true,
    tags: ['hoodie', 'dtf', 'tekstil', 'oversize'],
    description:
      '320 gr 3 iplik şardonlu %100 pamuk oversize hoodie. Yüksek esneklikli, nefes alabilen ve 50+ yıkamaya dayanıklı CMYK+Beyaz DTF transfer baskı.',
    variants: [
      { id: 'v-s', label: 'S Beden / Siyah', priceDelta: 0, stockQty: 14 },
      { id: 'v-m', label: 'M Beden / Siyah', priceDelta: 0, stockQty: 18 },
      { id: 'v-l', label: 'L Beden / Lacivert', priceDelta: 0, stockQty: 20 },
      { id: 'v-xl', label: 'XL Beden / Çift Yön Baskı', priceDelta: 120, stockQty: 10 },
    ],
    sortOrder: 3,
  },
  'p-dtf-tee': {
    sku: 'TBM-TKS-004',
    compareAtPrice: 360,
    stockQty: 210,
    rating: 4.7,
    reviewCount: 19,
    bestSeller: true,
    tags: ['tişört', 'dtf', 'pamuk', 'ekip'],
    description:
      'Kompakt penye %100 pamuk bisiklet yaka tişört. Etkinlikler, markalar ve bireysel tasarımlar için canlı renk gamında DTF transfer baskı.',
    variants: [
      { id: 'v-white', label: 'Beyaz (S-XXL)', priceDelta: 0, stockQty: 90 },
      { id: 'v-black', label: 'Siyah (S-XXL)', priceDelta: 20, stockQty: 80 },
      { id: 'v-double', label: 'Ön + Sırt Baskı', priceDelta: 85, stockQty: 40 },
    ],
    sortOrder: 4,
  },
  'p-plexiglass-sign': {
    sku: 'TBM-TBL-005',
    compareAtPrice: 3400,
    stockQty: 28,
    rating: 5.0,
    reviewCount: 14,
    featured: true,
    tags: ['tabela', 'pleksi', 'led', 'kutu harf'],
    description:
      'Dış mekan şartlarına ve Karadeniz nemine tam dayanıklı IP67 LED modüllü akrilik kutu harf tabela. CNC lazer kesim ve montaj kiti dahil üretim.',
    variants: [
      { id: 'v-front', label: 'Önden Işıklı', priceDelta: 0, stockQty: 12 },
      { id: 'v-halo', label: 'Endirekt (Ters) Işıklı', priceDelta: 450, stockQty: 10 },
      { id: 'v-composite', label: 'Kompozit Zeminli', priceDelta: 780, stockQty: 6 },
    ],
    sortOrder: 5,
  },
  'p-vinyl-banner': {
    sku: 'TBM-MTB-006',
    compareAtPrice: 460,
    stockQty: 150,
    rating: 4.7,
    reviewCount: 23,
    tags: ['branda', 'afiş', 'vinil', 'dış mekan'],
    description:
      '440 gr Avrupa vinil üzerine solmaya dayanıklı LED-UV baskı. İsteğe göre kenar dikişi ve her 50 cm’de paslanmaz kuşgözü uygulaması.',
    variants: [
      { id: 'v-std', label: '440 gr Standart Vinil', priceDelta: 0, stockQty: 80 },
      { id: 'v-mesh', label: 'Rüzgar Delikli Mesh', priceDelta: 65, stockQty: 45 },
      { id: 'v-cast', label: 'Işıklı (Backlit) Vinil', priceDelta: 120, stockQty: 25 },
    ],
    sortOrder: 6,
  },
  'p-walnut-plaque': {
    sku: 'TBM-TRB-007',
    compareAtPrice: 420,
    stockQty: 76,
    rating: 4.9,
    reviewCount: 29,
    featured: true,
    bestSeller: true,
    tags: ['trabzon', 'plaket', 'ceviz', 'hediyelik'],
    description:
      'Doğal fırınlanmış ceviz ağacı üzerine Sümela ve Karadeniz motifleriyle CNC lazer kazıma ve UV kabartma vernik uygulaması. Kadife kutu opsiyonlu.',
    variants: [
      { id: 'v-15x20', label: '15×20 cm Masaüstü', priceDelta: 0, stockQty: 40 },
      { id: 'v-20x25', label: '20×25 cm Kurumsal', priceDelta: 110, stockQty: 22 },
      { id: 'v-velvet', label: 'Kadife Kutu + Metal Plaka', priceDelta: 165, stockQty: 14 },
    ],
    sortOrder: 7,
  },
  'p-acrylic-display': {
    sku: 'TBM-LZR-008',
    stockQty: 11,
    rating: 4.8,
    reviewCount: 16,
    tags: ['pleksi', 'qr stand', 'lazer kesim', 'kafe'],
    description:
      'Restoran, otel ve showroomlar için şeffaf/siyah akrilikten 0.05 mm optik hassasiyetle üretilmiş masaüstü QR menü ve tanıtım standı.',
    variants: [
      { id: 'v-a5', label: 'A5 Dikey Şeffaf', priceDelta: 0, stockQty: 6 },
      { id: 'v-a4', label: 'A4 Dikey Şeffaf', priceDelta: 90, stockQty: 5 },
    ],
    sortOrder: 8,
  },
  'p-graduation-set': {
    sku: 'TBM-OKL-009',
    compareAtPrice: 1490,
    stockQty: 48,
    rating: 4.8,
    reviewCount: 17,
    tags: ['mezuniyet', 'okul', 'kolej montu', 'set'],
    description:
      'Üniversite ve lise sınıfları için okul logolu kolej montu, saten mezuniyet şalı ve kişiselleştirilmiş hatıra seti. 20+ adet siparişlerde ekstra sınıf indirimi.',
    variants: [
      { id: 'v-std', label: 'Mont + Şal Seti', priceDelta: 0, stockQty: 30 },
      { id: 'v-full', label: 'Mont + Şal + Cübbe', priceDelta: 380, stockQty: 18 },
    ],
    sortOrder: 9,
  },
  'p-lamination-foil': {
    sku: 'TBM-MTB-010',
    compareAtPrice: 650,
    stockQty: 130,
    rating: 4.7,
    reviewCount: 12,
    tags: ['folyo', 'etiket', 'laminasyon', 'uv'],
    description:
      'Araç kaplama, cam grafikleri ve zemin yönlendirmeleri için mat/parlak UV koruma laminasyonlu cast ve monomerik folyo baskı.',
    variants: [
      { id: 'v-mat', label: 'Mat Laminasyonlu', priceDelta: 0, stockQty: 70 },
      { id: 'v-gloss', label: 'Parlak Laminasyonlu', priceDelta: 0, stockQty: 40 },
      { id: 'v-cut', label: 'Kontür Kesimli (Sticker)', priceDelta: 110, stockQty: 20 },
    ],
    sortOrder: 10,
  },
  'p-corp-kit': {
    sku: 'TBM-PRM-011',
    compareAtPrice: 1090,
    stockQty: 54,
    rating: 5.0,
    reviewCount: 25,
    featured: true,
    bestSeller: true,
    tags: ['vip', 'kurumsal', 'promosyon', 'hoş geldin kiti'],
    description:
      'Yeni ekip üyeleri ve özel müşteriler için sert mıknatıslı kutuda logo baskılı termos, termo deri ajanda, fiber lazer metal kalem ve kanvas çanta.',
    variants: [
      { id: 'v-4pc', label: '4 Parça Standart Kutu', priceDelta: 0, stockQty: 34 },
      { id: 'v-6pc', label: '6 Parça VIP (Powerbank Dahil)', priceDelta: 460, stockQty: 20 },
    ],
    sortOrder: 11,
  },
  'p-canvas-wall': {
    sku: 'TBM-HDY-012',
    compareAtPrice: 740,
    stockQty: 67,
    rating: 4.8,
    reviewCount: 15,
    tags: ['tablo', 'cam', 'ahşap', 'flatbed uv'],
    description:
      '250×130 cm Flatbed UV makinemizde beyaz mürekkep + lokal kabartma vernik katmanıyla doğrudan MDF, temperli cam veya fırçalanmış kompozite baskı.',
    variants: [
      { id: 'v-50x70', label: '50×70 cm MDF UV', priceDelta: 0, stockQty: 35 },
      { id: 'v-glass', label: '50×70 cm Temperli Cam', priceDelta: 220, stockQty: 18 },
      { id: 'v-70x100', label: '70×100 cm Galeri Boy', priceDelta: 390, stockQty: 14 },
    ],
    sortOrder: 12,
  },
};
