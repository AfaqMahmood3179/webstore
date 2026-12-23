import type { Metadata } from 'next';
import Link from 'next/link';
import { isSupabaseConfigured } from '@/lib/config';
import { SignupForm } from '@/components/auth/SignupForm';

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Create a customer account to order leather goods and custom apparel.',
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const params = await searchParams;
  const redirectTo = params.redirect || '/account';
  const configured = isSupabaseConfigured();

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="glass-panel p-6 sm:p-8">
        <h1 className="font-serif text-2xl font-bold text-[#0F172A]">
          Create Account
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Sign up to place Cash on Delivery orders and track deliveries.
        </p>

        {!configured && (
          <p className="mt-4 rounded-xl border border-amber-400/30 bg-amber-500/15 px-3 py-2 text-xs text-amber-200">
            Supabase is not configured yet. Add your project keys to{' '}
            <code className="font-mono">.env.local</code> to enable account
            registration.
          </p>
        )}

        <SignupForm redirectTo={redirectTo} />

        <p className="mt-6 text-center text-sm text-[#475569]">
          Already have an account?{' '}
          <Link
            href={`/login${redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : ''}`}
            className="font-semibold text-brand-amber hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}