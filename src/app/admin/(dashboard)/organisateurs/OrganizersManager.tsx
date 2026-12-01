'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, Pencil, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { EmptyState } from '@/components/EmptyState';
import { useToast } from '@/components/Toast';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Field, Input } from '@/components/ui/Field';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { Modal } from '@/components/ui/Modal';
import { organizerSchema, type OrganizerFormValues } from '@/lib/validation';
import type { Organizer } from '@/types';
import { deleteOrganizer, saveOrganizer } from './actions';

type OrganizerWithCount = Organizer & { eventCount: number };

/** Palette proposée pour distinguer les événements dans le calendrier. */
const ORGANIZER_COLORS = ['#1E3A6E', '#B8860B', '#0F766E', '#7C3AED', '#BE185D', '#C2410C'];

function OrganizerForm({ organizer, onDone }: { organizer: Organizer | null; onDone: () => void }) {
  const toast = useToast();
  const router = useRouter();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<OrganizerFormValues>({
    resolver: zodResolver(organizerSchema),
    defaultValues: { name: organizer?.name ?? '', logo_url: organizer?.logo_url ?? '', color: organizer?.color ?? '#1E3A6E' },
  });

  const onSubmit = async (values: OrganizerFormValues) => {
    const result = await saveOrganizer(organizer?.id ?? null, values);
    if (!result.ok) {
      for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
        setError(field as keyof OrganizerFormValues, { message });
      }
      toast.error('Enregistrement impossible', result.error);
      return;
    }
    toast.success(organizer ? 'Organisateur mis à jour' : 'Organisateur créé');
    onDone();
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <Field label="Nom" error={errors.name?.message} hint="Tel qu’affiché après « Organisé par » (ex. : la CGECI)." required>
        {(props) => <Input {...props} autoFocus {...register('name')} />}
      </Field>
      <Controller
        control={control}
        name="color"
        render={({ field, fieldState }) => (
          <Field label="Couleur" error={fieldState.error?.message} hint="Couleur de l’organisateur dans le calendrier de l’agenda." required>
            {(props) => (
              <div className="flex items-center gap-3">
                <input
                  {...props}
                  type="color"
                  value={field.value}
                  onChange={field.onChange}
                  className="h-11 w-16 cursor-pointer rounded-xl border border-gray-300 bg-white p-1"
                />
                <span className="text-[13px] font-medium uppercase text-ink-muted">{field.value}</span>
                <div className="flex gap-1.5">
                  {ORGANIZER_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => field.onChange(color)}
                      aria-label={`Choisir la couleur ${color}`}
                      className="h-7 w-7 rounded-full border border-black/10 transition hover:scale-110"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            )}
          </Field>
        )}
      />
      <Controller
        control={control}
        name="logo_url"
        render={({ field, fieldState }) => (
          <ImageUpload
            label="Logo"
            folder="organizers"
            variant="logo"
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
            hint="Carré conseillé (400 × 400). 5 Mo max."
          />
        )}
      />
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onDone} disabled={isSubmitting}>
          Annuler
        </Button>
        <Button type="submit" loading={isSubmitting}>
          Enregistrer
        </Button>
      </div>
    </form>
  );
}

export function OrganizersManager({ organizers }: { organizers: OrganizerWithCount[] }) {
  const router = useRouter();
  const toast = useToast();
  const [editing, setEditing] = useState<Organizer | null | undefined>(undefined);
  const [toDelete, setToDelete] = useState<OrganizerWithCount | null>(null);
  const [isDeleting, startTransition] = useTransition();

  const confirmDelete = () => {
    if (!toDelete) return;
    startTransition(async () => {
      const result = await deleteOrganizer(toDelete.id);
      if (!result.ok) return toast.error('Suppression impossible', result.error);
      toast.success('Organisateur supprimé');
      setToDelete(null);
      router.refresh();
    });
  };

  return (
    <>
      <div className="mb-5 flex justify-end">
        <Button onClick={() => setEditing(null)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nouvel organisateur
        </Button>
      </div>

      {organizers.length === 0 ? (
        <EmptyState title="Aucun organisateur" description="Ajoutez les structures qui organisent vos événements." />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {organizers.map((organizer) => (
            <li key={organizer.id} className="flex items-center gap-4 rounded-3xl bg-white p-4 shadow-card">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-100 bg-cream">
                {organizer.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={organizer.logo_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <Building2 className="h-6 w-6 text-gold" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 truncate font-semibold text-navy">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full border border-black/10"
                    style={{ backgroundColor: organizer.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{organizer.name}</span>
                </p>
                <p className="text-[12px] text-ink-muted">
                  {organizer.eventCount} événement{organizer.eventCount > 1 ? 's' : ''}
                </p>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => setEditing(organizer)} aria-label={`Modifier ${organizer.name}`}>
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="hover:bg-red-50 hover:text-red-600"
                  onClick={() => setToDelete(organizer)}
                  aria-label={`Supprimer ${organizer.name}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={editing !== undefined}
        onClose={() => setEditing(undefined)}
        title={editing ? 'Modifier l’organisateur' : 'Nouvel organisateur'}
      >
        {editing !== undefined && <OrganizerForm key={editing?.id ?? 'new'} organizer={editing} onDone={() => setEditing(undefined)} />}
      </Modal>

      <ConfirmDialog
        open={toDelete !== null}
        title="Supprimer cet organisateur ?"
        description={
          toDelete?.eventCount
            ? `« ${toDelete.name} » est lié à ${toDelete.eventCount} événement(s), qui n’auront plus d’organisateur.`
            : `« ${toDelete?.name ?? ''} » sera définitivement supprimé.`
        }
        loading={isDeleting}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}
