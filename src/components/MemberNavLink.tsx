'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { hasSupabaseEnv } from '@/lib/env';
import { createClient } from '@/lib/supabase/client';

/** Affiche « Mon espace » dans la navigation si un utilisateur est connecté. */
export function MemberNavLink({ className }: { className?: string }) {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    if (!hasSupabaseEnv()) return;
    const supabase = createClient();
    void supabase.auth.getSession().then(({ data }) => setLoggedIn(Boolean(data.session)));
  }, []);

  if (!loggedIn) return null;
  return (
    <Link href="/espace" className={className}>
      Mon espace
    </Link>
  );
}
