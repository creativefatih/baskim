import { IMAGES, PageId } from './siteData';

export interface CategoryProductSample {
  id: string;
  name: string;
  spec: string;
  price: number;
  unit: string;
  leadTime: string;
  studioEligible?: boolean;
  minQty: number;
  image?: string;
}

export interface CategoryPageConfig {
  id: string;
  pageId: PageId;
  shortLabel: string;
  kicker: string;
  title: string;
  subtitle: string;
  heroImage: string;
  secondaryImage: string;
  primaryCtaLabel: string;
  primaryCtaPage: PageId;
  calcId?: string;
  relatedServicePage: PageId;
  relatedServiceLabel: string;
  metrics: { label: string; value: string; note: string }[];
  highlights: { title: string; desc: string }[];
  products: CategoryProductSample[];
  applications: { title: string; desc: string }[];
  faqs: { q: string; a: string }[];
}

export const CATEGORY_PAGES_LIST: CategoryPageConfig[] = [
  {
    id: 'hediyelik',
    pageId: 'cat-hediyelik',
    shortLabel: 'Hediyelikler',
    kicker: 'Kişiye Özel Üretim · Tekil & Kurumsal',
    title: 'Kişiye Özel Hediyelikler',
    subtitle:
      'Seramik kupa, ısıya duyarlı sihirli kupa, paslanmaz çelik termos, ceviz ağacı setler ve kristal plaketlerde 3D canlı tasarım ve aynı gün üretim.',
    heroImage: IMAGES.prodMagicMug,
    secondaryImage: IMAGES.prodSteelThermos,
    primaryCtaLabel: '3D Stüdyoda Tasarla',
    primaryCtaPage: 'studio',
    calcId: 'promo',
    relatedServicePage: 'service-sublimasyon-baski',
    relatedServiceLabel: 'Süblimasyon Baskı Hattı',
    metrics: [
      { label: 'Günlük kapasite', value: '500 adet', note: 'Kupa ve termos hattı' },
      { label: 'Minimum sipariş', value: '1 adet', note: 'Toplu alımda kademeli iskonto' },
      { label: 'Kişiselleştirme', value: 'Değişken veri', note: 'Her ürüne ayrı isim' },
      { label: 'Ortalama teslim', value: '24 saat', note: 'Trabzon içi aynı gün' },
    ],
    highlights: [
      {
        title: 'Tam Çevre 360° Süblimasyon ve Rotary Kazıma',
        desc: 'Kupalarda tam sarma fotoğraf kalitesi, çelik termoslarda ise silinmez 360° fiber lazer markalama uygulanır.',
      },
      {
        title: 'Isıya Duyarlı Sihirli Kupa Serisi',
        desc: 'Soğukken mat siyah görünen özel yüzey sıcak içecekle beraber fotoğraf veya mesajınızı ortaya çıkarır.',
      },
      {
        title: 'Korumalı Özel Hediye Kutulama',
        desc: 'Strafor korumalı beyaz kutu veya kurumsal logolu kraft hediye kutusu seçenekleriyle kargoda sıfır kırılma.',
      },
    ],
    products: [
      { id: 'hed-1', name: 'AAA Seramik Kupa (330 ml)', spec: 'Bulaşık makinesine uyumlu · Tam sarma', price: 145, unit: 'adet', leadTime: 'Aynı Gün', studioEligible: true, minQty: 1, image: IMAGES.prodMagicMug },
      { id: 'hed-2', name: 'Isıya Duyarlı Sihirli Kupa', spec: 'Mat siyah kaplama · 200°C transfer', price: 215, unit: 'adet', leadTime: 'Aynı Gün', studioEligible: true, minQty: 1, image: IMAGES.prodMagicMug },
      { id: 'hed-3', name: 'Çelik Termos (500 ml) Lazer Kazıma', spec: 'Çift cidarlı · 12 sa sıcak/soğuk', price: 380, unit: 'adet', leadTime: '1 İş Günü', studioEligible: true, minQty: 1, image: IMAGES.prodSteelThermos },
      { id: 'hed-4', name: 'Kristal & Ahşap Başarı Plaketi', spec: 'Özel kadife kutu · UV / Lazer', price: 450, unit: 'adet', leadTime: '1 İş Günü', studioEligible: true, minQty: 1, image: IMAGES.catTrabzon },
      { id: 'hed-5', name: 'Özel Fotoğraf Puzzle (120 Parça)', spec: 'Parlak HDF yüzey · Kutu baskılı', price: 195, unit: 'adet', leadTime: 'Aynı Gün', studioEligible: true, minQty: 1, image: IMAGES.prodUvWallArt },
      { id: 'hed-6', name: 'Ceviz Bardak Altlığı 4’lü Set', spec: 'Doğal yağlı ahşap · UV kabartma', price: 240, unit: 'set', leadTime: '1–2 İş Günü', minQty: 1, image: IMAGES.catTrabzon },
    ],
    applications: [
      { title: 'Doğum Günü ve Yıldönümü', desc: 'Fotoğraf, tarih ve özel not içeren tekil hediye setleri.' },
      { title: 'Hoş Geldin (Onboarding) Kiti', desc: 'Yeni başlayan çalışanlar için isim yazılı termos, kupa ve anahtarlık.' },
      { title: 'Tören ve Etkinlik Hatıraları', desc: 'Kongre, ödül töreni ve dernek geceleri için plakete özel isim listesi.' },
    ],
    faqs: [
      { q: 'Sihirli kupaların üzerinde soğukken görsel belli olur mu?', a: 'Hayır, mat siyah yüksek örtücülü termokromik yüzey oda sıcaklığında baskıyı gizler; sıcak su eklendiğinde tüm renkler net şekilde belirir.' },
      { q: 'Her termosa farklı bir isim yazdırabilir miyiz?', a: 'Evet. İsim listesini Excel veya metin olarak ilettiğinizde her ürüne ayrı isim kazınarak ek kalıp ücreti olmadan üretilir.' },
    ],
  },
  {
    id: 'tekstil',
    pageId: 'cat-tekstil',
    shortLabel: 'Tekstil & Giyim',
    kicker: 'DTF & Emprime · 60+ Yıkama Dayanımı',
    title: 'Tekstil ve Giyim Baskı Çözümleri',
    subtitle:
      'Basic ve oversize tişört, 3 iplik hoodie, polo yaka personel kıyafeti, ham bez tote çanta ve iş elbiselerinde esnek, nefes alabilir yüksek çözünürlüklü baskı.',
    heroImage: IMAGES.prodOversizeHoodie,
    secondaryImage: IMAGES.prodCottonTshirt,
    primaryCtaLabel: '3D Tişört Tasarla',
    primaryCtaPage: 'studio',
    calcId: 'dtf',
    relatedServicePage: 'service-dtf-baski',
    relatedServiceLabel: 'DTF Baskı Hattı',
    metrics: [
      { label: 'Yıkama direnci', value: '60+ yıkama', note: '40°C ters yıkama testi' },
      { label: 'Baskı bölgeleri', value: '6 alan', note: 'Ön, arka, 2 kol, göğüs, ense' },
      { label: 'Beden aralığı', value: 'XS – 4XL', note: 'Unisex ve çocuk kalıp' },
      { label: 'Toplu avantaj', value: '%22 iskonto', note: '250+ adet üretimde' },
    ],
    highlights: [
      {
        title: 'Koyu Kumaşta Maksimum Pigment Canlılığı',
        desc: 'Çift katman beyaz transfer altyapısıyla siyah ve lacivert pamuklu tekstilde dahi fotoğraf kalitesinde sonuç.',
      },
      {
        title: 'Esnek Tuşe ve Çatlamama Garantisi',
        desc: 'Esneyen kumaşlarda kırılma ve soyulma yapmayan ince poliüretan film yapısı ile terletmeyen konfor.',
      },
      {
        title: 'Özel Marka ve Ense Etiketi Uygulaması',
        desc: 'Butik ve streetwear markaları için yaka içi beden etiketi, barkodlu poşetleme ve fason üretim desteği.',
      },
    ],
    products: [
      { id: 'tek-1', name: '180 gr %100 Pamuk DTF Tişört', spec: 'Ön veya arka A3 baskı · XS–3XL', price: 290, unit: 'adet', leadTime: '1 İş Günü', studioEligible: true, minQty: 1, image: IMAGES.prodCottonTshirt },
      { id: 'tek-2', name: 'Oversize Ağır Gramaj Tişört', spec: '240 gr penye · Ön + sırt baskı', price: 365, unit: 'adet', leadTime: '1–2 İş Günü', studioEligible: true, minQty: 1, image: IMAGES.prodCottonTshirt },
      { id: 'tek-3', name: '3 İplik Şardonlu Hoodie', spec: '320 gr pamuk · Kışlık kalıp', price: 620, unit: 'adet', leadTime: '2–3 İş Günü', minQty: 5, image: IMAGES.prodOversizeHoodie },
      { id: 'tek-4', name: 'Ham Bez Tote Çanta (35×40 cm)', spec: '240 gr kanvas · Çift yüz baskı', price: 175, unit: 'adet', leadTime: 'Aynı Gün', studioEligible: true, minQty: 1, image: IMAGES.prodCorpWelcomeKit },
      { id: 'tek-5', name: 'Polo Yaka Personel Tişörtü', spec: 'Pike kumaş · Sol göğüs + sırt', price: 340, unit: 'adet', leadTime: '2 İş Günü', minQty: 10, image: IMAGES.prodCottonTshirt },
      { id: 'tek-6', name: 'Rulo Hazır DTF Metraj Film', spec: '58×100 cm · Atölyelere fason', price: 240, unit: 'metre', leadTime: 'Aynı Gün', minQty: 1, image: IMAGES.prodLaminationFoil },
    ],
    applications: [
      { title: 'Kurumsal Personel Kıyafeti', desc: 'Kafe, otel, lojistik ve teknik servis ekipleri için dayanıklı üniformalar.' },
      { title: 'Marka & Butik Koleksiyonları', desc: 'Düşük adetle hızlı kapsül koleksiyon üretimi ve özel ense etiketleme.' },
      { title: 'Fuar & Etkinlik Dağıtımı', desc: 'Konferans ve festival katılımcıları için baskılı kanvas çanta ve tişört.' },
    ],
    faqs: [
      { q: 'Kendi getirdiğimiz tişörtlere baskı yapıyor musunuz?', a: 'Evet, pamuk, polyester veya karışım yapıdaki kendi tekstil ürünlerinize sadece DTF baskı ve presleme uygulayabiliriz.' },
      { q: 'Numune talep edebilir miyim?', a: 'Toplu kurumsal siparişlerde 24 saat içinde 1 adet onay numunesi hazırlıyoruz.' },
    ],
  },
  {
    id: 'tabela',
    pageId: 'cat-tabela',
    shortLabel: 'Tabela & Reklam',
    kicker: 'Dış Mekan · Keşif & Montaj Dahil',
    title: 'Tabela, Cephe ve Açık Hava Reklam',
    subtitle:
      'Işıklı paslanmaz kutu harf, alüminyum kompozit oyma cephe tabelası, totem, araç giydirme ve 320 cm tek parça cephe brandaları.',
    heroImage: IMAGES.prodLedSignage,
    secondaryImage: IMAGES.prodVinylBanner,
    primaryCtaLabel: 'Ölçü & Fiyat Hesapla',
    primaryCtaPage: 'calculator',
    calcId: 'banner',
    relatedServicePage: 'service-afis-poster',
    relatedServiceLabel: 'Afiş & Branda Hattı',
    metrics: [
      { label: 'Dış mekan ömrü', value: '5–7 yıl', note: 'UV ve tuzlu nem dayanımı' },
      { label: 'Tek parça en', value: '320 cm', note: 'Eksiz branda & vinil' },
      { label: 'Aydınlatma', value: 'Samsung LED', note: 'IP67 su geçirmez modül' },
      { label: 'Yerinde keşif', value: 'Ücretsiz', note: 'Trabzon & Doğu Karadeniz' },
    ],
    highlights: [
      {
        title: 'Karadeniz İklimine Dayanıklı Malzeme Seçimi',
        desc: 'Yüksek nem, rüzgar ve deniz tuzu korozyonuna karşı 304 kalite paslanmaz krom, dış mekan kompozit ve IP67 LED.',
      },
      {
        title: 'Ücretsiz Teknik Keşif ve 3D Cephe Simülasyonu',
        desc: 'Uygulama yapılacak cephenin fotoğrafı üzerinde gündüz ve gece ışıklı tabela önizlemesi sunuyoruz.',
      },
      {
        title: 'Üretimden Montaja Tek Elden Süreç',
        desc: 'CNC kesim, kaynak, UV baskı, elektrik tesisatı ve vinçli saha montajı kendi ekibimizle tamamlanır.',
      },
    ],
    products: [
      { id: 'tab-1', name: 'Alüminyum Kompozit Oyma Tabela', spec: '4 mm levha · İçten LED aydınlatma', price: 3200, unit: 'm²', leadTime: '5–7 İş Günü', minQty: 1, image: IMAGES.prodLedSignage },
      { id: 'tab-2', name: 'Pleksi Işıklı Kutu Harf', spec: 'Önden & yandan ışık · IP67 LED', price: 480, unit: 'harf', leadTime: '5 İş Günü', minQty: 4, image: IMAGES.prodLedSignage },
      { id: 'tab-3', name: '440 gr Vinil Cephe Brandası', spec: '320 cm eksiz · Kuşgözü & kolon', price: 240, unit: 'm²', leadTime: 'Aynı Gün', minQty: 1, image: IMAGES.prodVinylBanner },
      { id: 'tab-4', name: 'Rüzgar Geçirgen Mesh Branda', spec: '380 gr delikli · Yüksek kat uyumlu', price: 270, unit: 'm²', leadTime: '1 İş Günü', minQty: 1, image: IMAGES.prodVinylBanner },
      { id: 'tab-5', name: 'Cast Folyo Araç Kaplama', spec: 'Tam / kısmi giydirme + laminasyon', price: 680, unit: 'm²', leadTime: '2–3 İş Günü', minQty: 1, image: IMAGES.prodLaminationFoil },
      { id: 'tab-6', name: 'Alüminyum Roll-Up Banner (85×200)', spec: 'Taşıma çantalı · Mat yırtılmaz film', price: 1150, unit: 'adet', leadTime: 'Aynı Gün', minQty: 1, image: IMAGES.prodVinylBanner },
    ],
    applications: [
      { title: 'Mağaza & Plaza Cepheleri', desc: 'Kurumsal kimlik kılavuzuna birebir uyumlu ışıklı cephe sistemleri.' },
      { title: 'İnşaat & Şantiye Çevreleme', desc: 'Rüzgar dayanımlı dev mesh cephe örtüleri ve yönlendirme levhaları.' },
      { title: 'Fuar & Tanıtım Alanları', desc: 'Hızlı kurulabilir roll-up, örümcek stand ve pleksi banko giydirme.' },
    ],
    faqs: [
      { q: 'Belediye tabela yönetmeliğine uygunluk kontrolü yapıyor musunuz?', a: 'Evet, cephe ölçü alımı sırasında çıkma mesafesi ve aydınlatma standartları konusunda bilgilendirme yapıyoruz.' },
      { q: 'Eski tabelanın sökümü ve bakımı dahil mi?', a: 'İhtiyacınız halinde eski tabela sökümü, LED trafo değişimi ve yüz yenileme hizmetini montaj paketine dahil edebiliyoruz.' },
    ],
  },
  {
    id: 'promosyon',
    pageId: 'cat-promosyon',
    shortLabel: 'Kurumsal Promosyon',
    kicker: 'B2B Toptan · Lazer & UV Markalama',
    title: 'Kurumsal Promosyon Ürünleri',
    subtitle:
      'Gofre logo ajanda, fiber lazer işlemeli metal kalem, powerbank, anahtarlık ve VIP yönetici hediye kutularında 50’den 50.000 adede seri markalama.',
    heroImage: IMAGES.prodSteelThermos,
    secondaryImage: IMAGES.prodCorpWelcomeKit,
    primaryCtaLabel: 'Toplu Teklif Al',
    primaryCtaPage: 'b2b-toplu-siparis',
    calcId: 'promo',
    relatedServicePage: 'service-lazer-markalama',
    relatedServiceLabel: 'Lazer Markalama Hattı',
    metrics: [
      { label: 'Lazer hızı', value: '350 adet/sa', note: '50W fiber galvo başlık' },
      { label: 'Sipariş aralığı', value: '25 – 50.000', note: 'Kademeli birim fiyat' },
      { label: 'Markalama türü', value: '3 teknik', note: 'Fiber lazer · UV · Gofre' },
      { label: 'Sevkiyat', value: '81 il', note: 'Sigortalı paletli gönderim' },
    ],
    highlights: [
      {
        title: 'Silinmez Fiber Lazer Metal Markalama',
        desc: 'Metal kalem, powerbank, termos ve kartvizitliklerde boyasız, çizilmeye dirençli yüksek kontrastlı kazıma.',
      },
      {
        title: 'Özel Sünger Kesimli VIP Sunum Kutuları',
        desc: 'Firma logonuzla özelleştirilmiş siyah manyetik kutularda çok parçalı yönetici ve bayilik hediye setleri.',
      },
      {
        title: 'Yıl Sonu Ajanda ve Takvim Takibi',
        desc: 'Kasım–Ocak yoğun sezonunda stok rezervasyonu ve zamanında teslimat garantisi ile planlı üretim.',
      },
    ],
    products: [
      { id: 'pro-1', name: 'Metal Roller Kalem (Lazer Kazımalı)', spec: 'Mat siyah / lacivert gövde', price: 68, unit: 'adet', leadTime: '2 İş Günü', minQty: 50, image: IMAGES.prodCorpWelcomeKit },
      { id: 'pro-2', name: 'Tarihli Thermo Deri Ajanda', spec: '17×24 cm · Gofre veya UV logo', price: 245, unit: 'adet', leadTime: '3–4 İş Günü', minQty: 25, image: IMAGES.prodCorpWelcomeKit },
      { id: 'pro-3', name: '10.000 mAh Metal Powerbank', spec: 'Çift USB · Lazer logo dahil', price: 540, unit: 'adet', leadTime: '2–3 İş Günü', minQty: 20, image: IMAGES.prodSteelThermos },
      { id: 'pro-4', name: 'VIP 3’lü Yönetici Hediye Seti', spec: 'Termos + Kalem + Ajanda kutulu', price: 790, unit: 'set', leadTime: '3 İş Günü', minQty: 10, image: IMAGES.prodCorpWelcomeKit },
      { id: 'pro-5', name: 'Metal / Deri Anahtarlık', spec: 'Çift yön lazer markalama', price: 85, unit: 'adet', leadTime: '1–2 İş Günü', studioEligible: true, minQty: 25, image: IMAGES.catTrabzon },
      { id: 'pro-6', name: 'Masaüstü Spiralli Kurumsal Takvim', spec: '350 gr kuşe · 12 yaprak UV', price: 110, unit: 'adet', leadTime: '4 İş Günü', minQty: 50, image: IMAGES.prodCorpWelcomeKit },
    ],
    applications: [
      { title: 'Müşteri ve Bayi Sadakati', desc: 'Yılbaşı ve özel günler için kalıcı marka görünürlüğü sağlayan VIP setler.' },
      { title: 'Sektörel Fuar ve Kongreler', desc: 'Yüksek adetli, hafif ve hızlı dağıtıma uygun kalem, bloknot ve bez çanta.' },
      { title: 'Çalışan Katılım Paketleri', desc: 'Kurumsal aidiyeti güçlendiren isim kişiselleştirmeli ofis kitleri.' },
    ],
    faqs: [
      { q: 'Seri üretim öncesi tekil fiziksel numune hazırlanıyor mu?', a: 'Evet, 100 adet üzeri siparişlerde baskı veya kazıma onayı için gerçek ürün üzerinde fotoğraf/video veya fiziksel numune paylaşıyoruz.' },
      { q: 'Farklı şubelere ayrı ayrı kargo gönderimi yapılıyor mu?', a: 'Evet, şube adres listesini paylaştığınızda paketleri bölerek Türkiye genelindeki tüm lokasyonlara doğrudan sevk ediyoruz.' },
    ],
  },
  {
    id: 'lazer',
    pageId: 'cat-lazer',
    shortLabel: 'Lazer Kesim & Kazıma',
    kicker: '0.05 mm Optik CNC CO2 & Fiber Lazer',
    title: 'Lazer Kesim ve Kazıma Hizmetleri',
    subtitle:
      'Pleksi (akrilik), MDF, masif ahşap, deri, keçe ve paslanmaz metallerde cam parlaklığında kenar işçiliği ve değişken veri mikro kazıma.',
    heroImage: IMAGES.prodAcrylicQrStand,
    secondaryImage: IMAGES.heroCreativeLaser,
    primaryCtaLabel: 'Lazer Maliyet Hesapla',
    primaryCtaPage: 'calculator',
    calcId: 'laser',
    relatedServicePage: 'service-lazer-kesim',
    relatedServiceLabel: 'Lazer Kesim Hattı',
    metrics: [
      { label: 'Optik hassasiyet', value: '0.05 mm', note: 'Kamera hizalamalı kontur' },
      { label: 'Kesim tablası', value: '160×100 cm', note: '150W CO2 kaynak' },
      { label: 'Pleksi kapasite', value: '20 mm', note: 'Ek polisaj gerektirmeyen kenar' },
      { label: 'Fiber markalama', value: '50W Raycus', note: '360° döner aparatlı' },
    ],
    highlights: [
      {
        title: 'UV Baskı + Kamera Okumalı Kontur Kesim',
        desc: 'Flatbed UV ile basılmış akrilik ve dekota levhalar optik kamera üzerinden sıfır kaymayla kesilir.',
      },
      {
        title: 'Mimari Stand, Seperatör ve Kutu Harf',
        desc: 'Mağaza ürün teşhir standları, broşürlükler, otel oda numaraları ve dekoratif motifli bölme paneller.',
      },
      {
        title: 'Endüstriyel Makine Etiketi ve QR Kod',
        desc: 'Üretim tesisleri için yüksek ısı ve kimyasala dayanıklı seri numaralı eloksallı alüminyum etiketler.',
      },
    ],
    products: [
      { id: 'laz-1', name: 'Şeffaf Pleksi Kutu Harf Kesim (5 mm)', spec: 'Polisajlı parlak kenar · Jelatinli', price: 390, unit: 'm²', leadTime: '1 İş Günü', minQty: 1, image: IMAGES.prodAcrylicQrStand },
      { id: 'laz-2', name: 'Otel & Ofis Kapı Numarası', spec: 'Altın/gümüş lamine · Çift bantlı', price: 140, unit: 'adet', leadTime: '1–2 İş Günü', minQty: 5, image: IMAGES.prodLedSignage },
      { id: 'laz-3', name: 'Pleksi Broşür & Menü Standı', spec: 'A4 / A5 büküm işçiliği dahil', price: 220, unit: 'adet', leadTime: '2 İş Günü', minQty: 5, image: IMAGES.prodAcrylicQrStand },
      { id: 'laz-4', name: 'Endüstriyel Metal Etiket (QR)', spec: 'Eloksal alüminyum · Seri numaralı', price: 95, unit: 'adet', leadTime: '1 İş Günü', minQty: 10, image: IMAGES.prodAcrylicQrStand },
      { id: 'laz-5', name: 'MDF & Ahşap Dekoratif Panel', spec: '3–12 mm kesim · Motifli tasarım', price: 340, unit: 'm²', leadTime: '2 İş Günü', minQty: 1, image: IMAGES.catTrabzon },
      { id: 'laz-6', name: 'Kişiye Özel Lazer Anahtarlık', spec: 'Pleksi / ahşap / deri seçenekli', price: 85, unit: 'adet', leadTime: 'Aynı Gün', studioEligible: true, minQty: 1, image: IMAGES.catTrabzon },
    ],
    applications: [
      { title: 'İç Mekan Yönlendirme & Tabela', desc: 'Hastane, plaza ve oteller için estetik kat planı ve kapı tabelaları.' },
      { title: 'Makine & Elektrik Panoları', desc: 'Kalıcı QR, uyarı levhası ve kablo tanımlama plakaları.' },
      { title: 'Ürün Ambalaj & Maket', desc: 'Özel kesim sünger, mimari maket parçaları ve ahşap kutu kapakları.' },
    ],
    faqs: [
      { q: 'Hangi çizim dosyalarını kabul ediyorsunuz?', a: 'DXF, DWG, SVG, AI, CDR ve vektörel PDF dosyalarınızı doğrudan işliyoruz. Vektör dosyanız yoksa çizim ekibimiz hazırlayabilir.' },
      { q: 'Pleksi dışında metal kesim yapıyor musunuz?', a: 'CO2 lazerimizle metal dışı tüm levhaları kesiyor; 50W fiber lazerimizle ise paslanmaz çelik, alüminyum ve pirinç yüzeylere yüksek kontrastlı kazıma yapıyoruz.' },
    ],
  },
  {
    id: 'matbaa',
    pageId: 'cat-matbaa',
    shortLabel: 'Dijital Baskı & Matbaa',
    kicker: 'Geniş Format & Kurumsal Matbaa',
    title: 'Dijital Baskı ve Kurumsal Matbaa',
    subtitle:
      'Folyo etiket, One Way Vision cam grafiği, kanvas tablo, kartvizit, katalog, broşür, el ilanı ve laminasyon kaplama çözümlerinde keskin renk doğruluğu.',
    heroImage: IMAGES.prodLaminationFoil,
    secondaryImage: IMAGES.prodVinylBanner,
    primaryCtaLabel: 'm² Fiyat Hesapla',
    primaryCtaPage: 'calculator',
    calcId: 'roll-uv',
    relatedServicePage: 'service-rulo-uv-baski',
    relatedServiceLabel: 'Rulo UV Baskı Hattı',
    metrics: [
      { label: 'Baskı çözünürlüğü', value: '1800 DPI', note: 'Yüksek kontrast RIP' },
      { label: 'Renk yönetimi', value: 'CMYK + W', note: 'Pantone uyumlu prova' },
      { label: 'Kaplama koruması', value: '160 cm', note: 'Mat / parlak laminasyon' },
      { label: 'Hızlı teslim', value: 'Aynı gün', note: 'Saat 14:00 öncesi onay' },
    ],
    highlights: [
      {
        title: 'Geniş Format Rulo Baskı ve Optik Plotter Kesim',
        desc: 'Markanıza özel yarım kesim sticker, araç kaplama folyosu ve vitrin cam grafiklerinde eksiz üretim.',
      },
      {
        title: 'Kurumsal Matbaa Standartları',
        desc: 'Laklı kalın kartvizit, selefonlu katalog, cepli dosya, antetli kağıt ve restoran menülerinde renk tutarlılığı.',
      },
      {
        title: 'UV Koruyucu Laminasyon Güvencesi',
        desc: 'Baskıların çizilmeye, neme ve güneş ışığına karşı dayanımını 5 yıla çıkaran otomatik laminasyon hattı.',
      },
    ],
    products: [
      { id: 'mat-1', name: 'Folyo Sticker & Kesimli Etiket', spec: 'Mat / parlak · Suya dayanıklı', price: 280, unit: 'm²', leadTime: 'Aynı Gün', minQty: 1, image: IMAGES.prodLaminationFoil },
      { id: 'mat-2', name: 'One Way Vision Cam Grafiği', spec: '160 mikron delikli dış mekan', price: 310, unit: 'm²', leadTime: '1 İş Günü', minQty: 1, image: IMAGES.prodVinylBanner },
      { id: 'mat-3', name: 'Sanatsal Şaseli Kanvas Tablo', spec: '380 gr pamuklu · Ahşap kasa', price: 420, unit: 'm²', leadTime: '1–2 İş Günü', minQty: 1, image: IMAGES.prodUvWallArt },
      { id: 'mat-4', name: 'Özel Sıvama Kartvizit (1.000 Adet)', spec: '350 gr + mat selefon + kabartma', price: 690, unit: 'kutu', leadTime: '2 İş Günü', minQty: 1, image: IMAGES.prodLaminationFoil },
      { id: 'mat-5', name: 'Kurumsal Katalog & Broşür', spec: '170 gr kuşe · A4/A5 kırımlı', price: 1450, unit: '500 adet', leadTime: '3 İş Günü', minQty: 1, image: IMAGES.prodCorpWelcomeKit },
      { id: 'mat-6', name: 'Floor Graphic Kaydırmaz Zemin', spec: 'R10 sertifikalı 200 mikron film', price: 490, unit: 'm²', leadTime: '1 İş Günü', minQty: 1, image: IMAGES.prodLaminationFoil },
    ],
    applications: [
      { title: 'Ürün Ambalaj Etiketleri', desc: 'Yöresel gıda, bal, çay ve kozmetik şişeleri için neme dayanıklı etiketler.' },
      { title: 'Vitrin ve İç Mekan Giydirme', desc: 'Kampanya dönemlerinde kolay sökülüp takılan statik ve polimerik folyolar.' },
      { title: 'Kafe & Restoran Baskıları', desc: 'Silinebilir menü, masaüstü QR kart, amerikan servis ve paket sticker.' },
    ],
    faqs: [
      { q: 'Baskı öncesi renk provası alabilir miyiz?', a: 'Evet, kurumsal işlerde renk tonundan emin olmanız için aynı malzeme üzerinde küçük bir renk şeridi (prova) hazırlıyoruz.' },
      { q: 'Baskı dosyası hazırlama desteği veriyor musunuz?', a: 'Grafik birimimiz taşma payı (bleed), kesim çizgisi ve CMYK renk dönüşümlerini ücretsiz kontrol edip baskıya hazırlar.' },
    ],
  },
  {
    id: 'okul',
    pageId: 'cat-okul',
    shortLabel: 'Okul & Eğitim',
    kicker: 'Mezuniyet & Kurumsal Okul Üretimi',
    title: 'Okul, Üniversite ve Eğitim Koleksiyonları',
    subtitle:
      'Kolej montu, mezuniyet cübbesi ve kepi, sınıf sweatshirtü, kanvas çanta, diploma kabı, koridor ve sınıf duvarı giydirme projeleri.',
    heroImage: IMAGES.catSchool,
    secondaryImage: IMAGES.catTextile,
    primaryCtaLabel: 'Toplu Okul Teklifi',
    primaryCtaPage: 'b2b-toplu-siparis',
    calcId: 'dtf',
    relatedServicePage: 'service-tekstil-baski',
    relatedServiceLabel: 'Tekstil Baskı Hattı',
    metrics: [
      { label: 'Bireysel isimlendirme', value: 'Her öğrenci', note: 'Sırt no + isim + sınıf' },
      { label: 'Kumaş kalitesi', value: '320 gr', note: 'Şardonlu pamuklu kolej' },
      { label: 'Beden deneme', value: 'Numune seti', note: 'Okula teslim prova' },
      { label: 'Okul iskontosu', value: '%22’ye kadar', note: 'Sınıf & dönem paketleri' },
    ],
    highlights: [
      {
        title: 'Sınıf ve Öğrenci Bazlı Eksiksiz Paketleme',
        desc: 'Her öğrencinin adı, numarası ve bedeni ayrı etiketlenmiş şeffaf poşetlerde sınıf listesine göre teslim edilir.',
      },
      {
        title: 'Okul İçi Duvar ve Pano Giydirmeleri',
        desc: 'Kokusuz LED-UV baskılı eğitim panoları, koridor zaman çizelgeleri ve kütüphane duvar grafikleri.',
      },
      {
        title: 'Mezuniyet Töreni Tam Set Çözümü',
        desc: 'Cübbe, kep, logolu şal, hatıra kupası, diploma kabı ve sahne arkası branda tek merkezden hazırlanır.',
      },
    ],
    products: [
      { id: 'okl-1', name: 'Özel Tasarım Kolej Montu', spec: 'DTF + nakış · İsim & numara dahil', price: 890, unit: 'adet', leadTime: '7–10 İş Günü', minQty: 15, image: IMAGES.catSchool },
      { id: 'okl-2', name: 'Sınıf Mezuniyet Hoodie', spec: '3 iplik pamuk · Ön/sırt/kol baskı', price: 580, unit: 'adet', leadTime: '4–5 İş Günü', minQty: 15, image: IMAGES.prodOversizeHoodie },
      { id: 'okl-3', name: 'Mezuniyet Cübbesi + Kep + Şal', spec: 'Saten / alpaka kumaş · Okul renkli', price: 420, unit: 'set', leadTime: '5 İş Günü', minQty: 20, image: IMAGES.catSchool },
      { id: 'okl-4', name: 'Okul Logolu Kanvas Çanta', spec: '35×40 cm ham bez · Çift yüz', price: 165, unit: 'adet', leadTime: '2 İş Günü', studioEligible: true, minQty: 20, image: IMAGES.prodCorpWelcomeKit },
      { id: 'okl-5', name: 'Sert Kapak Yaldızlı Diploma Kabı', spec: 'Thermo deri · Altın/gümüş varak', price: 135, unit: 'adet', leadTime: '3 İş Günü', minQty: 25, image: IMAGES.catSchool },
      { id: 'okl-6', name: 'Eğitim Duvarı & Pano Giydirme', spec: 'Kokusuz UV folyo · Laminasyonlu', price: 320, unit: 'm²', leadTime: '2–3 İş Günü', minQty: 1, image: IMAGES.prodUvWallArt },
    ],
    applications: [
      { title: 'Lise & Üniversite Dönem Hatıraları', desc: 'Okul meclisi ve mezuniyet komitelerine özel toplu tasarım desteği.' },
      { title: 'Spor Takımları ve Kulüpler', desc: 'Baskılı forma, antrenman tişörtü ve turnuva afiş setleri.' },
      { title: 'Okul Açılışı & Tanıtım Günleri', desc: 'Kırtasiye kiti, veli broşürü, yönlendirme tabelaları ve bayraklar.' },
    ],
    faqs: [
      { q: 'Öğrencilerin bedenlerini nasıl doğru seçiyoruz?', a: 'Trabzon içindeki okullara tüm bedenleri içeren numune deneme seti ulaştırarak fire ve değişim sorununu tamamen ortadan kaldırıyoruz.' },
      { q: 'Sınıf tasarımlarını siz mi oluşturuyorsunuz?', a: 'Evet, okul logonuz ve renk tercihlerinizi paylaştığınızda grafik ekibimiz en az 3 farklı mockup alternatifi hazırlar.' },
    ],
  },
  {
    id: 'trabzon',
    pageId: 'cat-trabzon',
    shortLabel: 'Yöresel Hediyelikler',
    kicker: 'Trabzon & Karadeniz Özel Koleksiyonu',
    title: 'Trabzon ve Karadeniz Yöresel Hediyelikler',
    subtitle:
      'Sümela, Uzungöl, Atatürk Köşkü ve horon motifleriyle işlenmiş doğal ceviz ahşap ürünler, seramik kupalar, pirinç anahtarlıklar ve turistik mağaza serileri.',
    heroImage: IMAGES.catTrabzon,
    secondaryImage: IMAGES.heroCreativeCustom360,
    primaryCtaLabel: '3D Tasarla & Özelleştir',
    primaryCtaPage: 'studio',
    calcId: 'promo',
    relatedServicePage: 'service-uv-baski',
    relatedServiceLabel: 'Sert Zemin UV Hattı',
    metrics: [
      { label: 'Özgün tasarım', value: '45+ motif', note: 'Trabzon & Karadeniz serisi' },
      { label: 'Doğal malzeme', value: 'Ceviz & Seramik', note: 'Birinci sınıf ahşap işçiliği' },
      { label: 'Toptan tedarik', value: 'Turizm bayi', note: 'Hediyelik eşya mağazalarına' },
      { label: 'Üretim merkezi', value: 'Ortahisar', note: 'Alacahan Sokak atölyemiz' },
    ],
    highlights: [
      {
        title: 'Yöresel Mimari ve Doğa İllüstrasyonları',
        desc: 'Kendi grafik ekibimizin çizdiği özgün Sümela Manastırı, Uzungöl, Ayasofya ve kemençe illüstrasyon serileri.',
      },
      {
        title: 'Kabartmalı Doğal Ahşap ve Pirinç İşçiliği',
        desc: 'Ceviz ağacı bardak altlığı, masa saati ve magnetlerde CNC lazer kesim ile dokulu UV baskı birleşimi.',
      },
      {
        title: 'Turistik İşletmelere Özel Seri Etiketleme',
        desc: 'Oteller, hediyelik dükkanları ve yöresel gıda markaları için barkodlu ve kurumsal logolu özel üretim.',
      },
    ],
    products: [
      { id: 'trz-1', name: 'Uzungöl & Sümela Seramik Kupa', spec: '330 ml · Çift yüz illüstrasyon', price: 155, unit: 'adet', leadTime: 'Aynı Gün', studioEligible: true, minQty: 1, image: IMAGES.prodMagicMug },
      { id: 'trz-2', name: 'Karadeniz Motifli Ceviz Altlık', spec: '4’lü set · UV kabartma baskılı', price: 245, unit: 'set', leadTime: '1 İş Günü', minQty: 1, image: IMAGES.catTrabzon },
      { id: 'trz-3', name: 'Trabzon 61 Lazer Anahtarlık', spec: 'Pirinç / ceviz ahşap · Özel kesim', price: 85, unit: 'adet', leadTime: 'Aynı Gün', studioEligible: true, minQty: 1, image: IMAGES.catTrabzon },
      { id: 'trz-4', name: 'Bordo-Mavi Termos (500 ml)', spec: 'Çelik · İsim & şehir silueti', price: 390, unit: 'adet', leadTime: '1 İş Günü', studioEligible: true, minQty: 1, image: IMAGES.prodSteelThermos },
      { id: 'trz-5', name: 'Yöresel Ahşap Magnet Serisi', spec: '20’li mağaza paketi · 5 motif', price: 520, unit: 'paket', leadTime: '1–2 İş Günü', minQty: 1, image: IMAGES.catTrabzon },
      { id: 'trz-6', name: 'Trabzon Kanvas Tote Çanta', spec: '240 gr ham bez · Özgün illüstrasyon', price: 185, unit: 'adet', leadTime: 'Aynı Gün', studioEligible: true, minQty: 1, image: IMAGES.prodCorpWelcomeKit },
    ],
    applications: [
      { title: 'Hediyelik Eşya Mağazaları', desc: 'Yüksek marjlı, yerel özgün tasarımlı magnet, kupa ve ahşap seri tedariki.' },
      { title: 'Otel & Turizm Acenteleri', desc: 'Misafirler için karşılama hediyeleri ve özel isimli hatıra kitleri.' },
      { title: 'Gurbetçi & Kurumsal Gönderiler', desc: 'Trabzon’dan Türkiye’nin her şehrine özel kutulu yöresel hediye setleri.' },
    ],
    faqs: [
      { q: 'Mağazamız için özel Trabzon motifleri tasarlıyor musunuz?', a: 'Evet, toptan alım yapan turistik işletmelere sadece kendi mağazalarında satılacak münhasır çizim serileri hazırlıyoruz.' },
      { q: 'Atölyeden elden teslim alabilir miyiz?', a: 'Evet, Çarşı Mahallesi Alacahan Sokak No:15/A Ortahisar/Trabzon adresimizdeki merkezimizden tüm ürünleri yerinde inceleyip alabilirsiniz.' },
    ],
  },
];

export const CATEGORY_PAGE_MAP: Partial<Record<PageId, CategoryPageConfig>> = Object.fromEntries(
  CATEGORY_PAGES_LIST.map((item) => [item.pageId, item])
);
