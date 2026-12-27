import React, { useRef, useState } from 'react';
import {
  Award,
  BadgeCheck,
  Coffee,
  GlassWater,
  Grid3x3,
  Heart,
  KeyRound,
  Mountain,
  Puzzle,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Shirt,
  ShoppingCart,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { IMAGES } from '../data/siteData';
import { SafeImage } from '../components/SafeImage';

type ProductKey = 'mug' | 'tee' | 'plaque' | 'keychain' | 'puzzle' | 'thermos';
type EmblemKey = 'award' | 'mountain' | 'zap' | 'heart' | 'verified';
type FontClass = 'font-headline' | 'font-body' | 'font-mono';
type SizeClass = 'text-label-lg' | 'text-title-md' | 'text-title-lg';

interface StudioProduct {
  id: ProductKey;
  shortLabel: string;
  label: string;
  price: number;
  image: string;
  icon: React.FC<{ className?: string; strokeWidth?: number; style?: React.CSSProperties }>;
}

const STUDIO_PRODUCTS: StudioProduct[] = [
  {
    id: 'mug',
    shortLabel: 'Kupa',
    label: 'Seramik Kupa',
    price: 145,
    image: IMAGES.catGifts,
    icon: Coffee,
  },
  {
    id: 'tee',
    shortLabel: 'Tişört',
    label: 'DTF Tişört',
    price: 290,
    image: IMAGES.catTextile,
    icon: Shirt,
  },
  {
    id: 'plaque',
    shortLabel: 'Plaket',
    label: 'Kristal Plaket',
    price: 450,
    image: IMAGES.catTrabzon,
    icon: Award,
  },
  {
    id: 'keychain',
    shortLabel: 'Anahtarlık',
    label: 'Lazer Anahtarlık',
    price: 85,
    image: IMAGES.catLaser,
    icon: KeyRound,
  },
  {
    id: 'puzzle',
    shortLabel: 'Puzzle',
    label: 'Özel Puzzle',
    price: 195,
    image: IMAGES.heroCreativeCustom360,
    icon: Puzzle,
  },
  {
    id: 'thermos',
    shortLabel: 'Termos',
    label: 'Lazer Termos',
    price: 380,
    image: IMAGES.catPromo,
    icon: GlassWater,
  },
];

const SURFACE_COLORS = [
  { hex: '#1C1C21', label: 'Obsidyen', isLight: false, swatchClass: 'bg-dark-surface-container-high' },
  { hex: '#0098E5', label: 'CMYK Cyan', isLight: false, swatchClass: 'bg-primary' },
  { hex: '#27272A', label: 'Titanyum', isLight: false, swatchClass: 'bg-dark-outline-variant' },
  {
    hex: '#F4F4F5',
    label: 'Beyaz',
    isLight: true,
    swatchClass: 'bg-light-surface border border-dark-outline-variant',
  },
  { hex: '#1E293B', label: 'Gece Mavisi', isLight: false, swatchClass: 'bg-slate-800' },
] as const;

const TECHNIQUES = ['UV Kabartma', 'Lazer Kazıma', 'DTF Transfer', 'Süblimasyon'] as const;

const EMBLEMS: { id: EmblemKey; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'award', label: 'Rozet', icon: Award },
  { id: 'mountain', label: 'Karadeniz', icon: Mountain },
  { id: 'zap', label: 'Enerji', icon: Zap },
  { id: 'heart', label: 'Kalp', icon: Heart },
  { id: 'verified', label: 'Onaylı', icon: BadgeCheck },
];

const FONT_OPTIONS: { id: FontClass; label: string }[] = [
  { id: 'font-headline', label: 'Modern' },
  { id: 'font-body', label: 'Klasik' },
  { id: 'font-mono', label: 'Mono' },
];

const SIZE_OPTIONS: { id: SizeClass; label: string }[] = [
  { id: 'text-label-lg', label: 'S' },
  { id: 'text-title-md', label: 'M' },
  { id: 'text-title-lg', label: 'L' },
];

export const StudioPage: React.FC = () => {
  const { addToCart, navigate } = useApp();

  const [selectedProdId, setSelectedProdId] = useState<ProductKey>('mug');
  const [surfaceColorIdx, setSurfaceColorIdx] = useState(0);
  const [tech, setTech] = useState<string>(TECHNIQUES[0]);
  const [emblemId, setEmblemId] = useState<EmblemKey>('award');
  const [activeFont, setActiveFont] = useState<FontClass>('font-headline');
  const [activeSize, setActiveSize] = useState<SizeClass>('text-title-md');
  const [qty, setQty] = useState(10);
  const [mainText, setMainText] = useState('TRABZON 61');
  const [subText, setSubText] = useState('ÖZEL SERİ 2026');

  const [angleY, setAngleY] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [showSafe, setShowSafe] = useState(true);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const dragRef = useRef<{ active: boolean; startX: number; startY: number }>({
    active: false,
    startX: 0,
    startY: 0,
  });

  const activeProduct =
    STUDIO_PRODUCTS.find((p) => p.id === selectedProdId) ?? STUDIO_PRODUCTS[0];
  const activeColor = SURFACE_COLORS[surfaceColorIdx] ?? SURFACE_COLORS[0];
  const ActiveProductIcon = activeProduct.icon;
  const ActiveEmblemIcon =
    EMBLEMS.find((em) => em.id === emblemId)?.icon ?? EMBLEMS[0].icon;

  const safeQty = Math.max(1, Math.min(500, Number.isFinite(qty) ? qty : 1));
  const totalPrice = activeProduct.price * safeQty;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX - offset.x,
      startY: e.clientY - offset.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const nextX = Math.max(-65, Math.min(65, e.clientX - dragRef.current.startX));
    const nextY = Math.max(-65, Math.min(65, e.clientY - dragRef.current.startY));
    setOffset({ x: nextX, y: nextY });
  };

  const handlePointerEnd = () => {
    dragRef.current.active = false;
  };

  const handleReset = () => {
    setAngleY(0);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleAddToCart = () => {
    addToCart(
      `${activeProduct.label} (${mainText.trim() || 'Özel'})`,
      `${safeQty} Adet • ${tech}`,
      totalPrice
    );
  };

  return (
    <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 md:px-6 lg:px-8 py-8 md:py-12 flex flex-col gap-6">
      {/* ÜST BAŞLIK ŞERİDİ */}
      <div className="relative overflow-hidden rounded-2xl bg-[#00122A] border border-slate-800 p-6 md:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <SafeImage
          src={IMAGES.heroCreativeCustom360}
          alt="3D Stüdyo"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(0,18,42,0.95) 0%, rgba(0,24,54,0.82) 60%, rgba(0,18,42,0.55) 100%)',
          }}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0098E5] via-[#F4006B] to-[#FCD400]" />
        <div className="relative z-10">
          <div className="flex items-center gap-2.5 text-xs font-semibold text-sky-300 mb-1">
            <span className="h-[2px] w-6 bg-gradient-to-r from-[#0098E5] via-[#F4006B] to-[#FCD400]" />
            <span>3D Tasarım Workspace</span>
          </div>
          <h1 className="font-headline text-headline-md text-white">
            Kendin Tasarla — Gelişmiş 3D Stüdyo
          </h1>
          <p className="text-body-sm text-slate-200 mt-1">
            Kupa, Tişört, Plaket, Anahtarlık, Puzzle ve Termos modellerini 3D sahnede katmanlı olarak özelleştirin.
          </p>
        </div>
        <div className="relative z-10 flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate('store')}
            className="btn-fluid px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/25 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <span className="relative z-10">Online Mağaza</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('calculator')}
            className="btn-fluid px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <span className="relative z-10">Toplu Fiyat</span>
          </button>
        </div>
      </div>

      {/* ORTA: 9 SÜTUN 3D SAHNE + 3 SÜTUN GÖRSEL ÜRÜN GALERİSİ */}
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* SOL 9 SÜTUN: İNTERAKTİF 3D SAHNE */}
          <div className="lg:col-span-9 relative min-h-[460px] rounded-2xl bg-gradient-to-br from-slate-50 via-white to-sky-50/40 dark:bg-dark-surface border border-slate-200 dark:border-dark-outline-variant shadow-[0_12px_36px_rgba(15,23,42,0.06)] dark:shadow-none overflow-hidden flex items-center justify-center p-6 select-none">
            <SafeImage
              src={IMAGES.heroRealUvPress}
              alt="Endüstriyel baskı hattı stüdyo arka planı"
              className="absolute inset-0 w-full h-full object-cover opacity-[0.06] dark:opacity-20 pointer-events-none"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-white/85 via-white/40 to-white/70 dark:from-dark-surface dark:via-dark-surface/75 dark:to-dark-surface/85 pointer-events-none" />
            <div className="absolute inset-0 b2b-grid-bg-sm opacity-75 dark:opacity-65 pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,152,229,0.12)_0%,transparent_60%)] pointer-events-none" />

            {/* Üst HUD */}
            <div className="absolute top-4 inset-x-4 z-10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-white/92 dark:bg-dark-surface-container/90 border border-slate-200 dark:border-dark-outline-variant font-mono text-label-sm text-brand-navy dark:text-dark-on-surface shadow-sm">
                  {activeProduct.label}
                </span>
                <span className="px-3 py-1 rounded-full bg-sky-50/95 dark:bg-dark-surface-container/90 border border-sky-200 dark:border-primary/40 font-mono text-label-sm text-primary shadow-sm">
                  {tech}
                </span>
              </div>
              <div className="flex items-center gap-1 bg-white/92 dark:bg-dark-surface-container/90 border border-slate-200 dark:border-dark-outline-variant rounded-xl p-1 shadow-sm">
                <button
                  type="button"
                  aria-label="Sola Döndür"
                  onClick={() => setAngleY((prev) => prev - 15)}
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-dark-surface-container-high text-brand-navy dark:text-dark-on-surface flex items-center justify-center cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Sağa Döndür"
                  onClick={() => setAngleY((prev) => prev + 15)}
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-dark-surface-container-high text-brand-navy dark:text-dark-on-surface flex items-center justify-center cursor-pointer transition-colors"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((prev) => (prev === 1 ? 1.15 : 1))}
                  className="px-2.5 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-dark-surface-container-high font-mono text-label-sm text-brand-navy dark:text-dark-on-surface cursor-pointer transition-colors tabular-nums"
                >
                  {zoom === 1 ? '100%' : '115%'}
                </button>
                <button
                  type="button"
                  aria-label="Güvenli Alan Çizgisi"
                  onClick={() => setShowSafe((prev) => !prev)}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                    showSafe
                      ? 'bg-primary/15 text-primary'
                      : 'hover:bg-slate-100 dark:hover:bg-dark-surface-container-high text-slate-500 dark:text-dark-on-surface-variant'
                  }`}
                >
                  <Grid3x3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Sıfırla"
                  onClick={handleReset}
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-dark-surface-container-high text-primary flex items-center justify-center cursor-pointer transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 3D Ürün Gövdesi */}
            <div
              className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-2xl border border-slate-200 dark:border-dark-outline-variant flex items-center justify-center shadow-[0_24px_60px_rgba(15,23,42,0.18)] dark:shadow-2xl transition-all duration-300"
              style={{
                backgroundColor: activeColor.hex,
                transform: `perspective(950px) rotateY(${angleY}deg) scale(${zoom})`,
              }}
            >
              <ActiveProductIcon
                strokeWidth={1.35}
                className="w-44 h-44 transition-colors duration-300 pointer-events-none"
                style={{
                  color: activeColor.isLight
                    ? 'rgba(24, 24, 27, 0.22)'
                    : 'rgba(255, 255, 255, 0.14)',
                }}
              />
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerEnd}
                onPointerCancel={handlePointerEnd}
                style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
                className={`absolute cursor-grab active:cursor-grabbing px-5 py-3 rounded-xl border ${
                  showSafe ? 'border-dashed border-primary/85' : 'border-transparent'
                } bg-slate-900/75 dark:bg-dark-surface/75 backdrop-blur-sm flex flex-col items-center gap-0.5 shadow-xl text-center touch-none`}
              >
                <ActiveEmblemIcon className="w-6 h-6 text-primary mb-0.5" />
                <span
                  className={`${activeFont} ${activeSize} text-white tracking-tight`}
                >
                  {mainText || 'TASARIM'}
                </span>
                {subText && (
                  <span className="font-mono text-label-sm text-primary">{subText}</span>
                )}
              </div>
            </div>

            {/* Alt HUD */}
            <div className="absolute bottom-4 inset-x-4 flex items-center justify-between gap-2">
              <span className="font-mono text-label-sm text-slate-600 dark:text-dark-on-surface-variant bg-white/80 dark:bg-transparent px-2.5 py-1 rounded-lg">
                Sürükle &amp; Konumlandır • 300 DPI Baskı Alanı
              </span>
              <span className="px-3 py-1 rounded-lg bg-white/92 dark:bg-dark-surface-container/90 border border-slate-200 dark:border-dark-outline-variant font-mono text-label-sm text-primary tabular-nums shrink-0 shadow-sm">
                {activeProduct.price} ₺ / adet
              </span>
            </div>
          </div>

          {/* SAĞ 3 SÜTUN: GÖRSEL ÜRÜN SEÇİCİ GALERİSİ */}
          <aside className="lg:col-span-3 rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2.5 content-between">
            {STUDIO_PRODUCTS.map((prod) => {
              const Icon = prod.icon;
              const isActive = prod.id === selectedProdId;
              return (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => setSelectedProdId(prod.id)}
                  className={`inline-flex items-center gap-2.5 px-3 py-2 rounded-xl text-label-sm transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-primary text-on-primary font-medium shadow-md shadow-primary/20'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-primary'
                  }`}
                >
                  <SafeImage
                    src={prod.image}
                    alt={prod.shortLabel}
                    className="w-8 h-8 rounded-lg object-cover shrink-0"
                  />
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{prod.shortLabel}</span>
                </button>
              );
            })}
          </aside>
        </div>

        {/* ALT: 3 SÜTUNLU GELİŞMİŞ KATMAN & BASKI KONSOLU */}
        <div className="rounded-2xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
          {/* Sütun 1: Zemin & Teknik */}
          <div className="flex flex-col gap-3">
            <span className="font-mono text-label-sm text-primary tracking-wider">
              01 / ZEMİN &amp; TEKNİK
            </span>

            {/* Zemin Rengi */}
            <div className="flex items-center justify-between gap-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3">
              <span className="text-label-lg text-light-on-surface dark:text-dark-on-surface leading-snug">
                Ürün Zemin Rengi
              </span>
              <div className="flex items-center gap-2 shrink-0">
                {SURFACE_COLORS.map((swatch, idx) => {
                  const selected = idx === surfaceColorIdx;
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      aria-label={swatch.label}
                      onClick={() => setSurfaceColorIdx(idx)}
                      className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${swatch.swatchClass} ${
                        selected
                          ? 'ring-2 ring-primary ring-offset-2 ring-offset-light-surface dark:ring-offset-dark-surface'
                          : 'hover:scale-105'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Baskı Tekniği & İkon */}
            <div className="flex items-center justify-between gap-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3">
              <select
                aria-label="Baskı tekniği"
                value={tech}
                onChange={(e) => setTech(e.target.value)}
                className="bg-transparent border-0 p-0 text-label-lg font-medium text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-0 cursor-pointer"
              >
                {TECHNIQUES.map((t) => (
                  <option
                    key={t}
                    value={t}
                    className="bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
                  >
                    {t}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-1">
                {EMBLEMS.map((em) => {
                  const Icon = em.icon;
                  const selected = em.id === emblemId;
                  return (
                    <button
                      key={em.id}
                      type="button"
                      aria-label={em.label}
                      onClick={() => setEmblemId(em.id)}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                        selected
                          ? 'bg-primary/15 text-primary'
                          : 'hover:bg-primary/15 text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sütun 2: Tipografi & Adet */}
          <div className="flex flex-col gap-3">
            <span className="font-mono text-label-sm text-primary tracking-wider">
              02 / TİPOGRAFİ &amp; ADET
            </span>

            {/* Yazı Tipi & Boyut */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3">
              <div className="flex items-center gap-1.5">
                {FONT_OPTIONS.map((f) => {
                  const selected = f.id === activeFont;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setActiveFont(f.id)}
                      className={`px-2.5 py-1 rounded-lg text-label-sm cursor-pointer transition-colors ${
                        selected
                          ? 'bg-primary text-on-primary font-medium'
                          : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface hover:text-primary'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-1">
                {SIZE_OPTIONS.map((s) => {
                  const selected = s.id === activeSize;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveSize(s.id)}
                      className={`w-7 h-7 rounded-lg text-label-sm font-bold cursor-pointer transition-colors ${
                        selected
                          ? 'bg-primary text-on-primary'
                          : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface hover:text-primary'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center justify-between rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3">
              <span className="text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Sipariş Adedi
              </span>
              <input
                type="number"
                min={1}
                max={500}
                value={qty}
                onChange={(e) => {
                  const parsed = parseInt(e.target.value, 10);
                  setQty(Number.isFinite(parsed) ? Math.max(1, Math.min(500, parsed)) : 1);
                }}
                className="w-24 text-right rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3 py-1.5 font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
          </div>

          {/* Sütun 3: Metin Katmanları & Sepete Ekle */}
          <div className="md:col-span-2 lg:col-span-1 flex flex-col gap-3">
            <span className="font-mono text-label-sm text-primary tracking-wider">
              03 / METİN &amp; SİPARİŞ
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Ana Baskı Metni
                </span>
                <input
                  type="text"
                  value={mainText}
                  maxLength={22}
                  onChange={(e) => setMainText(e.target.value)}
                  className="w-full rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Alt Etiket Satırı
                </span>
                <input
                  type="text"
                  value={subText}
                  maxLength={24}
                  onChange={(e) => setSubText(e.target.value)}
                  className="w-full rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleAddToCart}
                className="w-full py-3 px-4 rounded-xl bg-primary text-on-primary font-body text-label-lg hover:bg-industrial-orange-hover active:scale-95 transition-all inline-flex items-center justify-center gap-2 shadow-lg shadow-primary/20 cursor-pointer"
              >
                <ShoppingCart className="w-5 h-5" />
                <span className="tabular-nums">
                  Tasarımı Sepete Ekle ({totalPrice.toLocaleString('tr-TR')} ₺)
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="w-full py-2.5 px-4 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-center text-label-lg text-light-on-surface dark:text-dark-on-surface hover:border-primary transition-colors whitespace-nowrap cursor-pointer"
              >
                ← Ana Showroom&apos;a Dön
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
