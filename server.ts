import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const app = express();
app.use(express.json({ limit: '4mb' }));

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY ortam değişkeni tanımlı değil. Lütfen AI Studio Secrets panelinden ekleyin.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractText(interaction: unknown): string {
  const data = interaction as {
    outputs?: Array<{ type?: string; text?: string }>;
    output_text?: string;
    text?: string;
  };
  if (typeof data?.output_text === 'string' && data.output_text.trim()) {
    return data.output_text;
  }
  if (typeof data?.text === 'string' && data.text.trim()) {
    return data.text;
  }
  if (Array.isArray(data?.outputs)) {
    const texts = data.outputs
      .filter((o) => o && typeof o.text === 'string')
      .map((o) => o.text as string);
    if (texts.length > 0) return texts.join('\n');
  }
  return '';
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(process.env.GEMINI_API_KEY) });
});

app.post('/api/ai/vibe-match', async (req, res) => {
  try {
    const {
      productLabel = 'Seramik Kupa',
      theme = 'Minimalist',
      userPrompt = '',
      baseColor = '#FFFFFF',
    } = req.body ?? {};

    const cleanPrompt = String(userPrompt).slice(0, 400).trim();
    const cleanTheme = String(theme).slice(0, 80).trim();
    const cleanProduct = String(productLabel).slice(0, 80).trim();
    const cleanBase = String(baseColor).slice(0, 20).trim();

    const ai = getAiClient();

    const instruction = `Sen Yöresel Dijital Baskı 360° (Trabzon) için çalışan kıdemli bir baskı ve grafik tasarım asistanısın.
Kullanıcının ürünü: "${cleanProduct}" (taban rengi: ${cleanBase})
Tema: "${cleanTheme}"
Kullanıcının notu: "${cleanPrompt || 'Özgün ve baskıya hazır şık bir konsept oluştur'}"

Görevin: Kullanıcının tek tıkla ürüne uygulayabileceği 4 farklı profesyonel tasarım varyasyonu önermek.
Her varyasyonda Türkçe kısa ve vurucu bir başlık, üst/alt slogan metni, yüksek kontrastlı tipografi ve renk paleti, kavisli yazı olup olmayacağı, font ailesi ve kısa bir stil açıklaması ver.
Renkler taban rengiyle (${cleanBase}) yüksek kontrastlı olmalıdır. Sadece geçerli JSON döndür.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: instruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            variants: {
              type: 'array',
              minItems: 3,
              maxItems: 5,
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  description: { type: 'string' },
                  headline: { type: 'string' },
                  subline: { type: 'string' },
                  badgeText: { type: 'string' },
                  recommendedBaseColor: { type: 'string' },
                  accentColor: { type: 'string' },
                  textColor: { type: 'string' },
                  fontFamily: {
                    type: 'string',
                    enum: ['Plus Jakarta Sans', 'Inter', 'Spline Sans Mono', 'Georgia'],
                  },
                  textEffect: {
                    type: 'string',
                    enum: ['none', 'shadow', 'outline', 'retro3d'],
                  },
                  curved: { type: 'boolean' },
                  includeStarFrame: { type: 'boolean' },
                  shapeMotif: {
                    type: 'string',
                    enum: ['circle', 'badge', 'wave', 'star', 'none'],
                  },
                },
                required: [
                  'title',
                  'description',
                  'headline',
                  'subline',
                  'badgeText',
                  'recommendedBaseColor',
                  'accentColor',
                  'textColor',
                  'fontFamily',
                  'textEffect',
                  'curved',
                  'includeStarFrame',
                  'shapeMotif',
                ],
              },
            },
          },
          required: ['variants'],
        },
      },
    });

    const raw = extractText(interaction);
    if (!raw) {
      res.status(502).json({ error: 'Yapay zeka servisi boş yanıt döndürdü.' });
      return;
    }

    const parsed = JSON.parse(raw) as { variants?: unknown[] };
    res.json({ variants: Array.isArray(parsed.variants) ? parsed.variants : [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Bilinmeyen sunucu hatası.';
    console.error('[api/ai/vibe-match]', err);
    res.status(500).json({ error: message });
  }
});

app.post('/api/ai/vector-concept', async (req, res) => {
  try {
    const { prompt = '', style = 'Minimalist Line Art' } = req.body ?? {};
    const cleanPrompt = String(prompt).slice(0, 400).trim();
    const cleanStyle = String(style).slice(0, 60).trim();

    if (!cleanPrompt) {
      res.status(400).json({ error: 'Lütfen üretmek istediğiniz tasarım fikrini yazın.' });
      return;
    }

    const ai = getAiClient();

    const instruction = `Sen profesyonel bir baskı vektör illüstratörüsün.
Aşağıdaki fikir için şeffaf arka planlı, 256x256 viewBox boyutunda, baskıya (DTF / UV / Süblimasyon) uygun, temiz ve estetik bir SVG illüstrasyonu oluştur.
Konu: "${cleanPrompt}"
Stil: "${cleanStyle}"

Kurallar:
- Yalnızca güvenli SVG etiketleri kullan: svg, g, path, circle, ellipse, rect, polygon, polyline, line.
- ASLA script, foreignObject, image, href, onload veya harici URL kullanma.
- viewBox="0 0 256 256" olsun ve arka plan şeffaf kalsın (tam boyut rect background çizme).
- Zengin ve dengeli geometrik şekiller, temiz çizgiler ve uyumlu 2-4 renk kullan.
- JSON formatında svgMarkup, title ve palette döndür.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: instruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            concepts: {
              type: 'array',
              minItems: 2,
              maxItems: 4,
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  styleNote: { type: 'string' },
                  svgMarkup: { type: 'string' },
                  palette: { type: 'array', items: { type: 'string' } },
                },
                required: ['title', 'styleNote', 'svgMarkup', 'palette'],
              },
            },
          },
          required: ['concepts'],
        },
      },
    });

    const raw = extractText(interaction);
    if (!raw) {
      res.status(502).json({ error: 'Yapay zeka servisi boş yanıt döndürdü.' });
      return;
    }

    const parsed = JSON.parse(raw) as { concepts?: Array<{ svgMarkup?: string }> };
    const safeConcepts = (parsed.concepts ?? [])
      .filter((c) => typeof c?.svgMarkup === 'string' && c.svgMarkup.includes('<svg'))
      .map((c) => ({
        ...c,
        svgMarkup: sanitizeSvg(c.svgMarkup as string),
      }));

    res.json({ concepts: safeConcepts });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Vektör konsepti oluşturulamadı.';
    console.error('[api/ai/vector-concept]', err);
    res.status(500).json({ error: message });
  }
});

function sanitizeSvg(markup: string): string {
  return markup
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<image[\s\S]*?\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*["'][^"']*["']/gi, '')
    .replace(/\s(xlink:)?href\s*=\s*["'][^"']*["']/gi, '')
    .replace(/javascript:/gi, '');
}

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Yöresel Dijital Baskı 360° server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
