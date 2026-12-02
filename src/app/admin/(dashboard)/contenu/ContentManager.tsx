'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useToast } from '@/components/Toast';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/Field';
import { contentSchema, type ContentFormValues } from '@/lib/validation';
import { saveSiteContent } from './actions';

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="border-b border-gold/15 pb-2 text-[15px] font-bold text-navy">{children}</h2>;
}

export function ContentManager({ initialValues }: { initialValues: ContentFormValues }) {
  const toast = useToast();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ContentFormValues>({ resolver: zodResolver(contentSchema), defaultValues: initialValues });

  const onSubmit = async (values: ContentFormValues) => {
    const result = await saveSiteContent(values);
    if (!result.ok) {
      for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
        setError(field as keyof ContentFormValues, { message });
      }
      toast.error('Enregistrement impossible', result.error);
      return;
    }
    toast.success('Contenu enregistré', 'Les textes du site ont été mis à jour.');
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-3xl space-y-6 rounded-3xl bg-white p-5 shadow-card sm:p-6">
      <div className="space-y-5">
        <SectionTitle>Page d’accueil</SectionTitle>
        <Field label="Sur-titre" error={errors.home_eyebrow?.message} hint="Petite ligne dorée au-dessus du titre." required>
          {(props) => <Input {...props} {...register('home_eyebrow')} />}
        </Field>
        <Field label="Titre principal" error={errors.home_title?.message} required>
          {(props) => <Textarea {...props} rows={2} className="min-h-0" {...register('home_title')} />}
        </Field>
        <Field
          label="Mot en doré"
          error={errors.home_title_accent?.message}
          hint="Mot ou groupe de mots du titre affiché en doré — la fin du titre est ensuite grisée. Laissez vide pour un titre tout blanc."
        >
          {(props) => <Input {...props} placeholder="rencontres" {...register('home_title_accent')} />}
        </Field>
        <Field label="Description" error={errors.home_description?.message} hint="Paragraphe sous le titre." required>
          {(props) => <Textarea {...props} rows={3} {...register('home_description')} />}
        </Field>
      </div>

      <div className="space-y-5">
        <SectionTitle>Page « À propos »</SectionTitle>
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
      </div>

      <div className="space-y-5">
        <SectionTitle>Pied de page</SectionTitle>
        <Field
          label="Texte de présentation"
          error={errors.footer_description?.message}
          hint="Phrase affichée sous le logo, en bas de toutes les pages."
          required
        >
          {(props) => <Textarea {...props} rows={2} className="min-h-0" {...register('footer_description')} />}
        </Field>
      </div>

      <div className="flex justify-end">
        <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
          Enregistrer
        </Button>
      </div>
    </form>
  );
}
