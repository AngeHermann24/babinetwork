'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { hasSupabaseEnv } from '@/lib/env';
import { createClient } from '@/lib/supabase/client';

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}

/** Bouton de navigation : « Se connecter » hors session, avatar du membre vers /espace sinon. */
export function NavAuthButton() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [name, setName] = useState('');

  useEffect(() => {
    if (!hasSupabaseEnv()) return;
    const supabase = createClient();

    const load = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        setLoggedIn(false);
        setPhoto(null);
        return;
      }
      const meta = (session.user.user_metadata ?? {}) as Record<string, string>;
      let displayName = meta.full_name ?? meta.name ?? session.user.email ?? '';
      const { data: member } = await supabase
        .from('members')
        .select('photo_url, full_name')
        .eq('id', session.user.id)
        .maybeSingle();
      if (member?.full_name) displayName = member.full_name;
      setName(displayName);
      setPhoto(member?.photo_url ?? null);
      setLoggedIn(true);
    };

    void load();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => void load());
    return () => subscription.unsubscribe();
  }, []);

  if (!loggedIn) {
    return (
      <Link
        href="/connexion"
        className="inline-flex h-10 items-center justify-center rounded-full bg-gold-gradient px-5 text-[14px] font-semibold text-white transition"
      >
        Se connecter
      </Link>
    );
  }

  return (
    <Link
      href="/espace"
      className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-gold/40 bg-cream transition hover:border-gold"
      aria-label={`Mon espace (${name})`}
      title={name}
    >
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className="text-[13px] font-bold text-gold" aria-hidden="true">
          {initials(name) || '?'}
        </span>
      )}
    </Link>
  );
}
