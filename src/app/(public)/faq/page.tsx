import type { Metadata } from 'next';
import { ChevronDown } from 'lucide-react';

export const metadata: Metadata = {
  title: 'FAQ',
  description: 'Questions fréquentes sur Babi network : agenda, fiche membre, annuaire et participation.',
};

const FAQ_ITEMS = [
  {
    question: 'Qu’est-ce que Babi network ?',
    answer:
      'Babi network est une communauté dédiée au networking à Abidjan. Elle centralise et relaie les événements professionnels — cocktails, afterworks, salons, formations — pour faciliter les connexions et le développement de votre réseau.',
  },
  {
    question: 'Comment consulter les prochains événements ?',
    answer:
      'L’agenda de la page d’accueil liste tous les événements à venir. Vous pouvez alterner entre la vue « Liste » et la vue « Calendrier » mensuelle, puis cliquer sur un événement pour voir sa fiche détaillée.',
  },
  {
    question: 'Comment ajouter un événement à mon agenda personnel ?',
    answer:
      'Sur chaque événement, le bouton « Ajouter à mon agenda » permet de l’enregistrer dans votre application de calendrier (Google Agenda, Apple, Outlook ou fichier .ics).',
  },
  {
    question: 'Comment créer ma fiche membre ?',
    answer:
      'Cliquez sur « Créer ma fiche » ou « Devenez membre », puis créez votre compte (e-mail et mot de passe, Google ou Facebook). Complétez ensuite votre fiche dans « Mon espace » : photo, métier, entreprise, présentation et lien LinkedIn.',
  },
  {
    question: 'Comment apparaître dans l’annuaire des membres ?',
    answer:
      'Une fois votre fiche complétée dans « Mon espace », activez l’option « Afficher dans l’annuaire ». Votre fiche devient alors visible publiquement sur la page Annuaire. Vous pouvez la masquer à tout moment.',
  },
  {
    question: 'L’inscription et l’annuaire sont-ils gratuits ?',
    answer:
      'Oui, la création de compte, la fiche membre et l’inscription à la liste de diffusion sont entièrement gratuites.',
  },
  {
    question: 'Comment proposer un événement à relayer ?',
    answer:
      'Écrivez-nous via le groupe WhatsApp « Nous rejoindre » ou par e-mail à contact@babi-network.com en précisant le titre, la date, le lieu et le lien officiel de l’événement.',
  },
];

export default function FaqPage() {
  return (
    <main className="px-4 pb-10 pt-8 md:mx-auto md:max-w-3xl md:px-8 md:pb-16 md:pt-14">
      <div className="text-center">
        <h1 className="text-[27px] font-bold leading-tight tracking-[-0.01em] text-navy md:text-[42px]">FAQ</h1>
        <p className="mx-auto mt-2 max-w-xl text-[15px] text-ink-muted md:text-[17px]">
          Les questions les plus fréquentes sur la communauté et le site.
        </p>
      </div>

      <div className="mt-6 space-y-3 md:mt-8">
        {FAQ_ITEMS.map(({ question, answer }) => (
          <details key={question} className="group rounded-2xl bg-white px-5 py-4 shadow-card">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-semibold text-navy [&::-webkit-details-marker]:hidden">
              {question}
              <ChevronDown
                className="h-5 w-5 shrink-0 text-gold transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="mt-3 text-[14px] leading-relaxed text-ink-muted">{answer}</p>
          </details>
        ))}
      </div>
    </main>
  );
}
