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
      <div className="glass-panel p-6 sm:p-8">
        <h1 className="font-serif text-2xl font-bold text-[#0F172A]">
          Welcome Back
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Sign in to track your orders and speed up checkout.
        </p>

        {!configured && (
          <p className="mt-4 rounded-xl border border-amber-400/30 bg-amber-500/15 px-3 py-2 text-xs text-amber-200">
            Supabase is not configured yet. Add your project keys to{' '}
            <code className="font-mono">.env.local</code> to enable sign-in,
            checkout, and admin access.
          </p>
        )}

        {params.error === 'auth_callback_failed' && (
          <p className="mt-4 rounded-xl bg-red-500/20 px-3 py-2 text-sm text-red-200">
            Could not verify your email link. Please try signing in again.
          </p>
        )}

        <LoginForm redirectTo={redirectTo} />

        <p className="mt-6 text-center text-sm text-[#475569]">
          Don&apos;t have an account?{' '}
          <Link
            href={`/signup${redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : ''}`}
            className="font-semibold text-brand-amber hover:underline"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}