import 'server-only';
import { getPrisma } from '@/lib/prisma';

/** Clés et textes par défaut de la page « À propos » (fallback si la base est vide). */
export const APROPOS_KEYS = ['apropos_intro', 'apropos_points', 'apropos_outro'] as const;

export const APROPOS_DEFAULTS: Record<(typeof APROPOS_KEYS)[number], string> = {
  apropos_intro:
    'Babi network est une communauté dédiée au networking, aux rencontres professionnelles et au partage d’opportunités à Abidjan 🇨🇮',
  apropos_points: [
    'Cocktails & événements des chambres de commerce',
    'Associations professionnelles et réseaux business',
    'Rencontres entrepreneuriales & afterworks',
    'Salons & conférences',
    'Formations utiles au networking et au développement des entreprises',
    'Événements de sociabilisation et communautés d’expatriés ou d’accueil',
  ].join('\n'),
  apropos_outro:
    'L’objectif de Babi network est simple : faciliter les connexions, encourager les échanges et permettre à chacun de développer son réseau dans une dynamique bienveillante, professionnelle et ouverte.',
};

/** Lit les contenus éditables en base ; retourne {} si la base est indisponible. */
export async function getSiteContent(keys: readonly string[]): Promise<Record<string, string>> {
  const prisma = getPrisma();
  if (!prisma) return {};
  const rows = await prisma.siteContent.findMany({ where: { key: { in: [...keys] } } }).catch(() => []);
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}
