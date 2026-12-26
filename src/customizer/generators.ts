import QRCode from 'qrcode';

/**
 * Client-side background remover using border-connected flood fill + color distance tolerance.
 * Works reliably for studio portraits, product shots, logos, and solid/near-solid backgrounds
 * without external APIs.
 */
export async function removeImageBackground(
  src: string,
  tolerance = 38
): Promise<{ dataUrl: string; width: number; height: number }> {
  const img = await loadHtmlImage(src);
  const maxDim = 900;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(1, Math.round((img.naturalWidth || 400) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || 400) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D bağlamı oluşturulamadı.');

  ctx.drawImage(img, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Sample average corner colors as background seeds
  const corners = [
    0,
    (w - 1) * 4,
    (h - 1) * w * 4,
    ((h - 1) * w + (w - 1)) * 4,
  ];
  let seedR = 0;
  let seedG = 0;
  let seedB = 0;
  for (const idx of corners) {
    seedR += data[idx];
    seedG += data[idx + 1];
    seedB += data[idx + 2];
  }
  seedR /= corners.length;
  seedG /= corners.length;
  seedB /= corners.length;

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const tolSq = tolerance * tolerance * 3;
  const softSq = (tolerance + 20) * (tolerance + 20) * 3;

  const pushIfMatch = (x: number, y: number) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const pos = y * w + x;
    if (visited[pos]) return;
    const i = pos * 4;
    const dr = data[i] - seedR;
    const dg = data[i + 1] - seedG;
    const db = data[i + 2] - seedB;
    const dist = dr * dr + dg * dg + db * db;
    if (dist <= softSq) {
      visited[pos] = 1;
      queue[tail++] = pos;
    }
  };

  for (let x = 0; x < w; x++) {
    pushIfMatch(x, 0);
    pushIfMatch(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushIfMatch(0, y);
    pushIfMatch(w - 1, y);
  }

  while (head < tail) {
    const pos = queue[head++];
    const x = pos % w;
    const y = (pos - x) / w;
    const i = pos * 4;
    const dr = data[i] - seedR;
    const dg = data[i + 1] - seedG;
    const db = data[i + 2] - seedB;
    const dist = dr * dr + dg * dg + db * db;

    if (dist <= tolSq) {
      data[i + 3] = 0;
    } else {
      const feather = Math.min(1, Math.max(0, (dist - tolSq) / Math.max(1, softSq - tolSq)));
      data[i + 3] = Math.round(data[i + 3] * feather);
    }

    pushIfMatch(x + 1, y);
    pushIfMatch(x - 1, y);
    pushIfMatch(x, y + 1);
    pushIfMatch(x, y - 1);
  }

  ctx.putImageData(imgData, 0, 0);
  return { dataUrl: canvas.toDataURL('image/png'), width: w, height: h };
}

export interface WasmBgProgress {
  stage: string;
  percent: number;
}

/**
 * In-browser WASM ML background removal powered by @imgly/background-removal (ONNX Runtime Web).
 * Runs 100% locally inside the user's browser without uploading photos to any server.
 */
export async function removeImageBackgroundWasm(
  src: string,
  onProgress?: (info: WasmBgProgress) => void
): Promise<{ dataUrl: string; width: number; height: number }> {
  onProgress?.({ stage: 'WASM motoru yükleniyor...', percent: 5 });

  const { removeBackground } = await import('@imgly/background-removal');

  const blob = await removeBackground(src, {
    model: 'isnet_quint8',
    device: 'cpu',
    proxyToWorker: false,
    output: {
      format: 'image/png',
      quality: 0.92,
    },
    progress: (key: string, current: number, total: number) => {
      const ratio = total > 0 ? Math.min(1, Math.max(0, current / total)) : 0;
      const pct = Math.round(ratio * 100);
      if (key.includes('fetch')) {
        onProgress?.({ stage: 'Yapay zeka modeli indiriliyor (ilk kullanımda)...', percent: Math.max(8, Math.round(pct * 0.7)) });
      } else if (key.includes('compute') || key.includes('inference')) {
        onProgress?.({ stage: 'Özne ayrıştırılıyor...', percent: 70 + Math.round(pct * 0.25) });
      } else {
        onProgress?.({ stage: 'Görüntü işleniyor...', percent: Math.max(10, Math.min(95, pct)) });
      }
    },
  });

  onProgress?.({ stage: 'Şeffaf PNG hazırlanıyor...', percent: 97 });

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('İşlenmiş görsel okunamadı.'));
    reader.readAsDataURL(blob);
  });

  const img = await loadHtmlImage(dataUrl);
  onProgress?.({ stage: 'Tamamlandı', percent: 100 });
  return {
    dataUrl,
    width: img.naturalWidth || 600,
    height: img.naturalHeight || 600,
  };
}


export function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Görsel yüklenemedi.'));
    img.src = src;
  });
}

/**
 * Generates normalized bar heights (0.12..1.0) from an uploaded audio Blob/File via Web Audio API.
 */
export async function extractWaveformFromBlob(blob: Blob, barCount = 48): Promise<number[]> {
  const arrayBuffer = await blob.arrayBuffer();
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
    const channelData = audioBuffer.getChannelData(0);
    const blockSize = Math.max(1, Math.floor(channelData.length / barCount));
    const raw: number[] = [];
    let maxVal = 0.001;
    for (let i = 0; i < barCount; i++) {
      const start = i * blockSize;
      let sum = 0;
      for (let j = 0; j < blockSize; j++) {
        sum += Math.abs(channelData[start + j] || 0);
      }
      const avg = sum / blockSize;
      raw.push(avg);
      if (avg > maxVal) maxVal = avg;
    }
    return raw.map((v) => Math.max(0.14, Math.min(1, v / maxVal)));
  } finally {
    await ctx.close();
  }
}

/**
 * Deterministic waveform synthesis from a short phrase (for instant preview before mic/audio upload).
 */
export function synthesizeWaveformFromText(phrase: string, barCount = 48): number[] {
  const seedBase = phrase || 'Yoresel Digital 360';
  let h = 2166136261;
  for (let i = 0; i < seedBase.length; i++) {
    h ^= seedBase.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const bars: number[] = [];
  for (let i = 0; i < barCount; i++) {
    h ^= i * 374761393;
    h = Math.imul(h, 668265263);
    const rand = ((h >>> 0) % 1000) / 1000;
    const envelope = Math.sin((i / (barCount - 1)) * Math.PI);
    const val = 0.16 + (0.28 + rand * 0.62) * (0.45 + 0.55 * envelope);
    bars.push(Math.max(0.12, Math.min(1, Number(val.toFixed(3)))));
  }
  return bars;
}

export async function generateQrDataUrl(
  payload: string,
  fgColor = '#141417',
  bgColor = '#FFFFFF'
): Promise<string> {
  const text = payload.trim() || 'https://yoreseldijital.example/ses';
  return QRCode.toDataURL(text, {
    width: 360,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: fgColor,
      light: bgColor,
    },
  });
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generates an astronomical-style vector Star Map SVG computed deterministically
 * from date, latitude, and longitude.
 */
export function generateStarMapSvg(params: {
  dateStr: string;
  cityLabel: string;
  lat: number;
  lng: number;
  themeColor?: string;
  accentColor?: string;
}): string {
  const {
    dateStr,
    cityLabel,
    lat,
    lng,
    themeColor = '#0F172A',
    accentColor = '#F97316',
  } = params;

  const dateObj = new Date(dateStr || '2026-06-15');
  const dayOfYear = Math.floor(
    (dateObj.getTime() - new Date(dateObj.getFullYear(), 0, 0).getTime()) / 86400000
  );
  const lstOffset = ((dayOfYear * 0.9856 + lng) % 360) * (Math.PI / 180);
  const latScale = Math.max(0.4, Math.min(1.2, Math.abs(lat) / 55));

  let hash = 17;
  const seedKey = `${dateStr}|${lat.toFixed(2)}|${lng.toFixed(2)}|${cityLabel}`;
  for (let i = 0; i < seedKey.length; i++) {
    hash = (hash * 31 + seedKey.charCodeAt(i)) % 1000000007;
  }
  const rng = seededRandom(hash + 137);

  const cx = 180;
  const cy = 165;
  const r = 132;

  // Celestial coordinate grid circles and meridians
  const grid: string[] = [];
  for (const gr of [0.32, 0.62, 0.88]) {
    grid.push(
      `<circle cx="${cx}" cy="${cy}" r="${(r * gr).toFixed(1)}" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="0.8"/>`
    );
  }
  for (let a = 0; a < 6; a++) {
    const ang = (a * Math.PI) / 6 + lstOffset * 0.25;
    const x1 = cx + Math.cos(ang) * r;
    const y1 = cy + Math.sin(ang) * r;
    const x2 = cx - Math.cos(ang) * r;
    const y2 = cy - Math.sin(ang) * r;
    grid.push(
      `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="0.8"/>`
    );
  }

  // Stars & constellation links
  const brightStars: Array<{ x: number; y: number }> = [];
  const starsSvg: string[] = [];
  const totalStars = 140;
  for (let i = 0; i < totalStars; i++) {
    const theta = rng() * Math.PI * 2 + lstOffset;
    const rad = Math.sqrt(rng()) * (r - 6);
    const sx = cx + Math.cos(theta) * rad;
    const sy = cy + Math.sin(theta) * rad * (0.85 + 0.15 * latScale);
    const mag = rng();
    const size = mag > 0.9 ? 2.6 : mag > 0.72 ? 1.7 : 0.95;
    const opacity = mag > 0.85 ? 0.98 : 0.45 + mag * 0.45;
    const color = mag > 0.94 ? accentColor : '#FFFFFF';
    starsSvg.push(
      `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${size.toFixed(2)}" fill="${color}" fill-opacity="${opacity.toFixed(2)}"/>`
    );
    if (mag > 0.86) {
      brightStars.push({ x: sx, y: sy });
    }
  }

  const linesSvg: string[] = [];
  for (let i = 0; i < brightStars.length; i++) {
    for (let j = i + 1; j < brightStars.length; j++) {
      const dx = brightStars[i].x - brightStars[j].x;
      const dy = brightStars[i].y - brightStars[j].y;
      const d = Math.hypot(dx, dy);
      if (d > 22 && d < 62) {
        linesSvg.push(
          `<line x1="${brightStars[i].x.toFixed(1)}" y1="${brightStars[i].y.toFixed(1)}" x2="${brightStars[j].x.toFixed(1)}" y2="${brightStars[j].y.toFixed(1)}" stroke="${accentColor}" stroke-opacity="0.45" stroke-width="0.9"/>`
        );
      }
    }
  }

  const coordsText = `${Math.abs(lat).toFixed(4)}°${lat >= 0 ? 'N' : 'S'} • ${Math.abs(lng).toFixed(4)}°${lng >= 0 ? 'E' : 'W'}`;
  const safeCity = (cityLabel || 'TRABZON').toUpperCase().slice(0, 26).replace(/[<>&"]/g, '');
  const safeDate = (dateStr || '2026-06-15').replace(/[<>&"]/g, '');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 390" fill="none">
    <rect x="6" y="6" width="348" height="378" rx="18" fill="${themeColor}" stroke="${accentColor}" stroke-opacity="0.55" stroke-width="2"/>
    <circle cx="${cx}" cy="${cy}" r="${r + 4}" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="1.6"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#050814" fill-opacity="0.85"/>
    ${grid.join('')}
    ${linesSvg.join('')}
    ${starsSvg.join('')}
    <circle cx="${cx}" cy="${cy}" r="${r}" stroke="${accentColor}" stroke-opacity="0.4" stroke-width="1.2"/>
    <text x="${cx}" y="330" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-size="16" font-weight="800" letter-spacing="3">${safeCity}</text>
    <text x="${cx}" y="352" text-anchor="middle" fill="${accentColor}" font-family="Spline Sans Mono, monospace" font-size="11" font-weight="600" letter-spacing="2">${safeDate}</text>
    <text x="${cx}" y="369" text-anchor="middle" fill="#CBD5E1" font-family="Spline Sans Mono, monospace" font-size="9.5" letter-spacing="1.4">${coordsText}</text>
  </svg>`;
}
