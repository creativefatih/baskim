export type ProductionAlertKind = 'status' | 'complete' | 'urgent' | 'new';

export interface NotificationPrefs {
  toastsEnabled: boolean;
  soundEnabled: boolean;
  desktopEnabled: boolean;
}

export const NOTIFY_PREFS_KEY = 'tbm-notify-prefs-v1';

export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  toastsEnabled: true,
  soundEnabled: true,
  desktopEnabled: false,
};

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  try {
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function loadNotificationPrefs(): NotificationPrefs {
  if (typeof window === 'undefined') return { ...DEFAULT_NOTIFICATION_PREFS };
  try {
    const raw = localStorage.getItem(NOTIFY_PREFS_KEY);
    if (!raw) return { ...DEFAULT_NOTIFICATION_PREFS };
    const parsed = JSON.parse(raw) as Partial<NotificationPrefs>;
    return {
      toastsEnabled: parsed.toastsEnabled !== false,
      soundEnabled: parsed.soundEnabled !== false,
      desktopEnabled: Boolean(parsed.desktopEnabled),
    };
  } catch {
    return { ...DEFAULT_NOTIFICATION_PREFS };
  }
}

export function saveNotificationPrefs(prefs: NotificationPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(NOTIFY_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.08
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(peakGain, ctx.currentTime + startOffset + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.03);
}

/**
 * Synthesizes crisp industrial notification chimes using Web Audio API.
 * Zero external MP3 dependencies and zero network failures.
 */
export function playProductionAlertSound(kind: ProductionAlertKind): boolean {
  const ctx = getAudioContext();
  if (!ctx) return false;
  try {
    if (kind === 'complete') {
      // Bright C5 -> E5 -> G5 completion triad
      playTone(ctx, 523.25, 0, 0.16, 'triangle', 0.09);
      playTone(ctx, 659.25, 0.11, 0.18, 'triangle', 0.09);
      playTone(ctx, 783.99, 0.22, 0.3, 'sine', 0.1);
    } else if (kind === 'urgent') {
      // Crisp double pulse alert
      playTone(ctx, 880, 0, 0.11, 'triangle', 0.09);
      playTone(ctx, 880, 0.16, 0.13, 'triangle', 0.095);
    } else if (kind === 'new') {
      // Ascending chime for new order / assignment
      playTone(ctx, 587.33, 0, 0.14, 'sine', 0.08);
      playTone(ctx, 880, 0.12, 0.24, 'sine', 0.08);
    } else {
      // Soft two-tone status transition ping
      playTone(ctx, 523.25, 0, 0.12, 'sine', 0.075);
      playTone(ctx, 659.25, 0.09, 0.2, 'sine', 0.075);
    }
    return true;
  } catch {
    return false;
  }
}

export function getBrowserNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') return 'granted';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function sendBrowserNotification(title: string, body: string, tag?: string): boolean {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') return false;
  if (Notification.permission !== 'granted') return false;
  try {
    const n = new Notification(title, {
      body,
      tag,
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      silent: true, // Sound is handled cleanly by Web Audio API
    });
    window.setTimeout(() => n.close(), 6000);
    return true;
  } catch {
    return false;
  }
}
