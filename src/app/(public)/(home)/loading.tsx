import { EventCardSkeleton } from '@/components/EventCardSkeleton';
import { Header } from '@/components/Header';

export default function Loading() {
  return (
    <main className="pb-10" aria-busy="true" aria-live="polite">
      <span className="sr-only">Chargement des événements…</span>
      <Header />
      <div className="mt-5 space-y-5 px-4">
        <EventCardSkeleton />
        <EventCardSkeleton />
      </div>
    </main>
  );
}
