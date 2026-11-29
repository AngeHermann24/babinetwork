import type { Metadata } from 'next';
import Link from 'next/link';
import { LoginForm } from '@/app/admin/login/LoginForm';
import { AuthCard } from '@/components/admin/AuthCard';
import { hasSupabaseEnv } from '@/lib/env';

export const metadata: Metadata = { title: 'Connexion membre' };

export default function MemberLoginPage() {
  return (
    <AuthCard title="Connexion" description="Accédez à votre espace membre pour gérer votre fiche dans l’annuaire.">
      {!hasSupabaseEnv() && (
        <p className="mb-4 rounded-xl bg-amber-50 p-3 text-[13px] text-amber-800" role="alert">
          Supabase n’est pas configuré : renseignez NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY (voir README).
        </p>
      )}
      <LoginForm next="/espace" social />
      <p className="mt-6 text-center text-[13px] text-ink-muted">
        Pas encore de compte ?{' '}
        <Link href="/inscription" className="font-semibold text-navy underline decoration-gold/60 underline-offset-4">
          Rejoignez l’annuaire
        </Link>
      </p>
    </AuthCard>
  );
}
