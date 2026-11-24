import type { Metadata } from 'next';
import { AuthCard } from '@/components/admin/AuthCard';
import { SetPasswordForm } from './SetPasswordForm';

export const metadata: Metadata = { title: 'Définir mon mot de passe' };

export default function SetPasswordPage() {
  return (
    <AuthCard title="Bienvenue !" description="Choisissez votre mot de passe pour accéder au back-office.">
      <SetPasswordForm />
    </AuthCard>
  );
}
