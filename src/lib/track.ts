import type { CalendarProvider } from '@/types';

type TrackPayload =
  | { type: 'calendar'; eventId: string; provider: CalendarProvider }
  | { type: 'registration'; eventId: string };

/** Envoie la statistique sans bloquer la navigation (sendBeacon, repli fetch keepalive). */
export function track(payload: TrackPayload) {
  const body = JSON.stringify(payload);
  try {
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const sent = navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }));
      if (sent) return;
    }
    void fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Les statistiques ne doivent jamais bloquer l'utilisateur.
  }
}
