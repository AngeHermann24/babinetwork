'use client';

import { motion } from 'framer-motion';
import { EventCard } from '@/components/EventCard';
import type { PublicEvent } from '@/types';

export function EventList({ events }: { events: PublicEvent[] }) {
  return (
    <ul className="space-y-5 md:grid md:grid-cols-2 md:gap-6 md:space-y-0 lg:grid-cols-3" aria-label="Prochains événements">
      {events.map((event, index) => (
        <motion.li
          key={event.id}
          className="md:flex"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: Math.min(index, 5) * 0.07, ease: [0.22, 1, 0.36, 1] }}
        >
          <EventCard event={event} className="md:w-full" />
        </motion.li>
      ))}
    </ul>
  );
}
