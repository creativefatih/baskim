import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Move, RefreshCw, X } from 'lucide-react';
import { CustomizerDoc, PRODUCT_SPECS } from './types';
import { renderDesignToCanvas } from './canvasEngine';

interface ArTryOnModalProps {
  open: boolean;
  onClose: () => void;
  doc: CustomizerDoc;
}

export const ArTryOnModal: React.FC<ArTryOnModalProps> = ({ open, onClose, doc }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraState, setCameraState] = useState<'idle' | 'active' | 'denied'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [scale, setScale] = useState(0.55);
  const [opacity, setOpacity] = useState(0.92);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const draggingRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  const spec = PRODUCT_SPECS[doc.productId];
  const isWearable = doc.productId === 'tee';

  useEffect(() => {
    if (!open) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      setCameraState('idle');
      return;
    }

    const canvas = overlayCanvasRef.current;
    if (canvas) {
      renderDesignToCanvas(canvas, doc, {
        showGuides: false,
        showSafeZone: false,
        showBleed: false,
        transparentBg: isWearable,
      });
    }

    let cancelled = false;
    const startCamera = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraState('denied');
        setErrorMsg('Bu tarayıcıda kamera API desteği bulunamadı. Aşağıdaki sanal stüdyo önizlemesini kullanabilirsiniz.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: isWearable ? 'user' : 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setCameraState('active');
        setErrorMsg('');
      } catch {
        setCameraState('denied');
        setErrorMsg('Kamera izni verilmedi veya cihazda kamera bulunamadı. Tasarımı masa/gövde kılavuzu üzerinde ölçekleyerek inceleyebilirsiniz.');
      }
    };

    startCamera();
    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [open, doc, isWearable]);

  if (!open) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    setOffset({
      x: draggingRef.current.origX + (e.clientX - draggingRef.current.startX),
      y: draggingRef.current.origY + (e.clientY - draggingRef.current.startY),
    });
  };

  const handlePointerUp = () => {
    draggingRef.current = null;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl rounded-xl border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3 border-b border-dark-outline-variant">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-industrial-orange" />
            <div>
              <h3 className="text-sm font-bold">
                Canlı AR Önizleme — {isWearable ? 'Sanal Deneme' : 'Masa Yerleşimi'}
              </h3>
              <p className="text-[11px] text-dark-on-surface-variant">
                {spec.label} • Tasarımı sürükleyin ve ölçekleyin
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="AR Önizlemeyi Kapat"
            className="p-1.5 rounded-lg border border-dark-outline-variant hover:border-industrial-orange"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative h-[420px] bg-gradient-to-b from-zinc-900 via-zinc-950 to-black overflow-hidden select-none">
          <video
            ref={videoRef}
            playsInline
            muted
            className={`w-full h-full object-cover ${cameraState === 'active' ? 'opacity-100' : 'opacity-0'} ${
              isWearable ? '-scale-x-100' : ''
            }`}
          />

          {/* Graceful studio desk / body backdrop when camera unavailable */}
          {cameraState !== 'active' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-zinc-800/70 to-zinc-950">
              <div className="w-48 h-48 rounded-full border-2 border-dashed border-zinc-600/60 flex items-center justify-center mb-3">
                <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-400">
                  {isWearable ? 'GÖVDE ALANI' : 'MASA YÜZEYİ (1:1)'}
                </span>
              </div>
              {cameraState === 'denied' && (
                <div className="max-w-md flex items-start gap-2 rounded-lg bg-zinc-900 border border-amber-500/40 px-3 py-2 text-left text-xs text-amber-200">
                  <CameraOff className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </div>
          )}

          {/* Subtle alignment silhouette guide */}
          {isWearable && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 top-12 flex items-center justify-center opacity-25">
              <div className="w-64 h-80 border-2 border-dashed border-industrial-orange rounded-t-[90px]" />
            </div>
          )}

          {/* Draggable AR Overlay */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            style={{
              transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) scale(${scale})`,
              opacity,
            }}
            className="absolute left-1/2 top-1/2 cursor-move touch-none"
          >
            <div className="relative rounded-lg border border-industrial-orange/70 shadow-2xl overflow-hidden">
              <canvas ref={overlayCanvasRef} className="max-w-[320px] max-h-[300px] w-auto h-auto block" />
              <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-mono text-white flex items-center gap-1">
                <Move className="w-2.5 h-2.5" /> Taşı
              </div>
            </div>
          </div>
        </div>

        <div className="px-4 py-3 border-t border-dark-outline-variant flex flex-wrap items-center justify-between gap-4 bg-dark-surface">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-xs">
              <span className="text-dark-on-surface-variant">Ölçek</span>
              <input
                type="range"
                min={0.25}
                max={1.15}
                step={0.02}
                value={scale}
                onChange={(e) => setScale(parseFloat(e.target.value))}
                className="w-28 accent-[#F97316]"
              />
              <span className="font-mono text-[11px] w-9">{Math.round(scale * 100)}%</span>
            </label>
            <label className="flex items-center gap-2 text-xs">
              <span className="text-dark-on-surface-variant">Şeffaflık</span>
              <input
                type="range"
                min={0.35}
                max={1}
                step={0.02}
                value={opacity}
                onChange={(e) => setOpacity(parseFloat(e.target.value))}
                className="w-24 accent-[#F97316]"
              />
            </label>
          </div>
          <button
            type="button"
            onClick={() => {
              setOffset({ x: 0, y: 0 });
              setScale(0.55);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-dark-surface-container border border-dark-outline-variant text-xs font-semibold hover:border-industrial-orange"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Merkezle
          </button>
        </div>
      </div>
    </div>
  );
};
