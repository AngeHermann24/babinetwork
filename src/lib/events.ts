import 'server-only';
import { getDemoEvents } from '@/lib/demo-events';
import { getPrisma, toIsoRow } from '@/lib/prisma';
import type { EventRow, PublicEvent } from '@/types';

const publicEventSelect = {
  id: true,
  title: true,
  slug: true,
  description: true,
  start_at: true,
  end_at: true,
  location_name: true,
  location_address: true,
  city: true,
  registration_url: true,
  cover_image_url: true,
  category: true,
  organizer: { select: { id: true, name: true, logo_url: true, color: true } },
} as const;

/** Sans base configurée (DATABASE_URL absent) : données de démo (dev et déploiements de démonstration). */
const fallbackEvents = () => getDemoEvents();

/** Événements publiés et non terminés, triés par date de début croissante. */
export async function getUpcomingEvents(): Promise<PublicEvent[]> {
  const prisma = getPrisma();
  if (!prisma) return fallbackEvents();

  const rows = await prisma.event.findMany({
    select: publicEventSelect,
    where: { is_published: true, end_at: { gte: new Date() } },
    orderBy: { start_at: 'asc' },
  });
  return rows.map((row) => toIsoRow(row) as unknown as PublicEvent);
}

export async function getPublishedEventBySlug(slug: string): Promise<PublicEvent | null> {
  const prisma = getPrisma();
  if (!prisma) return fallbackEvents().find((e) => e.slug === slug) ?? null;

  const row = await prisma.event.findFirst({
    select: publicEventSelect,
    where: { is_published: true, slug },
  });
  return row ? (toIsoRow(row) as unknown as PublicEvent) : null;
}

export async function getPublishedEventById(id: string): Promise<PublicEvent | null> {
  const prisma = getPrisma();
  if (!prisma) return fallbackEvents().find((e) => e.id === id) ?? null;

  const row = await prisma.event
    .findFirst({ select: publicEventSelect, where: { is_published: true, id } })
    .catch(() => null);
  return row ? (toIsoRow(row) as unknown as PublicEvent) : null;
}

export async function getPublishedSlugs(): Promise<Array<{ slug: string; updated_at: string }>> {
  const prisma = getPrisma();
  if (!prisma) return [];

  const rows = await prisma.event.findMany({
    select: { slug: true, updated_at: true },
    where: { is_published: true },
    orderBy: { start_at: 'desc' },
  });
  return rows.map(({ slug, updated_at }) => ({ slug, updated_at: updated_at.toISOString() }));
}

/** Toutes les lignes événement côté back-office (ordre : plus récent d'abord). */
export function mapEventRow(row: EventRow): EventRow {
  return toIsoRow(row);
}
