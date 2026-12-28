import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/config';

export async function requireAdmin() {
  if (!isSupabaseConfigured()) {
    redirect('/login?redirect=/admin');
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/admin');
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
    return { supabase: null, user: null, isLocal: true as const };
  }

  const res = await assertAdminAction();
  if ('error' in res) return res;
  return { ...res, isLocal: false as const };
}
