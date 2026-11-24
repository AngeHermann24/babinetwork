import { ArrowLeft, CalendarDays, Clock, MapPin, MessageCircle, UsersRound } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DateBadge } from '@/components/DateBadge';
import { EventActions } from '@/components/EventActions';
import { ShareButton } from '@/components/ShareButton';
import { eventPageUrl } from '@/lib/calendar';
import { formatLongDate, formatTimeRange } from '@/lib/dates';
import { getPublishedEventBySlug, getPublishedSlugs } from '@/lib/events';
import { formatLocation } from '@/lib/utils';

export const revalidate = 300;

type PageProps = { params: { slug: string } };

export async function generateStaticParams() {
  const slugs = await getPublishedSlugs();
  return slugs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const event = await getPublishedEventBySlug(params.slug);
  if (!event) return { title: 'Événement introuvable' };

  const when = `${formatLongDate(event.start_at)} • ${formatTimeRange(event.start_at, event.end_at)}`;
  const description = `${when} — ${event.location_name}. ${event.description ?? ''}`.trim().slice(0, 200);
  const url = `/evenements/${event.slug}`;

  return {
    title: event.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title: event.title,
      description,
      ...(event.cover_image_url ? { images: [{ url: event.cover_image_url, alt: event.title }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: event.title,
      description,
      ...(event.cover_image_url ? { images: [event.cover_image_url] } : {}),
    },
  };
}

const iconClass = 'mt-[1px] h-[18px] w-[18px] shrink-0 text-gold';

export default async function EventPage({ params }: PageProps) {
  const event = await getPublishedEventBySlug(params.slug);
  if (!event) notFound();

  const url = eventPageUrl(event);
  const timeRange = formatTimeRange(event.start_at, event.end_at);
  const shareText = `${event.title} — ${formatLongDate(event.start_at)}, ${timeRange} • ${event.location_name}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(formatLocation(event))}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${url}`)}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    description: event.description ?? undefined,
    startDate: event.start_at,
    endDate: event.end_at,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    image: event.cover_image_url ? [event.cover_image_url] : undefined,
    location: {
      '@type': 'Place',
      name: event.location_name,
      address: { '@type': 'PostalAddress', streetAddress: event.location_address ?? undefined, addressLocality: event.city, addressCountry: 'CI' },
    },
    organizer: event.organizer ? { '@type': 'Organization', name: event.organizer.name } : undefined,
    url,
  };

  return (
    <main className="pb-12 md:pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <div className="md:px-8">
        <div className="relative h-[280px] overflow-hidden md:mx-auto md:mt-8 md:h-[380px] md:max-w-6xl md:rounded-[2rem] md:shadow-card">
          <Image
            src={event.cover_image_url || '/images/abidjan-pont.jpg'}
            alt={event.cover_image_url ? `Visuel de l'événement ${event.title}` : ''}
            fill
            priority
            sizes="(min-width: 1216px) 1152px, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-page md:hidden" />
          <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] md:px-6 md:pt-6">
            <Link
              href="/"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-navy shadow-soft backdrop-blur transition hover:bg-white"
              aria-label="Retour à l'agenda"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </Link>
            <ShareButton variant="icon" title={event.title} text={shareText} url={url} />
          </div>
        </div>
      </div>

      <div className="relative -mt-20 px-4 md:mx-auto md:-mt-28 md:max-w-6xl md:px-16">
        <article className="rounded-3xl bg-white p-5 shadow-card md:grid md:grid-cols-[minmax(0,1fr)_320px] md:gap-10 md:p-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div>
            {event.category && (
              <span className="mb-4 inline-flex rounded-full bg-cream px-3 py-1 text-[12px] font-semibold uppercase tracking-wide text-gold-700">
                {event.category}
              </span>
            )}
            <div className="flex gap-4">
              <DateBadge date={event.start_at} />
              <h1 className="min-w-0 flex-1 self-center text-[22px] font-bold leading-tight text-navy md:text-[32px]">{event.title}</h1>
            </div>

            <dl className="mt-5 space-y-3.5 text-[14px] leading-[1.45] text-[#374151] md:mt-7 md:text-[15px]">
              <div className="flex gap-3">
                <dt className="sr-only">Date</dt>
                <CalendarDays className={iconClass} aria-hidden="true" />
                <dd className="first-letter:uppercase">{formatLongDate(event.start_at)}</dd>
              </div>
              <div className="flex gap-3">
                <dt className="sr-only">Horaires</dt>
                <Clock className={iconClass} aria-hidden="true" />
                <dd>{timeRange} (heure d’Abidjan)</dd>
              </div>
              <div className="flex gap-3">
                <dt className="sr-only">Lieu</dt>
                <MapPin className={iconClass} aria-hidden="true" />
                <dd>
                  <span className="block font-medium text-ink">{event.location_name}</span>
                  {(event.location_address || event.city) && (
                    <span className="block">{[event.location_address, event.city].filter(Boolean).join(', ')}</span>
                  )}
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block font-medium text-gold-700 underline decoration-gold/40 underline-offset-4 hover:decoration-gold"
                  >
                    Voir sur la carte
                  </a>
                </dd>
              </div>
              {event.organizer && (
                <div className="flex gap-3">
                  <dt className="sr-only">Organisateur</dt>
                  <UsersRound className={iconClass} aria-hidden="true" />
                  <dd className="flex items-center gap-2">
                    {event.organizer.logo_url && (
                      <Image
                        src={event.organizer.logo_url}
                        alt=""
                        width={24}
                        height={24}
                        className="h-6 w-6 rounded-full border border-gray-100 object-cover"
                      />
                    )}
                    Organisé par {event.organizer.name}
                  </dd>
                </div>
              )}
            </dl>

            {event.description && (
              <div className="mt-5 rounded-2xl bg-cream p-4 md:mt-7 md:p-5">
                <h2 className="text-[13px] font-semibold uppercase tracking-wide text-gold-700">À propos</h2>
                <p className="mt-2 whitespace-pre-line text-[14px] leading-[1.6] text-ink md:text-[15px]">{event.description}</p>
              </div>
            )}
          </div>

          <div className="mt-5 md:mt-0 md:self-start md:rounded-3xl md:bg-page md:p-6">
            <p className="mb-4 hidden text-[13px] font-semibold uppercase tracking-wide text-gold-700 md:block">Participer</p>
            <EventActions event={event} />
            <div className="mt-6 border-t border-gray-100 pt-5">
              <ShareButton title={event.title} text={shareText} url={url} />
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex items-center justify-center gap-2 text-[14px] font-medium text-[#128C7E] hover:underline"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Partager directement sur WhatsApp
              </a>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
