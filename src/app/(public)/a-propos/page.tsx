import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'À propos',
  description:
    'Babi network est une communauté dédiée au networking, aux rencontres professionnelles et au partage d’opportunités à Abidjan.',
};

const PRESENTATION_POINTS = [
  'Cocktails & événements des chambres de commerce',
  'Associations professionnelles et réseaux business',
  'Rencontres entrepreneuriales & afterworks',
  'Salons & conférences',
  'Formations utiles au networking et au développement des entreprises',
  'Événements de sociabilisation et communautés d’expatriés ou d’accueil',
];

export default function AboutPage() {
  return (
    <main className="px-4 pb-10 pt-8 md:mx-auto md:max-w-3xl md:px-8 md:pb-16 md:pt-14">
      <div className="text-center">
        <h1 className="text-[27px] font-bold leading-tight tracking-[-0.01em] text-navy md:text-[42px]">
          À propos
        </h1>
      </div>

      <div className="mt-6 rounded-3xl bg-cream px-6 py-8 md:mt-8">
        <p className="text-[15px] leading-relaxed text-ink">
          Babi network est une communauté dédiée au networking, aux rencontres professionnelles et au partage
          d’opportunités à Abidjan 🇨🇮
        </p>
        <p className="mt-4 text-[15px] leading-relaxed text-ink-muted">
          Le groupe centralise et relaie les événements à venir susceptibles de favoriser les échanges, les connexions
          et le développement de votre réseau :
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px] leading-relaxed text-ink marker:text-gold">
          {PRESENTATION_POINTS.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <p className="mt-4 text-[15px] leading-relaxed text-ink-muted">
          L’objectif de Babi network est simple : faciliter les connexions, encourager les échanges et permettre à
          chacun de développer son réseau dans une dynamique bienveillante, professionnelle et ouverte.
        </p>
      </div>
    </main>
  );
}
