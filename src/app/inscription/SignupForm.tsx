'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Eye, EyeOff, UserRoundPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { OAuthButtons } from '@/components/OAuthButtons';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Field';
import { createClient } from '@/lib/supabase/client';
import { signupSchema, type SignupValues } from '@/lib/validation';

const translateSignupError = (message: string) => {
  if (/already|registered|exists/i.test(message)) return 'Un compte existe déjà avec cette adresse e-mail.';
  if (/rate limit|too many/i.test(message)) return 'Trop de tentatives. Patientez quelques minutes.';
  if (/password/i.test(message)) return 'Mot de passe trop faible : utilisez au moins 8 caractères.';
  return 'Inscription impossible pour le moment. Réessayez.';
};

export function SignupForm({ social = false }: { social?: boolean }) {
  const router = useRouter();
  const [formError, setFormError] = useState<string>();
  const [done, setDone] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { full_name: '', email: '', password: '', confirm: '' },
  });

  const onSubmit = async (values: SignupValues) => {
    setFormError(undefined);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: { data: { full_name: values.full_name } },
    });
    if (error) {
      setFormError(translateSignupError(error.message));
      return;
    }
    if (!data.session) {
      // Confirmation par e-mail activée côté Supabase
      setDone(true);
      return;
    }
    router.replace('/espace');
    router.refresh();
  };

  if (done) {
    return (
      <div className="text-center" role="status">
        <CheckCircle2 className="mx-auto h-12 w-12 text-gold" aria-hidden="true" />
        <p className="mt-4 text-[15px] font-semibold text-navy">Vérifiez votre boîte de réception</p>
        <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">
          Un e-mail de confirmation vient de vous être envoyé. Cliquez sur le lien pour activer votre compte.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {formError && (
        <p className="rounded-xl bg-red-50 p-3 text-[13px] font-medium text-red-700" role="alert">
          {formError}
        </p>
      )}
      <Field label="Nom complet" error={errors.full_name?.message} required>
        {(props) => <Input {...props} autoComplete="name" placeholder="Aya Kouassi" {...register('full_name')} />}
      </Field>
      <Field label="Adresse e-mail" error={errors.email?.message} required>
        {(props) => <Input {...props} type="email" autoComplete="email" placeholder="vous@exemple.com" {...register('email')} />}
      </Field>
      <Field label="Mot de passe" error={errors.password?.message} hint="8 caractères minimum" required>
        {(props) => (
          <div className="relative">
            <Input
              {...props}
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              className="pr-12"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
              aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        )}
      </Field>
      <Field label="Confirmer le mot de passe" error={errors.confirm?.message} required>
        {(props) => (
          <Input {...props} type="password" autoComplete="new-password" {...register('confirm')} />
        )}
      </Field>
      <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
        {!isSubmitting && <UserRoundPlus className="h-5 w-5" aria-hidden="true" />}
        Créer mon compte
      </Button>
      {social && <OAuthButtons next="/espace" onError={setFormError} />}
    </form>
  );
}
