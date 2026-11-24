import type { Metadata } from 'next';
import Link from 'next/link';
import { EmptyState } from '@/components/EmptyState';
import { MemberCard } from '@/components/MemberCard';
import { getPublicMembers } from '@/lib/members';

export const metadata: Metadata = {
  title: 'Annuaire des membres',
  description: 'Découvrez les membres de la communauté Babi network à Abidjan : entrepreneurs, dirigeants, indépendants.',
};

// ISR : régénération périodique + revalidation après chaque modification de profil.
export const revalidate = 300;

export default async function MembersPage() {
  const members = await getPublicMembers();

  return (
    <main className="px-4 pb-10 pt-8 md:mx-auto md:max-w-6xl md:px-8 md:pb-16 md:pt-14">
      <div className="text-center">
        <h1 className="text-[27px] font-bold leading-tight tracking-[-0.01em] text-navy md:text-[42px]">
          L’annuaire des membres
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-[15px] text-ink-muted md:text-[17px]">
          {members.length > 0
            ? `${members.length} membre${members.length > 1 ? 's' : ''} de la communauté networking d’Abidjan`
            : 'La communauté networking d’Abidjan'}
        </p>
      </div>

      {members.length > 0 ? (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 md:mt-12 lg:grid-cols-3" aria-label="Membres">
          {members.map((member) => (
            <li key={member.id} className="flex">
              <MemberCard member={member} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8">
          <EmptyState
            title="Aucun membre pour le moment"
            description="Soyez le premier à rejoindre l’annuaire de la communauté."
          />
        </div>
      )}

      <div className="mt-10 rounded-3xl bg-cream px-6 py-8 text-center md:mt-14">
        <h2 className="text-[19px] font-bold text-navy">Vous aussi, rejoignez l’annuaire</h2>
        <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-ink-muted">
          Créez votre fiche membre en quelques minutes : photo, métier, présentation et lien LinkedIn.
        </p>
        <div className="mt-5 flex flex-col items-center gap-3">
          <Link
            href="/inscription"
            className="inline-flex h-12 items-center justify-center rounded-full bg-gold-gradient px-8 text-[15px] font-semibold text-white shadow-gold transition hover:brightness-105 active:scale-[0.98]"
          >
            Créer ma fiche membre
          </Link>
          <p className="text-[13px] text-ink-muted">
            Déjà inscrit ?{' '}
            <Link href="/connexion" className="font-semibold text-navy underline decoration-gold/60 underline-offset-4">
              Connectez-vous
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
