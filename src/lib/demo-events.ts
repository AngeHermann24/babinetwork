import 'server-only';
import type { PublicEvent } from '@/types';

/** Données de démonstration, utilisées uniquement en développement sans Supabase configuré. */
export function getDemoEvents(): PublicEvent[] {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const isoDay = today.getUTCDay() === 0 ? 7 : today.getUTCDay();
  const nextThursday = new Date(today.getTime() + (((4 - isoDay + 6) % 7) + 1) * 86_400_000);
  const at = (days: number, hours: number, minutes = 0) =>
    new Date(nextThursday.getTime() + days * 86_400_000 + (hours * 60 + minutes) * 60_000).toISOString();

  const colors = ['#1E3A6E', '#B78B1E', '#0E7C66', '#8A4FA3'];
  const organizer = (id: number, name: string) => ({
    id: `00000000-0000-4000-8000-00000000000${id}`,
    name,
    logo_url: null,
    color: colors[(id - 1) % colors.length],
  });

  return [
    {
      id: '00000000-0000-4000-8000-000000000101',
      title: 'Conférence Business & Innovation',
      slug: 'conference-business-innovation',
      description: 'Regards d’experts, retours d’expérience et networking.',
      start_at: at(0, 18),
      end_at: at(0, 21),
      location_name: 'Hôtel Sofitel Abidjan Cocody',
      location_address: 'Boulevard Hassan II, Cocody',
      city: 'Abidjan',
      registration_url: 'https://example.com/inscription/conference-business-innovation',
      cover_image_url: '/images/event-demo-carre.png',
      category: 'Conférence',
      organizer: organizer(1, 'la CGECI'),
    },
    {
      id: '00000000-0000-4000-8000-000000000102',
      title: 'Afterwork des Entrepreneurs',
      slug: 'afterwork-des-entrepreneurs',
      description: 'Une soirée conviviale pour rencontrer porteurs de projets, investisseurs et dirigeants de PME.',
      start_at: at(8, 18, 30),
      end_at: at(8, 21, 30),
      location_name: 'Pullman Abidjan Plateau',
      location_address: 'Avenue Abdoulaye Fadiga, Plateau',
      city: 'Abidjan',
      registration_url: 'https://example.com/inscription/afterwork-des-entrepreneurs',
      cover_image_url: null,
      category: 'Afterwork',
      organizer: organizer(2, 'Babi network'),
    },
    {
      id: '00000000-0000-4000-8000-000000000103',
      title: 'Petit-déjeuner Femmes Leaders',
      slug: 'petit-dejeuner-femmes-leaders',
      description: 'Témoignages inspirants et échanges entre femmes dirigeantes, entrepreneures et cadres.',
      start_at: at(15, 8),
      end_at: at(15, 10, 30),
      location_name: 'Radisson Blu Abidjan Airport',
      location_address: 'Route de l’Aéroport, Port-Bouët',
      city: 'Abidjan',
      registration_url: null,
      cover_image_url: null,
      category: 'Petit-déjeuner',
      organizer: organizer(3, 'le Réseau des Femmes Leaders'),
    },
    {
      id: '00000000-0000-4000-8000-000000000104',
      title: 'Forum Tech & Startups',
      slug: 'forum-tech-startups',
      description:
        'Pitchs, ateliers et rencontres avec l’écosystème tech ivoirien : startups, incubateurs et investisseurs.',
      start_at: at(23, 9),
      end_at: at(23, 17),
      location_name: 'Palais de la Culture',
      location_address: 'Boulevard de Marseille, Treichville',
      city: 'Abidjan',
      registration_url: 'https://example.com/inscription/forum-tech-startups',
      cover_image_url: '/images/event-demo-portrait.png',
      category: 'Forum',
      organizer: organizer(4, 'Ivoire Tech Hub'),
    },
  ];
}
