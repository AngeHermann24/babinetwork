import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Confidentialité',
  description: 'Comment Babi network collecte, utilise et protège vos données personnelles.',
};

const SECTION_TITLE = 'mt-8 text-[18px] font-bold text-navy';
const PARAGRAPH = 'mt-2 text-[14px] leading-relaxed text-ink-muted';
const LIST = 'mt-2 list-disc space-y-1 pl-5 text-[14px] leading-relaxed text-ink-muted marker:text-gold';

export default function PrivacyPage() {
  return (
    <main className="px-4 pb-10 pt-8 md:mx-auto md:max-w-3xl md:px-8 md:pb-16 md:pt-14">
      <div className="text-center">
        <h1 className="text-[27px] font-bold leading-tight tracking-[-0.01em] text-navy md:text-[42px]">
          Confidentialité
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-[15px] text-ink-muted md:text-[17px]">
          Comment nous collectons, utilisons et protégeons vos données personnelles.
        </p>
      </div>

      <div className="mt-6 rounded-3xl bg-white px-6 py-8 shadow-card md:mt-8">
        <h2 id="donnees-personnelles" className="text-[18px] font-bold text-navy">
          Données personnelles collectées
        </h2>
        <p className={PARAGRAPH}>Nous collectons uniquement les informations nécessaires au fonctionnement du site :</p>
        <ul className={LIST}>
          <li>
            <strong className="font-semibold text-ink">Compte membre</strong> — nom complet et adresse e-mail (ou
            identité fournie par Google / Facebook lors d’une connexion sociale).
          </li>
          <li>
            <strong className="font-semibold text-ink">Fiche annuaire</strong> — photo, métier, entreprise,
            présentation et lien LinkedIn, renseignés volontairement dans votre espace.
          </li>
          <li>
            <strong className="font-semibold text-ink">Liste de diffusion</strong> — nom, entreprise (facultatif) et
            adresse e-mail.
          </li>
          <li>
            <strong className="font-semibold text-ink">Statistiques anonymes</strong> — clics sur les événements et
            les liens d’inscription, sans identification personnelle.
          </li>
        </ul>

        <h2 className={SECTION_TITLE}>Utilisation des données</h2>
        <ul className={LIST}>
          <li>Afficher votre fiche dans l’annuaire public (uniquement si vous l’avez activée).</li>
          <li>Vous envoyer les actualités et événements de la communauté par e-mail.</li>
          <li>Assurer le bon fonctionnement du site et lutter contre les abus.</li>
        </ul>
        <p className={PARAGRAPH}>
          Vos données ne sont ni vendues ni partagées avec des tiers à des fins commerciales.
        </p>

        <h2 className={SECTION_TITLE}>Conservation et sécurité</h2>
        <p className={PARAGRAPH}>
          Les données sont hébergées par Supabase avec un accès restreint à l’équipe Babi network. Elles sont
          conservées tant que votre compte ou votre inscription à la liste de diffusion est actif.
        </p>

        <h2 className={SECTION_TITLE}>Vos droits</h2>
        <ul className={LIST}>
          <li>
            <strong className="font-semibold text-ink">Modification</strong> — mettez à jour votre fiche à tout
            moment dans <Link href="/espace" className="font-semibold text-navy underline decoration-gold/60 underline-offset-4">votre espace</Link>.
          </li>
          <li>
            <strong className="font-semibold text-ink">Visibilité</strong> — masquez votre fiche de l’annuaire d’un
            simple interrupteur, sans supprimer votre compte.
          </li>
          <li>
            <strong className="font-semibold text-ink">Suppression</strong> — demandez la suppression de votre
            compte, de votre fiche ou de votre inscription à la liste de diffusion en écrivant à{' '}
            <a
              href="mailto:contact@babi-network.com"
              className="font-semibold text-navy underline decoration-gold/60 underline-offset-4"
            >
              contact@babi-network.com
            </a>
            .
          </li>
        </ul>

        <h2 className={SECTION_TITLE}>Cookies</h2>
        <p className={PARAGRAPH}>
          Le site n’utilise que les cookies techniques nécessaires à votre session de connexion. Aucun cookie
          publicitaire ou de suivi tiers n’est déposé.
        </p>

        <h2 className={SECTION_TITLE}>Contact</h2>
        <p className={PARAGRAPH}>
          Pour toute question sur vos données :{' '}
          <a
            href="mailto:contact@babi-network.com"
            className="font-semibold text-navy underline decoration-gold/60 underline-offset-4"
          >
            contact@babi-network.com
          </a>{' '}
          — Abidjan, Côte d’Ivoire.
        </p>
      </div>
    </main>
  );
}
