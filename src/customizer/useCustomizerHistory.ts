import { useCallback, useRef, useState } from 'react';
import { CustomizerDoc } from './types';

const DRAFT_STORAGE_KEY = 'ydb-studio-draft-v2';

export function useCustomizerHistory(initial: CustomizerDoc) {
  const [doc, setDoc] = useState<CustomizerDoc>(() => {
    // Attempt URL hash collab/share restore first
    try {
      const hash = window.location.hash;
      if (hash.startsWith('#design=')) {
        const b64 = decodeURIComponent(hash.slice('#design='.length));
        const json = decodeURIComponent(escape(atob(b64)));
        const parsed = JSON.parse(json) as CustomizerDoc;
        if (parsed && parsed.productId && Array.isArray(parsed.layers)) {
          return parsed;
        }
      }
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CustomizerDoc;
        if (parsed && parsed.productId && Array.isArray(parsed.layers) && parsed.layers.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore corrupted draft/hash
    }
    return initial;
  });

  const pastRef = useRef<CustomizerDoc[]>([]);
  const futureRef = useRef<CustomizerDoc[]>([]);
  const [, bump] = useState(0);

  const commit = useCallback((updater: CustomizerDoc | ((prev: CustomizerDoc) => CustomizerDoc), recordHistory = true) => {
    setDoc((prev) => {
      const nextRaw = typeof updater === 'function' ? updater(prev) : updater;
      const next: CustomizerDoc = { ...nextRaw, updatedAt: Date.now() };
      if (recordHistory) {
        pastRef.current = [...pastRef.current.slice(-39), prev];
        futureRef.current = [];
        bump((n) => n + 1);
      }
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors from large embedded photos
      }
      return next;
    });
  }, []);

  const undo = useCallback(() => {
    if (pastRef.current.length === 0) return;
    const previous = pastRef.current.pop() as CustomizerDoc;
    setDoc((current) => {
      futureRef.current = [current, ...futureRef.current.slice(0, 39)];
      return previous;
    });
    bump((n) => n + 1);
  }, []);

  const redo = useCallback(() => {
    if (futureRef.current.length === 0) return;
    const next = futureRef.current.shift() as CustomizerDoc;
    setDoc((current) => {
      pastRef.current = [...pastRef.current.slice(-39), current];
      return next;
    });
    bump((n) => n + 1);
  }, []);

  const saveDraftNow = useCallback(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(doc));
      return true;
    } catch {
      return false;
    }
  }, [doc]);

  const buildShareLink = useCallback((): string => {
    // Strip oversized base64 dataUrl images only if URL would exceed safe browser limit
    const compact: CustomizerDoc = {
      ...doc,
      layers: doc.layers.map((l) => {
        if (l.kind === 'image' && l.src.length > 20000) {
          return { ...l, src: l.src.slice(0, 0) };
        }
        return l;
      }),
    };
    const json = JSON.stringify(compact);
    const b64 = btoa(unescape(encodeURIComponent(json)));
    const url = new URL(window.location.href);
    url.hash = `design=${encodeURIComponent(b64)}`;
    return url.toString();
  }, [doc]);

  return {
    doc,
    commit,
    undo,
    redo,
    canUndo: pastRef.current.length > 0,
    canRedo: futureRef.current.length > 0,
    saveDraftNow,
    buildShareLink,
  };
}
