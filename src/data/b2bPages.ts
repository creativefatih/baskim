import { IMAGES, PageId } from './siteData';

export type B2BSolutionKind = 'dealer' | 'bulk' | 'library' | 'proof';

export interface B2BSolutionConfig {
  id: string;
  pageId: PageId;
  kind: B2BSolutionKind;
  kicker: string;
  title: string;
  subtitle: string;
  heroImage: string;
  secondaryImage: string;
  metrics: { label: string; value: string; note: string }[];
  features: { title: string; desc: string }[];
  tiers?: { name: string; volume: string; discount: string; perk: string }[];
  workflow: { title: string; desc: string }[];
  faqs: { q: string; a: string }[];
}

export const B2B_SOLUTIONS_LIST: B2BSolutionConfig[] = [
  {
    id: 'bayilik',
    pageId: 'b2b-bayilik',
    kind: 'dealer',
    kicker: 'B2B Ajans & Bayi Programı',
    title: 'Bayilik Sistemi ve Ajans Ortaklığı',
    subtitle:
      'Reklam ajansları, matbaalar, promosyoncular ve bölgesel satıcılar için gizli paketleme (white-label), özel bayi iskonto oranları ve öncelikli üretim sırası.',
    heroImage: IMAGES.catSignage,
    secondaryImage: IMAGES.parkurBackdrop,
    metrics: [
      { label: 'Bayi iskontosu', value: '%18 – %28', note: 'Aylık hacme göre kademeli' },
      { label: 'Öncelikli hat', value: 'Aynı gün', note: 'Ekspres fason üretim' },
      { label: 'White-label', value: 'Gizli kargo', note: 'Kendi firma adınızla sevk' },
      { label: 'Aktif çözüm ortağı', value: '120+ ajans', note: 'Karadeniz ve tüm Türkiye' },
    ],
    features: [
      {
        title: 'Markasız (White-Label) Müşteriye Direkt Sevk',
        desc: 'Paketlerin üzerinde bizim adımız veya fiyat bilgisi yer almaz; dilerseniz doğrudan kendi müşterinize sizin irsaliyenizle gönderilir.',
      },
      {
        title: 'Sabit Bayi Fiyat Listesi ve Kademeli İndirim',
        desc: 'Rulo UV, flatbed UV, DTF metraj, lazer kesim ve promosyon ürünlerinde güncel net bayi maliyet tablosu.',
      },
      {
        title: 'Dedicated Müşteri Temsilcisi',
        desc: 'Acil ihale, fuar veya mağaza açılışlarında doğrudan üretim planlama sorumlusuyla WhatsApp ve telefon hattı.',
      },
      {
        title: 'Ücretsiz Numune ve Malzeme Kartelası',
        desc: 'Yeni müşterilerinize sunabilmeniz için baskılı pleksi, folyo, DTF ve lazer kazıma örneklerinden oluşan bayi çantası.',
      },
    ],
    tiers: [
      { name: 'Başlangıç Bayi', volume: 'Aylık 15.000 ₺+', discount: '%18', perk: 'Sabit fiyat listesi & 24 sa destek' },
      { name: 'Pro Ajans', volume: 'Aylık 50.000 ₺+', discount: '%23', perk: 'Öncelikli hat + white-label kargo' },
      { name: 'Stratejik Ortak', volume: 'Aylık 150.000 ₺+', discount: '%28', perk: 'Vadeli cari hesap + özel numune kiti' },
    ],
    workflow: [
      { title: 'Online Başvuru', desc: 'Firma bilgilerinizi ve aylık tahmini baskı hacminizi 1 dakikada iletin.' },
      { title: 'Vergi Levhası & Onay', desc: 'Ekibimiz aynı iş günü içinde bayi seviyenizi ve iskonto listenizi tanımlar.' },
      { title: 'Dosya & Sipariş Portalı', desc: 'PDF/AI/DXF iş emirlerinizi doğrudan üretim sırasına alın.' },
      { title: 'Düzenli Sevk & Rapor', desc: 'Tüm siparişleriniz faturalı ve kargo takip kodlu olarak sevk edilir.' },
    ],
    faqs: [
      { q: 'Bayilik için aylık minimum ciro şartı zorunlu mu?', a: 'Hayır, başlangıçta düzenli fason üretim ihtiyacı olan aktif reklam ajansları ve matbaalar hemen bayi fiyatlarıyla başlayabilir.' },
      { q: 'Müşterime direkt gönderimde fiyat bilgisi gider mi?', a: 'Kesinlikle hayır. White-label gönderimlerde paket içi evrakta tutar yer almaz ve gönderici bilginiz tanımlanır.' },
    ],
  },
  {
    id: 'toplu-siparis',
    pageId: 'b2b-toplu-siparis',
    kind: 'bulk',
    kicker: 'Yüksek Hacim · Ölçeklenebilir Üretim',
    title: 'Toplu Sipariş ve Kurumsal İhale Üretimi',
    subtitle:
      '100 adetten 50.000 adede kadar promosyon, tekstil, tabela ve ambalaj projelerinde kademeli maliyet avantajı, sözleşmeli teslim takvimi ve paletli sevkiyat.',
    heroImage: IMAGES.catPromo,
    secondaryImage: IMAGES.heroRealUvPress,
    metrics: [
      { label: 'Kapasite', value: '50.000 adet', note: 'Tek siparişte seri üretim' },
      { label: 'Hacim iskontosu', value: '%22’ye kadar', note: 'Otomatik birim fiyat kırılımı' },
      { label: 'Sözleşme', value: 'Teslim garantili', note: 'Cezai şartlı takvim opsiyonu' },
      { label: 'Ambalaj', value: 'Paletli sevk', note: 'Şube bazlı ayrılmış kolileme' },
    ],
    features: [
      {
        title: 'Şeffaf Kademeli Maliyet Kırılımı',
        desc: 'Adet arttıkça fire, kalıp ve makine kurulum maliyetleri düşer; her kırılım tek kalemde açıkça sunulur.',
      },
      {
        title: 'Üretim Öncesi Fiziksel Numune Protokolü',
        desc: 'Toplu üretime geçmeden önce renk, malzeme kalınlığı ve logo hizası için onaylı master numune hazırlanır.',
      },
      {
        title: 'Çoklu Şube ve Depo Dağıtım Planı',
        desc: 'Zincir mağaza, banka ve kamu kurumları için ürünler şube bazında etiketlenip ayrı irsaliyelerle ulaştırılır.',
      },
      {
        title: 'Vardiyalı 7/24 Kesintisiz Hat Planlaması',
        desc: 'Fuar ve lansman gibi sabit tarihli projelerde gece vardiyası desteğiyle gecikmesiz teslim.',
      },
    ],
    tiers: [
      { name: 'Orta Ölçek', volume: '100 – 499 adet', discount: '%8', perk: 'Dijital mockup + hızlı üretim' },
      { name: 'Kurumsal Seri', volume: '500 – 2.499 adet', discount: '%15', perk: 'Ücretsiz fiziksel numune + özel koli' },
      { name: 'İhale / Fabrika', volume: '2.500+ adet', discount: '%22', perk: 'Özel fiyat sözleşmesi + paletli sevk' },
    ],
    workflow: [
      { title: 'Teknik Şartname Analizi', desc: 'Ürün, adet, teslim yeri ve tarih bilgilerine göre net maliyet çalışması yapılır.' },
      { title: 'Master Numune Onayı', desc: 'Gerçek malzeme üzerinde üretilen tekil numune fotoğraf veya kargoyla onaylanır.' },
      { title: 'Seri Üretim & Ara Kontrol', desc: 'Her 100 üründe bir renk ve baskı pozisyonu kalite kontrolden geçirilir.' },
      { title: 'Barkodlu Kolileme & Sevk', desc: 'Paletli veya şube bazlı ayrılmış koliler sigortalı olarak gönderilir.' },
    ],
    faqs: [
      { q: 'Kurumsal ihale dosyaları için resmi proforma veriyor musunuz?', a: 'Evet, vergi bilgileriniz ve şartname detaylarınızla aynı gün kaşeli-imzalı proforma teklif ve teknik katalog iletiyoruz.' },
      { q: 'Ödeme seçenekleriniz nelerdir?', a: 'Kurumsal siparişlerde %50 üretim avansı ve teslimatta bakiye veya anlaşmalı şirketlere vadeli fatura seçeneği sunuyoruz.' },
    ],
  },
  {
    id: 'logo-kutuphanesi',
    pageId: 'b2b-logo-kutuphanesi',
    kind: 'library',
    kicker: 'Kurumsal Kimlik & Marka Kasası',
    title: 'Logo Kütüphanesi ve Renk Yönetimi',
    subtitle:
      'Kurumsal vektör logolarınızı, Pantone / CMYK renk kodlarınızı ve baskı şablonlarınızı arşivleyin; her yeni siparişte sıfır renk farkıyla tek tıkla tekrar üretime geçin.',
    heroImage: IMAGES.catDigital,
    secondaryImage: IMAGES.categoriesBackdrop,
    metrics: [
      { label: 'Renk toleransı', value: 'ΔE < 1.5', note: 'Spektrofotometre kalibrasyonu' },
      { label: 'Desteklenen format', value: 'AI · EPS · PDF', note: 'SVG, DXF ve 300 DPI TIFF' },
      { label: 'Arşiv saklama', value: 'Sınırsız', note: 'Tekrar siparişe hazır kasa' },
      { label: 'Hızlı sipariş', value: '1 tık', note: 'Kayıtlı kalıp ve ölçü' },
    ],
    features: [
      {
        title: 'Markanıza Özel Renk Profili (ICC / Pantone)',
        desc: 'Kupa, branda, tişört ve pleksi farklı yüzeyler olsa da spektrofotometre ölçümüyle aynı kurumsal tonu yakalıyoruz.',
      },
      {
        title: 'Altın Oran ve Minimum Okunabilirlik Kontrolü',
        desc: 'Logolarınız lazer kazıma, nakış veya UV kabartmaya uygun çizgi kalınlığına göre önceden optimize edilir.',
      },
      {
        title: 'Şube ve Departman Bazlı Şablonlar',
        desc: 'Tüm şubelerinizin kartvizit, personel yaka kartı, araç giydirme ve tabela ölçüleri tek kütüphanede toplanır.',
      },
      {
        title: 'Değişken Veri Excel Entegrasyonu',
        desc: 'Yeni personel veya yeni ürün eklendiğinde sadece isim listesini göndererek dakikalar içinde onaylı baskıya geçersiniz.',
      },
    ],
    workflow: [
      { title: 'Vektör Dosya Aktarımı', desc: 'Logo paketinizi (AI, PDF, EPS, SVG) ve kurumsal kimlik kılavuzunuzu paylaşın.' },
      { title: 'Teknik Optimizasyon', desc: 'Açık yollar kapatılır, yazı tipleri convert edilir ve CMYK+W kanalları ayrılır.' },
      { title: 'Renk & Yüzey Eşleştirme', desc: 'Folyo, kumaş ve metal için onaylanan renk profili marka kartınıza işlenir.' },
      { title: 'Tekrar Sipariş Kolaylığı', desc: 'Bir sonraki ihtiyacınızda dosya aramadan sadece ürün ve adet belirtmeniz yeterlidir.' },
    ],
    faqs: [
      { q: 'Sadece düşük çözünürlüklü JPEG logomuz var, ne yapabiliriz?', a: 'Grafik ekibimiz düşük çözünürlüklü logolarınızı yüksek hassasiyetle sıfırdan vektörel olarak yeniden çizebilir.' },
      { q: 'Arşivlenen dosyalarımız gizli tutuluyor mu?', a: 'Evet, tüm müşteri tasarım ve kalıp dosyaları sadece ilgili firma yetkilisinin onayıyla kullanılır, üçüncü şahıslarla paylaşılmaz.' },
    ],
  },
  {
    id: 'dijital-onay',
    pageId: 'b2b-dijital-onay',
    kind: 'proof',
    kicker: 'Üretim Öncesi Kalite Protokolü',
    title: 'Baskı Öncesi Dijital Onay Sistemi',
    subtitle:
      'Tek bir damla mürekkep harcanmadan önce ölçü, yazım, renk profili, kesim payı ve 3D ürün mockup’ını kontrol edip onayladığınız sıfır hata güvenceli üretim süreci.',
    heroImage: IMAGES.heroRealFlatbed,
    secondaryImage: IMAGES.heroCreativeCmyk,
    metrics: [
      { label: 'Hata oranı', value: '%0.2 altı', note: 'Çift aşamalı kontrol' },
      { label: 'Onay süresi', value: '15 dakika', note: 'Dijital PDF / 3D link' },
      { label: 'Revizyon hakkı', value: 'Sınırsız', note: 'Üretim öncesi düzenleme' },
      { label: 'Ön kontrol kriteri', value: '12 nokta', note: 'DPI, bleed, font, kesim' },
    ],
    features: [
      {
        title: '12 Noktalı Otomatik Preflight Taraması',
        desc: '300 DPI çözünürlük, 3 mm kesim/taşma payı (bleed), gömülü fontlar ve overprint hataları otomatik tespit edilir.',
      },
      {
        title: 'Gerçekçi 3D Mockup ve Ölçülü Teknik Çizim',
        desc: 'Logo hizası, kulp güvenli alanı ve malzeme dokusu üretim öncesi 3D sahnede veya ölçülü PDF paftasında gösterilir.',
      },
      {
        title: 'Yazılı Onay Olmadan Baskı Başlatılmaz',
        desc: 'Revizyon gerektiğinde dakikalar içinde düzeltilip yeni versiyon gönderilir; sürpriz baskı hataları tamamen önlenir.',
      },
      {
        title: 'Sipariş Takip Koduna Bağlı Onay Kaydı',
        desc: 'Onaylanan son PDF dosyası #YDB sipariş kodunuza eklenerek ilerideki tekrar üretimlerde referans olarak saklanır.',
      },
    ],
    workflow: [
      { title: 'Grafik Yükleme & Preflight', desc: 'Tasarım dosyanız ölçülere ve makine profiline göre teknik kontrolden geçer.' },
      { title: 'Dijital Prova Gönderimi', desc: 'Ölçülü teknik çizim ve 3D görünüm WhatsApp / e-posta üzerinden paylaşılır.' },
      { title: 'Revizyon veya Onay', desc: 'Değişiklik notlarınızı iletin ya da tek mesajla “Baskıya Uygundur” onayı verin.' },
      { title: 'Otomatik Üretim Sırası', desc: 'Onaylanan dosya doğrudan ilgili UV, DTF veya lazer makinesine aktarılır.' },
    ],
    faqs: [
      { q: 'Onay verdikten sonra değişiklik yapabilir miyiz?', a: 'Siparişiniz henüz “Baskı / Kesim” aşamasına geçmediyse sipariş takip ekranından veya WhatsApp’tan bize ulaşıp revizyon talep edebilirsiniz.' },
      { q: '3D önizleme ile gerçek baskı renkleri birebir aynı mı?', a: 'Ekranlar RGB ışıkla, baskı makineleri ise CMYK mürekkeple çalışır; kritik kurumsal tonlarda fiziksel renk kartelası veya numune baskı ile %100 uyum sağlarız.' },
    ],
  },
];

export const B2B_PAGE_MAP: Partial<Record<PageId, B2BSolutionConfig>> = Object.fromEntries(
  B2B_SOLUTIONS_LIST.map((item) => [item.pageId, item])
);
