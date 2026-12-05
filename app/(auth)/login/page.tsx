import type { Metadata } from 'next';
import Link from 'next/link';
import { isSupabaseConfigured } from '@/lib/config';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to view your orders and manage your account.',
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; error?: string }>;
}) {
  const params = await searchParams;
  const redirectTo = params.redirect || '/account';
  const configured = isSupabaseConfigured();

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-2xl border border-brand-sand bg-white p-6 shadow-sm sm:p-8">
        <h1 className="font-serif text-2xl font-bold text-brand-espresso">
          Welcome Back
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Sign in to track your orders and speed up checkout.
        </p>

        {!configured && (
          <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            Supabase is not configured yet. Add your project keys to{' '}
            <code className="font-mono">.env.local</code> to enable sign-in,
            checkout, and admin access.
          </p>
        )}

        {params.error === 'auth_callback_failed' && (
          <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            Could not verify your email link. Please try signing in again.
          </p>
        )}

        <LoginForm redirectTo={redirectTo} />

        <p className="mt-6 text-center text-sm text-neutral-600">
          Don&apos;t have an account?{' '}
          <Link
            href={`/signup${redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : ''}`}
            className="font-semibold text-brand-cognac hover:underline"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
