import React from 'react';
import {
  Building2,
  CheckCircle2,
  LogIn,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  User as UserIcon,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PortalRole } from '../data/siteData';
import { AdminPortal } from '../components/portal/AdminPortal';
import { B2BPortal } from '../components/portal/B2BPortal';
import { CustomerPortal } from '../components/portal/CustomerPortal';
import { StaffPortal } from '../components/portal/StaffPortal';

const ROLE_CARDS: {
  id: PortalRole;
  title: string;
  tag: string;
  description: string;
  features: string[];
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    id: 'customer',
    title: 'Müşteri Modülü',
    tag: 'BİREYSEL & SİPARİŞ TAKİP',
    description:
      'Kişiye özel ve kurumsal siparişlerinizi 7 aşamalı canlı takip edin, teklif geçmişinizi ve profilinizi yönetin.',
    features: [
      '7 aşamalı canlı üretim & kargo takibi',
      'Kayıtlı teklifler ve hızlı yeniden sipariş',
      'Aktif siparişlere üretim notu ekleme',
    ],
    icon: UserIcon,
  },
  {
    id: 'b2b',
    title: 'B2B Modülü',
    tag: 'BAYİ & AJANS PORTALI',
    description:
      'Reklam ajansları, matbaalar ve kurumsal bayiler için iskontolu toplu fiyat listesi ve hızlı fason sipariş hattı.',
    features: [
      'Bayiye özel indirimli B2B birim fiyatlar',
      'Adet / m² bazlı hızlı toplu sepet oluşturma',
      'Online B2B bayilik başvurusu & onay takibi',
    ],
    icon: Building2,
  },
  {
    id: 'staff',
    title: 'Personel Modülü',
    tag: 'ÜRETİM & MAKİNE KUYRUĞU',
    description:
      'Üretim ekibi için sipariş ekleme, sorumlu personel atama ve makinelerin aktif/sıradaki iş kuyruğunu canlı yönetme paneli.',
    features: [
      'Gelişmiş 4 adımlı yeni sipariş oluşturma ve makineye gönderme',
      'Makine bazlı Basılan İş & Sıradaki İş canlı kontrolü',
      'Üzerinize atanan görevleri aşama aşama tamamlama',
    ],
    icon: UserCheck,
  },
  {
    id: 'admin',
    title: 'Yönetici Modülü',
    tag: '13 MODÜLLÜ YÖNETİM MERKEZİ',
    description:
      'Girişte tüm modülleri kart görünümünde açın; analitik raporlar, stok merkezi, Kanban sipariş takibi, personel & ekip yetkilendirme ve site ayarları.',
    features: [
      'Kart tabanlı giriş ekranı, Ctrl+K hızlı arama ve bildirimler',
      'Yeni sipariş oluşturma, makine kuyrukları ve personel atama',
      'Analitik, stok/depo yönetimi, yedekleme & işlem günlüğü',
    ],
    icon: ShieldCheck,
  },
];

export const PortalPage: React.FC = () => {
  const {
    authReady,
    firebaseUser,
    userProfile,
    portalMode,
    setPortalMode,
    authLoading,
    authError,
    signInWithGoogle,
    signOutUser,
    isAdmin,
    isStaff,
  } = useApp();

  return (
    <main className="flex-1 bg-light-surface dark:bg-dark-surface py-10 md:py-14">
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 flex flex-col gap-8">
        {/* Top Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div>
            <span className="font-mono text-label-sm text-primary">
              YÖRESEL DİJİTAL BASKI • 4 MODLU PORTAL
            </span>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-md text-light-on-surface dark:text-dark-on-surface mt-1">
              {portalMode === 'admin'
                ? 'Yönetici Kontrol Paneli'
                : portalMode === 'staff'
                  ? 'Personel & Üretim Operasyon Paneli'
                  : portalMode === 'b2b'
                    ? 'B2B Bayi & Ajans Modülü'
                    : 'Müşteri Sipariş & Takip Modülü'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 4-Mode Switcher */}
            <div className="inline-flex flex-wrap items-center p-1 rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
              {(
                [
                  { id: 'customer', label: 'Müşteri Modülü' },
                  { id: 'b2b', label: 'B2B Modülü' },
                  { id: 'staff', label: 'Personel Modülü' },
                  { id: 'admin', label: 'Yönetici Modülü' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPortalMode(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-label-sm font-medium transition-colors cursor-pointer ${
                    portalMode === tab.id
                      ? 'bg-primary text-on-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {firebaseUser && (
              <button
                type="button"
                onClick={signOutUser}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-error text-label-sm text-light-on-surface dark:text-dark-on-surface hover:text-error cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Çıkış Yap</span>
              </button>
            )}
          </div>
        </div>

        {/* Signed-out 3-Mode Entry Screen */}
        {!authReady ? (
          <div className="py-20 text-center text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Oturum kontrol ediliyor...
          </div>
        ) : !firebaseUser ? (
          <div className="flex flex-col gap-6">
            {authError && (
              <div className="p-4 rounded-xl bg-error/10 border border-error/40 text-error text-body-sm">
                {authError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
              {ROLE_CARDS.map((card) => {
                const Icon = card.icon;
                const selected = portalMode === card.id;
                return (
                  <div
                    key={card.id}
                    className={`rounded-2xl p-6 bg-light-surface-container dark:bg-dark-surface-container border flex flex-col justify-between gap-6 transition-colors ${
                      selected
                        ? 'border-primary ring-1 ring-primary/30'
                        : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-primary/60'
                    }`}
                  >
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center justify-between">
                        <span className="w-12 h-12 rounded-xl bg-primary/15 border border-primary/35 text-primary flex items-center justify-center">
                          <Icon className="w-6 h-6" />
                        </span>
                        <span className="font-mono text-[11px] text-primary">{card.tag}</span>
                      </div>

                      <div>
                        <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                          {card.title}
                        </h2>
                        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1.5">
                          {card.description}
                        </p>
                      </div>

                      <ul className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                        {card.features.map((feat) => (
                          <li
                            key={feat}
                            className="flex items-start gap-2 text-body-sm text-light-on-surface dark:text-dark-on-surface"
                          >
                            <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={() => signInWithGoogle(card.id)}
                      className={`w-full py-3 px-4 rounded-xl text-label-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 ${
                        selected
                          ? 'bg-primary text-on-primary hover:bg-industrial-orange-hover'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-primary hover:text-primary'
                      }`}
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Google ile {card.title}’ne Gir</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Signed-in Active Module View */
          <div className="flex flex-col gap-6">
            {/* Active Account Info Strip */}
            <div className="rounded-xl px-4 py-3 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-3 text-body-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-light-on-surface dark:text-dark-on-surface">
                  {userProfile?.displayName || firebaseUser.displayName || 'Oturum Açık'}
                </span>
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  ({firebaseUser.email})
                </span>
              </div>
              <span className="font-mono text-[11px] uppercase px-2.5 py-1 rounded-md bg-primary/15 text-primary">
                Hesap Yetkisi:{' '}
                {isAdmin
                  ? 'Yönetici'
                  : isStaff
                    ? userProfile?.staffTitle || 'Personel'
                    : userProfile?.role === 'b2b'
                      ? 'B2B Bayi'
                      : 'Müşteri'}
              </span>
            </div>

            {/* Render Selected Mode */}
            {portalMode === 'admin' ? (
              isAdmin ? (
                <AdminPortal />
              ) : (
                <div className="rounded-2xl p-8 md:p-12 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant max-w-2xl mx-auto text-center flex flex-col items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-error/15 border border-error/40 text-error flex items-center justify-center">
                    <ShieldAlert className="w-7 h-7" />
                  </div>
                  <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    Yönetici Yetkisi Gereklidir
                  </h2>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Şu anda <strong>{firebaseUser.email}</strong> hesabı ile giriş yaptınız. Bu hesap yönetici yetkisine sahip değildir. Yetkili yönetici Google hesabıyla giriş yapabilir veya Müşteri / B2B modülüne geçebilirsiniz.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setPortalMode('customer')}
                      className="px-4 py-2.5 rounded-xl bg-primary text-on-primary text-label-sm font-semibold cursor-pointer"
                    >
                      Müşteri Modülüne Geç
                    </button>
                    <button
                      type="button"
                      onClick={() => setPortalMode('b2b')}
                      className="px-4 py-2.5 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-label-sm cursor-pointer"
                    >
                      B2B Modülüne Geç
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await signOutUser();
                        await signInWithGoogle('admin');
                      }}
                      className="px-4 py-2.5 rounded-xl border border-primary/40 text-primary text-label-sm cursor-pointer"
                    >
                      Farklı Hesapla Giriş Yap
                    </button>
                  </div>
                </div>
              )
            ) : portalMode === 'staff' ? (
              isStaff ? (
                <StaffPortal />
              ) : (
                <div className="rounded-2xl p-8 md:p-12 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant max-w-2xl mx-auto text-center flex flex-col items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-500 flex items-center justify-center">
                    <UserCheck className="w-7 h-7" />
                  </div>
                  <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    Personel Yetkisi Gereklidir
                  </h2>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <strong>{firebaseUser.email}</strong> hesabı henüz üretim personeli olarak atanmamıştır. Yöneticiniz <strong>Kullanıcılar &amp; Ekip</strong> bölümünden hesabınızı <strong>Personel</strong> rolüne yükseltebilir.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setPortalMode('customer')}
                      className="px-4 py-2.5 rounded-xl bg-primary text-on-primary text-label-sm font-semibold cursor-pointer"
                    >
                      Müşteri Modülüne Geç
                    </button>
                    <button
                      type="button"
                      onClick={() => setPortalMode('b2b')}
                      className="px-4 py-2.5 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-label-sm cursor-pointer"
                    >
                      B2B Modülüne Geç
                    </button>
                  </div>
                </div>
              )
            ) : portalMode === 'b2b' ? (
              <B2BPortal />
            ) : (
              <CustomerPortal />
            )}
          </div>
        )}
      </div>
    </main>
  );
};
