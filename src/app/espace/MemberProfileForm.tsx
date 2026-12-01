'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useToast } from '@/components/Toast';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/Field';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { Switch } from '@/components/ui/Switch';
import { MEMBER_BUCKET } from '@/lib/env';
import { memberProfileSchema, type MemberProfileValues } from '@/lib/validation';
import type { Member } from '@/types';
import { saveMemberProfile } from './actions';

const BIO_MAX_LENGTH = 600;

interface MemberProfileFormProps {
  userId: string;
  member: Member | null;
}

export function MemberProfileForm({ userId, member }: MemberProfileFormProps) {
  const toast = useToast();
  const router = useRouter();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<MemberProfileValues>({
    resolver: zodResolver(memberProfileSchema),
    defaultValues: {
      full_name: member?.full_name ?? '',
      role_title: member?.role_title ?? '',
      company: member?.company ?? '',
      bio: member?.bio ?? '',
      photo_url: member?.photo_url ?? '',
      linkedin_url: member?.linkedin_url ?? '',
      is_visible: member?.is_visible ?? true,
    },
  });

  const bioRemaining = BIO_MAX_LENGTH - (useWatch({ control, name: 'bio' }) ?? '').length;

  const onSubmit = async (values: MemberProfileValues) => {
    const result = await saveMemberProfile(values);
    if (!result.ok) {
      for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
        setError(field as keyof MemberProfileValues, { message });
      }
      toast.error('Enregistrement impossible', result.error);
      return;
    }
    toast.success('Votre fiche est enregistrée');
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <Controller
        control={control}
        name="photo_url"
        render={({ field, fieldState }) => (
          <ImageUpload
            label="Photo de profil"
            folder={userId}
            bucket={MEMBER_BUCKET}
            variant="logo"
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
            hint="Carré conseillé (400 × 400). 5 Mo max."
          />
        )}
      />
      <Field label="Nom complet" error={errors.full_name?.message} required>
        {(props) => <Input {...props} autoComplete="name" {...register('full_name')} />}
      </Field>
      <Field label="Métier / poste" error={errors.role_title?.message} hint="Ex. : Fondatrice, Consultant, Développeur…">
        {(props) => <Input {...props} {...register('role_title')} />}
      </Field>
      <Field label="Entreprise" error={errors.company?.message}>
        {(props) => <Input {...props} autoComplete="organization" {...register('company')} />}
      </Field>
      <Field
        label="Présentation"
        error={errors.bio?.message}
        hint={
          <span className="flex items-baseline justify-between gap-3">
            <span>Quelques phrases sur votre parcours et ce que vous recherchez.</span>
            <span
              className={`shrink-0 tabular-nums ${bioRemaining <= 60 ? 'font-medium text-amber-600' : ''}`}
              aria-live="polite"
            >
              {bioRemaining} caractère{bioRemaining === 1 ? '' : 's'} restant{bioRemaining === 1 ? '' : 's'}
            </span>
          </span>
        }
      >
        {(props) => <Textarea {...props} maxLength={BIO_MAX_LENGTH} {...register('bio')} />}
      </Field>
      <Field
        label="Profil LinkedIn"
        error={errors.linkedin_url?.message}
        hint="Collez l’adresse complète de votre profil (https://www.linkedin.com/in/…)."
      >
        {(props) => <Input {...props} type="url" inputMode="url" placeholder="https://www.linkedin.com/in/…" {...register('linkedin_url')} />}
      </Field>
      <Controller
        control={control}
        name="is_visible"
        render={({ field }) => (
          <Switch
            checked={field.value}
            onChange={field.onChange}
            label="Afficher ma fiche dans l’annuaire"
            description="Votre fiche est visible publiquement sur la page Membres."
          />
        )}
      />
      <Button type="submit" loading={isSubmitting} className="w-full sm:w-auto">
        Enregistrer ma fiche
      </Button>
    </form>
  );
}
