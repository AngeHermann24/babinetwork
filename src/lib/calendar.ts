import { SITE_URL } from '@/lib/env';
import { formatLocation } from '@/lib/utils';
import type { PublicEvent } from '@/types';

/**
 * Abidjan = UTC+0 : les dates stockées (timestamptz) sont exportées en UTC
 * au format YYYYMMDDTHHmmssZ, compris par Google Agenda et le format iCalendar.
 */
export function toCalendarDate(input: string | Date): string {
  return new Date(input).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

/** Outlook attend de l'ISO 8601 étendu : YYYY-MM-DDTHH:mm:ssZ */
function toOutlookDate(input: string | Date): string {
  return new Date(input).toISOString().replace(/\.\d{3}/, '');
}

export function eventPageUrl(event: Pick<PublicEvent, 'slug'>): string {
  return `${SITE_URL}/evenements/${event.slug}`;
}

export function icsUrl(event: Pick<PublicEvent, 'id'>): string {
  return `/api/events/${event.id}/ics`;
}

export function buildCalendarDetails(event: PublicEvent): string {
  const lines = [
    event.description?.trim(),
    event.organizer?.name ? `Organisé par ${event.organizer.name}` : undefined,
    event.registration_url ? `Inscription : ${event.registration_url}` : undefined,
    `Plus d'infos : ${eventPageUrl(event)}`,
  ];
  return lines.filter(Boolean).join('\n\n');
}

const query = (params: Array<[string, string]>) =>
  params.map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&');

export function googleCalendarUrl(event: PublicEvent): string {
  const dates = `${toCalendarDate(event.start_at)}/${toCalendarDate(event.end_at)}`;
  return (
    'https://calendar.google.com/calendar/render?action=TEMPLATE&' +
    query([
      ['text', event.title],
      ['dates', dates],
      ['details', buildCalendarDetails(event)],
      ['location', formatLocation(event)],
      ['ctz', 'Africa/Abidjan'],
    ])
  );
}

export function outlookCalendarUrl(event: PublicEvent): string {
  return (
    'https://outlook.live.com/calendar/0/deeplink/compose?path=/calendar/action/compose&rru=addevent&' +
    query([
      ['subject', event.title],
      ['startdt', toOutlookDate(event.start_at)],
      ['enddt', toOutlookDate(event.end_at)],
      ['location', formatLocation(event)],
      ['body', buildCalendarDetails(event)],
    ])
  );
}

/* --------------------------------- iCalendar --------------------------------- */

function escapeIcsText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

/** Plie les lignes à 75 octets (RFC 5545 §3.1) sans couper un caractère UTF-8. */
function foldLine(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = '';
  let bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    const limit = parts.length === 0 ? 75 : 74;
    if (bytes + size > limit) {
      parts.push(current);
      current = '';
      bytes = 0;
    }
    current += char;
    bytes += size;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

export function buildIcs(event: PublicEvent, now: Date = new Date()): string {
  const host = new URL(SITE_URL).hostname || 'babinetwork';
  const url = eventPageUrl(event);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Babi network//Agenda networking//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${event.id}@${host}`,
    `DTSTAMP:${toCalendarDate(now)}`,
    `DTSTART:${toCalendarDate(event.start_at)}`,
    `DTEND:${toCalendarDate(event.end_at)}`,
    `SUMMARY:${escapeIcsText(event.title)}`,
    `DESCRIPTION:${escapeIcsText(buildCalendarDetails(event))}`,
    `LOCATION:${escapeIcsText(formatLocation(event))}`,
    `URL:${url}`,
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(`Rappel : ${event.title}`)}`,
    'TRIGGER:-PT1H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(foldLine).join('\r\n') + '\r\n';
}
