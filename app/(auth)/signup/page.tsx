import type { Metadata } from 'next';
import Link from 'next/link';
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

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-2xl border border-brand-sand bg-white p-6 shadow-sm sm:p-8">
        <h1 className="font-serif text-2xl font-bold text-brand-espresso">
          Create Account
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Sign up to place Cash on Delivery orders and track deliveries.
        </p>

        <SignupForm redirectTo={redirectTo} />

        <p className="mt-6 text-center text-sm text-neutral-600">
          Already have an account?{' '}
          <Link
            href={`/login${redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : ''}`}
            className="font-semibold text-brand-cognac hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
