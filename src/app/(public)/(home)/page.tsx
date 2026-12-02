import Link from 'next/link';
import { AgendaView } from '@/components/AgendaView';
import { EmptyState } from '@/components/EmptyState';
import { Header } from '@/components/Header';
import { MemberCard } from '@/components/MemberCard';
import { NewsletterForm } from '@/components/NewsletterForm';
import { CONTENT_DEFAULTS, HOME_KEYS, contentText } from '@/lib/content';
import { getSiteContent } from '@/lib/content-server';
import { getUpcomingEvents } from '@/lib/events';
import { getPublicMembers } from '@/lib/members';

// ISR : régénération périodique (les événements passés disparaissent)
// + revalidation à la demande après chaque modification dans le back-office.
export const revalidate = 300;

export default async function HomePage() {
  const [events, members, stored] = await Promise.all([
    getUpcomingEvents(),
    getPublicMembers(3, 'recent'),
    getSiteContent(HOME_KEYS),
  ]);

  return (
    <main className="pb-10 md:pb-16">
      <Header
        eyebrow={contentText(stored, 'home_eyebrow')}
        title={contentText(stored, 'home_title')}
        accent={stored.home_title_accent ?? CONTENT_DEFAULTS.home_title_accent}
        description={contentText(stored, 'home_description')}
      />

      <section
        id="evenements"
        className="mt-6 scroll-mt-20 px-4 md:mx-auto md:mt-8 md:max-w-6xl md:px-8"
        aria-labelledby="evenements-title"
      >
        <h2 id="evenements-title" className="sr-only text-[24px] font-bold text-navy md:not-sr-only md:mb-5">
          {events.length > 0
            ? `${events.length} événement${events.length > 1 ? 's' : ''} à venir`
            : 'Agenda networking'}
        </h2>
        {events.length > 0 ? <AgendaView events={events} /> : <EmptyState />}
      </section>

      {members.length > 0 && (
        <section className="mt-8 px-4 md:mx-auto md:mt-10 md:max-w-6xl md:px-8" aria-labelledby="membres-title">
          <div className="mb-4 flex items-end justify-between gap-4 md:mb-5">
            <h2 id="membres-title" className="text-[19px] font-bold text-navy md:text-[24px]">
              Ils nous ont rejoints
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

      <section className="mt-8 px-4 md:mx-auto md:mt-10 md:max-w-6xl md:px-8" aria-labelledby="inscription-title">
        <div className="rounded-3xl bg-cream px-6 py-8 text-center">
          <h2 id="inscription-title" className="text-[19px] font-bold text-navy">
            Rejoignez la communauté
          </h2>
          <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-ink-muted">
            Créez votre fiche membre en quelques minutes : photo, métier, présentation et lien LinkedIn.
          </p>
          <div className="mt-5 flex flex-col items-center gap-3">
            <Link
              href="/inscription"
              className="inline-flex h-12 items-center justify-center rounded-full bg-gold-gradient px-8 text-[15px] font-semibold text-white transition"
            >
              Créer ma fiche
            </Link>
            <p className="text-[13px] text-ink-muted">
              Déjà inscrit ?{' '}
              <Link
                href="/connexion"
                className="font-semibold text-navy underline decoration-gold/60 underline-offset-4"
              >
                Connectez-vous
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="mt-6 px-4 md:mx-auto md:mt-10 md:max-w-6xl md:px-8" aria-labelledby="newsletter-title">
        <div className="grid gap-8 rounded-3xl bg-navy-dark px-6 py-8 md:grid-cols-2 md:items-center md:gap-12 md:px-12 md:py-12">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-light">
              Newsletter
            </p>
            <h2 id="newsletter-title" className="mt-3 text-[22px] font-bold text-white md:text-[28px]">
              Rejoignez notre liste de diffusion
            </h2>
            <p className="mt-2 max-w-md text-[14px] leading-relaxed text-white/65">
              Actualités, événements et opportunités du réseau, directement dans votre boîte mail.
            </p>
          </div>
          <NewsletterForm />
        </div>
      </section>
    </main>
  );
}
