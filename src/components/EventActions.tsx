'use client';

import { CalendarPlus, Link as LinkIcon } from 'lucide-react';
import { useCalendarSheet } from '@/components/AddToCalendarSheet';
import { track } from '@/lib/track';
import { isHttpUrl } from '@/lib/utils';
import type { PublicEvent } from '@/types';

export function EventActions({ event }: { event: PublicEvent }) {
  const { openSheet } = useCalendarSheet();
  const registrationUrl = event.registration_url && isHttpUrl(event.registration_url) ? event.registration_url : null;

  return (
    <div className="space-y-3">
      <button
        type="button"
        className="btn-primary"
        onClick={() => openSheet(event)}
        aria-haspopup="dialog"
        aria-label={`Ajouter « ${event.title} » à mon agenda`}
      >
        <CalendarPlus className="h-[22px] w-[22px]" strokeWidth={1.9} aria-hidden="true" />
        Ajouter à mon agenda
      </button>
      {registrationUrl && (
        <a
          href={registrationUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary"
          onClick={() => track({ type: 'registration', eventId: event.id })}
          aria-label={`S'inscrire à « ${event.title} » (ouvre un nouvel onglet)`}
        >
          <LinkIcon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          S’inscrire à l’événement
        </a>
      )}
    </div>
  );
}

/** Version inerte, utilisée pour l'aperçu dans le back-office. */
export function EventActionsPreview({ hasRegistration }: { hasRegistration: boolean }) {
  return (
    <div className="space-y-3" aria-hidden="true">
      <span className="btn-primary">
        <CalendarPlus className="h-[22px] w-[22px]" strokeWidth={1.9} />
        Ajouter à mon agenda
      </span>
      {hasRegistration && (
        <span className="btn-secondary">
          <LinkIcon className="h-5 w-5" strokeWidth={2} />
          S’inscrire à l’événement
        </span>
      )}
    </div>
  );
}
