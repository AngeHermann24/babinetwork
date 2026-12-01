'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, ShieldOff, UserPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { useToast } from '@/components/Toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Field, Input, Select } from '@/components/ui/Field';
import { formatAbidjan } from '@/lib/dates';
import { ROLE_LABELS } from '@/lib/roles';
import { inviteSchema } from '@/lib/validation';
import type { Role } from '@/types';
import { inviteUser, revokeAccess, updateUserRole } from './actions';

export interface ManagedUser {
  id: string;
  email: string;
  role: Role | null;
  confirmed: boolean;
  lastSignInAt: string | null;
  invitedAt: string | null;
}

type InviteValues = z.infer<typeof inviteSchema>;

function InviteForm() {
  const toast = useToast();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<InviteValues>({ resolver: zodResolver(inviteSchema), defaultValues: { email: '', role: 'editor' } });

  const onSubmit = async (values: InviteValues) => {
    const result = await inviteUser(values);
    if (!result.ok) {
      if (result.fieldErrors?.email) setError('email', { message: result.fieldErrors.email });
      toast.error('Invitation impossible', result.error);
      return;
    }
    toast.success('Invitation envoyée', `Un e-mail a été envoyé à ${values.email}.`);
    reset();
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
      <h2 className="flex items-center gap-2 text-[16px] font-bold text-navy">
        <UserPlus className="h-5 w-5 text-gold" aria-hidden="true" />
        Inviter un membre
      </h2>
      <p className="mt-0.5 text-[13px] text-ink-muted">La personne recevra un e-mail pour définir son mot de passe.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px_auto] sm:items-start">
        <Field label="Adresse e-mail" error={errors.email?.message} required>
          {(props) => <Input {...props} type="email" autoComplete="off" placeholder="editeur@exemple.com" {...register('email')} />}
        </Field>
        <Field label="Rôle" error={errors.role?.message}>
          {(props) => (
            <Select {...props} {...register('role')}>
              <option value="editor">Éditeur</option>
              <option value="events">Gestionnaire événements</option>
              <option value="organizers">Gestionnaire organisateurs</option>
              <option value="admin">Administrateur</option>
            </Select>
          )}
        </Field>
        <Button type="submit" loading={isSubmitting} className="sm:mt-[26px]">
          {!isSubmitting && <Mail className="h-4 w-4" aria-hidden="true" />}
          Envoyer l’invitation
        </Button>
      </div>
    </form>
  );
}

export function UsersManager({
  users,
  currentUserId,
  serviceKeyConfigured,
}: {
  users: ManagedUser[];
  currentUserId: string;
  serviceKeyConfigured: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [toRevoke, setToRevoke] = useState<ManagedUser | null>(null);
  const [isPending, startTransition] = useTransition();

  const changeRole = (user: ManagedUser, role: Role) => {
    setPendingId(user.id);
    startTransition(async () => {
      const result = await updateUserRole(user.id, role);
      setPendingId(null);
      if (!result.ok) return toast.error('Modification impossible', result.error);
      toast.success('Rôle mis à jour', `${user.email} est maintenant ${ROLE_LABELS[role].toLowerCase()}.`);
      router.refresh();
    });
  };

  const confirmRevoke = () => {
    if (!toRevoke) return;
    setPendingId(toRevoke.id);
    startTransition(async () => {
      const result = await revokeAccess(toRevoke.id);
      setPendingId(null);
      if (!result.ok) return toast.error('Action impossible', result.error);
      toast.success('Accès retiré');
      setToRevoke(null);
      router.refresh();
    });
  };

  if (!serviceKeyConfigured) {
    return (
      <p className="rounded-3xl bg-amber-50 p-5 text-[14px] text-amber-800" role="alert">
        La variable <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code> n’est pas définie côté serveur : la liste des comptes
        et les invitations sont indisponibles. Ajoutez-la dans vos variables d’environnement (voir README).
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <InviteForm />

      <div className="overflow-hidden rounded-3xl bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[14px]">
            <caption className="sr-only">Comptes utilisateurs</caption>
            <thead className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">
              <tr className="border-b border-gray-100">
                <th scope="col" className="px-5 py-3">Compte</th>
                <th scope="col" className="px-3 py-3">Dernière connexion</th>
                <th scope="col" className="px-3 py-3">Rôle</th>
                <th scope="col" className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const isSelf = user.id === currentUserId;
                const busy = isPending && pendingId === user.id;
                return (
                  <tr key={user.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-ink">
                        {user.email}
                        {isSelf && <span className="ml-2 text-[12px] text-ink-muted">(vous)</span>}
                      </p>
                      {!user.confirmed && <Badge tone="amber" className="mt-1">Invitation en attente</Badge>}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-ink-muted">
                      {user.lastSignInAt ? formatAbidjan(user.lastSignInAt, "d MMM yyyy 'à' HH'h'mm") : '—'}
                    </td>
                    <td className="px-3 py-3.5">
                      {isSelf ? (
                        <Badge tone="navy">{user.role ? ROLE_LABELS[user.role] : 'Aucun accès'}</Badge>
                      ) : (
                        <select
                          value={user.role ?? ''}
                          onChange={(e) => changeRole(user, e.target.value as Role)}
                          disabled={busy}
                          aria-label={`Rôle de ${user.email}`}
                          className="h-9 rounded-full border border-gray-300 bg-white px-3 text-[13px] font-medium focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
                        >
                          {user.role === null && (
                            <option value="" disabled>
                              Aucun accès
                            </option>
                          )}
                          <option value="editor">Éditeur</option>
                          <option value="events">Gestionnaire événements</option>
                          <option value="organizers">Gestionnaire organisateurs</option>
                          <option value="admin">Administrateur</option>
                        </select>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {!isSelf && user.role !== null && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="hover:bg-red-50 hover:text-red-600"
                          onClick={() => setToRevoke(user)}
                          disabled={busy}
                        >
                          <ShieldOff className="h-4 w-4" aria-hidden="true" />
                          Retirer l’accès
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={toRevoke !== null}
        title="Retirer l’accès ?"
        description={`${toRevoke?.email ?? ''} ne pourra plus se connecter au back-office. Vous pourrez lui redonner un rôle plus tard.`}
        confirmLabel="Retirer l’accès"
        loading={isPending && pendingId === toRevoke?.id}
        onCancel={() => setToRevoke(null)}
        onConfirm={confirmRevoke}
      />
    </div>
  );
}
