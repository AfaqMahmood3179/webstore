'use server';

import { timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  ATELIER_SESSION_COOKIE,
  createAtelierSessionValue,
  getConfiguredAdminPasscode,
} from '@/lib/auth/admin';

export interface AtelierLoginState {
  error?: string;
}

export async function atelierLoginAction(
  _prevState: AtelierLoginState,
  formData: FormData
): Promise<AtelierLoginState> {
  const configuredPasscode = getConfiguredAdminPasscode();
  if (!configuredPasscode) {
    return {
      error:
        'Admin passcode is not configured. Set ADMIN_PASSCODE in your environment variables.',
    };
  }

  const submitted = String(formData.get('passcode') ?? '').trim();
  if (!submitted) {
    return { error: 'Please enter the admin passcode.' };
  }

  const a = Buffer.from(submitted);
  const b = Buffer.from(configuredPasscode);
  const matches = a.length === b.length && timingSafeEqual(a, b);

  if (!matches) {
    return { error: 'Invalid admin passcode.' };
  }

  const cookieStore = await cookies();
  cookieStore.set(ATELIER_SESSION_COOKIE, createAtelierSessionValue(configuredPasscode), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 12, // 12 hours
  });

  redirect('/atelier-console/products');
}

export async function atelierLogoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(ATELIER_SESSION_COOKIE);
  redirect('/atelier-console/login');
}
