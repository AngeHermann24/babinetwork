'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useToast } from '@/components/Toast';
import { Button } from '@/components/ui/Button';
import { Field, Textarea } from '@/components/ui/Field';
import { aproposSchema, type AproposFormValues } from '@/lib/validation';
import { saveApropos } from './actions';

export function ContentManager({ initialValues }: { initialValues: AproposFormValues }) {
  const toast = useToast();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<AproposFormValues>({ resolver: zodResolver(aproposSchema), defaultValues: initialValues });

  const onSubmit = async (values: AproposFormValues) => {
    const result = await saveApropos(values);
    if (!result.ok) {
      for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
        setError(field as keyof AproposFormValues, { message });
      }
      toast.error('Enregistrement impossible', result.error);
      return;
    }
    toast.success('Contenu enregistré', 'La page « À propos » a été mise à jour.');
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-3xl space-y-5 rounded-3xl bg-white p-5 shadow-card sm:p-6">
      <Field label="Introduction" error={errors.apropos_intro?.message} hint="Premier paragraphe de la page." required>
        {(props) => <Textarea {...props} rows={3} {...register('apropos_intro')} />}
      </Field>
      <Field
        label="Liste des événements relayés"
        error={errors.apropos_points?.message}
        hint="Une ligne par point — chaque ligne devient une puce de la liste."
        required
      >
        {(props) => <Textarea {...props} rows={8} {...register('apropos_points')} />}
      </Field>
      <Field label="Conclusion" error={errors.apropos_outro?.message} hint="Paragraphe de clôture de la page." required>
        {(props) => <Textarea {...props} rows={4} {...register('apropos_outro')} />}
      </Field>
      <div className="flex justify-end">
        <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
          Enregistrer
        </Button>
      </div>
    </form>
  );
}
