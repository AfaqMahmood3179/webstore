'use client';

import { useActionState } from 'react';
import { loginAction, type AuthActionState } from '@/app/(auth)/actions';

const initialState: AuthActionState = {};

export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <input type="hidden" name="redirectTo" value={redirectTo} />

      {state.error && (
        <div className="rounded-xl border border-red-400/30 bg-red-500/15 px-3 py-2 text-sm text-red-200">
          {state.error}
        </div>
      )}

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-[#C7BCB0]">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="glass-input mt-1"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-[#C7BCB0]">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="••••••••"
          className="glass-input mt-1"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-sm bg-[#CC9E4A] px-4 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#0B0B0D] transition hover:bg-[#DFB66A] disabled:opacity-60"
      >
        {pending ? 'Signing in...' : 'Sign In'}
      </button>
    </form>
  );
}
