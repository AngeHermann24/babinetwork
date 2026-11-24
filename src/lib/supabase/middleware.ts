import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { SUPABASE_ANON_KEY, SUPABASE_URL, hasSupabaseEnv } from '@/lib/env';

const PUBLIC_ADMIN_PATHS = ['/admin/login', '/admin/definir-mot-de-passe'];

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!hasSupabaseEnv()) return response;

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isPublicAdminPath = PUBLIC_ADMIN_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const redirectTo = (path: string, params: Record<string, string> = {}) => {
    const url = request.nextUrl.clone();
    url.pathname = path;
    url.search = new URLSearchParams(params).toString();
    const redirect = NextResponse.redirect(url);
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  // Espace membre : tout utilisateur connecté (membre ou staff)
  if (pathname.startsWith('/espace')) {
    return user ? response : redirectTo('/connexion', { next: pathname });
  }

  // Pages d'authentification membres : un utilisateur déjà connecté va à son espace
  if (pathname === '/connexion' || pathname === '/inscription') {
    return user ? redirectTo('/espace') : response;
  }

  if (!user) {
    return isPublicAdminPath ? response : redirectTo('/admin/login', { next: pathname });
  }

  if (isPublicAdminPath) {
    return pathname === '/admin/login' ? redirectTo('/admin') : response;
  }

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
  const role = profile?.role as string | undefined;

  if (role !== 'admin' && role !== 'editor') {
    await supabase.auth.signOut();
    return redirectTo('/admin/login', { error: 'forbidden' });
  }

  if (pathname.startsWith('/admin/utilisateurs') && role !== 'admin') {
    return redirectTo('/admin', { error: 'admin-only' });
  }

  return response;
}
