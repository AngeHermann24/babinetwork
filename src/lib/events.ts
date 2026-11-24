import 'server-only';
import { getDemoEvents } from '@/lib/demo-events';
import { createPublicClient } from '@/lib/supabase/public';
import type { PublicEvent } from '@/types';

export const PUBLIC_EVENT_COLUMNS =
  'id, title, slug, description, start_at, end_at, location_name, location_address, city, registration_url, cover_image_url, category, organizer:organizers(id, name, logo_url)';

/** Sans Supabase configuré : données de démo en développement, rien en production. */
const fallbackEvents = () => (process.env.NODE_ENV === 'development' ? getDemoEvents() : []);

/** Événements publiés et non terminés, triés par date de début croissante. */
export async function getUpcomingEvents(): Promise<PublicEvent[]> {
  const supabase = createPublicClient();
  if (!supabase) return fallbackEvents();

  const { data, error } = await supabase
    .from('events')
    .select(PUBLIC_EVENT_COLUMNS)
    .eq('is_published', true)
    .gte('end_at', new Date().toISOString())
    .order('start_at', { ascending: true });

  if (error) throw new Error(`Impossible de charger les événements : ${error.message}`);
  return (data ?? []) as unknown as PublicEvent[];
}

export async function getPublishedEventBySlug(slug: string): Promise<PublicEvent | null> {
  const supabase = createPublicClient();
  if (!supabase) return fallbackEvents().find((e) => e.slug === slug) ?? null;

  const { data, error } = await supabase
    .from('events')
    .select(PUBLIC_EVENT_COLUMNS)
    .eq('is_published', true)
    .eq('slug', slug)
    .maybeSingle();

  if (error) throw new Error(`Impossible de charger l'événement : ${error.message}`);
  return data as unknown as PublicEvent | null;
}

export async function getPublishedEventById(id: string): Promise<PublicEvent | null> {
  const supabase = createPublicClient();
  if (!supabase) return fallbackEvents().find((e) => e.id === id) ?? null;

  const { data, error } = await supabase
    .from('events')
    .select(PUBLIC_EVENT_COLUMNS)
    .eq('is_published', true)
    .eq('id', id)
    .maybeSingle();

  if (error) return null;
  return data as unknown as PublicEvent | null;
}

export async function getPublishedSlugs(): Promise<Array<{ slug: string; updated_at: string }>> {
  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from('events')
    .select('slug, updated_at')
    .eq('is_published', true)
    .order('start_at', { ascending: false });

  return data ?? [];
}
