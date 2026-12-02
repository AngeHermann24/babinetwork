/** Clés et textes par défaut des contenus éditables (fallback si la base est vide). */
export const HOME_KEYS = ['home_eyebrow', 'home_title', 'home_title_accent', 'home_description'] as const;
export const APROPOS_KEYS = ['apropos_intro', 'apropos_points', 'apropos_outro'] as const;
export const FOOTER_KEYS = ['footer_description'] as const;
export const CONTENT_KEYS = [...HOME_KEYS, ...APROPOS_KEYS, ...FOOTER_KEYS] as const;

export type ContentKey = (typeof CONTENT_KEYS)[number];

export const CONTENT_DEFAULTS: Record<ContentKey, string> = {
  home_eyebrow: 'Communauté d’affaires • Abidjan • Côte d’Ivoire',
  home_title: 'Le réseau qui transforme les rencontres en opportunités à Abidjan.',
  home_title_accent: 'rencontres',
  home_description:
    'Babi network fédère les professionnels d’Abidjan : afterworks, conférences, cocktails et rencontres entrepreneuriales réunis en un seul agenda — pour connecter, échanger et développer votre réseau dans une dynamique bienveillante et ouverte.',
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
  footer_description:
    'La communauté dédiée au networking, aux rencontres professionnelles et au partage d’opportunités à Abidjan.',
};

/** Valeur d'une clé : contenu en base si renseigné, sinon texte par défaut. */
export function contentText(
  stored: Record<string, string>,
  key: ContentKey,
): string {
  const value = stored[key]?.trim();
  return value ? stored[key] : CONTENT_DEFAULTS[key];
}
