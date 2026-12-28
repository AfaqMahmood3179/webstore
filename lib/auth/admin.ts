import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/config';

export const ATELIER_SESSION_COOKIE = 'hw_atelier_session';

export function getConfiguredAdminPasscode(): string | null {
  const code = process.env.ADMIN_PASSCODE || process.env.ADMIN_PASSWORD || '';
  return code.trim() ? code.trim() : null;
}

function signAtelierToken(passcode: string): string {
  const secret =
    process.env.ADMIN_SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    passcode;
  return createHmac('sha256', secret)
    .update(`atelier-admin:${passcode}`)
    .digest('hex');
}

export function createAtelierSessionValue(passcode: string): string {
  return signAtelierToken(passcode);
}

export async function isLocalAdminAuthenticated(): Promise<boolean> {
  const passcode = getConfiguredAdminPasscode();
  if (!passcode) return false;

  const cookieStore = await cookies();
  const token = cookieStore.get(ATELIER_SESSION_COOKIE)?.value;
  if (!token) return false;

  const expected = signAtelierToken(passcode);
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function requireAdmin() {
  if (!isSupabaseConfigured()) {
    redirect('/atelier-console/login');
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/atelier-console');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'admin') {
    redirect('/?error=unauthorized');
  }

  return { supabase, user, profile };
}

export async function requireProductAdmin() {
  if (!isSupabaseConfigured()) {
    const ok = await isLocalAdminAuthenticated();
    if (!ok) {
      redirect('/atelier-console/login');
    }
    return {
      supabase: null,
      user: null,
      profile: {
        id: 'local-admin',
        full_name: 'Store Admin',
        role: 'admin' as const,
      },
      isLocal: true as const,
    };
  }

  const res = await requireAdmin();
  return { ...res, isLocal: false as const };
}

/**
 * Non-redirecting admin assertion for Server Actions.
 */
export async function assertAdminAction() {
  if (!isSupabaseConfigured()) {
    return { error: 'Authentication required.' as const };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Authentication required.' as const };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'admin') {
    return { error: 'Admin access required.' as const };
  }

  return { supabase, user };
}

export async function assertProductAdminAction() {
  if (!isSupabaseConfigured()) {
    const ok = await isLocalAdminAuthenticated();
    if (!ok) {
      return { error: 'Authentication required.' as const };
    }
    return { supabase: null, user: null, isLocal: true as const };
  }

  const res = await assertAdminAction();
  if ('error' in res) return res;
  return { ...res, isLocal: false as const };
}
