export type Role = 'admin' | 'editor' | 'member' | 'events' | 'organizers';
export type CalendarProvider = 'google' | 'apple' | 'outlook';

export interface Organizer {
  id: string;
  name: string;
  logo_url: string | null;
  color: string;
  created_at: string;
}

export interface EventRow {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  start_at: string;
  end_at: string;
  location_name: string;
  location_address: string | null;
  city: string;
  organizer_id: string | null;
  registration_url: string | null;
  cover_image_url: string | null;
  category: string | null;
  is_published: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface EventWithOrganizer extends EventRow {
  organizer: Pick<Organizer, 'id' | 'name' | 'logo_url' | 'color'> | null;
}

/** Données minimales nécessaires à l'affichage d'une carte et à l'ajout à l'agenda. */
export type PublicEvent = Pick<
  EventWithOrganizer,
  | 'id'
  | 'title'
  | 'slug'
  | 'description'
  | 'start_at'
  | 'end_at'
  | 'location_name'
  | 'location_address'
  | 'city'
  | 'registration_url'
  | 'cover_image_url'
  | 'category'
  | 'organizer'
>;

/** Fiche membre de l'annuaire (1:1 avec auth.users). */
export interface Member {
  id: string;
  full_name: string;
  role_title: string | null;
  company: string | null;
  bio: string | null;
  photo_url: string | null;
  linkedin_url: string | null;
  is_visible: boolean;
  is_blocked: boolean;
  created_at: string;
  updated_at: string;
}

/** Données publiques d'une fiche membre. */
export type PublicMember = Pick<
  Member,
  'id' | 'full_name' | 'role_title' | 'company' | 'bio' | 'photo_url' | 'linkedin_url'
>;

export interface EventClickStat {
  event_id: string;
  title: string;
  slug: string;
  start_at: string;
  calendar_count: number;
  registration_count: number;
  total: number;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  full_name: string | null;
  company: string | null;
  created_at: string;
}

export type ActionResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? object : { data: T }))
  | { ok: false; error: string; fieldErrors?: Record<string, string> };
