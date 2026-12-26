import { IMAGES, PageId } from './siteData';

export interface ProjectCaseConfig {
  id: string;
  pageId: PageId;
  category: 'tabela' | 'okul' | 'promosyon' | 'hediyelik';
  categoryLabel: string;
  badge: string;
  title: string;
  client: string;
  location: string;
  year: string;
  duration: string;
  summary: string;
  heroImage: string;
  secondaryImage: string;
  relatedServicePage: PageId;
  relatedServiceLabel: string;
  calcId: string;
  estimatePrice: number;
  metrics: { label: string; value: string }[];
  challenge: string;
  solution: string;
  deliverables: { item: string; qty: string; spec: string }[];
  materials: string[];
  timeline: { phase: string; day: string; detail: string }[];
  testimonial: {
    quote: string;
    author: string;
    role: string;
  };
}

export const PROJECT_PAGES_LIST: ProjectCaseConfig[] = [
  {
    id: 'p-1',
    pageId: 'project-p-1',
    category: 'tabela',
    categoryLabel: 'Tabela ve Cephe',
    badge: 'Kutu Harf + UV',
    title: 'Karadeniz Teknoloji Merkezi Cephe',
    client: 'Karadeniz Teknoloji Merkezi',
    location: 'Ortahisar / Trabzon',
    year: '2026',
    duration: '6 İş Günü',
    summary:
      'Ana giriş cephesi için 304 kalite paslanmaz krom kutu harf, alüminyum kompozit panel oyma ve amber tonlu IP67 LED aydınlatma projesi.',
    heroImage: IMAGES.catSignage,
    secondaryImage: IMAGES.heroCreativeFlatbed,
    relatedServicePage: 'service-afis-poster',
    relatedServiceLabel: 'Tabela & Geniş Format',
    calcId: 'flatbed-uv',
    estimatePrice: 28500,
    metrics: [
      { label: 'Cephe genişliği', value: '14,5 m' },
      { label: 'Harf yüksekliği', value: '85 cm' },
      { label: 'Koruma sınıfı', value: 'IP67' },
      { label: 'Teslim süresi', value: '6 gün' },
    ],
    challenge:
      'Sahil şeridine yakın konumu nedeniyle yoğun deniz tuzu, rüzgar yükü ve yüksek nemin metal yüzeylerde oluşturabileceği korozyona karşı uzun ömürlü bir cephe kimliği talep edildi.',
    solution:
      '4 mm dış mekan alüminyum kompozit paneller CNC router ile hassas işlendi; harf gövdeleri 304 kalite paslanmaz kromdan bükülüp iç kısımlarına Samsung IP67 amber LED modüller yerleştirildi. Alt kat camlarında ters UV baskılı kumlama şeritleri kullanıldı.',
    deliverables: [
      { item: 'Ana Cephe Işıklı Kutu Harf Seti', qty: '24 harf', spec: '304 Krom + Amber LED + Pleksi' },
      { item: 'Alüminyum Kompozit Taşıyıcı Zemin', qty: '26 m²', spec: '4 mm Mat Antrasit RAL 7016' },
      { item: 'İç Yönlendirme Pleksi Levhalar', qty: '18 adet', spec: '8 mm Şeffaf + Flatbed UV ters baskı' },
      { item: 'Cam Kumlama & Gizlilik Şeridi', qty: '32 m²', spec: 'Plotter kesimli kurumsal desen' },
    ],
    materials: ['304 Paslanmaz Krom', '4 mm Alüminyum Kompozit', 'Samsung IP67 LED', '8 mm Dökme Pleksi'],
    timeline: [
      { phase: 'Keşif & 3D Simülasyon', day: '1. Gün', detail: 'Lazer ölçü alımı ve gece/gündüz ışıklı cephe mockup onayı.' },
      { phase: 'CNC & Kutu Harf İmalatı', day: '2–4. Gün', detail: 'Kompozit oyma, krom büküm ve LED kablolama testleri.' },
      { phase: 'UV İç Yönlendirme', day: '5. Gün', detail: 'Flatbed UV ile pleksi kat rehberi ve oda tabelaları.' },
      { phase: 'Vinçli Saha Montajı', day: '6. Gün', detail: 'Gece aydınlatma ayarı ve final teslim kontrolü.' },
    ],
    testimonial: {
      quote: 'Gece ve gündüz görünürlüğü tam istediğimiz kurumsal çizgide oldu. Keşiften montaja kadar tek gün bile gecikme yaşanmadı.',
      author: 'Murat Kaya',
      role: 'Tesis Yöneticisi, Karadeniz Teknoloji Merkezi',
    },
  },
  {
    id: 'p-2',
    pageId: 'project-p-2',
    category: 'okul',
    categoryLabel: 'Okul & Eğitim',
    badge: 'DTF + Nakış',
    title: 'Trabzon Fen Lisesi 2026 Koleji',
    client: 'Trabzon Fen Lisesi Mezuniyet Komitesi',
    location: 'Ortahisar / Trabzon',
    year: '2026',
    duration: '8 İş Günü',
    summary:
      '450 öğrenci için isim ve numara kişiselleştirmeli kolej montu, kanvas çanta, mezuniyet panosu ve sınıf duvarı giydirme projesi.',
    heroImage: IMAGES.catSchool,
    secondaryImage: IMAGES.catTextile,
    relatedServicePage: 'service-tekstil-baski',
    relatedServiceLabel: 'Tekstil Baskı Hattı',
    calcId: 'dtf',
    estimatePrice: 41200,
    metrics: [
      { label: 'Toplam öğrenci', value: '450 kişi' },
      { label: 'Üretilen parça', value: '980+ adet' },
      { label: 'Beden hatası', value: '0 adet' },
      { label: 'Teslim süresi', value: '8 gün' },
    ],
    challenge:
      '14 farklı sınıf için her öğrencinin kendi adı, beden ölçüsü ve sırt numarasının hatasız eşleştirilerek tören tarihinden önce tek seferde teslim edilmesi gerekiyordu.',
    solution:
      'Okula bırakılan beden deneme setiyle tüm öğrencilerin ölçüleri kesinleştirildi. Göğüs armalarında nakış, sırt grafiklerinde ise 60+ yıkama dayanımlı esnek DTF transfer kullanıldı. Ürünler sınıf sınıf isim etiketli poşetlerde paketlendi.',
    deliverables: [
      { item: 'Özel Tasarım Kolej Montu', qty: '450 adet', spec: '320 gr şardonlu · DTF + nakış arma' },
      { item: 'Ham Bez Hatıra Tote Çanta', qty: '450 adet', spec: '240 gr kanvas · Çift yön baskı' },
      { item: 'Sınıf Koridor Duvar Giydirme', qty: '48 m²', spec: 'Kokusuz UV folyo + mat laminasyon' },
      { item: 'Tören Sahne Arkası Branda', qty: '18 m²', spec: '440 gr mat vinil · Kuşgözlü' },
    ],
    materials: ['320 gr Şardonlu Pamuk', '240 gr Kanvas Bez', '60+ Yıkama DTF Film', 'Mat Kokusuz UV Folyo'],
    timeline: [
      { phase: 'Tasarım & Numune', day: '1–2. Gün', detail: 'Komite onayı için 3 farklı tasarım ve beden deneme seti.' },
      { phase: 'Kişisel Veri Dizgisi', day: '3. Gün', detail: '450 isim, sınıf ve numaranın otomatik DTF dizgi tablosuna aktarımı.' },
      { phase: 'Seri Baskı & Nakış', day: '4–6. Gün', detail: '4 kafalı DTF hattı ve ısı presleme ile kesintisiz üretim.' },
      { phase: 'Sınıf Bazlı Paketleme', day: '7–8. Gün', detail: 'İsim kontrolü, poşetleme ve okula doğrudan teslim.' },
    ],
    testimonial: {
      quote: '450 öğrencinin her birinin ismi ve bedeni eksiksiz geldi. Mezuniyet töreninde tüm sınıflar aynı kaliteyi taşıdı.',
      author: 'Selin Demir',
      role: 'Mezuniyet Komitesi Başkanı',
    },
  },
  {
    id: 'p-3',
    pageId: 'project-p-3',
    category: 'promosyon',
    categoryLabel: 'Kurumsal Promosyon',
    badge: 'Lazer Markalama',
    title: 'Kuzey Lojistik VIP Seti',
    client: 'Kuzey Lojistik A.Ş.',
    location: 'Trabzon & 6 Bölge Şubesi',
    year: '2026',
    duration: '5 İş Günü',
    summary:
      '1.200 adet fiber lazer işlemeli mat metal kalem, gofre logolu thermo deri ajanda, çelik termos ve özel manyetik VIP kutu üretimi.',
    heroImage: IMAGES.catPromo,
    secondaryImage: IMAGES.heroRealLaser,
    relatedServicePage: 'service-lazer-markalama',
    relatedServiceLabel: 'Lazer Markalama Hattı',
    calcId: 'promo',
    estimatePrice: 64000,
    metrics: [
      { label: 'Toplam set', value: '1.200 adet' },
      { label: 'Lazer kapasite', value: '350/saat' },
      { label: 'Dağıtım noktası', value: '6 şehir' },
      { label: 'Teslim süresi', value: '5 gün' },
    ],
    challenge:
      'Yıl sonu müşteri ziyaretlerinden önce 6 farklı şehirdeki bölge müdürlüklerine, özel sünger yuvalı lüks sunum kutularında tek tip markalanmış VIP setlerin ulaştırılması gerekiyordu.',
    solution:
      '50W Raycus fiber lazer ile metal kalem ve termoslarda ömür boyu silinmez gümüş kontrastlı kazıma yapıldı. Ajandalar sıcak gofre baskı ile tamamlandı; tüm ürünler 6 şube listesine göre ayrılıp sigortalı paletlerle sevk edildi.',
    deliverables: [
      { item: 'Mat Siyah Metal Roller Kalem', qty: '1.200 adet', spec: 'Fiber lazer gümüş logo kazıma' },
      { item: 'Thermo Deri Kurumsal Ajanda', qty: '1.200 adet', spec: '17×24 cm · Sıcak gofre logo' },
      { item: 'Manyetik VIP Sunum Kutusu', qty: '1.200 adet', spec: 'Özel CNC kesim siyah sünger' },
      { item: 'Çelik Termos (Yönetici Serisi)', qty: '150 adet', spec: '360° döner aparat lazer isim' },
    ],
    materials: ['Eloksallı Alüminyum', 'Thermo Suni Deri', 'Paslanmaz Çelik', 'CNC Kesim EVA Sünger'],
    timeline: [
      { phase: 'Fiziksel Numune Onayı', day: '1. Gün', detail: 'Gerçek kalem ve ajanda üzerinde kazıma/gofre testi.' },
      { phase: 'Yüksek Hızlı Markalama', day: '2–3. Gün', detail: 'Fikstürlü galvo lazerle 1.200 adet seri işleme.' },
      { phase: 'Kutu Birleştirme', day: '4. Gün', detail: 'Sünger kesim, temizlik, kalite kontrol ve dizim.' },
      { phase: 'Şube Bazlı Sevkiyat', day: '5. Gün', detail: '6 bölge deposuna barkodlu kolilerle sigortalı kargo.' },
    ],
    testimonial: {
      quote: 'Müşterilerimize dağıttığımız setlerin malzeme ve lazer kazıma netliği beklediğimizin çok üzerindeydi. Şube dağıtımı da kusursuz işledi.',
      author: 'Hakan Yılmaz',
      role: 'Kurumsal İletişim Müdürü, Kuzey Lojistik',
    },
  },
  {
    id: 'p-4',
    pageId: 'project-p-4',
    category: 'hediyelik',
    categoryLabel: 'Yöresel Hediyelik',
    badge: 'Sert Zemin UV',
    title: 'Trabzon Turizm Hatıra Serisi',
    client: 'Karadeniz Turizm İşletmeleri',
    location: 'Uzungöl & Ortahisar',
    year: '2026',
    duration: '4 İş Günü',
    summary:
      'Özgün Trabzon illüstrasyonlarıyla hazırlanmış ceviz ağacı bardak altlığı, seramik kupa ve pirinç anahtarlıklardan oluşan butik turizm koleksiyonu.',
    heroImage: IMAGES.catTrabzon,
    secondaryImage: IMAGES.heroCreativeCustom360,
    relatedServicePage: 'service-uv-baski',
    relatedServiceLabel: 'Sert Zemin UV Hattı',
    calcId: 'flatbed-uv',
    estimatePrice: 19800,
    metrics: [
      { label: 'Özgün motif', value: '12 tasarım' },
      { label: 'Toplam ürün', value: '650 parça' },
      { label: 'Baskı teknolojisi', value: 'UV + Lazer' },
      { label: 'Teslim süresi', value: '4 gün' },
    ],
    challenge:
      'Turizm sezonunda klasik hazır ürünler yerine Trabzon’a özgü, dokulu doğal malzeme hissi veren ve barkodlu perakende satışa hazır özel seri gerekiyordu.',
    solution:
      'Grafik ekibimiz Sümela, Uzungöl ve Atatürk Köşkü için 12 özgün çizim hazırladı. Doğal ceviz dilimleri üzerine beyaz + kısmi lak kabartmalı flatbed UV baskı, seramik kupalara tam sarma süblimasyon ve pirinç anahtarlıklara mikro lazer kazıma uygulandı.',
    deliverables: [
      { item: 'Ceviz Ağacı Bardak Altlığı', qty: '250 set', spec: '4’lü paket · Kabartmalı UV baskı' },
      { item: 'Yöresel Seramik Kupa Serisi', qty: '200 adet', spec: '330 ml AAA · 360° tam sarma' },
      { item: 'Pirinç & Ahşap Anahtarlık', qty: '200 adet', spec: 'Özel kontur lazer kesim' },
      { item: 'Teşhir Standı (Pleksi)', qty: '6 adet', spec: 'Mağaza rafı için CNC büküm' },
    ],
    materials: ['Doğal Ceviz Ahşap', 'AAA Seramik Kupa', 'Pirinç & Akçaağaç', 'Kısmi Parlak UV Lak'],
    timeline: [
      { phase: 'İllüstrasyon & Konsept', day: '1. Gün', detail: '12 yerel motifin baskıya hazır vektörel çizimleri.' },
      { phase: 'UV & Süblimasyon Baskı', day: '2–3. Gün', detail: 'Kabartmalı ahşap altlık ve yüksek ısılı kupa serisi.' },
      { phase: 'Lazer Kesim & Teşhir', day: '3. Gün', detail: 'Anahtarlık ve mağaza teşhir standlarının hazırlanması.' },
      { phase: 'Barkod & Teslim', day: '4. Gün', detail: 'Perakende ambalajlama ve mağazalara teslim.' },
    ],
    testimonial: {
      quote: 'Turistlerin ilk baktığı ve fotoğrafını çektiği özel seri oldu. Doğal ceviz üzerine kabartma baskı farkını hemen hissettiriyor.',
      author: 'Ayşe Çelik',
      role: 'Mağaza İşletmecisi, Uzungöl',
    },
  },
];

export const PROJECT_PAGE_MAP: Partial<Record<PageId, ProjectCaseConfig>> = Object.fromEntries(
  PROJECT_PAGES_LIST.map((item) => [item.pageId, item])
);
