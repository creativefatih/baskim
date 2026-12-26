import React, { useState } from 'react';
import { AlertCircle, Loader2, Sparkles, Wand2 } from 'lucide-react';
import { AiVectorConcept, AiVibeVariant, CustomizerDoc, PRODUCT_SPECS } from './types';

interface AiDesignPanelProps {
  doc: CustomizerDoc;
  onApplyVibeVariant: (variant: AiVibeVariant) => void;
  onInsertVectorConcept: (concept: AiVectorConcept) => void;
}

const VIBE_THEMES = [
  'Doğum Günü',
  'Ofis Şakası',
  'Minimalist',
  'Retro Karadeniz',
  'Kurumsal VIP',
  'Sevgililer / Yıldız',
];

const VECTOR_STYLES = [
  'Minimalist Line Art',
  'Vintage Badge',
  'Geometric Emblem',
  'Bold Retro Icon',
];

export const AiDesignPanel: React.FC<AiDesignPanelProps> = ({
  doc,
  onApplyVibeVariant,
  onInsertVectorConcept,
}) => {
  const [mode, setMode] = useState<'vibe' | 'vector'>('vibe');
  const [theme, setTheme] = useState(VIBE_THEMES[0]);
  const [prompt, setPrompt] = useState('');
  const [vectorStyle, setVectorStyle] = useState(VECTOR_STYLES[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [variants, setVariants] = useState<AiVibeVariant[]>([]);
  const [concepts, setConcepts] = useState<AiVectorConcept[]>([]);

  const spec = PRODUCT_SPECS[doc.productId];

  const handleVibeMatch = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch('/api/ai/vibe-match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productLabel: spec.label,
          theme,
          userPrompt: prompt,
          baseColor: doc.baseColor,
        }),
      });
      const data = (await resp.json()) as { variants?: AiVibeVariant[]; error?: string };
      if (!resp.ok) {
        throw new Error(data.error || `Sunucu hatası (${resp.status})`);
      }
      if (!Array.isArray(data.variants) || data.variants.length === 0) {
        throw new Error('Geçerli bir tasarım varyasyonu döndürülmedi.');
      }
      setVariants(data.variants);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bağlantı hatası oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleVectorGenerate = async () => {
    if (!prompt.trim()) {
      setError('Lütfen çizilmesini istediğiniz sahneyi kısaca yazın.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch('/api/ai/vector-concept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, style: vectorStyle }),
      });
      const data = (await resp.json()) as { concepts?: AiVectorConcept[]; error?: string };
      if (!resp.ok) {
        throw new Error(data.error || `Sunucu hatası (${resp.status})`);
      }
      if (!Array.isArray(data.concepts) || data.concepts.length === 0) {
        throw new Error('Vektör illüstrasyon üretilemedi.');
      }
      setConcepts(data.concepts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bağlantı hatası oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Mode Segmented Control */}
      <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-zinc-100 dark:bg-zinc-800/80">
        <button
          type="button"
          onClick={() => {
            setMode('vibe');
            setError(null);
          }}
          className={`py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
            mode === 'vibe'
              ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm'
              : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
          }`}
        >
          Konsept öner
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('vector');
            setError(null);
          }}
          className={`py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
            mode === 'vector'
              ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm'
              : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
          }`}
        >
          Metinden vektör
        </button>
      </div>

      {mode === 'vibe' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {VIBE_THEMES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTheme(t)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                  theme === t
                    ? 'bg-primary text-white'
                    : 'bg-zinc-100 dark:bg-zinc-800/70 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <textarea
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Kısa not: kahve seven yazılımcı arkadaşım için..."
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-primary resize-none"
          />

          <button
            type="button"
            onClick={handleVibeMatch}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 h-10 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-orange-600 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {loading ? 'Hazırlanıyor...' : '4 konsept öner'}
          </button>

          {error && (
            <div className="flex items-start gap-2 rounded-lg bg-red-50 dark:bg-red-500/10 p-2.5 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {variants.length > 0 && (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800 border-t border-zinc-200 dark:border-zinc-800 pt-1">
              {variants.map((v, idx) => (
                <button
                  key={`${v.title}-${idx}`}
                  type="button"
                  onClick={() => onApplyVibeVariant(v)}
                  className="w-full text-left py-3 px-2 -mx-2 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {v.title}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {[v.recommendedBaseColor, v.accentColor, v.textColor].map((c, ci) => (
                        <span
                          key={`${c}-${ci}`}
                          className="w-3 h-3 rounded-full border border-black/15 dark:border-white/20"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-[11px] font-medium text-primary truncate mt-0.5">
                    “{v.headline}”
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-0.5">
                    {v.description}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {VECTOR_STYLES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setVectorStyle(s)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                  vectorStyle === s
                    ? 'bg-primary text-white'
                    : 'bg-zinc-100 dark:bg-zinc-800/70 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <textarea
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Örn: Kahve içen astronot kedi veya kemençe amblemi"
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-primary resize-none"
          />

          <button
            type="button"
            onClick={handleVectorGenerate}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 h-10 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-orange-600 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
            {loading ? 'Çiziliyor...' : 'Şeffaf vektör üret'}
          </button>

          {error && (
            <div className="flex items-start gap-2 rounded-lg bg-red-50 dark:bg-red-500/10 p-2.5 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {concepts.length > 0 && (
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              {concepts.map((c, idx) => {
                const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(c.svgMarkup)}`;
                return (
                  <button
                    key={`${c.title}-${idx}`}
                    type="button"
                    onClick={() => onInsertVectorConcept(c)}
                    className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 p-2 hover:border-primary transition-colors text-left cursor-pointer"
                  >
                    <div className="aspect-square rounded-md bg-white dark:bg-zinc-800 flex items-center justify-center p-2 mb-1.5">
                      <img src={svgDataUrl} alt={c.title} className="w-full h-full object-contain" />
                    </div>
                    <p className="text-[11px] font-semibold truncate text-zinc-900 dark:text-zinc-100">
                      {c.title}
                    </p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                      {c.styleNote}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
