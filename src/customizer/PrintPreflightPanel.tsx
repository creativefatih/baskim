import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileCode2,
  FileJson,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { CustomizerDoc, PRODUCT_SPECS, PreflightReport } from './types';
import {
  downloadBlobUrl,
  downloadTextFile,
  exportProductionPng,
  exportProductionSvg,
  getActiveArea,
} from './canvasEngine';

interface PrintPreflightPanelProps {
  doc: CustomizerDoc;
  report: PreflightReport;
  showSafeZone: boolean;
  setShowSafeZone: (v: boolean) => void;
  showBleed: boolean;
  setShowBleed: (v: boolean) => void;
  simulateFabric: boolean;
  setSimulateFabric: (v: boolean) => void;
  cmykPreview: boolean;
  setCmykPreview: (v: boolean) => void;
  onFocusLayer: (layerId: string) => void;
}

export const PrintPreflightPanel: React.FC<PrintPreflightPanelProps> = ({
  doc,
  report,
  showSafeZone,
  setShowSafeZone,
  showBleed,
  setShowBleed,
  simulateFabric,
  setSimulateFabric,
  cmykPreview,
  setCmykPreview,
  onFocusLayer,
}) => {
  const area = getActiveArea(doc);
  const spec = PRODUCT_SPECS[doc.productId];

  const handleExportPng = () => {
    const dataUrl = exportProductionPng(doc, false);
    downloadBlobUrl(dataUrl, `ydb-${doc.productId}-${area.id}-300dpi.png`);
  };

  const handleExportSvg = () => {
    const svg = exportProductionSvg(doc);
    downloadTextFile(svg, `ydb-${doc.productId}-${area.id}.svg`, 'image/svg+xml;charset=utf-8');
  };

  const handleExportJson = () => {
    const payload = {
      generator: 'Yöresel Dijital Baskı 360°',
      colorProfile: 'CMYK Simülasyon (Üretim Hedefi: FOGRA39 / 300 DPI)',
      product: spec.label,
      area: {
        id: area.id,
        label: area.label,
        widthCm: area.widthCm,
        heightCm: area.heightCm,
      },
      preflightScore: report.score,
      document: doc,
    };
    downloadTextFile(
      JSON.stringify(payload, null, 2),
      `ydb-${doc.productId}-${area.id}-spec.json`,
      'application/json'
    );
  };

  const statusMeta =
    report.status === 'ready'
      ? {
          label: 'Baskıya hazır',
          tone: 'text-emerald-600 dark:text-emerald-400',
          bar: 'bg-emerald-500',
          Icon: CheckCircle2,
        }
      : report.status === 'warn'
        ? {
            label: 'Kontrol önerilir',
            tone: 'text-amber-600 dark:text-amber-400',
            bar: 'bg-amber-500',
            Icon: AlertTriangle,
          }
        : {
            label: 'Düzeltme gerekli',
            tone: 'text-red-600 dark:text-red-400',
            bar: 'bg-red-500',
            Icon: XCircle,
          };

  const StatusIcon = statusMeta.Icon;

  return (
    <div className="space-y-5">
      {/* Minimal Readiness Summary */}
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800 space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <StatusIcon className={`w-4 h-4 shrink-0 ${statusMeta.tone}`} />
            <div>
              <p className={`text-sm font-semibold leading-tight ${statusMeta.tone}`}>
                {statusMeta.label}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 tabular-nums">
                {area.widthCm} × {area.heightCm} cm · Hedef 300 DPI
              </p>
            </div>
          </div>
          <span className="font-mono text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
            {report.score}
            <span className="text-xs font-normal text-zinc-400">/100</span>
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${statusMeta.bar}`}
            style={{ width: `${Math.max(4, Math.min(100, report.score))}%` }}
          />
        </div>
      </div>

      {/* Overlay Switches */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Tuval kılavuzları
        </p>
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
          {[
            { label: 'Güvenli alan çizgisi', val: showSafeZone, set: setShowSafeZone },
            { label: 'Taşma payı (bleed)', val: showBleed, set: setShowBleed },
            { label: 'Yüzey dokusu simülasyonu', val: simulateFabric, set: setSimulateFabric },
            { label: 'CMYK renk önizlemesi', val: cmykPreview, set: setCmykPreview },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              role="switch"
              aria-checked={item.val}
              onClick={() => item.set(!item.val)}
              className="w-full flex items-center justify-between py-2.5 text-left text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              <span>{item.label}</span>
              <span
                className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors duration-200 ${
                  item.val ? 'bg-primary' : 'bg-zinc-300 dark:bg-zinc-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transform transition-transform duration-200 mt-0.5 ${
                    item.val ? 'translate-x-4.5' : 'translate-x-0.5'
                  }`}
                />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Image DPI Table */}
      {report.imageMetrics.length > 0 && (
        <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Görsel çözünürlükleri
          </p>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {report.imageMetrics.map((m) => (
              <button
                key={m.layerId}
                type="button"
                onClick={() => onFocusLayer(m.layerId)}
                className="w-full flex items-center justify-between py-2 text-left text-xs hover:bg-zinc-50 dark:hover:bg-zinc-800/40 rounded-md px-1 -mx-1 transition-colors cursor-pointer"
              >
                <span className="truncate pr-2 text-zinc-700 dark:text-zinc-300">{m.name}</span>
                <span
                  className={`font-mono font-semibold tabular-nums shrink-0 ${
                    m.status === 'ok'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : m.status === 'warn'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {m.dpi} DPI
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Preflight Issues */}
      <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Otomatik kontroller
        </p>
        {report.issues.length === 0 ? (
          <div className="flex items-center gap-2 py-2 text-xs text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Çözünürlük, kontrast ve taşma alanı uygun.</span>
          </div>
        ) : (
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
            {report.issues.map((issue) => (
              <button
                key={issue.id}
                type="button"
                onClick={() => issue.layerId && onFocusLayer(issue.layerId)}
                className={`w-full text-left flex items-start gap-2 rounded-lg p-2.5 text-xs transition-colors cursor-pointer ${
                  issue.severity === 'error'
                    ? 'bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 hover:bg-red-100/80 dark:hover:bg-red-500/15'
                    : 'bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-200 hover:bg-amber-100/80 dark:hover:bg-amber-500/15'
                }`}
              >
                {issue.severity === 'error' ? (
                  <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-semibold leading-snug">{issue.title}</p>
                  <p className="text-[11px] opacity-80 mt-0.5 leading-snug">{issue.detail}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Export Actions */}
      <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Baskı dosyası indir
        </p>
        <button
          type="button"
          onClick={handleExportPng}
          className="w-full inline-flex items-center justify-center gap-2 h-10 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          300 DPI PNG indir
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleExportSvg}
            className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-primary hover:text-primary transition-colors cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            SVG vektör
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-primary hover:text-primary transition-colors cursor-pointer"
          >
            <FileJson className="w-3.5 h-3.5" />
            Spec JSON
          </button>
        </div>
      </div>
    </div>
  );
};
