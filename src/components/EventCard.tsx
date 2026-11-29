import { Clock, MapPin, UsersRound } from 'lucide-react';
import Link from 'next/link';
import { CoverLightbox } from '@/components/CoverLightbox';
import { DateBadge } from '@/components/DateBadge';
import { EventActions, EventActionsPreview } from '@/components/EventActions';
import { formatTimeRange } from '@/lib/dates';
import { cn } from '@/lib/utils';
import type { PublicEvent } from '@/types';

interface EventCardProps {
  event: PublicEvent;
  /** Aperçu non interactif (back-office). */
  preview?: boolean;
  className?: string;
}

const iconClass = 'mt-[1px] h-[18px] w-[18px] shrink-0 text-gold';

export function EventCard({ event, preview = false, className }: EventCardProps) {
  const location = event.location_name;

  return (
    <article
      className={cn('relative flex flex-col rounded-3xl bg-white px-5 pb-5 pt-5 shadow-card', className)}
      aria-labelledby={preview ? undefined : `event-${event.id}-title`}
    >
      <div className="flex gap-4">
        <DateBadge date={event.start_at} />
        <div className="min-w-0 flex-1">
          <h2 id={`event-${event.id}-title`} className="text-[19px] font-bold leading-[1.25] text-navy">
            {preview ? (
              event.title || 'Titre de l’événement'
            ) : (
              <Link
                href={`/evenements/${event.slug}`}
                className="rounded-md after:absolute after:inset-0 after:rounded-3xl hover:underline hover:decoration-gold/60 hover:underline-offset-4"
              >
                {event.title}
              </Link>
            )}
          </h2>
          <ul className="mt-3 space-y-[7px] text-[14px] leading-[1.45] text-[#374151]">
            <li className="flex gap-2.5">
              <Clock className={iconClass} strokeWidth={2.2} aria-hidden="true" />
              <span>
                <span className="sr-only">Horaires : </span>
                {formatTimeRange(event.start_at, event.end_at)}
              </span>
            </li>
            {location && (
              <li className="flex gap-2.5">
                <MapPin className={iconClass} strokeWidth={2.2} aria-hidden="true" />
                <span>
                  <span className="sr-only">Lieu : </span>
                  {location}
                </span>
              </li>
            )}
            {event.organizer?.name && (
              <li className="flex gap-2.5">
                <UsersRound className={iconClass} strokeWidth={2.2} aria-hidden="true" />
                <span>Organisé par {event.organizer.name}</span>
              </li>
            )}
          </ul>
        </div>
      </div>

      {event.description && (
        <p className="mt-4 line-clamp-3 text-[14px] leading-[1.55] text-ink">{event.description}</p>
      )}

      {event.cover_image_url && <CoverLightbox src={event.cover_image_url} title={event.title} />}

      <div className="relative z-10 mt-auto pt-4">
        {preview ? (
          <EventActionsPreview hasRegistration={Boolean(event.registration_url)} />
        ) : (
          <EventActions event={event} />
        )}
      </div>
    </article>
  );
}
