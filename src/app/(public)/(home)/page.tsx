import Link from 'next/link';
import { EmptyState } from '@/components/EmptyState';
import { EventList } from '@/components/EventList';
import { Header } from '@/components/Header';
import { MemberCard } from '@/components/MemberCard';
import { getUpcomingEvents } from '@/lib/events';
import { getPublicMembers } from '@/lib/members';

// ISR : régénération périodique (les événements passés disparaissent)
// + revalidation à la demande après chaque modification dans le back-office.
export const revalidate = 300;

export default async function HomePage() {
  const [events, members] = await Promise.all([getUpcomingEvents(), getPublicMembers(6)]);

  return (
    <main className="pb-10 md:pb-16">
      <Header />
      <section
        id="evenements"
        className="mt-5 scroll-mt-20 px-4 md:mx-auto md:mt-12 md:max-w-6xl md:px-8"
        aria-labelledby="evenements-title"
      >
        <h2 id="evenements-title" className="sr-only text-[24px] font-bold text-navy md:not-sr-only md:mb-6">
          {events.length > 0
            ? `${events.length} événement${events.length > 1 ? 's' : ''} à venir`
            : 'Prochains événements'}
        </h2>
        {events.length > 0 ? <EventList events={events} /> : <EmptyState />}
      </section>

      {members.length > 0 && (
        <section className="mt-12 px-4 md:mx-auto md:mt-16 md:max-w-6xl md:px-8" aria-labelledby="membres-title">
          <div className="mb-4 flex items-end justify-between gap-4 md:mb-6">
            <h2 id="membres-title" className="text-[19px] font-bold text-navy md:text-[24px]">
              La communauté
            </h2>
            <Link
              href="/membres"
              className="shrink-0 text-[14px] font-semibold text-navy underline decoration-gold/60 underline-offset-4"
            >
              Voir l’annuaire
            </Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member) => (
              <li key={member.id}>
                <MemberCard member={member} compact />
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
