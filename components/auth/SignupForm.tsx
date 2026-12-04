'use client';

import { useActionState } from 'react';
import { signupAction, type AuthActionState } from '@/app/(auth)/actions';

const initialState: AuthActionState = {};

export function SignupForm({ redirectTo }: { redirectTo: string }) {
  const [state, formAction, pending] = useActionState(signupAction, initialState);

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <input type="hidden" name="redirectTo" value={redirectTo} />

      {state.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </div>
      )}

      {state.success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {state.success}
        </div>
      )}

      <div>
        <label htmlFor="fullName" className="block text-sm font-medium text-neutral-700">
          Full Name
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          required
          autoComplete="name"
          placeholder="Ahsan Khan"
          className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm focus:border-brand-cognac focus:outline-none focus:ring-1 focus:ring-brand-cognac"
        />
      </div>

      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-neutral-700">
          Phone Number
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="0300-1234567"
          className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm focus:border-brand-cognac focus:outline-none focus:ring-1 focus:ring-brand-cognac"
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-neutral-700">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm focus:border-brand-cognac focus:outline-none focus:ring-1 focus:ring-brand-cognac"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-neutral-700">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          placeholder="At least 6 characters"
          className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm focus:border-brand-cognac focus:outline-none focus:ring-1 focus:ring-brand-cognac"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-brand-espresso px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-cognac disabled:opacity-60"
      >
        {pending ? 'Creating account...' : 'Create Account'}
      </button>
    </form>
  );
}
