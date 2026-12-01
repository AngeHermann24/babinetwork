'use client';

import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { toAbidjan } from '@/lib/dates';
import { cn } from '@/lib/utils';
import type { PublicEvent } from '@/types';

const WEEKDAYS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];
const MAX_SPAN_DAYS = 45;
const MAX_CHIPS = 2;

const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

/** Regroupe les événements par jour (heure d'Abidjan), en couvrant toute leur durée. */
function groupByDay(events: PublicEvent[]) {
  const map = new Map<string, PublicEvent[]>();
  for (const event of events) {
    const start = toAbidjan(event.start_at);
    const end = toAbidjan(event.end_at);
    const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    const lastDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
    for (let i = 0; i <= MAX_SPAN_DAYS && cursor <= lastDay; i += 1) {
      const list = map.get(dayKey(cursor)) ?? [];
      list.push(event);
      map.set(dayKey(cursor), list);
      cursor.setDate(cursor.getDate() + 1);
    }
  }
  return map;
}

/** Vue calendrier mensuelle de l'agenda : chaque case liste les événements du jour. */
export function EventsCalendar({ events }: { events: PublicEvent[] }) {
  const byDay = useMemo(() => groupByDay(events), [events]);
  const today = toAbidjan(new Date());
  const todayKey = dayKey(today);

  const [month, setMonth] = useState(() => {
    const prefix = `${today.getFullYear()}-${today.getMonth()}-`;
    for (const key of byDay.keys()) {
      if (key.startsWith(prefix)) return { y: today.getFullYear(), m: today.getMonth() };
    }
    const first = events[0] ? toAbidjan(events[0].start_at) : today;
    return { y: first.getFullYear(), m: first.getMonth() };
  });

  const firstOfMonth = new Date(month.y, month.m, 1);
  const label = format(firstOfMonth, 'MMMM yyyy', { locale: fr });
  const startOffset = (firstOfMonth.getDay() + 6) % 7; // lundi = premier jour
  const gridStart = new Date(month.y, month.m, 1 - startOffset);
  const cells = Array.from({ length: 42 }, (_, i) => {
    const day = new Date(gridStart);
    day.setDate(gridStart.getDate() + i);
    return day;
  });

  const shift = (delta: number) => setMonth(({ y, m }) => {
    const next = new Date(y, m + delta, 1);
    return { y: next.getFullYear(), m: next.getMonth() };
  });

  return (
    <div className="rounded-3xl bg-white p-4 shadow-card md:p-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-[16px] font-bold capitalize text-navy md:text-[18px]">{label}</h3>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => shift(-1)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-navy transition hover:border-gold/60 hover:bg-cream"
            aria-label="Mois précédent"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => shift(1)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-navy transition hover:border-gold/60 hover:bg-cream"
            aria-label="Mois suivant"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-7" role="row">
        {WEEKDAYS.map((weekday) => (
          <div key={weekday} className="py-1.5 text-center text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
            {weekday}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-2xl border border-gray-200 bg-gray-200">
        {cells.map((day) => {
          const key = dayKey(day);
          const list = byDay.get(key) ?? [];
          const isOtherMonth = day.getMonth() !== month.m;
          const isToday = key === todayKey;
          return (
            <div
              key={key}
              className={cn('min-h-[58px] bg-white p-1 md:min-h-[100px] md:p-1.5', isOtherMonth && 'bg-page/60')}
            >
              <span
                className={cn(
                  'inline-flex h-5 w-5 items-center justify-center text-[11px] font-medium text-ink md:text-[12px]',
                  isOtherMonth && 'text-gray-400',
                  isToday && 'rounded-full bg-gold font-bold text-white',
                )}
              >
                {day.getDate()}
              </span>
              {list.slice(0, MAX_CHIPS).map((event) => (
                <Link
                  key={event.id}
                  href={`/evenements/${event.slug}`}
                  title={event.title || event.organizer?.name || 'Événement'}
                  style={{ backgroundColor: event.organizer?.color ?? '#1E3A6E' }}
                  className="mt-0.5 block truncate rounded-md px-1.5 py-0.5 text-[9px] font-medium text-white transition hover:opacity-85 md:mt-1 md:text-[11px]"
                >
                  {event.title || event.organizer?.name || 'Événement'}
                </Link>
              ))}
              {list.length > MAX_CHIPS && (
                <span className="mt-0.5 block pl-1 text-[9px] font-medium text-ink-muted md:text-[10px]">
                  +{list.length - MAX_CHIPS}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
