import 'server-only';
import type { PublicMember } from '@/types';

/** Données de démonstration, utilisées uniquement en développement sans Supabase configuré. */
export function getDemoMembers(): PublicMember[] {
  return [
    {
      id: '00000000-0000-4000-8000-000000000201',
      full_name: 'Aya Kouassi',
      role_title: 'Fondatrice',
      company: 'Studio Nouchi',
      bio: 'Entrepreneure et designer, j’aide les marques ivoiriennes à raconter leur histoire.',
      photo_url: null,
      linkedin_url: 'https://www.linkedin.com/in/example',
    },
    {
      id: '00000000-0000-4000-8000-000000000202',
      full_name: 'Jean-Marc N’Guessan',
      role_title: 'Directeur commercial',
      company: 'Ivoire Logistique',
      bio: 'Passionné par le développement du tissu économique local et les rencontres qui font avancer les projets.',
      photo_url: null,
      linkedin_url: 'https://www.linkedin.com/in/example',
    },
    {
      id: '00000000-0000-4000-8000-000000000203',
      full_name: 'Fatou Diabaté',
      role_title: 'Consultante en stratégie',
      company: null,
      bio: 'Dix ans d’expérience en conseil, spécialisée sur l’accompagnement des PME en croissance.',
      photo_url: null,
      linkedin_url: 'https://www.linkedin.com/in/example',
    },
    {
      id: '00000000-0000-4000-8000-000000000204',
      full_name: 'Koffi Assamoi',
      role_title: 'Développeur full-stack',
      company: 'Babi Tech',
      bio: 'Je construis des produits numériques pour les startups d’Abidjan et j’adore échanger sur la tech.',
      photo_url: null,
      linkedin_url: 'https://www.linkedin.com/in/example',
    },
    {
      id: '00000000-0000-4000-8000-000000000205',
      full_name: 'Mariam Touré',
      role_title: 'Responsable communication',
      company: 'Abidjan Events',
      bio: null,
      photo_url: null,
      linkedin_url: null,
    },
    {
      id: '00000000-0000-4000-8000-000000000206',
      full_name: 'Yao N’Dri',
      role_title: 'Investisseur',
      company: 'Lagune Capital',
      bio: 'À la recherche de beaux projets et de belles rencontres.',
      photo_url: null,
      linkedin_url: 'https://www.linkedin.com/in/example',
    },
  ];
}
