'use client';

import { CalendarDays, List } from 'lucide-react';
import { useState } from 'react';
import { EventList } from '@/components/EventList';
import { EventsCalendar } from '@/components/EventsCalendar';
import { cn } from '@/lib/utils';
import type { PublicEvent } from '@/types';

type View = 'liste' | 'calendrier';

const OPTIONS: Array<{ id: View; label: string; Icon: typeof List }> = [
  { id: 'liste', label: 'Liste', Icon: List },
  { id: 'calendrier', label: 'Calendrier', Icon: CalendarDays },
];

/** Agenda avec bascule entre la liste des cartes et la vue calendrier mensuelle. */
export function AgendaView({ events }: { events: PublicEvent[] }) {
  const [view, setView] = useState<View>('liste');

  return (
    <div>
      <div className="mb-4 flex justify-end" role="tablist" aria-label="Mode d’affichage de l’agenda">
        <div className="inline-flex rounded-full border border-gold/15 bg-white p-1">
          {OPTIONS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={view === id}
              onClick={() => setView(id)}
              className={cn(
                'flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-semibold transition',
                view === id ? 'bg-navy text-white' : 'text-ink-muted hover:text-navy',
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>
      {view === 'liste' ? <EventList events={events} /> : <EventsCalendar events={events} />}
    </div>
  );
}
