import React, { useMemo, useState } from 'react';
import {
  Calculator,
  Check,
  FileText,
  Truck,
  User as UserIcon,
  Wand2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ORDER_STAGES } from '../../data/siteData';

export const CustomerPortal: React.FC = () => {
  const {
    userProfile,
    firebaseUser,
    orders,
    quotes,
    updateUserProfileSelf,
    updateOrderNoteSelf,
    navigate,
  } = useApp();

  const [displayName, setDisplayName] = useState(
    userProfile?.displayName || firebaseUser?.displayName || ''
  );
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [companyName, setCompanyName] = useState(userProfile?.companyName || '');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  React.useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || '');
      setPhone(userProfile.phone || '');
      setCompanyName(userProfile.companyName || '');
    }
  }, [userProfile]);

  const myOrders = useMemo(() => Object.values(orders), [orders]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUserProfileSelf({ displayName, phone, companyName });
    setSavedNotice('Profil ve iletişim bilgileriniz güncellendi.');
    window.setTimeout(() => setSavedNotice(null), 3500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Orders & Quotes */}
      <div className="lg:col-span-8 flex flex-col gap-6">
        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => navigate('studio')}
            className="p-4 rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary text-left flex items-center gap-3 cursor-pointer"
          >
            <span className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
              <Wand2 className="w-5 h-5" />
            </span>
            <div>
              <p className="text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Kendin Tasarla
              </p>
              <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Canlı 3D Stüdyo
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('calculator')}
            className="p-4 rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary text-left flex items-center gap-3 cursor-pointer"
          >
            <span className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
              <Calculator className="w-5 h-5" />
            </span>
            <div>
              <p className="text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Fiyat Hesapla
              </p>
              <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Anlık m² Teklifi
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('tracking')}
            className="p-4 rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary text-left flex items-center gap-3 cursor-pointer"
          >
            <span className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </span>
            <div>
              <p className="text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Kod ile Sorgula
              </p>
              <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                7 Aşamalı Takip
              </span>
            </div>
          </button>
        </div>

        {/* Active Orders with 7-stage visual progress */}
        <div className="rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
          <div className="px-5 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-primary" />
              <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Siparişlerim &amp; Canlı Üretim Durumu
              </h2>
            </div>
            <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {myOrders.length} Kayıt
            </span>
          </div>

          {myOrders.length === 0 ? (
            <div className="p-8 text-center text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Henüz siparişiniz bulunmuyor. Ürünler veya 3D Stüdyo üzerinden hemen sipariş verebilirsiniz.
            </div>
          ) : (
            <div className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60">
              {myOrders.map((ord) => {
                const pct = Math.round((Math.min(7, Math.max(1, ord.stage)) / 7) * 100);
                const canAddNote =
                  Boolean(ord.id) &&
                  ord.ownerUid === firebaseUser?.uid &&
                  ord.status !== 'completed' &&
                  ord.status !== 'cancelled';

                return (
                  <div key={ord.code} className="p-5 flex flex-col gap-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-label-lg text-primary font-bold">
                          {ord.code}
                        </span>
                        <h3 className="text-body-md font-semibold text-light-on-surface dark:text-dark-on-surface">
                          {ord.title}
                        </h3>
                        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {ord.estimate}
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-lg bg-primary/15 border border-primary/30 text-primary font-mono text-label-sm">
                        {ord.stage}/7 • {ORDER_STAGES[Math.max(0, ord.stage - 1)]}
                      </span>
                    </div>

                    <div className="w-full h-2 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    {canAddNote && (
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={noteDrafts[ord.code] ?? ord.notes ?? ''}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({ ...prev, [ord.code]: e.target.value }))
                          }
                          placeholder="Üretim ekibine teslimat / baskı notu bırakın..."
                          className="flex-1 px-3 py-1.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            await updateOrderNoteSelf(
                              ord.id || ord.code,
                              noteDrafts[ord.code] ?? ord.notes ?? ''
                            );
                            setSavedNotice(`${ord.code} sipariş notunuz kaydedildi.`);
                            window.setTimeout(() => setSavedNotice(null), 3000);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-primary text-on-primary text-label-sm font-semibold cursor-pointer"
                        >
                          Notu Kaydet
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Saved Quotes */}
        <div className="rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
          <div className="px-5 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Teklif Taleplerim
            </h2>
          </div>
          {quotes.length === 0 ? (
            <div className="p-8 text-center text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Henüz kayıtlı teklif talebiniz yok.
            </div>
          ) : (
            <div className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60">
              {quotes.map((q) => (
                <div key={q.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-mono text-label-sm text-primary">{q.code}</span>
                    <p className="text-body-sm text-light-on-surface dark:text-dark-on-surface truncate">
                      {q.technology} — {q.summary}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono text-label-sm tabular-nums block text-light-on-surface dark:text-dark-on-surface">
                      {q.total.toLocaleString('tr-TR')} ₺
                    </span>
                    <span className="text-[11px] font-mono text-primary">
                      {q.status === 'approved'
                        ? 'Onaylandı'
                        : q.status === 'reviewed'
                          ? 'İncelendi'
                          : q.status === 'rejected'
                            ? 'Reddedildi'
                            : 'Yeni'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: Customer Profile Card */}
      <form
        onSubmit={handleSaveProfile}
        className="lg:col-span-4 rounded-2xl p-6 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4"
      >
        <div className="flex items-center gap-3 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <span className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center">
            <UserIcon className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
              Müşteri Profili
            </h3>
            <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {firebaseUser?.email}
            </p>
          </div>
        </div>

        {savedNotice && (
          <div className="p-3 rounded-xl bg-success/10 border border-success/40 text-success text-label-sm inline-flex items-center gap-1.5">
            <Check className="w-4 h-4 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}

        <div>
          <label className="block text-label-sm mb-1">Ad Soyad</label>
          <input
            required
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
          />
        </div>
        <div>
          <label className="block text-label-sm mb-1">Telefon Numarası</label>
          <input
            type="tel"
            placeholder="05XX XXX XX XX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
          />
        </div>
        <div>
          <label className="block text-label-sm mb-1">Firma / Kurum (Opsiyonel)</label>
          <input
            type="text"
            placeholder="Kurumsal fatura için"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-primary text-on-primary text-label-lg hover:bg-industrial-orange-hover cursor-pointer"
        >
          Bilgileri Kaydet
        </button>
      </form>
    </div>
  );
};
