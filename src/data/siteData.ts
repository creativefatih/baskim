import {
  DEFAULT_SOCIAL_LINKS,
  HeroSlideRecord,
  ProductVariant,
  SocialLinksRecord,
} from './storeData';

export type PageId =
  | 'home'
  | 'corporate'
  | 'products'
  | 'store'
  | 'machines'
  | 'service-uv-baski'
  | 'service-rulo-uv-baski'
  | 'service-dtf-baski'
  | 'service-afis-poster'
  | 'service-sublimasyon-baski'
  | 'service-tekstil-baski'
  | 'service-lazer-kesim'
  | 'service-lazer-markalama'
  | 'service-laminasyon'
  | 'cat-hediyelik'
  | 'cat-tekstil'
  | 'cat-tabela'
  | 'cat-promosyon'
  | 'cat-lazer'
  | 'cat-matbaa'
  | 'cat-okul'
  | 'cat-trabzon'
  | 'b2b-bayilik'
  | 'b2b-toplu-siparis'
  | 'b2b-logo-kutuphanesi'
  | 'b2b-dijital-onay'
  | 'project-p-1'
  | 'project-p-2'
  | 'project-p-3'
  | 'project-p-4'
  | 'calculator'
  | 'tracking'
  | 'studio'
  | 'contact'
  | 'portal';

export type PortalRole = 'customer' | 'b2b' | 'staff' | 'admin';

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  companyName?: string;
  role: PortalRole;
  b2bStatus: 'none' | 'pending' | 'approved' | 'rejected';
  discountRate: number;
  staffTitle?: string;
  staffActive?: boolean;
}

export interface SiteSettingsRecord {
  brandName?: string;
  tagline?: string;
  headerLogoUrl?: string;
  footerLogoUrl?: string;
  logoHeightPx?: number;
  footerBio?: string;
  copyrightText?: string;
  metaDescription?: string;
  announcement: string;
  showAnnouncement: boolean;
  address: string;
  phone: string;
  mobile: string;
  whatsapp: string;
  email: string;
  workingHours: string;
  b2bDefaultDiscount: number;
  // Storefront & Checkout settings
  storeOpen?: boolean;
  storeBannerTitle?: string;
  storeBannerSubtitle?: string;
  freeShippingThreshold?: number;
  standardShippingFee?: number;
  expressShippingFee?: number;
  codFee?: number;
  taxRate?: number;
  bankAccountName?: string;
  bankIban?: string;
  socialLinks?: SocialLinksRecord;
  heroSlides?: HeroSlideRecord[];
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsRecord = {
  brandName: 'Trabzon Baskı Merkezi',
  tagline: 'Endüstriyel Dijital Baskı, Reklam & E-Ticaret Üssü',
  headerLogoUrl: '/assets/aistudio/Yatay_Trabzon_Bask__Merkezi_Logosu_71285a00.png',
  footerLogoUrl: '/assets/aistudio/_effaf_Arka_Planl__Trabzon_Bask__Logosu_3073b40a.png',
  logoHeightPx: 68,
  footerBio: '',
  copyrightText: 'Yöresel Dijital Baskı 360° — Tüm hakları saklıdır.',
  metaDescription:
    'Trabzon Baskı Merkezi — Endüstriyel UV, DTF, lazer kesim, kurumsal promosyon ve online baskı mağazası.',
  announcement: '1.500 ₺ ve üzeri online mağaza siparişlerinde ücretsiz sigortalı kargo! Kod: TRABZON10',
  showAnnouncement: true,
  address: 'Çarşı Mahallesi Alacahan Sokak No:15/A Ortahisar/Trabzon',
  phone: '0462 322 35 54',
  mobile: '0531 010 65 61',
  whatsapp: '0534 221 05 67',
  email: 'info@trabzonbaski.com',
  workingHours: 'Pzt – Cmt: 08:30 – 19:00',
  b2bDefaultDiscount: 18,
  storeOpen: true,
  storeBannerTitle: 'Online Baskı & Promosyon Mağazası',
  storeBannerSubtitle:
    'Doğrudan üretim tesisimizden aynı gün baskı hazırlığı, kademeli toplu alım fiyatları ve 81 ile sigortalı sevkiyat.',
  freeShippingThreshold: 1500,
  standardShippingFee: 89,
  expressShippingFee: 179,
  codFee: 45,
  taxRate: 20,
  bankAccountName: 'Trabzon Baskı Merkezi San. ve Tic. Ltd. Şti.',
  bankIban: 'TR00 0000 0000 0000 0000 0000 00',
  socialLinks: DEFAULT_SOCIAL_LINKS,
};

export interface CatalogProductRecord {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  price: number;
  b2bPrice: number;
  unit: string;
  tech: string;
  image: string;
  icon: 'coffee' | 'shirt' | 'store' | 'package' | 'cpu' | 'printer' | 'school' | 'mountain' | 'award' | 'gift';
  targetPage: PageId;
  calcId?: string;
  badge?: string;
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock';
  active: boolean;
  // E-commerce extensions
  sku?: string;
  compareAtPrice?: number;
  stockQty?: number;
  rating?: number;
  reviewCount?: number;
  featured?: boolean;
  bestSeller?: boolean;
  tags?: string[];
  description?: string;
  variants?: ProductVariant[];
  gallery?: string[];
  sortOrder?: number;
}

export interface CartItem {
  id: string;
  productId?: string;
  title: string;
  subtitle: string;
  variantLabel?: string;
  image?: string;
  price: number;
  qty: number;
}

export interface OrderItemSnapshot {
  title: string;
  subtitle?: string;
  variantLabel?: string;
  qty: number;
  unitPrice: number;
}

export interface OrderAttachmentMeta {
  name: string;
  sizeKb: number;
  type?: string;
  url?: string;
}

export interface OrderRecord {
  id?: string;
  code: string;
  ownerUid?: string;
  customerName?: string;
  customerLabelMasked?: string;
  channel?: 'customer' | 'b2b';
  title: string;
  estimate: string;
  stage: number; // 1..7
  total?: number;
  subtotal?: number;
  discountAmount?: number;
  couponCode?: string;
  shippingFee?: number;
  taxAmount?: number;
  shippingMethod?: 'pickup' | 'standard' | 'express';
  paymentMethod?: 'card' | 'transfer' | 'cod';
  customerPhone?: string;
  customerEmail?: string;
  shippingAddress?: string;
  shippingCity?: string;
  invoiceType?: 'individual' | 'corporate';
  taxOffice?: string;
  taxNumber?: string;
  trackingNumber?: string;
  itemsSummary?: string;
  items?: OrderItemSnapshot[];
  status?: 'open' | 'in_production' | 'completed' | 'cancelled';
  notes?: string;
  createdAtLabel?: string;
  // Production workflow & machine queue fields
  productType?: string;
  quantity?: number;
  priority?: 'normal' | 'high' | 'urgent';
  dueDate?: string;
  attachmentsMeta?: OrderAttachmentMeta[];
  assignedStaffUid?: string;
  assignedStaffName?: string;
  assignedMachineId?: string;
  assignedMachineName?: string;
  queueOrder?: number;
}

export interface QuoteRecord {
  id: string;
  code: string;
  ownerUid?: string;
  firmName: string;
  phone: string;
  note: string;
  technology: string;
  summary: string;
  total: number;
  status?: 'new' | 'reviewed' | 'approved' | 'rejected';
  createdAt: string;
}

export const IMAGES = {
  heroIndustrialPress: '/src/assets/images/hero_uv_press_1798308348154.jpg',
  heroUvFlatbed: '/src/assets/images/hero_flatbed_laser_1798308348478.jpg',
  heroLaserWorkshop: '/src/assets/images/hero_laser_workshop_1798308348625.jpg',
  catGifts: '/src/assets/images/sublimation_mug_press_1798309704635.jpg',
  catTextile: '/src/assets/images/dtf_textile_print_1798309707888.jpg',
  catSignage: '/src/assets/images/banner_vinyl_print_1798309705642.jpg',
  catPromo: '/src/assets/images/fiber_laser_marking_1798309704777.jpg',
  catLaser: '/src/assets/images/laser_cutting_acrylic_1798309706873.jpg',
  catDigital: '/src/assets/images/lamination_roll_unit_1798309705461.jpg',
  catSchool: '/src/assets/images/school_graduation_kit_1798309706854.jpg',
  catTrabzon: '/src/assets/images/trabzon_local_gifts_1798309708151.jpg',
  heroRealUvPress: '/src/assets/images/hero_uv_press_1798308348154.jpg',
  heroRealFlatbed: '/src/assets/images/hero_flatbed_laser_1798308348478.jpg',
  heroRealLaser: '/src/assets/images/hero_laser_workshop_1798308348625.jpg',
  heroRealCmykStudio: '/src/assets/images/hero_real_cmyk_studio_1798459446320.jpg',
  heroRealFlatbedStudio: '/src/assets/images/hero_real_flatbed_studio_1798459447431.jpg',
  heroRealLaserStudio: '/src/assets/images/hero_real_laser_studio_1798459448846.jpg',
  heroRealPromoCollection: '/src/assets/images/hero_real_promo_collection_1798459448159.jpg',
  // Legacy keys remapped to authentic real commercial photography
  heroCreativeCmyk: '/src/assets/images/hero_real_cmyk_studio_1798459446320.jpg',
  heroCreativeFlatbed: '/src/assets/images/hero_real_flatbed_studio_1798459447431.jpg',
  heroCreativeLaser: '/src/assets/images/hero_real_laser_studio_1798459448846.jpg',
  heroCreativeCustom360: '/src/assets/images/hero_real_promo_collection_1798459448159.jpg',
  categoriesBackdrop: '/src/assets/images/categories_backdrop_1798308349072.jpg',
  parkurBackdrop: '/src/assets/images/parkur_backdrop_1798308349380.jpg',
  // Real studio finished product photography
  prodMagicMug: '/src/assets/images/prod_magic_mug_1798454057281.jpg',
  prodSteelThermos: '/src/assets/images/prod_steel_thermos_1798454057994.jpg',
  prodOversizeHoodie: '/src/assets/images/prod_oversize_hoodie_1798454058949.jpg',
  prodCottonTshirt: '/src/assets/images/prod_cotton_tshirt_1798454058700.jpg',
  prodLedSignage: '/src/assets/images/prod_led_signage_1798454059060.jpg',
  prodAcrylicQrStand: '/src/assets/images/prod_acrylic_qr_stand_1798454061600.jpg',
  prodVinylBanner: '/src/assets/images/prod_vinyl_banner_1798455980845.jpg',
  prodLaminationFoil: '/src/assets/images/prod_lamination_foil_1798455980418.jpg',
  prodCorpWelcomeKit: '/src/assets/images/prod_corp_welcome_kit_1798455981375.jpg',
  prodUvWallArt: '/src/assets/images/prod_uv_wall_art_1798455981438.jpg',
};

export const HERO_SLIDES = [
  {
    src: IMAGES.heroRealCmykStudio,
    alt: 'Geniş format endüstriyel LED-UV rulo dijital baskı makinesinde canlı CMYK vinil üretimi',
    badge: 'DİJİTAL BASKI MERKEZİ & REKLAM AJANSI • TRABZON',
    headline: 'Markanızı Tasarlar, Endüstriyel Ölçekte Üretiriz.',
    subtitle:
      'Kreatif reklam ajansı yaklaşımını kendi CMYK + UV baskı parkurumuzla birleştiriyor; konseptten tabelaya, kampanyadan seri üretime tek çatı altında hizmet veriyoruz.',
  },
  {
    src: IMAGES.heroRealFlatbedStudio,
    alt: 'Flatbed UV baskılı temperli cam, fırçalanmış alüminyum ve kabartmalı ceviz ahşap paneller',
    badge: '250×130 CM FLATBED UV & MİMARİ UYGULAMA',
    headline: 'Her Yüzeye Kalıcı Derinlik.',
    subtitle:
      'Cam, ahşap, pleksi ve fırçalanmış alüminyum yüzeylere beyaz + lak destekli, dokulu ve dış mekana dayanıklı kurumsal UV baskı çözümleri.',
  },
  {
    src: IMAGES.heroRealLaserStudio,
    alt: 'Şeffaf pleksi ve metal levha üzerinde hassas CNC optik CO2 lazer kesim uygulaması',
    badge: 'AÇIK HAVA REKLAM, CNC & FİBER LAZER',
    headline: 'Işıkla İşlenen Marka Hassasiyeti.',
    subtitle:
      'Işıklı kutu harf, mimari yönlendirme panelleri, mağaza tabelaları ve metal promosyon markalamasında sıfır hata, pürüzsüz işçilik.',
  },
  {
    src: IMAGES.heroRealPromoCollection,
    alt: 'Mat siyah çelik termos, seramik kupa, defter, bez çanta ve ceviz bardak altlığı içeren kurumsal promosyon seti',
    badge: 'KURUMSAL KİMLİK, PROMOSYON & ONLINE MAĞAZA',
    headline: 'Fikirden Sahaya Uçtan Uca Görünürlük.',
    subtitle:
      'Ajans düzeyinde görsel tasarım, kişiye özel hediyelikler ve kurumsal lansman setleriyle markanızın her temas noktasında güçlü durun.',
  },
];

export interface ProductCategory {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  icon: 'gift' | 'shirt' | 'store' | 'box' | 'cpu' | 'printer' | 'school' | 'mountain';
  featured?: boolean;
  targetPage: PageId;
  targetAnchor?: string;
}

export const CATEGORIES: ProductCategory[] = [
  {
    id: 'hediyelik',
    title: 'Kişiye Özel Hediyelikler',
    subtitle: 'Termos, kupa & ahşap setler',
    image: IMAGES.prodMagicMug,
    icon: 'gift',
    targetPage: 'cat-hediyelik',
  },
  {
    id: 'tekstil',
    title: 'Tekstil ve Giyim',
    subtitle: 'DTF & emprime tişört, hoodie',
    image: IMAGES.prodOversizeHoodie,
    icon: 'shirt',
    targetPage: 'cat-tekstil',
  },
  {
    id: 'tabela',
    title: 'Tabela ve Reklam',
    subtitle: 'Işıklı kutu harf, kompozit cephe',
    image: IMAGES.prodLedSignage,
    icon: 'store',
    targetPage: 'cat-tabela',
  },
  {
    id: 'promosyon',
    title: 'Kurumsal Promosyon',
    subtitle: 'Ajanda, metal kalem, powerbank',
    image: IMAGES.prodSteelThermos,
    icon: 'box',
    targetPage: 'cat-promosyon',
  },
  {
    id: 'lazer',
    title: 'Lazer Kesim & Kazıma',
    subtitle: 'Pleksi, ahşap, metal markalama',
    image: IMAGES.prodAcrylicQrStand,
    icon: 'cpu',
    targetPage: 'cat-lazer',
  },
  {
    id: 'matbaa',
    title: 'Dijital Baskı & Matbaa',
    subtitle: 'Folyo, branda, katalog, kartvizit',
    image: IMAGES.prodLaminationFoil,
    icon: 'printer',
    targetPage: 'cat-matbaa',
  },
  {
    id: 'okul',
    title: 'Okul ve Eğitim',
    subtitle: 'Mezuniyet cübbesi, kolej montu',
    image: IMAGES.catSchool,
    icon: 'school',
    targetPage: 'cat-okul',
  },
  {
    id: 'trabzon',
    title: 'Yöresel Hediyelikler',
    subtitle: 'Karadeniz motifli ahşap & kupa',
    image: IMAGES.catTrabzon,
    icon: 'mountain',
    featured: true,
    targetPage: 'cat-trabzon',
  },
];

export interface ProductionLine {
  id: string;
  title: string;
  description: string;
  materials: string[];
  image: string;
  icon: 'coffee' | 'printer' | 'layers' | 'cog' | 'qr' | 'shield' | 'image' | 'shirt';
  category: 'uv' | 'laser' | 'textile';
  calcRateKey?: string;
  targetPage: PageId;
}

export const PRODUCTION_LINES: ProductionLine[] = [
  {
    id: 'sublimasyon',
    title: 'Süblimasyon Baskı',
    description: 'Yüksek ısı transferi ile yıkanmaya ve çizilmeye tam dayanıklı kalıcı pigmentler.',
    materials: ['Seramik', 'Polyester', 'Alüminyum'],
    image: IMAGES.catGifts,
    icon: 'coffee',
    category: 'textile',
    calcRateKey: 'promo',
    targetPage: 'service-sublimasyon-baski',
  },
  {
    id: 'rulo-uv',
    title: 'Rulo UV Baskı',
    description: 'Anında LED UV kürleme ile dış mekanda solmaya karşı 5 yıl dayanıklı esnek baskı.',
    materials: ['Folyo', 'One Way Vision', 'Kanvas'],
    image: IMAGES.heroRealUvPress,
    icon: 'printer',
    category: 'uv',
    calcRateKey: 'roll-uv',
    targetPage: 'service-rulo-uv-baski',
  },
  {
    id: 'flatbed-uv',
    title: 'Sert Zemin UV Baskı',
    description: '250x130 cm tabla üzerinde beyaz + lak katmanlı yüksek kabartmalı flatbed baskı.',
    materials: ['Ahşap', 'Pleksi', 'Cam', 'Dekota'],
    image: IMAGES.heroRealFlatbed,
    icon: 'layers',
    category: 'uv',
    calcRateKey: 'flatbed-uv',
    targetPage: 'service-uv-baski',
  },
  {
    id: 'lazer-kesim',
    title: 'Lazer Kesim',
    description: '0.05 mm optik hassasiyetle pürüzsüz pleksi parlatma ve özel form kesimleri.',
    materials: ['Pleksi', 'MDF', 'Keçe'],
    image: IMAGES.heroRealLaser,
    icon: 'cog',
    category: 'laser',
    calcRateKey: 'laser',
    targetPage: 'service-lazer-kesim',
  },
  {
    id: 'lazer-markalama',
    title: 'Lazer Markalama',
    description: 'Fiber lazer teknolojisiyle metal ve sert plastiklere silinmez mikro kazıma.',
    materials: ['Çelik', 'Alüminyum', 'Deri'],
    image: IMAGES.catPromo,
    icon: 'qr',
    category: 'laser',
    calcRateKey: 'laser',
    targetPage: 'service-lazer-markalama',
  },
  {
    id: 'laminasyon',
    title: 'Laminasyon ve Kaplama',
    description: 'Mat, parlak veya zemin koruyucu laminasyon ile çizilme ve güneş koruması.',
    materials: ['Mat', 'Parlak', 'Floor Graphic'],
    image: IMAGES.catDigital,
    icon: 'shield',
    category: 'uv',
    calcRateKey: 'roll-uv',
    targetPage: 'service-laminasyon',
  },
  {
    id: 'branda',
    title: 'Afiş / Branda Baskı',
    description: '320 cm genişliğinde tek parça vinil, mesh ve cephe afişi üretimi + kuşgözü.',
    materials: ['Vinil', 'Mesh', 'Poster'],
    image: IMAGES.catSignage,
    icon: 'image',
    category: 'uv',
    calcRateKey: 'banner',
    targetPage: 'service-afis-poster',
  },
  {
    id: 'dtf',
    title: 'DTF Baskı',
    description: 'Pamuk, penye ve iş elbiselerine çatlama yapmayan esnek ve canlı renkli transfer.',
    materials: ['Tekstil', 'Pamuk', 'Canvas Çanta'],
    image: IMAGES.catTextile,
    icon: 'shirt',
    category: 'textile',
    calcRateKey: 'dtf',
    targetPage: 'service-dtf-baski',
  },
];

export interface MachineJobSummary {
  orderCode: string;
  title: string;
  maskedClient: string;
  productType: string;
  quantity: number;
  priority: 'normal' | 'high' | 'urgent';
  dueDate?: string;
  assignedStaffName?: string;
  startedAt?: string;
}

export interface MachineItem {
  id: string;
  title: string;
  description: string;
  category: 'uv' | 'laser' | 'textile';
  spec1Label: string;
  spec1Value: string;
  spec2Label: string;
  spec2Value: string;
  ctaLabel: string;
  targetPage: PageId;
  calcId?: string;
  icon: 'layers' | 'printer' | 'cog' | 'sparkles' | 'shirt' | 'flame';
  image?: string;
  status?: 'active' | 'maintenance' | 'offline';
  operationalStatus?: 'idle' | 'running' | 'maintenance' | 'offline';
  activeJob?: MachineJobSummary | null;
  nextJob?: MachineJobSummary | null;
  queuedCount?: number;
}

export const MACHINES: MachineItem[] = [
  {
    id: 'm-flatbed',
    title: 'Sert Zemin Flatbed UV',
    description:
      '250×130 cm vakumlu tabla üzerinde 10 cm kalınlığa kadar sert malzemelere beyaz + lak katmanlı baskı.',
    category: 'uv',
    spec1Label: 'Hız',
    spec1Value: '42 m²/saat',
    spec2Label: 'Kafa',
    spec2Value: 'Ricoh Gen6',
    ctaLabel: 'Bu Makineden Teklif Al',
    targetPage: 'calculator',
    calcId: 'flatbed-uv',
    icon: 'layers',
  },
  {
    id: 'm-roll-uv',
    title: 'Rulo LED-UV Baskı Hattı',
    description:
      'Anında LED UV kürleme ile dış mekanda solmaya karşı 5 yıl dayanıklı yüksek renk gamlı esnek rulo baskı.',
    category: 'uv',
    spec1Label: 'Genişlik',
    spec1Value: '320 cm',
    spec2Label: 'Çözünürlük',
    spec2Value: '1800 DPI',
    ctaLabel: 'Bu Makineden Teklif Al',
    targetPage: 'calculator',
    calcId: 'roll-uv',
    icon: 'printer',
  },
  {
    id: 'm-cnc-laser',
    title: 'CNC Optik Lazer Kesim',
    description:
      '0.05 mm optik kamera hizalaması ile pürüzsüz pleksi parlatma, MDF harf ve özel form kesim hattı.',
    category: 'laser',
    spec1Label: 'Tabla',
    spec1Value: '160 × 100 cm',
    spec2Label: 'Güç',
    spec2Value: '150W CO2',
    ctaLabel: 'Bu Makineden Teklif Al',
    targetPage: 'calculator',
    calcId: 'laser',
    icon: 'cog',
  },
  {
    id: 'm-fiber-laser',
    title: 'Fiber Lazer Markalama',
    description:
      'Paslanmaz çelik termos, alüminyum kalem, plaket ve endüstriyel metal etiketlere silinmez mikro kazıma.',
    category: 'laser',
    spec1Label: 'Kapasite',
    spec1Value: '350 adet/sa',
    spec2Label: 'Kaynak',
    spec2Value: '50W Raycus',
    ctaLabel: 'Bu Makineden Teklif Al',
    targetPage: 'calculator',
    calcId: 'laser',
    icon: 'sparkles',
  },
  {
    id: 'm-dtf',
    title: '4 Kafalı DTF Tekstil Hattı',
    description:
      'Pamuk, penye, kolej montu ve iş elbiselerinde yüksek yıkama dayanımlı esnek dijital transfer.',
    category: 'textile',
    spec1Label: 'En',
    spec1Value: '60 cm Rulo',
    spec2Label: 'Yıkama',
    spec2Value: '60°C Dayanım',
    ctaLabel: 'Bu Makineden Teklif Al',
    targetPage: 'calculator',
    calcId: 'dtf',
    icon: 'shirt',
  },
  {
    id: 'm-sublimation',
    title: 'Süblimasyon & Kalıp Pres',
    description:
      'Seramik kupa, puzzle, anahtarlık ve polyester tekstil ürünlerine yüksek ısı transferli kalıcı baskı.',
    category: 'textile',
    spec1Label: 'Kapasite',
    spec1Value: '500 kupa/gün',
    spec2Label: 'Sıcaklık',
    spec2Value: '200°C Dijital',
    ctaLabel: 'Stüdyoda Tasarla',
    targetPage: 'studio',
    icon: 'flame',
  },
  {
    id: 'm-lamination',
    title: 'Otomatik Laminasyon Ünitesi',
    description:
      '160 cm sıcak/soğuk laminasyon merdaneleri ile zemin grafiği, mat ve parlak UV koruyucu kaplama.',
    category: 'uv',
    spec1Label: 'En',
    spec1Value: '160 cm',
    spec2Label: 'Koruma',
    spec2Value: '5 Yıl UV',
    ctaLabel: 'Bu Makineden Teklif Al',
    targetPage: 'calculator',
    calcId: 'roll-uv',
    icon: 'layers',
  },
  {
    id: 'm-router',
    title: 'Endüstriyel Vinil & Branda',
    description:
      '320 cm tek parça cephe brandası, mesh delikli vinil ve yüksek hızlı otomatik kuşgözü çakma hattı.',
    category: 'uv',
    spec1Label: 'Hız',
    spec1Value: '85 m²/saat',
    spec2Label: 'Tek Parça',
    spec2Value: '320 cm En',
    ctaLabel: 'Bu Makineden Teklif Al',
    targetPage: 'calculator',
    calcId: 'banner',
    icon: 'printer',
  },
];

export const COMPATIBILITY_MATRIX = [
  {
    surface: 'Pleksi & Akrilik',
    line: 'Flatbed UV + CNC Lazer',
    maxThickness: '20 mm',
    lifespan: '5+ Yıl',
  },
  {
    surface: 'Alüminyum Kompozit',
    line: 'Flatbed UV + Router',
    maxThickness: '4 mm',
    lifespan: '7+ Yıl',
  },
  {
    surface: 'Paslanmaz Çelik / Termos',
    line: 'Fiber Lazer + Döner Aparat',
    maxThickness: 'Silindirik',
    lifespan: 'Ömür Boyu',
  },
  {
    surface: 'Pamuklu Tekstil & Hoodie',
    line: '4 Kafalı DTF Transfer',
    maxThickness: 'Kumaş',
    lifespan: '60+ Yıkama',
  },
];

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  badge: string;
  category: 'tabela' | 'okul' | 'promosyon' | 'hediyelik';
  image: string;
  targetPage: PageId;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'p-1',
    title: 'Karadeniz Teknoloji Merkezi Cephe',
    description: 'Paslanmaz krom kutu harf ve amber LED aydınlatma.',
    badge: 'Kutu Harf + UV',
    category: 'tabela',
    image: IMAGES.catSignage,
    targetPage: 'project-p-1',
  },
  {
    id: 'p-2',
    title: 'Trabzon Fen Lisesi 2026 Koleji',
    description: '450 adet özel kolej montu, kanvas çanta ve sınıf duvarı giydirme.',
    badge: 'DTF + Nakış',
    category: 'okul',
    image: IMAGES.catSchool,
    targetPage: 'project-p-2',
  },
  {
    id: 'p-3',
    title: 'Kuzey Lojistik VIP Seti',
    description: '1.200 adet fiber lazer işlemeli metal kalem ve gofre ajanda.',
    badge: 'Lazer Markalama',
    category: 'promosyon',
    image: IMAGES.catPromo,
    targetPage: 'project-p-3',
  },
  {
    id: 'p-4',
    title: 'Trabzon Turizm Hatıra Serisi',
    description: 'Ceviz ağacı bardak altlığı, seramik kupa ve pirinç anahtarlık.',
    badge: 'Sert Zemin UV',
    category: 'hediyelik',
    image: IMAGES.catTrabzon,
    targetPage: 'project-p-4',
  },
];

export interface StudioProduct {
  id: string;
  shortLabel: string;
  label: string;
  price: number;
  icon: 'coffee' | 'flame' | 'shirt' | 'bag' | 'phone' | 'award' | 'key' | 'puzzle' | 'bottle';
}

export const STUDIO_PRODUCTS: StudioProduct[] = [
  { id: 'mug', shortLabel: 'Kupa', label: 'Seramik Kupa', price: 145, icon: 'coffee' },
  { id: 'magic-mug', shortLabel: 'Sihirli Kupa', label: 'Isıya Duyarlı Sihirli Kupa', price: 215, icon: 'flame' },
  { id: 'tee', shortLabel: 'Tişört', label: 'DTF Tişört', price: 290, icon: 'shirt' },
  { id: 'tote', shortLabel: 'Bez Çanta', label: 'Ham Bez Çanta', price: 175, icon: 'bag' },
  { id: 'phonecase', shortLabel: 'Kılıf', label: 'UV Telefon Kılıfı', price: 190, icon: 'phone' },
  { id: 'plaque', shortLabel: 'Plaket', label: 'Kristal Plaket', price: 450, icon: 'award' },
  { id: 'keychain', shortLabel: 'Anahtarlık', label: 'Lazer Anahtarlık', price: 85, icon: 'key' },
  { id: 'puzzle', shortLabel: 'Puzzle', label: 'Özel Puzzle', price: 195, icon: 'puzzle' },
  { id: 'thermos', shortLabel: 'Termos', label: 'Lazer Termos', price: 380, icon: 'bottle' },
];

export interface CalcTechnology {
  id: string;
  shortName: string;
  name: string;
  description: string;
  rate: number;
  mode: 'area' | 'unit';
  unitLabel: string;
  icon: 'layers' | 'printer' | 'cog' | 'megaphone' | 'shirt' | 'coffee';
}

export const CALC_TECHNOLOGIES: CalcTechnology[] = [
  {
    id: 'flatbed-uv',
    shortName: 'Sert Zemin UV',
    name: 'Sert Zemin UV Baskı',
    description: 'Pleksi, dekota, ahşap',
    rate: 420,
    mode: 'area',
    unitLabel: '420 ₺/m²',
    icon: 'layers',
  },
  {
    id: 'roll-uv',
    shortName: 'Rulo UV Folyo',
    name: 'Rulo UV Folyo & Vinil',
    description: 'Folyo, one way, kanvas',
    rate: 280,
    mode: 'area',
    unitLabel: '280 ₺/m²',
    icon: 'printer',
  },
  {
    id: 'laser',
    shortName: 'CNC Lazer Kesim',
    name: 'CNC Lazer Kesim & Kazıma',
    description: '0.05 mm optik hassasiyet',
    rate: 560,
    mode: 'area',
    unitLabel: '560 ₺/m²',
    icon: 'cog',
  },
  {
    id: 'banner',
    shortName: 'Branda & Mesh',
    name: 'Afiş & Branda Baskı',
    description: '320 cm tek parça vinil',
    rate: 190,
    mode: 'area',
    unitLabel: '190 ₺/m²',
    icon: 'megaphone',
  },
  {
    id: 'dtf',
    shortName: 'DTF Tekstil',
    name: 'DTF Tekstil Transfer',
    description: 'Tişört, hoodie, önlük',
    rate: 260,
    mode: 'unit',
    unitLabel: '260 ₺/ad',
    icon: 'shirt',
  },
  {
    id: 'promo',
    shortName: 'Promosyon Set',
    name: 'Süblimasyon Promosyon',
    description: 'Kupa, termos, plaket',
    rate: 145,
    mode: 'unit',
    unitLabel: '145 ₺/ad',
    icon: 'coffee',
  },
];

export const ORDER_STAGES = [
  'Sipariş Alındı',
  'Grafik Kontrol',
  'Dijital Onay',
  'Baskı / Kesim',
  'Kalite Kontrol',
  'Paketleme',
  'Kargoda',
];

export const INITIAL_ORDERS: Record<string, OrderRecord> = {
  '#YDB-1048': {
    code: '#YDB-1048',
    title: 'Sert Zemin UV Pleksi Tabela (5 Adet)',
    estimate: 'Tahmini Teslim: Bugün 17:30',
    stage: 4,
  },
  '#YDB-1042': {
    code: '#YDB-1042',
    title: 'Trabzon Fen Lisesi Kolej Montu (450 Adet)',
    estimate: 'Tahmini Teslim: Yarın 14:00',
    stage: 6,
  },
  '#YDB-1035': {
    code: '#YDB-1035',
    title: 'Kuzey Lojistik Metal Kalem Seti (1.200 Adet)',
    estimate: 'Kargo Takip: Yurtiçi 61489201',
    stage: 7,
  },
};

export const DEFAULT_CART: CartItem[] = [
  {
    id: 'def-1',
    title: 'Sert Zemin UV Pleksi (100x70 cm)',
    subtitle: '2 Adet • Laminasyonlu',
    price: 707,
    qty: 1,
  },
  {
    id: 'def-2',
    title: 'Trabzon Özel Lazer Kupa',
    subtitle: '10 Adet • Süblimasyon',
    price: 1450,
    qty: 1,
  },
];

export const QUICK_CALC_OPTIONS = [
  { rate: 420, name: 'Sert Zemin UV Baskı (Pleksi / Dekota)', label: 'Sert Zemin UV Baskı (420 ₺/m²)' },
  { rate: 260, name: 'Rulo UV Folyo Baskı', label: 'Rulo UV Folyo Baskı (260 ₺/m²)' },
  { rate: 185, name: 'Afiş / Vinil Branda Baskı', label: 'Afiş / Vinil Branda Baskı (185 ₺/m²)' },
  { rate: 340, name: 'DTF Tekstil Transfer Baskı', label: 'DTF Tekstil Transfer Baskı (340 ₺/m²)' },
  { rate: 510, name: 'Lazer Kesim 5mm Pleksi', label: 'Lazer Kesim 5mm Pleksi (510 ₺/m²)' },
];

export const DEFAULT_CATALOG_PRODUCTS: CatalogProductRecord[] = [
  {
    id: 'p-magic-mug',
    category: 'hediyelik',
    title: 'Sihirli (Isıya Duyarlı) Kupa',
    subtitle: 'Sıcak sıvıyla tasarımınız ortaya çıkan 330 ml seramik kupa',
    price: 210,
    b2bPrice: 170,
    unit: 'adet',
    tech: 'Süblimasyon 360°',
    image: IMAGES.prodMagicMug,
    icon: 'coffee',
    targetPage: 'studio',
    badge: 'Çok Satan',
    stockStatus: 'in_stock',
    active: true,
  },
  {
    id: 'p-steel-thermos',
    category: 'promosyon',
    title: 'İsimli Çelik Termos (500 ml)',
    subtitle: 'Mat siyah çift duvarlı termos üzerine silinmez fiber lazer kazıma',
    price: 420,
    b2bPrice: 340,
    unit: 'adet',
    tech: 'Fiber Lazer',
    image: IMAGES.prodSteelThermos,
    icon: 'gift',
    targetPage: 'studio',
    badge: 'Kurumsal Favori',
    stockStatus: 'in_stock',
    active: true,
  },
  {
    id: 'p-dtf-hoodie',
    category: 'tekstil',
    title: 'Oversize Pamuk Hoodie',
    subtitle: 'Yüksek yıkama dayanımlı esnek DTF göğüs ve sırt baskısı',
    price: 680,
    b2bPrice: 545,
    unit: 'adet',
    tech: 'DTF Transfer',
    image: IMAGES.prodOversizeHoodie,
    icon: 'shirt',
    targetPage: 'studio',
    stockStatus: 'in_stock',
    active: true,
  },
  {
    id: 'p-dtf-tee',
    category: 'tekstil',
    title: '%100 Pamuk Baskılı Tişört',
    subtitle: 'Canlı renk, çatlama yapmayan nefes alabilir transfer baskı',
    price: 295,
    b2bPrice: 235,
    unit: 'adet',
    tech: 'Tekstil & DTF',
    image: IMAGES.prodCottonTshirt,
    icon: 'shirt',
    targetPage: 'studio',
    stockStatus: 'in_stock',
    active: true,
  },
  {
    id: 'p-plexiglass-sign',
    category: 'tabela',
    title: 'Işıklı Pleksi Kutu Harf Tabela',
    subtitle: 'Dış mekan IP67 LED aydınlatmalı, CNC lazer kesim cephe tabelası',
    price: 2850,
    b2bPrice: 2350,
    unit: 'm²',
    tech: 'CNC Lazer + UV',
    image: IMAGES.prodLedSignage,
    icon: 'store',
    targetPage: 'calculator',
    calcId: 'flatbed-uv',
    badge: '5 Yıl Garanti',
    stockStatus: 'in_stock',
    active: true,
  },
  {
    id: 'p-vinyl-banner',
    category: 'matbaa',
    title: 'Kuşgözlü Vinil Branda & Afiş',
    subtitle: '320 cm tek parça dış mekan branda, mesh ve dev poster baskı',
    price: 380,
    b2bPrice: 300,
    unit: 'm²',
    tech: 'Rulo LED-UV',
    image: IMAGES.prodVinylBanner,
    icon: 'printer',
    targetPage: 'calculator',
    calcId: 'banner',
    stockStatus: 'in_stock',
    active: true,
  },
  {
    id: 'p-walnut-plaque',
    category: 'trabzon',
    title: 'Trabzon Ceviz Ahşap Plaket',
    subtitle: 'Karadeniz motifli özel lazer kazıma & UV kabartmalı hatıra plaketi',
    price: 340,
    b2bPrice: 275,
    unit: 'adet',
    tech: 'Lazer + Flatbed UV',
    image: IMAGES.catTrabzon,
    icon: 'mountain',
    targetPage: 'studio',
    badge: 'Trabzon Özel',
    stockStatus: 'in_stock',
    active: true,
  },
  {
    id: 'p-acrylic-display',
    category: 'lazer',
    title: 'Şeffaf Pleksi Stand & Masaüstü QR',
    subtitle: '0.05 mm hassasiyetli pürüzsüz kenar parlatmalı lazer kesim pleksi',
    price: 240,
    b2bPrice: 190,
    unit: 'adet',
    tech: 'CO2 CNC Lazer',
    image: IMAGES.prodAcrylicQrStand,
    icon: 'cpu',
    targetPage: 'calculator',
    calcId: 'laser',
    stockStatus: 'low_stock',
    active: true,
  },
  {
    id: 'p-graduation-set',
    category: 'okul',
    title: 'Mezuniyet Kolej Montu & Şal Seti',
    subtitle: 'Okul logolu özel nakış, DTF arma ve hatıra defteri paketi',
    price: 1250,
    b2bPrice: 990,
    unit: 'set',
    tech: 'Tekstil & Promosyon',
    image: IMAGES.catSchool,
    icon: 'school',
    targetPage: 'calculator',
    calcId: 'dtf',
    stockStatus: 'in_stock',
    active: true,
  },
  {
    id: 'p-lamination-foil',
    category: 'matbaa',
    title: 'UV Laminasyonlu Folyo & Etiket',
    subtitle: 'Araç, vitrin ve zemin grafikleri için çizilmeye karşı 5 yıl korumalı',
    price: 540,
    b2bPrice: 430,
    unit: 'm²',
    tech: 'Laminasyon + UV',
    image: IMAGES.prodLaminationFoil,
    icon: 'award',
    targetPage: 'calculator',
    calcId: 'roll-uv',
    stockStatus: 'in_stock',
    active: true,
  },
  {
    id: 'p-corp-kit',
    category: 'promosyon',
    title: 'VIP Kurumsal Hoş Geldin Kiti',
    subtitle: 'Termos, ajanda, metal kalem ve kanvas çantadan oluşan logolu kutu',
    price: 890,
    b2bPrice: 720,
    unit: 'set',
    tech: 'Fiber Lazer + UV',
    image: IMAGES.prodCorpWelcomeKit,
    icon: 'package',
    targetPage: 'calculator',
    calcId: 'promo',
    badge: 'B2B Set',
    stockStatus: 'in_stock',
    active: true,
  },
  {
    id: 'p-canvas-wall',
    category: 'hediyelik',
    title: 'Flatbed UV Ahşap & Cam Tablo',
    subtitle: 'Doğrudan cam, MDF veya alüminyum kompozite kabartmalı sanat baskı',
    price: 620,
    b2bPrice: 495,
    unit: 'adet',
    tech: 'Flatbed UV',
    image: IMAGES.prodUvWallArt,
    icon: 'mountain',
    targetPage: 'calculator',
    calcId: 'flatbed-uv',
    stockStatus: 'in_stock',
    active: true,
  },
];
