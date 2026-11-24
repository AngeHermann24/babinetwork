'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, X } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppleCalendarLogo, GoogleCalendarLogo, OutlookLogo } from '@/components/icons/CalendarLogos';
import { useToast } from '@/components/Toast';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { googleCalendarUrl, icsUrl, outlookCalendarUrl } from '@/lib/calendar';
import { track } from '@/lib/track';
import type { CalendarProvider, PublicEvent } from '@/types';

const PROVIDERS: Array<{ id: CalendarProvider; label: string; Logo: (props: { className?: string }) => JSX.Element }> = [
  { id: 'google', label: 'Google Agenda', Logo: GoogleCalendarLogo },
  { id: 'apple', label: 'Calendrier (Apple)', Logo: AppleCalendarLogo },
  { id: 'outlook', label: 'Outlook', Logo: OutlookLogo },
];

interface AddToCalendarSheetProps {
  event: PublicEvent | null;
  onClose: () => void;
}

export function AddToCalendarSheet({ event, onClose }: AddToCalendarSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const { success } = useToast();
  const open = event !== null;
  const isDesktop = useMediaQuery('(min-width: 768px)');

  useFocusTrap(sheetRef, open, onClose);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const choose = (provider: CalendarProvider) => {
    if (!event) return;
    track({ type: 'calendar', eventId: event.id, provider });

    if (provider === 'google') window.open(googleCalendarUrl(event), '_blank', 'noopener,noreferrer');
    if (provider === 'outlook') window.open(outlookCalendarUrl(event), '_blank', 'noopener,noreferrer');
    if (provider === 'apple') window.location.assign(icsUrl(event));

    onClose();
    success('Événement ajouté');
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6">
          <motion.div
            className="absolute inset-0 bg-[#0B1220]/60"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            aria-hidden="true"
          />
          <motion.div
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="calendar-sheet-title"
            aria-describedby="calendar-sheet-description"
            tabIndex={-1}
            className="relative w-full rounded-t-3xl bg-white px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-3 shadow-sheet outline-none md:max-w-[440px] md:rounded-3xl md:p-6"
            initial={isDesktop ? { opacity: 0, scale: 0.96, y: 12 } : { y: '100%' }}
            animate={isDesktop ? { opacity: 1, scale: 1, y: 0 } : { y: 0 }}
            exit={isDesktop ? { opacity: 0, scale: 0.96, y: 12 } : { y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            drag={isDesktop ? false : 'y'}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 600) onClose();
            }}
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-gray-200 md:hidden" aria-hidden="true" />
            <div className="flex items-start justify-between gap-4">
              <h2 id="calendar-sheet-title" className="text-[19px] font-bold leading-snug text-ink">
                Ajouter cet événement
                <br />à mon agenda
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="-mr-1 -mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-ink"
                aria-label="Fermer"
              >
                <X className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
            <p id="calendar-sheet-description" className="sr-only">
              Choisissez votre application d&apos;agenda pour y ajouter « {event.title} ».
            </p>

            <ul className="mt-5 space-y-3">
              {PROVIDERS.map(({ id, label, Logo }) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => choose(id)}
                    className="flex w-full items-center gap-4 rounded-2xl border border-gray-200 bg-white px-4 py-3.5 text-left shadow-[0_2px_10px_-6px_rgba(31,41,55,0.25)] transition hover:border-gold/50 hover:bg-gold-50 active:scale-[0.99]"
                    aria-label={`Ajouter à ${label}`}
                  >
                    <Logo className="h-9 w-9 shrink-0" />
                    <span className="flex-1 text-[16px] font-medium text-ink">{label}</span>
                    <ChevronRight className="h-5 w-5 text-gray-400" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------ Contexte global ----------------------------- */

const CalendarSheetContext = createContext<{ openSheet: (event: PublicEvent) => void } | null>(null);

export function CalendarSheetProvider({ children }: { children: React.ReactNode }) {
  const [event, setEvent] = useState<PublicEvent | null>(null);
  const close = useCallback(() => setEvent(null), []);
  const value = useMemo(() => ({ openSheet: setEvent }), []);

  return (
    <CalendarSheetContext.Provider value={value}>
      {children}
      <AddToCalendarSheet event={event} onClose={close} />
    </CalendarSheetContext.Provider>
  );
}

export function useCalendarSheet() {
  const context = useContext(CalendarSheetContext);
  if (!context) throw new Error('useCalendarSheet doit être utilisé dans un <CalendarSheetProvider>');
  return context;
}
