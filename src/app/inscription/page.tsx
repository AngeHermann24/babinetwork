import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthCard } from '@/components/admin/AuthCard';
import { hasSupabaseEnv } from '@/lib/env';
import { SignupForm } from './SignupForm';

export const metadata: Metadata = { title: 'Rejoindre l’annuaire' };

export default function SignupPage() {
  return (
    <AuthCard title="Rejoindre l’annuaire" description="Créez votre compte puis complétez votre fiche membre : photo, métier, présentation et LinkedIn.">
      {!hasSupabaseEnv() && (
        <p className="mb-4 rounded-xl bg-amber-50 p-3 text-[13px] text-amber-800" role="alert">
          Supabase n’est pas configuré : renseignez NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY (voir README).
        </p>
      )}
      <SignupForm social />
      <p className="mt-6 text-center text-[13px] text-ink-muted">
        Déjà inscrit ?{' '}
        <Link href="/connexion" className="font-semibold text-navy underline decoration-gold/60 underline-offset-4">
          Connectez-vous
        </Link>
      </p>
    </AuthCard>
  );
}
