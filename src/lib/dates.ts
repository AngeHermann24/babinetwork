import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const ABIDJAN_TIMEZONE = 'Africa/Abidjan';

/**
 * Abidjan est en UTC+0 toute l'année (pas d'heure d'été).
 * On projette l'instant UTC dans le fuseau du runtime pour que date-fns
 * affiche l'heure d'Abidjan quel que soit le fuseau du serveur ou du navigateur.
 */
export function toAbidjan(input: string | Date): Date {
  const date = new Date(input);
  return new Date(date.getTime() + date.getTimezoneOffset() * 60_000);
}

export function formatAbidjan(input: string | Date, pattern: string): string {
  return format(toAbidjan(input), pattern, { locale: fr });
}

const abbreviation = (value: string) => value.replace(/\.$/, '').toUpperCase();

/** { weekday: "JEU", day: "12", month: "NOV" } */
export function getDateBadgeParts(input: string | Date) {
  return {
    weekday: abbreviation(formatAbidjan(input, 'EEE')),
    day: formatAbidjan(input, 'd'),
    month: abbreviation(formatAbidjan(input, 'MMM')),
  };
}

const formatTime = (input: string | Date) => formatAbidjan(input, "HH'h'mm");

/** "18h00 – 21h00" (ou avec la date si l'événement dure plusieurs jours) */
export function formatTimeRange(start: string | Date, end: string | Date): string {
  const sameDay = formatAbidjan(start, 'yyyy-MM-dd') === formatAbidjan(end, 'yyyy-MM-dd');
  if (sameDay) return `${formatTime(start)} – ${formatTime(end)}`;
  return `${formatAbidjan(start, 'd MMM')} ${formatTime(start)} – ${formatAbidjan(end, 'd MMM')} ${formatTime(end)}`;
}

/** "jeudi 12 novembre 2026" */
export function formatLongDate(input: string | Date): string {
  return formatAbidjan(input, 'EEEE d MMMM yyyy');
}

/** ISO -> valeur pour <input type="datetime-local"> (heure d'Abidjan) */
export function toDateTimeLocalValue(input: string | Date | null | undefined): string {
  return input ? formatAbidjan(input, "yyyy-MM-dd'T'HH:mm") : '';
}

/** Valeur <input type="datetime-local"> (heure d'Abidjan = UTC) -> ISO */
export function fromDateTimeLocalValue(value: string): string {
  return new Date(`${value}:00Z`).toISOString();
}
