import { IMAGES, PageId } from './siteData';

export type ServiceSlug =
  | 'uv-baski'
  | 'rulo-uv-baski'
  | 'dtf-baski'
  | 'afis-poster'
  | 'sublimasyon-baski'
  | 'tekstil-baski'
  | 'lazer-kesim'
  | 'lazer-markalama'
  | 'laminasyon';

export interface ServicePageConfig {
  slug: ServiceSlug;
  pageId: PageId;
  shortLabel: string;
  badge: string;
  title: string;
  subtitle: string;
  heroImage: string;
  secondaryImage: string;
  icon: 'layers' | 'printer' | 'shield' | 'shirt' | 'image' | 'coffee' | 'cog' | 'qr';
  calcId: string;
  priceMode: 'area' | 'unit';
  baseRate: number;
  unitLabel: string;
  kpis: { label: string; value: string; sub: string }[];
  advantages: { title: string; desc: string }[];
  specs: { material: string; thickness: string; finish: string; durability: string }[];
  steps: { title: string; desc: string }[];
  faqs: { q: string; a: string }[];
}

export const SERVICE_PAGES_LIST: ServicePageConfig[] = [
  {
    slug: 'uv-baski',
    pageId: 'service-uv-baski',
    shortLabel: 'UV Baskı',
    badge: '250×130 CM FLATBED & RULO LED-UV',
    title: 'Endüstriyel UV Baskı Teknolojisi',
    subtitle:
      'Cam, ahşap, pleksi, alüminyum kompozit ve esnek rulolara anında LED-UV kürleme ile beyaz + lak destekli, kabartmalı ve çizilmeye dayanıklı kalıcı baskı.',
    heroImage: IMAGES.heroCreativeFlatbed,
    secondaryImage: IMAGES.heroRealUvPress,
    icon: 'layers',
    calcId: 'flatbed-uv',
    priceMode: 'area',
    baseRate: 480,
    unitLabel: '₺ / m²',
    kpis: [
      { label: 'MAX TABLA', value: '250 × 130 cm', sub: 'Flatbed Vakum Tabla' },
      { label: 'ÇÖZÜNÜRLÜK', value: '2400 DPI', sub: 'Ricoh Gen6 Kafa' },
      { label: 'KATMAN DESTEĞİ', value: 'CMYK+W+V', sub: 'Beyaz & Kısmi Lak' },
      { label: 'DIŞ MEKAN ÖMRÜ', value: '5–7 Yıl', sub: 'Solmaz Pigment' },
    ],
    advantages: [
      { title: 'Her Sert Yüzeye Direkt Baskı', desc: 'Folyo sıvamaya gerek kalmadan cam, metal, MDF, seramik ve dekota üzerine doğrudan baskı.' },
      { title: 'Kabartmalı Braille & Spot Lak', desc: 'Yüksek opacity beyaz alt katman ve kısmi parlak lak ile 3D dokulu prestijli yüzeyler.' },
      { title: 'Anında Kürleme & Hızlı Teslim', desc: 'Soğuk LED-UV lambalar sayesinde mürekkep saniyeler içinde kurur, beklemeden kesime girer.' },
      { title: 'Çevre Dostu Kokusuz Mürekkep', desc: 'VOC içermeyen sertifikalı mürekkeplerle okul, hastane ve ofis içi kullanıma tamamen uygun.' },
    ],
    specs: [
      { material: 'Şeffaf / Renkli Pleksi', thickness: '2 – 20 mm', finish: 'Beyaz + Parlak Lak', durability: '5+ Yıl' },
      { material: 'Alüminyum Kompozit', thickness: '3 – 4 mm', finish: 'Mat / Saten UV', durability: '7+ Yıl' },
      { material: 'MDF & Doğal Ahşap', thickness: '3 – 100 mm', finish: 'Dokulu Kabartma', durability: 'İç / Dış' },
      { material: 'Cam & Ayna Panel', thickness: '4 – 12 mm', finish: 'Ters Baskı Opak', durability: 'Ömür Boyu' },
    ],
    steps: [
      { title: 'Yüzey & Ölçü Analizi', desc: 'Malzeme kalınlığı ve kullanım alanına göre mürekkep profili belirlenir.' },
      { title: 'CMYK + Beyaz Prova', desc: 'Şeffaf ve koyu zeminlerde renk canlılığı için katmanlı baskı önizlemesi alınır.' },
      { title: 'LED-UV Kürlemeli Baskı', desc: '2400 DPI hassasiyetle anında kürlenen pürüzsüz üretim tamamlanır.' },
      { title: 'CNC Kesim & Koruma', desc: 'İstenen özel formda kesilip çizilmeye karşı koruyucu filmle paketlenir.' },
    ],
    faqs: [
      { q: 'Siyah veya koyu zeminlere baskı net çıkar mı?', a: 'Evet. Çift kat beyaz mürekkep altyapısı sayesinde koyu pleksi, siyah metal ve ceviz ahşapta renkler maksimum canlılıkla çıkar.' },
      { q: 'Dış mekanda yağmur ve güneşe dayanıklı mı?', a: 'LED-UV mürekkepler suya, neme ve UV ışınlarına karşı 5-7 yıl solmama dayanımına sahiptir.' },
    ],
  },
  {
    slug: 'dtf-baski',
    pageId: 'service-dtf-baski',
    shortLabel: 'DTF Baskı',
    badge: '4 KAFALI RULO DTF TRANSFER HATTI',
    title: 'DTF Baskı (Direct-to-Film)',
    subtitle:
      'Pamuk, penye, polyester, kolej montu ve kanvas çantalara çatlama yapmayan, esnek dokulu, fotoğraf kalitesinde ve 60+ yıkama dayanımlı dijital transfer.',
    heroImage: IMAGES.catTextile,
    secondaryImage: IMAGES.heroCreativeCmyk,
    icon: 'shirt',
    calcId: 'dtf',
    priceMode: 'unit',
    baseRate: 165,
    unitLabel: '₺ / adet',
    kpis: [
      { label: 'RULO ENİ', value: '60 cm', sub: 'Seri Metraj Baskı' },
      { label: 'YIKAMA DAYANIMI', value: '60+ Yıkama', sub: '40°C Ters Yıkama' },
      { label: 'KUMAŞ UYUMU', value: '%100', sub: 'Pamuk • Polyester' },
      { label: 'MİNİMUM ADET', value: '1 Adet', sub: 'Tekil & Toplu' },
    ],
    advantages: [
      { title: 'Koyu & Açık Kumaşta Mükemmel Opaklık', desc: 'Beyaz transfer tozu ve yüksek yoğunluklu pigment sayesinde siyah tekstilde bile net renk.' },
      { title: 'Elastik & Yumuşak Tuşe', desc: 'Gerilmeye ve kırışmaya karşı çatlamaz; terletmeyen ince film katmanıyla konforludur.' },
      { title: 'Adet Sınırı Olmadan Metraj Baskı', desc: 'İster 1 özel tişört ister 5.000 iş elbisesi veya okul forması için hızlı teslim.' },
      { title: 'İnce Detay & Geçişli Renkler', desc: 'Degrade, fotoğraf ve ince tipografiyi kesim kenarı olmadan kusursuz aktarır.' },
    ],
    specs: [
      { material: 'Penye / %100 Pamuk', thickness: '160 – 240 gr', finish: 'Mat Yumuşak Film', durability: '60+ Yıkama' },
      { material: 'Üç İplik Hoodie', thickness: '300 – 360 gr', finish: 'Elastik Transfer', durability: '60+ Yıkama' },
      { material: 'Kanvas Bez Çanta', thickness: '220 – 320 gr', finish: 'Yüksek Tutunma', durability: 'Uzun Ömür' },
      { material: 'İş Elbisesi & Polar', thickness: 'Karışım Kumaş', finish: 'Endüstriyel Pres', durability: '50+ Yıkama' },
    ],
    steps: [
      { title: 'Vektör / PNG Temizliği', desc: 'Arka planı şeffaf 300 DPI tasarım otomatik dizgiye (gang sheet) alınır.' },
      { title: '4 Kafalı PET Film Baskı', desc: 'CMYK + Beyaz katmanları toz tutma ve fırınlama hattından geçirilir.' },
      { title: 'Dijital Isı Presi', desc: '165°C basınçlı transfer presiyle kumaş liflerine homojen kilitlenir.' },
      { title: 'Soğuk Soyum & Kalite Kontrol', desc: 'Film soyulduktan sonra son sabitleme presi yapılıp katlanarak paketlenir.' },
    ],
    faqs: [
      { q: 'Ütü yapılabilir mi?', a: 'Baskı ters çevrilerek düşük/orta ısıda güvenle ütülenebilir; doğrudan sıcak ütü baskı yüzeyine temas etmemelidir.' },
      { q: 'Sadece hazır DTF transfer film satıyor musunuz?', a: 'Evet, reklam ajansları ve tekstil atölyeleri için metre bazında hazır baskılı DTF rulo transfer üretiyoruz.' },
    ],
  },
  {
    slug: 'afis-poster',
    pageId: 'service-afis-poster',
    shortLabel: 'Afiş & Poster',
    badge: '320 CM TEK PARÇA GENİŞ FORMAT HAT',
    title: 'Afiş, Branda ve Poster Baskı',
    subtitle:
      'Cephe brandaları, mesh delikli viniller, roll-up banner, vitrin posterleri ve fuar görselleri için yüksek hızda, solmaz renkli tek parça geniş format baskı.',
    heroImage: IMAGES.catSignage,
    secondaryImage: IMAGES.catDigital,
    icon: 'image',
    calcId: 'banner',
    priceMode: 'area',
    baseRate: 240,
    unitLabel: '₺ / m²',
    kpis: [
      { label: 'TEK PARÇA EN', value: '320 cm', sub: 'Eksiz Büyük Baskı' },
      { label: 'ÜRETİM HIZI', value: '85 m²/saat', sub: 'Acil Kampanya' },
      { label: 'MALZEME GR', value: '440–510 gr', sub: 'Avrupa Vinil & Mesh' },
      { label: 'SONLANDIRMA', value: 'Kuşgözü', sub: 'Kolon & Kaynak Dahil' },
    ],
    advantages: [
      { title: '320 cm Eksiz Dev Baskı', desc: 'Bina cepheleri ve sahne arkası görsellerde ek izi olmadan bütünleşik görünüm.' },
      { title: 'Rüzgar Dayanımlı Mesh Seçeneği', desc: 'Gözenekli dokusuyla rüzgar yükünü %50 azaltır, yüksek katlı cepheler için idealdir.' },
      { title: 'Otomatik Kuşgözü & Dikiş', desc: 'Kenar katlama, kaynaklama ve paslanmaz kuşgözü montaja hazır teslim edilir.' },
      { title: 'Canlı İç Mekan Poster Kalitesi', desc: 'Işıklı raket (citylight), backlit film ve fotoğraf kağıdında keskin detaylar.' },
    ],
    specs: [
      { material: '440 gr Mat / Parlak Vinil', thickness: '0.38 mm', finish: 'Kuşgözü + Kolon', durability: '3–4 Yıl' },
      { material: 'Delikli Mesh Branda', thickness: '380 gr/m²', finish: 'Rüzgar Geçirgen', durability: '3+ Yıl' },
      { material: 'Citylight / Backlit', thickness: '150–210 gr', finish: 'Işık Geçirgen', durability: '2+ Yıl' },
      { material: 'Mat Poster / Kanvas', thickness: '240–340 gr', finish: 'Yüksek DPI', durability: 'İç Mekan' },
    ],
    steps: [
      { title: 'Ölçü & Montaj Planı', desc: 'Asma alanına göre kuşgözü aralığı ve kolon boşlukları belirlenir.' },
      { title: 'Renk Profili & RIP', desc: 'Uzak mesafe görünürlüğü için yüksek kontrast RIP ayarı yapılır.' },
      { title: 'Geniş Format Baskı', desc: '320 cm endüstriyel rulo hatta kesintisiz baskı alınır.' },
      { title: 'Kaynak & Kuşgözü', desc: 'Kenar takviyesi ve kuşgözü çakılarak rulo halinde sevke hazır edilir.' },
    ],
    faqs: [
      { q: 'Hangi dosya formatı gönderilmelidir?', a: 'Büyük ölçülerde 1:10 ölçekte 300 DPI PDF, TIFF veya vektörel AI/EPS dosyaları en iyi sonucu verir.' },
      { q: 'Aynı gün teslim edilebilir mi?', a: 'Standart branda ve poster işlerinde saat 14:00 öncesi onaylarda aynı gün teslimat sağlıyoruz.' },
    ],
  },
  {
    slug: 'sublimasyon-baski',
    pageId: 'service-sublimasyon-baski',
    shortLabel: 'Süblimasyon Baskı',
    badge: '200°C KALICI ISI TRANSFER PRESİ',
    title: 'Süblimasyon Baskı (Kupa & Hediyelik)',
    subtitle:
      'Seramik kupa, sihirli kupa, termos, puzzle, anahtarlık ve alüminyum plaketlere boyanın yüzeye nüfuz etmesiyle bulaşık makinesinde solmayan kalıcı baskı.',
    heroImage: IMAGES.catGifts,
    secondaryImage: IMAGES.heroCreativeCustom360,
    icon: 'coffee',
    calcId: 'promo',
    priceMode: 'unit',
    baseRate: 145,
    unitLabel: '₺ / adet',
    kpis: [
      { label: 'GÜNLÜK KAPASİTE', value: '500 Adet', sub: 'Kupa & Hediyelik' },
      { label: 'PRES SICAKLIĞI', value: '200°C', sub: 'Dijital Zaman Kontrol' },
      { label: 'BASKI ALANI', value: '360° Sarma', sub: 'Tam Çevre Transfer' },
      { label: 'YIKAMA DİRENCİ', value: 'Solmaz', sub: 'Makineye Uygun' },
    ],
    advantages: [
      { title: 'Hissedilmeyen Sıfır Kalınlık', desc: 'Mürekkep gaz fazında yüzeye işler; kabarma, soyulma veya çizilme oluşmaz.' },
      { title: 'Sihirli (Isıya Duyarlı) Kupa Uzmanlığı', desc: 'Soğukken mat siyah görünen kupalara sıcak içecekle ortaya çıkan sürpriz tasarımlar.' },
      { title: '3D Stüdyoda Canlı Önizleme', desc: 'Tasarımınızı tam sarma (full-wrap) olarak 3D kupa üzerinde döndürüp kontrol edin.' },
      { title: 'Tekil Hediyelik & Toplu Promosyon', desc: '1 adet doğum günü kupasından 5.000 adet kurumsal sete kadar esnek üretim.' },
    ],
    specs: [
      { material: 'Klasik Seramik Kupa', thickness: '330 ml AAA', finish: 'Parlak Tam Sarma', durability: '1000+ Yıkama' },
      { material: 'Sihirli Termokromik Kupa', thickness: '330 ml Mat', finish: 'Isıyla Renk Değişimi', durability: 'El Yıkama' },
      { material: 'Manyetik Puzzle & Bardak Altlığı', thickness: '3 mm MDF', finish: 'Yüksek Parlaklık', durability: 'Uzun Ömür' },
      { material: 'Alüminyum Foto Panel', thickness: '1.2 mm', finish: 'HD Metalik', durability: 'Solmaz' },
    ],
    steps: [
      { title: '3D Stüdyo Tasarımı', desc: 'Kulp güvenli alanı ve tam sarma hizası 3D sahnede doğrulanır.' },
      { title: 'HD Süblimasyon Çıktısı', desc: 'Özel transfer kağıdına canlı pigmentlerle ayna baskı alınır.' },
      { title: '200°C Vakum & Silindir Pres', desc: 'Homojen ısı ve basınçla boya seramik/kaplama yüzeyine işlenir.' },
      { title: 'Korumalı Kutu Paketleme', desc: 'Kırılmaya dayanıklı strafor/özel kutuyla sevkiyata hazırlanır.' },
    ],
    faqs: [
      { q: 'Kupalar bulaşık makinesinde yıkanabilir mi?', a: 'Klasik beyaz ve renkli kulplu AAA seramik kupalarımız bulaşık makinesinde solmadan yıkanabilir. Sihirli kupalarda uzun ömür için elde yıkama önerilir.' },
      { q: 'Kişiye özel isim listesiyle toplu basım yapılır mı?', a: 'Evet, Excel listenizi ilettiğinizde her kupaya farklı isim ve unvan ekleyerek seri basım yapabiliyoruz.' },
    ],
  },
  {
    slug: 'tekstil-baski',
    pageId: 'service-tekstil-baski',
    shortLabel: 'Tekstil Baskı',
    badge: 'KURUMSAL GİYİM & MODA BASKI',
    title: 'Tekstil Baskı & Kurumsal Giyim',
    subtitle:
      'Tişört, hoodie, kolej montu, iş elbisesi, şapka ve kanvas bez çantalar için DTF, emprime, flok ve süblimasyon kombinasyonlu endüstriyel tekstil baskı çözümleri.',
    heroImage: IMAGES.catSchool,
    secondaryImage: IMAGES.catTextile,
    icon: 'shirt',
    calcId: 'dtf',
    priceMode: 'unit',
    baseRate: 210,
    unitLabel: '₺ / adet',
    kpis: [
      { label: 'BASKI ALANLARI', value: '6 Bölge', sub: 'Ön • Arka • Kol • Ense' },
      { label: 'BEDEN ARALIĞI', value: 'XS – 4XL', sub: 'Çocuk & Yetişkin' },
      { label: 'TOPLU İSKONTO', value: '%22', sub: '250+ Adet Avantajı' },
      { label: 'NUMUNE ONAY', value: '24 Saat', sub: 'Hızlı Numune' },
    ],
    advantages: [
      { title: 'Çoklu Baskı Alanı Yönetimi', desc: 'Sol göğüs logosu, dev sırt grafiği, sağ/sol kol ve özel ense etiketi tek siparişte.' },
      { title: 'Okul & Mezuniyet Koleksiyonları', desc: 'Kolej montu, mezuniyet şalı ve hatıra tişörtlerinde isim-numara kişiselleştirme.' },
      { title: 'İş Güvenliği & Personel Kıyafetleri', desc: 'Reflektörlü yelek, polar ve polo yaka tişörtlerde solmayan kurumsal markalama.' },
      { title: 'Kumaş Dostu Nefes Alabilir Baskı', desc: 'Su bazlı ve esnek transfer mürekkepleriyle sıcak havalarda rahatsızlık vermez.' },
    ],
    specs: [
      { material: 'Basic / Oversize Tişört', thickness: '180–240 gr Pamuk', finish: 'DTF / Su Bazlı', durability: '60+ Yıkama' },
      { material: 'Polo Yaka Personel', thickness: 'Pike Pamuk', finish: 'Göğüs + Sırt Arma', durability: '60+ Yıkama' },
      { material: 'Kolej Montu / Sweatshirt', thickness: '320 gr Şardonlu', finish: 'DTF + Flok Detay', durability: 'Uzun Ömür' },
      { material: 'Ham Bez Tote Çanta', thickness: '240–320 gr Kanvas', finish: 'Çift Yüz Baskı', durability: 'Yıkanabilir' },
    ],
    steps: [
      { title: 'Kumaş & Beden Dağılımı', desc: 'Model, renk ve beden listesi oluşturularak baskı tekniği seçilir.' },
      { title: 'Dijital Mockup Onayı', desc: 'Ön, arka ve kol yerleşimleri 3D mockup üzerinde onayınıza sunulur.' },
      { title: 'Seri Baskı & Kürleme', desc: 'Kumaş cinsine uygun sıcaklık ve basınçta endüstriyel baskı yapılır.' },
      { title: 'Kalite Kontrol & Paketleme', desc: 'Her ürün tekil şeffaf poşetle beden sırasına göre kolilenir.' },
    ],
    faqs: [
      { q: 'Kendi getirdiğimiz tişörtlere baskı yapıyor musunuz?', a: 'Evet, uygun kumaş yapısına sahip kendi tedarik ettiğiniz ürünlere de fason baskı hizmeti veriyoruz.' },
      { q: 'Yaka içine kendi markamızın etiketini basabilir misiniz?', a: 'Evet, ense etiketi alanına markanıza özel boyut ve logo transferi uygulayabiliyoruz.' },
    ],
  },
  {
    slug: 'lazer-kesim',
    pageId: 'service-lazer-kesim',
    shortLabel: 'Lazer Kesim',
    badge: '0.05 MM OPTİK CNC CO2 LAZER',
    title: 'CNC Lazer Kesim & Şekillendirme',
    subtitle:
      'Pleksi (akrilik), MDF, doğal ahşap, deri ve keçe yüzeylerde 0.05 mm optik hassasiyetle cam parlaklığında kenar kalitesi ve özel form kesimleri.',
    heroImage: IMAGES.catLaser,
    secondaryImage: IMAGES.heroCreativeLaser,
    icon: 'cog',
    calcId: 'laser',
    priceMode: 'area',
    baseRate: 390,
    unitLabel: '₺ / m²',
    kpis: [
      { label: 'OPTİK HASSASİYET', value: '0.05 mm', sub: 'Kamera Hizalamalı' },
      { label: 'TABLA ÖLÇÜSÜ', value: '160 × 100 cm', sub: 'Geniş Kesim Alanı' },
      { label: 'LAZER GÜCÜ', value: '150W CO2', sub: '20 mm Pleksi Kesim' },
      { label: 'KENAR KALİTESİ', value: 'Polisajlı', sub: 'Ek İşlem Gerektirmez' },
    ],
    advantages: [
      { title: 'Cam Parlaklığında Pleksi Kenarları', desc: '20 mm kalınlığa kadar akrilik levhalar ek polisaj gerektirmeden pürüzsüz çıkar.' },
      { title: 'UV Baskı + Kamera Okumalı Kontur', desc: 'Önceden UV basılmış levhaları optik kamera ile okuyup sıfır kaymayla keser.' },
      { title: 'Mimari & Dekoratif Motif İşçiliği', desc: 'Seperatör, kutu harf, masaüstü stand ve Karadeniz motifli ahşap paneller.' },
      { title: 'Hızlı Prototipleme & Seri Üretim', desc: 'DXF/SVG dosyanızdan dakikalar içinde numune kesim ve adetli üretim.' },
    ],
    specs: [
      { material: 'Dökme Pleksi / Akrilik', thickness: '1 – 20 mm', finish: 'Şeffaf Polisaj Kenar', durability: '5+ Yıl' },
      { material: 'MDF & Kontrplak', thickness: '2 – 12 mm', finish: 'Pürüzsüz Koyu Kenar', durability: 'İç Mekan' },
      { material: 'Deri & Suni Deri', thickness: '1 – 4 mm', finish: 'Net Kontur', durability: 'Uzun Ömür' },
      { material: 'Keçe & Karton', thickness: '1 – 8 mm', finish: 'İpliksiz Kesim', durability: 'Dekoratif' },
    ],
    steps: [
      { title: 'Vektörel Çizim Kontrolü', desc: 'DXF, AI, CDR veya SVG dosyalarındaki açık çizgiler kapatılıp optimize edilir.' },
      { title: 'Nesting (Fire Optimizasyonu)', desc: 'Parçalar levhaya en az malzeme kaybıyla dizilerek maliyet düşürülür.' },
      { title: '150W Optik Lazer Kesim', desc: 'Malzeme kalınlığına göre hız/güç kalibrasyonuyla hassas kesim yapılır.' },
      { title: 'Koruyucu Jelatin & Teslim', desc: 'Çizilmeyi önleyen orijinal koruyucu film üzerinde bırakılarak paketlenir.' },
    ],
    faqs: [
      { q: 'Vektörel çizimim yoksa yardımcı oluyor musunuz?', a: 'Evet, eskiz veya ölçü bilgilerinizi ilettiğinizde grafik ekibimiz kesime hazır vektörel çizimi oluşturur.' },
      { q: 'Şeffaf pleksiye hem UV baskı hem kesim yapılır mı?', a: 'Evet, önce flatbed UV ile ters baskı alınıp ardından optik kameralı lazerle milimetrik kesim yapılır.' },
    ],
  },
  {
    slug: 'lazer-markalama',
    pageId: 'service-lazer-markalama',
    shortLabel: 'Lazer Markalama',
    badge: '50W RAYCUS FİBER LAZER HATTI',
    title: 'Fiber Lazer Markalama & Kazıma',
    subtitle:
      'Paslanmaz çelik termos, alüminyum kalem, endüstriyel metal etiket, plaket ve sert plastiklere boya gerektirmeyen, ömür boyu silinmez mikro kazıma.',
    heroImage: IMAGES.catPromo,
    secondaryImage: IMAGES.heroRealLaser,
    icon: 'qr',
    calcId: 'laser',
    priceMode: 'unit',
    baseRate: 75,
    unitLabel: '₺ / adet',
    kpis: [
      { label: 'ÜRETİM HIZI', value: '350 adet/sa', sub: 'Hızlı Seri Kazıma' },
      { label: 'LAZER KAYNAĞI', value: '50W Raycus', sub: 'Yüksek Kontrast' },
      { label: 'DÖNER APARAT', value: '360° Rotary', sub: 'Termos & Silindir' },
      { label: 'KALICILIK', value: 'Ömür Boyu', sub: 'Silinmez & Sürtünmez' },
    ],
    advantages: [
      { title: 'Silinmez & Çizilmez Endüstriyel Kalıcılık', desc: 'Mürekkep veya etiket kullanmadan metal yüzeyin molekül yapısını işler.' },
      { title: 'Döner Aparatla Silindirik Termos Kazıma', desc: 'Termos, matara ve bardak çevresine 360° kesintisiz logo ve isim markalama.' },
      { title: 'Seri Numarası, QR & Barkod', desc: 'Fabrika ve makine etiketleri için otomatik artan seri no ve okunabilir DataMatrix.' },
      { title: 'Kurumsal Promosyonda Prestijli Dokunuş', desc: 'Mat siyah çelik yüzeyde çıkan parlak gümüş/altın metal tonu lüks algısı yaratır.' },
    ],
    specs: [
      { material: 'Paslanmaz Çelik Termos', thickness: 'Silindirik', finish: 'Parlak Gümüş Kazıma', durability: 'Ömür Boyu' },
      { material: 'Eloksallı Alüminyum Kalem', thickness: 'Yuvarlak / Düz', finish: 'Beyaz Kontrast', durability: 'Ömür Boyu' },
      { material: 'Endüstriyel Metal Etiket', thickness: '0.5 – 3 mm', finish: 'Derin Oyma / QR', durability: 'Ağır Şartlar' },
      { material: 'Deri Ajanda & Anahtarlık', thickness: 'Düz Yüzey', finish: 'Sıcak Yakma Tonu', durability: 'Uzun Ömür' },
    ],
    steps: [
      { title: 'Kalıp & Rotary Hizalama', desc: 'Ürün ölçüsüne göre fikstür veya 360° döner aparat ayarlanır.' },
      { title: 'Red-Dot Konum Doğrulama', desc: 'İlk numune üzerinde kırmızı lazer rehberiyle milimetrik yerleşim kontrol edilir.' },
      { title: 'Yüksek Hızlı Fiber Kazıma', desc: '50W galvo başlık saniyeler içinde kusursuz mikro kazımayı tamamlar.' },
      { title: 'Temizlik & Kurumsal Paketleme', desc: 'Yüzey temizlenip tekil kutularında eksiksiz teslim edilir.' },
    ],
    faqs: [
      { q: 'Her termosa farklı isim kazınabilir mi?', a: 'Evet, değişken veri yazılımımızla yüzlerce termosa tek tek farklı isim veya sicil numarası işleyebiliyoruz.' },
      { q: 'Boyası soyulur mu?', a: 'Hayır. Fiber lazer boya eklemez; yüzeyi kalıcı olarak işlediği için kimyasal, ısı ve sürtünmeye karşı ömür boyu dayanır.' },
    ],
  },
  {
    slug: 'rulo-uv-baski',
    pageId: 'service-rulo-uv-baski',
    shortLabel: 'Rulo UV Baskı',
    badge: '320 CM LED-UV ESNEK RULO HATTI',
    title: 'Rulo UV Baskı Teknolojisi',
    subtitle:
      'Araç kaplama folyosu, One Way Vision cam grafiği, backlit film, duvar kağıdı ve sanatsal kanvaslarda anında LED-UV kürleme ile 5 yıl dış mekan solmama dayanımlı esnek baskı.',
    heroImage: IMAGES.heroRealUvPress,
    secondaryImage: IMAGES.heroCreativeCmyk,
    icon: 'printer',
    calcId: 'roll-uv',
    priceMode: 'area',
    baseRate: 280,
    unitLabel: '₺ / m²',
    kpis: [
      { label: 'RULO GENİŞLİĞİ', value: '320 cm', sub: 'Eksiz Geniş Format' },
      { label: 'ÇÖZÜNÜRLÜK', value: '1800 DPI', sub: 'Yüksek Renk Gamı' },
      { label: 'DIŞ DAYANIM', value: '5+ Yıl', sub: 'UV Solmama Garantisi' },
      { label: 'KÜRLEME', value: 'Anında', sub: 'Kokusuz Soğuk LED' },
    ],
    advantages: [
      { title: 'Esnek Folyo ve Cast Araç Giydirme', desc: 'Çatlama ve büzülme yapmayan esnek UV pigmentlerle kıvrımlı araç ve cephe yüzeylerine tam uyum.' },
      { title: 'One Way Vision & Şeffaf Cam Baskısı', desc: 'İçeriden dışarının görüldüğü delikli vitrin folyolarında beyaz mürekkep altyapısıyla canlı dış görünüm.' },
      { title: 'Backlit & Işıklı Tabela Filmleri', desc: 'Çift geçişli yoğun mürekkep modu sayesinde ışık açıkken ve kapalıyken eşit doygunluk.' },
      { title: 'İç Mekan Kokusuz Duvar Kağıdı & Kanvas', desc: 'Solvent içermediği için otel, kafe, ofis ve çocuk odaları için güvenli ve sertifikalı üretim.' },
    ],
    specs: [
      { material: 'Cast / Polimerik Folyo', thickness: '80 – 100 mikron', finish: 'Mat / Parlak + Laminasyon', durability: '5+ Yıl' },
      { material: 'One Way Vision Delikli', thickness: '160 mikron', finish: 'Vitrin Uygulama', durability: '3+ Yıl' },
      { material: 'Pamuklu Sanatsal Kanvas', thickness: '380 gr/m²', finish: 'Şase Germe Hazır', durability: 'İç Mekan Ömür Boyu' },
      { material: 'Backlit Işık Geçirgen Film', thickness: '210 mikron', finish: 'Çift Geçiş HD', durability: '3+ Yıl' },
    ],
    steps: [
      { title: 'Malzeme & Renk Kalibrasyonu', desc: 'İç/dış mekan şartlarına uygun cast folyo, kanvas veya backlit profil seçilir.' },
      { title: 'Yüksek Çözünürlüklü RIP İşleme', desc: 'Kurumsal Pantone renkleri CMYK+W profilinde doğrulanıp baskıya hazırlanır.' },
      { title: 'LED-UV Rulo Baskı', desc: '320 cm genişlikte anında kürlenen, bekleme gerektirmeyen hızlı üretim tamamlanır.' },
      { title: 'Kesim, Plotter veya Laminasyon', desc: 'İhtiyaca göre kontur kesim (optik plotter) ve UV koruyucu laminasyon uygulanır.' },
    ],
    faqs: [
      { q: 'Araç kaplama için ek koruma gerekir mi?', a: 'Evet, uzun ömürlü dış mekan ve fırçalı yıkama dayanımı için Rulo UV baskı sonrası cast laminasyon önerilir.' },
      { q: 'Mağaza camı için ters baskı şeffaf folyo yapıyor musunuz?', a: 'Evet. Şeffaf folyo üzerine CMYK + beyaz katmanlı ters baskı yaparak camın iç yüzeyinden güvenle uygulayabilirsiniz.' },
    ],
  },
  {
    slug: 'laminasyon',
    pageId: 'service-laminasyon',
    shortLabel: 'Laminasyon & Kaplama',
    badge: '160 CM SICAK / SOĞUK KORUYUCU LAMİNASYON',
    title: 'Laminasyon ve Yüzey Koruma Kaplaması',
    subtitle:
      'İç ve dış mekan baskılarınızı güneşin UV ışınlarına, yağmura, kimyasal temizliğe ve fiziksel çizilmeye karşı 5 yıl koruyan mat, parlak, cast ve zemin (floor graphic) laminasyon çözümleri.',
    heroImage: IMAGES.catDigital,
    secondaryImage: IMAGES.heroRealFlatbed,
    icon: 'shield',
    calcId: 'roll-uv',
    priceMode: 'area',
    baseRate: 110,
    unitLabel: '₺ / m²',
    kpis: [
      { label: 'MERDANE ENİ', value: '160 cm', sub: 'Pnömatik Otomatik' },
      { label: 'UV KORUMASI', value: '+5 Yıl', sub: 'Solma Önleyici Film' },
      { label: 'YÜZEY SEÇENEĞİ', value: '4 Tip', sub: 'Mat · Parlak · Cast · Zemin' },
      { label: 'ISI MODU', value: 'Sıcak/Soğuk', sub: 'Sıfır Kabarcık' },
    ],
    advantages: [
      { title: 'Sıfır Kabarcık & Homojen Basınç', desc: 'Pnömatik silikon merdaneler sayesinde geniş format baskılarda dalgalanma ve hava kabarcığı oluşmaz.' },
      { title: 'Kaydırmaz Floor Graphic (Zemin) Kaplama', desc: 'AVM, market ve hastane zemin yönlendirmeleri için R10 sertifikalı pürüzlü çizilmez koruma.' },
      { title: 'Anti-Glare Mat ve Yansıtıcı Parlak Bitiş', desc: 'Sergi panolarında spot ışık yansımasını kesen mat kaplama veya canlı renk vurgulayan parlak bitiş.' },
      { title: 'Silinebilir & Anti-Graffiti Seçeneği', desc: 'Açık hava tabelalarında sprey boya ve kirlerin yüzeye zarar vermeden temizlenmesini sağlar.' },
    ],
    specs: [
      { material: 'Mat / Parlak Soğuk Laminasyon', thickness: '80 mikron', finish: 'Yansımasız / Canlı', durability: '3–4 Yıl' },
      { material: 'Cast Araç Kaplama Laminasyonu', thickness: '50 mikron', finish: '3D Esnek Koruma', durability: '5+ Yıl' },
      { material: 'Floor Graphic Kaydırmaz Film', thickness: '200 mikron', finish: 'R10 Pürüzlü Doku', durability: '18+ Ay Yoğun Trafik' },
      { material: 'Dry-Erase / Anti-Graffiti', thickness: '75 mikron', finish: 'Yazı Tahtası / Kolay Silim', durability: '5+ Yıl' },
    ],
    steps: [
      { title: 'Baskı Kürlenme Kontrolü', desc: 'Baskının gaz salınım ve kuruma durumu kontrol edilerek film yapışması güvence altına alınır.' },
      { title: 'Film & Finish Seçimi', desc: 'Uygulama alanına (araç, vitrin, zemin, tabela) göre doğru mikron ve doku seçilir.' },
      { title: 'Pnömatik Merdane Uygulaması', desc: '160 cm otomatik laminasyon ünitesinde sabit tansiyonla sıfır hatalı kaplama yapılır.' },
      { title: 'Kenar Kesim & Kalite Kontrol', desc: 'Işık altında kabarcık ve toz kontrolü yapılıp rulo veya plaka halinde teslim edilir.' },
    ],
    faqs: [
      { q: 'Mat mı yoksa parlak laminasyon mu tercih etmeliyim?', a: 'Doğrudan ışık alan vitrin, müze ve fuar panolarında parlamayı önlemek için mat; canlı fotoğraf ve araç grafiklerinde derinlik için parlak laminasyon önerilir.' },
      { q: 'Sadece baskısız koruyucu kaplama veya sıvama hizmeti veriyor musunuz?', a: 'Evet, kendi getirdiğiniz baskılı rulo ve dekota/pleksi levhalara da fason laminasyon ve uygulama yapıyoruz.' },
    ],
  },
];

export const SERVICE_PAGE_MAP: Partial<Record<PageId, ServicePageConfig>> = {
  'service-uv-baski': SERVICE_PAGES_LIST[0],
  'service-dtf-baski': SERVICE_PAGES_LIST[1],
  'service-afis-poster': SERVICE_PAGES_LIST[2],
  'service-sublimasyon-baski': SERVICE_PAGES_LIST[3],
  'service-tekstil-baski': SERVICE_PAGES_LIST[4],
  'service-lazer-kesim': SERVICE_PAGES_LIST[5],
  'service-lazer-markalama': SERVICE_PAGES_LIST[6],
  'service-rulo-uv-baski': SERVICE_PAGES_LIST[7],
  'service-laminasyon': SERVICE_PAGES_LIST[8],
};
