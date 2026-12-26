import {
  CustomizerDoc,
  DesignLayer,
  ImageLayer,
  PRODUCT_SPECS,
  PreflightIssue,
  PreflightReport,
  PrintAreaSpec,
  SnapGuide,
  TextLayer,
} from './types';

export interface RenderOptions {
  showGuides?: boolean;
  showSafeZone?: boolean;
  showBleed?: boolean;
  simulateFabric?: boolean;
  cmykPreview?: boolean;
  selectedLayerId?: string | null;
  activeSnapGuides?: SnapGuide[];
  transparentBg?: boolean;
}

const imageCache = new Map<string, HTMLImageElement>();

function getOrLoadImage(src: string, onLoad?: () => void): HTMLImageElement | null {
  const existing = imageCache.get(src);
  if (existing) {
    if (existing.complete && existing.naturalWidth > 0) return existing;
    return null;
  }
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    if (onLoad) onLoad();
  };
  img.src = src;
  imageCache.set(src, img);
  return null;
}

function svgToDataUrl(svgMarkup: string): string {
  const clean = svgMarkup.trim();
  const encoded = encodeURIComponent(clean)
    .replace(/'/g, '%27')
    .replace(/"/g, '%22');
  return `data:image/svg+xml;charset=utf-8,${encoded}`;
}

export function getActiveArea(doc: CustomizerDoc): PrintAreaSpec {
  const spec = PRODUCT_SPECS[doc.productId];
  return spec.printAreas.find((a) => a.id === doc.activeAreaId) ?? spec.printAreas[0];
}

/**
 * Relative luminance for WCAG contrast check.
 */
export function hexLuminance(hex: string): number {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 3 && clean.length !== 6) return 0.5;
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const toLin = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const l1 = hexLuminance(hexA);
  const l2 = hexLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Compute Smart Snapping position (center, golden ratio 0.382/0.618, and other layers).
 */
export function computeSmartSnap(
  targetX: number,
  targetY: number,
  areaLayers: DesignLayer[],
  activeId: string,
  threshold = 0.022
): { x: number; y: number; guides: SnapGuide[] } {
  const guides: SnapGuide[] = [];
  let snappedX = targetX;
  let snappedY = targetY;

  const anchorsX: Array<{ pos: number; kind: SnapGuide['kind'] }> = [
    { pos: 0.5, kind: 'center' },
    { pos: 0.382, kind: 'golden' },
    { pos: 0.618, kind: 'golden' },
  ];
  const anchorsY: Array<{ pos: number; kind: SnapGuide['kind'] }> = [
    { pos: 0.5, kind: 'center' },
    { pos: 0.382, kind: 'golden' },
    { pos: 0.618, kind: 'golden' },
  ];

  for (const other of areaLayers) {
    if (other.id === activeId || !other.visible) continue;
    anchorsX.push({ pos: other.x, kind: 'layer' });
    anchorsY.push({ pos: other.y, kind: 'layer' });
  }

  let bestDx = threshold;
  let bestGuideX: SnapGuide | null = null;
  for (const a of anchorsX) {
    const d = Math.abs(targetX - a.pos);
    if (d < bestDx) {
      bestDx = d;
      snappedX = a.pos;
      bestGuideX = { axis: 'x', pos: a.pos, kind: a.kind };
    }
  }
  if (bestGuideX) guides.push(bestGuideX);

  let bestDy = threshold;
  let bestGuideY: SnapGuide | null = null;
  for (const a of anchorsY) {
    const d = Math.abs(targetY - a.pos);
    if (d < bestDy) {
      bestDy = d;
      snappedY = a.pos;
      bestGuideY = { axis: 'y', pos: a.pos, kind: a.kind };
    }
  }
  if (bestGuideY) guides.push(bestGuideY);

  return { x: snappedX, y: snappedY, guides };
}

/**
 * Evaluate real-time print intelligence: DPI, WCAG contrast, safe zone, bleed, and handle/seam risks.
 */
export function analyzePreflight(doc: CustomizerDoc): PreflightReport {
  const area = getActiveArea(doc);
  const areaLayers = doc.layers.filter((l) => l.areaId === area.id && l.visible);
  const issues: PreflightIssue[] = [];
  const imageMetrics: PreflightReport['imageMetrics'] = [];
  let minDpi: number | null = null;

  if (areaLayers.length === 0) {
    issues.push({
      id: 'empty-area',
      severity: 'warn',
      code: 'empty',
      title: 'Aktif baskı alanı boş',
      detail: 'Üretime göndermek için en az bir metin, görsel veya sihirli tasarım katmanı ekleyin.',
    });
  }

  const safeMinX = area.safeMarginRatio;
  const safeMaxX = 1 - area.safeMarginRatio;
  const safeMinY = area.safeMarginRatio;
  const safeMaxY = 1 - area.safeMarginRatio;

  for (const layer of areaLayers) {
    const halfW = layer.width / 2;
    const halfH = layer.height / 2;
    const left = layer.x - halfW;
    const right = layer.x + halfW;
    const top = layer.y - halfH;
    const bottom = layer.y + halfH;

    // Bleed / edge overflow check
    if (left < 0.005 || right > 0.995 || top < 0.005 || bottom > 0.995) {
      issues.push({
        id: `bleed-${layer.id}`,
        layerId: layer.id,
        severity: 'error',
        code: 'bleed',
        title: `"${layer.name}" taşma sınırının dışına çıkıyor`,
        detail: 'Kesim veya baskı kenarında tasarım kaybı oluşabilir. Katmanı içe doğru ölçekleyin.',
      });
    } else if (left < safeMinX || right > safeMaxX || top < safeMinY || bottom > safeMaxY) {
      issues.push({
        id: `safe-${layer.id}`,
        layerId: layer.id,
        severity: 'warn',
        code: 'safe-zone',
        title: `"${layer.name}" güvenli alan sınırına yaklaştı`,
        detail: 'En temiz kesim ve sarma sonucu için güvenli çizgi (kesikli turuncu) içinde kalın.',
      });
    }

    // Risk zones (mug handle / camera cutout / collar seam)
    if (area.riskZones) {
      for (const rz of area.riskZones) {
        const overlaps =
          left < rz.x + rz.w && right > rz.x && top < rz.y + rz.h && bottom > rz.y;
        if (overlaps) {
          issues.push({
            id: `risk-${layer.id}-${rz.label}`,
            layerId: layer.id,
            severity: 'warn',
            code: 'handle-risk',
            title: `"${layer.name}" ${rz.label} bölgesine temas ediyor`,
            detail: 'Kulp, kamera kesimi veya dikiş hattı üzerinde detaylar görünmeyebilir.',
          });
        }
      }
    }

    // Image DPI analysis
    if (layer.kind === 'image') {
      const imgLayer = layer as ImageLayer;
      const printedCmW = Math.max(0.5, imgLayer.width * area.widthCm);
      const printedCmH = Math.max(0.5, imgLayer.height * area.heightCm);
      const printedInW = printedCmW / 2.54;
      const printedInH = printedCmH / 2.54;
      const dpiX = imgLayer.originalWidth / Math.max(0.1, printedInW);
      const dpiY = imgLayer.originalHeight / Math.max(0.1, printedInH);
      const dpi = Math.round(Math.min(dpiX, dpiY));
      const status: 'ok' | 'warn' | 'error' = dpi >= 220 ? 'ok' : dpi >= 130 ? 'warn' : 'error';

      imageMetrics.push({
        layerId: layer.id,
        name: layer.name,
        dpi,
        printedCmW: Number(printedCmW.toFixed(1)),
        printedCmH: Number(printedCmH.toFixed(1)),
        status,
      });

      if (minDpi === null || dpi < minDpi) minDpi = dpi;

      if (status === 'error') {
        issues.push({
          id: `dpi-${layer.id}`,
          layerId: layer.id,
          severity: 'error',
          code: 'dpi',
          title: `Düşük çözünürlük (${dpi} DPI): "${layer.name}"`,
          detail: 'Bu görsel baskıda bulanık çıkabilir. Boyutunu küçültün veya daha yüksek çözünürlüklü görsel yükleyin.',
        });
      } else if (status === 'warn') {
        issues.push({
          id: `dpi-${layer.id}`,
          layerId: layer.id,
          severity: 'warn',
          code: 'dpi',
          title: `Orta çözünürlük (${dpi} DPI): "${layer.name}"`,
          detail: 'Baskı için 220–300 DPI önerilir; hafif yumuşama olabilir.',
        });
      }
    }

    // Text contrast analysis
    if (layer.kind === 'text') {
      const txtLayer = layer as TextLayer;
      const ratio = contrastRatio(txtLayer.color, doc.baseColor);
      if (ratio < 2.2) {
        issues.push({
          id: `contrast-${layer.id}`,
          layerId: layer.id,
          severity: 'error',
          code: 'contrast',
          title: `Düşük renk kontrastı: "${txtLayer.name}"`,
          detail: `Seçilen yazı rengi ürün taban rengiyle yeterince ayrışmıyor (kontrast ${ratio.toFixed(1)}:1). Baskıda okunmayabilir.`,
        });
      } else if (ratio < 3.4) {
        issues.push({
          id: `contrast-${layer.id}`,
          layerId: layer.id,
          severity: 'warn',
          code: 'contrast',
          title: `Zayıf kontrast uyarısı: "${txtLayer.name}"`,
          detail: `Daha net okunabilirlik için daha açık/koyu bir yazı rengi önerilir (${ratio.toFixed(1)}:1).`,
        });
      }
    }
  }

  let score = 100;
  for (const issue of issues) {
    if (issue.severity === 'error') score -= 24;
    else if (issue.severity === 'warn') score -= 9;
  }
  score = Math.max(0, Math.min(100, score));

  const hasError = issues.some((i) => i.severity === 'error');
  const hasWarn = issues.some((i) => i.severity === 'warn');

  return {
    score,
    status: hasError ? 'error' : hasWarn ? 'warn' : 'ready',
    minDpi,
    issues,
    imageMetrics,
  };
}

/**
 * Draw subtle fabric / ceramic / canvas surface texture directly over the canvas.
 */
function drawSurfaceTexture(
  ctx: CanvasRenderingContext2D,
  area: PrintAreaSpec,
  w: number,
  h: number
) {
  ctx.save();
  if (area.materialTexture === 'cotton' || area.materialTexture === 'canvas') {
    ctx.globalAlpha = area.materialTexture === 'canvas' ? 0.14 : 0.08;
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
    const step = area.materialTexture === 'canvas' ? 6 : 5;
    for (let x = 0; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.05;
    for (let y = 0; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else if (area.materialTexture === 'ceramic') {
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, 'rgba(0,0,0,0.08)');
    grad.addColorStop(0.28, 'rgba(255,255,255,0.16)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.04)');
    grad.addColorStop(0.76, 'rgba(255,255,255,0.12)');
    grad.addColorStop(1, 'rgba(0,0,0,0.09)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else if (area.materialTexture === 'metal') {
    ctx.globalAlpha = 0.08;
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#000000');
    grad.addColorStop(0.35, '#FFFFFF');
    grad.addColorStop(0.6, '#1E293B');
    grad.addColorStop(0.85, '#FFFFFF');
    grad.addColorStop(1, '#000000');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

function drawTextLayer(
  ctx: CanvasRenderingContext2D,
  layer: TextLayer,
  canvasW: number,
  canvasH: number
) {
  const fontPx = Math.max(12, Math.round(layer.fontSize * canvasH));
  ctx.font = `${layer.fontWeight} ${fontPx}px "${layer.fontFamily}", sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  const drawSingleGlyphOrText = (text: string, x: number, y: number) => {
    if (layer.textEffect === 'retro3d') {
      const depth = Math.max(3, Math.round(fontPx * 0.085));
      for (let d = depth; d >= 1; d--) {
        ctx.fillStyle = layer.shadowColor || '#F97316';
        ctx.fillText(text, x + d, y + d);
      }
      ctx.lineWidth = Math.max(2, layer.strokeWidth);
      ctx.strokeStyle = layer.strokeColor || '#000000';
      ctx.lineJoin = 'round';
      ctx.strokeText(text, x, y);
      ctx.fillStyle = layer.color;
      ctx.fillText(text, x, y);
      return;
    }

    if (layer.textEffect === 'shadow') {
      ctx.save();
      ctx.shadowColor = layer.shadowColor || 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = Math.max(8, fontPx * 0.22);
      ctx.shadowOffsetX = Math.round(fontPx * 0.06);
      ctx.shadowOffsetY = Math.round(fontPx * 0.08);
      ctx.fillStyle = layer.color;
      ctx.fillText(text, x, y);
      ctx.restore();
      return;
    }

    if (layer.textEffect === 'outline' || layer.strokeWidth > 0) {
      ctx.lineWidth = Math.max(2, layer.strokeWidth || Math.round(fontPx * 0.07));
      ctx.strokeStyle = layer.strokeColor || '#000000';
      ctx.lineJoin = 'round';
      ctx.strokeText(text, x, y);
    }

    ctx.fillStyle = layer.color;
    ctx.fillText(text, x, y);
  };

  if (layer.curved) {
    const content = layer.text.replace(/\n/g, ' ');
    const chars = Array.from(content);
    const radius = Math.max(40, layer.curveRadius * Math.min(canvasW, canvasH));
    const widths = chars.map((ch) => ctx.measureText(ch).width + layer.letterSpacing);
    const totalArc = widths.reduce((sum, w) => sum + w, 0);
    const totalAngle = totalArc / radius;
    let angle = -Math.PI / 2 - totalAngle / 2;

    for (let i = 0; i < chars.length; i++) {
      const cw = widths[i];
      const stepAngle = cw / radius;
      const charAngle = angle + stepAngle / 2;
      ctx.save();
      ctx.translate(Math.cos(charAngle) * radius, radius + Math.sin(charAngle) * radius);
      ctx.rotate(charAngle + Math.PI / 2);
      drawSingleGlyphOrText(chars[i], 0, 0);
      ctx.restore();
      angle += stepAngle;
    }
    return;
  }

  const lines = layer.text.split('\n');
  const linePx = fontPx * (layer.lineHeight || 1.15);
  const startY = -((lines.length - 1) * linePx) / 2;

  lines.forEach((line, idx) => {
    const ly = startY + idx * linePx;
    if (layer.letterSpacing === 0) {
      drawSingleGlyphOrText(line, 0, ly);
    } else {
      const chars = Array.from(line);
      const widths = chars.map((c) => ctx.measureText(c).width);
      const totalW =
        widths.reduce((s, w) => s + w, 0) + Math.max(0, chars.length - 1) * layer.letterSpacing;
      let cursorX = -totalW / 2;
      for (let i = 0; i < chars.length; i++) {
        const cx = cursorX + widths[i] / 2;
        drawSingleGlyphOrText(chars[i], cx, ly);
        cursorX += widths[i] + layer.letterSpacing;
      }
    }
  });
}

function drawShapeLayer(
  ctx: CanvasRenderingContext2D,
  layer: Extract<DesignLayer, { kind: 'shape' }>,
  pw: number,
  ph: number
) {
  const hw = pw / 2;
  const hh = ph / 2;
  ctx.beginPath();

  if (layer.shapeType === 'circle') {
    ctx.ellipse(0, 0, hw, hh, 0, 0, Math.PI * 2);
  } else if (layer.shapeType === 'rounded-rect' || layer.shapeType === 'badge') {
    const r = Math.min(hw, hh) * (layer.shapeType === 'badge' ? 0.45 : 0.18);
    ctx.roundRect(-hw, -hh, pw, ph, r);
  } else if (layer.shapeType === 'diamond') {
    ctx.moveTo(0, -hh);
    ctx.lineTo(hw, 0);
    ctx.lineTo(0, hh);
    ctx.lineTo(-hw, 0);
    ctx.closePath();
  } else if (layer.shapeType === 'star') {
    const spikes = 5;
    const outerR = Math.min(hw, hh);
    const innerR = outerR * 0.46;
    for (let i = 0; i < spikes * 2; i++) {
      const rad = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / spikes - Math.PI / 2;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (layer.shapeType === 'wave') {
    ctx.moveTo(-hw, 0);
    ctx.bezierCurveTo(-hw * 0.5, -hh, 0, hh, hw * 0.5, -hh * 0.4);
    ctx.lineTo(hw, 0);
  }

  if (layer.filled && layer.fillColor !== 'transparent') {
    ctx.fillStyle = layer.fillColor;
    ctx.fill();
  }
  if (layer.strokeWidth > 0) {
    ctx.strokeStyle = layer.strokeColor;
    ctx.lineWidth = layer.strokeWidth;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

function drawWaveformLayer(
  ctx: CanvasRenderingContext2D,
  layer: Extract<DesignLayer, { kind: 'waveform' }>,
  pw: number,
  ph: number
) {
  const count = Math.max(8, layer.bars.length);
  const gap = Math.max(2, (pw / count) * 0.3);
  const barW = Math.max(2, (pw - gap * (count - 1)) / count);
  const usableH = layer.caption ? ph * 0.72 : ph;
  const centerY = layer.caption ? -ph * 0.12 : 0;

  ctx.fillStyle = layer.color;
  for (let i = 0; i < count; i++) {
    const val = Math.max(0.1, Math.min(1, layer.bars[i] ?? 0.3));
    const bh = val * usableH;
    const x = -pw / 2 + i * (barW + gap);
    const y = layer.showMirror ? centerY - bh / 2 : centerY + usableH / 2 - bh;
    ctx.beginPath();
    ctx.roundRect(x, y, barW, bh, barW / 2);
    ctx.fill();
  }

  if (layer.caption) {
    ctx.font = `700 ${Math.max(11, Math.round(ph * 0.15))}px "Spline Sans Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = layer.color;
    ctx.fillText(layer.caption.toUpperCase(), 0, ph * 0.38);
  }
}

function drawCoordinatesLayer(
  ctx: CanvasRenderingContext2D,
  layer: Extract<DesignLayer, { kind: 'coordinates' }>,
  pw: number,
  ph: number
) {
  const latDir = layer.lat >= 0 ? 'N' : 'S';
  const lngDir = layer.lng >= 0 ? 'E' : 'W';
  const coordStr = `${Math.abs(layer.lat).toFixed(4)}° ${latDir}   •   ${Math.abs(layer.lng).toFixed(4)}° ${lngDir}`;

  ctx.strokeStyle = layer.color;
  ctx.lineWidth = Math.max(1.5, ph * 0.025);
  ctx.beginPath();
  ctx.moveTo(-pw * 0.36, -ph * 0.24);
  ctx.lineTo(pw * 0.36, -ph * 0.24);
  ctx.moveTo(-pw * 0.36, ph * 0.24);
  ctx.lineTo(pw * 0.36, ph * 0.24);
  ctx.stroke();

  ctx.fillStyle = layer.color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.max(11, Math.round(ph * 0.23))}px "Spline Sans Mono", monospace`;
  ctx.fillText(coordStr, 0, -ph * 0.01);

  ctx.globalAlpha *= 0.85;
  ctx.font = `600 ${Math.max(9, Math.round(ph * 0.16))}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(`${layer.cityLabel.toUpperCase()}${layer.dateStr ? `  |  ${layer.dateStr}` : ''}`, 0, ph * 0.42);
}

/**
 * Renders the active print area of `doc` onto a given 2D canvas.
 * Shared identically by the 2D editor, the Three.js live CanvasTexture, AR overlay, and 300 DPI exporter.
 */
export function renderDesignToCanvas(
  canvas: HTMLCanvasElement,
  doc: CustomizerDoc,
  options: RenderOptions = {},
  onAssetLoad?: () => void
): void {
  const area = getActiveArea(doc);
  if (canvas.width !== area.canvasW) canvas.width = area.canvasW;
  if (canvas.height !== area.canvasH) canvas.height = area.canvasH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = area.canvasW;
  const h = area.canvasH;
  ctx.clearRect(0, 0, w, h);

  if (!options.transparentBg) {
    ctx.fillStyle = doc.baseColor;
    ctx.fillRect(0, 0, w, h);
  }

  // Slight CMYK gamut preview simulation (softer saturation, subtle paper tint)
  ctx.save();
  if (options.cmykPreview) {
    ctx.filter = 'saturate(0.86) contrast(0.95)';
  }

  const areaLayers = doc.layers.filter((l) => l.areaId === area.id && l.visible);

  for (const layer of areaLayers) {
    const cx = layer.x * w;
    const cy = layer.y * h;
    const pw = layer.width * w;
    const ph = layer.height * h;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    ctx.globalAlpha = Math.max(0, Math.min(1, layer.opacity));
    if (layer.blendMode) {
      ctx.globalCompositeOperation = layer.blendMode;
    }

    if (layer.kind === 'text') {
      drawTextLayer(ctx, layer, w, h);
    } else if (layer.kind === 'shape') {
      drawShapeLayer(ctx, layer, pw, ph);
    } else if (layer.kind === 'waveform') {
      drawWaveformLayer(ctx, layer, pw, ph);
    } else if (layer.kind === 'coordinates') {
      drawCoordinatesLayer(ctx, layer, pw, ph);
    } else if (layer.kind === 'image') {
      const img = getOrLoadImage(layer.src, onAssetLoad);
      if (img) {
        if (layer.filter === 'grayscale') ctx.filter = 'grayscale(1)';
        else if (layer.filter === 'vintage') ctx.filter = 'sepia(0.55) contrast(1.06)';
        else if (layer.filter === 'vivid') ctx.filter = 'saturate(1.38) contrast(1.08)';
        else if (layer.filter === 'high-contrast') ctx.filter = 'contrast(1.4)';
        ctx.drawImage(img, -pw / 2, -ph / 2, pw, ph);
      }
    } else if (layer.kind === 'qrcode') {
      const qrImg = getOrLoadImage(layer.dataUrl, onAssetLoad);
      if (qrImg) {
        ctx.drawImage(qrImg, -pw / 2, -ph / 2, pw, ph);
      }
      if (layer.label) {
        ctx.font = `700 ${Math.max(10, Math.round(ph * 0.11))}px "Spline Sans Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.fillStyle = layer.fgColor;
        ctx.fillText(layer.label, 0, ph / 2 + Math.max(12, ph * 0.12));
      }
    } else if (layer.kind === 'svg' || layer.kind === 'starmap') {
      const url = svgToDataUrl(layer.svgMarkup);
      const svgImg = getOrLoadImage(url, onAssetLoad);
      if (svgImg) {
        ctx.drawImage(svgImg, -pw / 2, -ph / 2, pw, ph);
      }
    }

    ctx.restore();
  }

  ctx.restore();

  if (options.simulateFabric && !options.transparentBg) {
    drawSurfaceTexture(ctx, area, w, h);
  }

  // Risk zones (handle proximity, camera island, collar seam)
  if (options.showSafeZone && area.riskZones) {
    ctx.save();
    for (const rz of area.riskZones) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
      ctx.fillRect(rz.x * w, rz.y * h, rz.w * w, rz.h * h);
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.65)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(rz.x * w, rz.y * h, rz.w * w, rz.h * h);

      ctx.setLineDash([]);
      ctx.fillStyle = '#EF4444';
      ctx.font = '700 12px "Spline Sans Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(rz.label, (rz.x + rz.w / 2) * w, (rz.y + rz.h / 2) * h);
    }
    ctx.restore();
  }

  // Bleed guide
  if (options.showBleed) {
    ctx.save();
    const bmX = area.bleedRatio * w;
    const bmY = area.bleedRatio * h;
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.72)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 6]);
    ctx.strokeRect(bmX, bmY, w - bmX * 2, h - bmY * 2);
    ctx.restore();
  }

  // Safe zone guide
  if (options.showSafeZone) {
    ctx.save();
    const smX = area.safeMarginRatio * w;
    const smY = area.safeMarginRatio * h;
    ctx.strokeStyle = 'rgba(249, 115, 22, 0.8)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(smX, smY, w - smX * 2, h - smY * 2);
    ctx.restore();
  }

  // Smart snapping lines
  if (options.activeSnapGuides && options.activeSnapGuides.length > 0) {
    ctx.save();
    for (const g of options.activeSnapGuides) {
      ctx.strokeStyle = g.kind === 'golden' ? '#F59E0B' : g.kind === 'center' ? '#F97316' : '#38BDF8';
      ctx.lineWidth = 2;
      ctx.setLineDash(g.kind === 'golden' ? [6, 5] : []);
      ctx.beginPath();
      if (g.axis === 'x') {
        ctx.moveTo(g.pos * w, 0);
        ctx.lineTo(g.pos * w, h);
      } else {
        ctx.moveTo(0, g.pos * h);
        ctx.lineTo(w, g.pos * h);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Selected layer bounding box & corner handles (only on 2D interactive editor)
  if (options.showGuides && options.selectedLayerId) {
    const sel = areaLayers.find((l) => l.id === options.selectedLayerId);
    if (sel) {
      const cx = sel.x * w;
      const cy = sel.y * h;
      const pw = Math.max(40, sel.width * w);
      const ph = Math.max(32, sel.height * h);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((sel.rotation * Math.PI) / 180);
      ctx.strokeStyle = '#F97316';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-pw / 2, -ph / 2, pw, ph);

      const handleSize = 11;
      const corners = [
        [-pw / 2, -ph / 2],
        [pw / 2, -ph / 2],
        [pw / 2, ph / 2],
        [-pw / 2, ph / 2],
      ];
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#F97316';
      ctx.lineWidth = 2.5;
      for (const [hx, hy] of corners) {
        ctx.beginPath();
        ctx.rect(hx - handleSize / 2, hy - handleSize / 2, handleSize, handleSize);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}

/**
 * Generates a high-resolution (300 DPI equivalent) production PNG download.
 */
export function exportProductionPng(doc: CustomizerDoc, transparentBg = false): string {
  const area = getActiveArea(doc);
  const pxPerCm = 300 / 2.54; // true 300 DPI
  const targetW = Math.min(3600, Math.round(area.widthCm * pxPerCm));
  const targetH = Math.min(3600, Math.round(area.heightCm * pxPerCm));

  const temp = document.createElement('canvas');
  const scaleCanvas = document.createElement('canvas');
  scaleCanvas.width = targetW;
  scaleCanvas.height = targetH;

  renderDesignToCanvas(temp, doc, {
    showGuides: false,
    showSafeZone: false,
    showBleed: false,
    simulateFabric: false,
    cmykPreview: false,
    transparentBg,
  });

  const sctx = scaleCanvas.getContext('2d');
  if (sctx) {
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = 'high';
    sctx.drawImage(temp, 0, 0, targetW, targetH);
  }
  return scaleCanvas.toDataURL('image/png');
}

/**
 * Generates a clean SVG vector export with embedded layer geometry & print metadata.
 */
export function exportProductionSvg(doc: CustomizerDoc): string {
  const area = getActiveArea(doc);
  const areaLayers = doc.layers.filter((l) => l.areaId === area.id && l.visible);
  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${area.widthCm}cm" height="${area.heightCm}cm" viewBox="0 0 ${area.canvasW} ${area.canvasH}">`
  );
  parts.push(
    `  <metadata>Yöresel Dijital Baskı 360° • Ürün: ${PRODUCT_SPECS[doc.productId].label} • Alan: ${area.label} • Hedef: 300 DPI CMYK</metadata>`
  );
  parts.push(
    `  <rect width="${area.canvasW}" height="${area.canvasH}" fill="${doc.baseColor}"/>`
  );

  for (const layer of areaLayers) {
    const cx = (layer.x * area.canvasW).toFixed(1);
    const cy = (layer.y * area.canvasH).toFixed(1);
    const pw = (layer.width * area.canvasW).toFixed(1);
    const ph = (layer.height * area.canvasH).toFixed(1);
    const transform = `translate(${cx} ${cy}) rotate(${layer.rotation})`;
    if (layer.kind === 'text') {
      const fontPx = Math.max(12, Math.round(layer.fontSize * area.canvasH));
      const escaped = layer.text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      parts.push(
        `  <text transform="${transform}" opacity="${layer.opacity}" text-anchor="middle" dominant-baseline="middle" font-family="${layer.fontFamily}" font-size="${fontPx}" font-weight="${layer.fontWeight}" fill="${layer.color}">${escaped}</text>`
      );
    } else if (layer.kind === 'image') {
      parts.push(
        `  <image transform="${transform}" opacity="${layer.opacity}" x="${(-Number(pw) / 2).toFixed(1)}" y="${(-Number(ph) / 2).toFixed(1)}" width="${pw}" height="${ph}" href="${layer.src}"/>`
      );
    } else if (layer.kind === 'qrcode') {
      parts.push(
        `  <image transform="${transform}" opacity="${layer.opacity}" x="${(-Number(pw) / 2).toFixed(1)}" y="${(-Number(ph) / 2).toFixed(1)}" width="${pw}" height="${ph}" href="${layer.dataUrl}"/>`
      );
    }
  }
  parts.push('</svg>');
  return parts.join('\n');
}

export function downloadBlobUrl(url: string, filename: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function downloadTextFile(content: string, filename: string, mime = 'text/plain'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  downloadBlobUrl(url, filename);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
