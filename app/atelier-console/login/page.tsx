'use client';

import { useActionState } from 'react';
import { Lock } from 'lucide-react';
import {
  atelierLoginAction,
  type AtelierLoginState,
} from '@/app/atelier-console/login/actions';

const initialState: AtelierLoginState = {};

export default function AtelierLoginPage() {
  const [state, formAction, pending] = useActionState(
    atelierLoginAction,
    initialState
  );

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#09090B] px-4 text-[#F5F3EF]">
      <div className="w-full max-w-md rounded-3xl border border-white/[0.08] bg-[#121214] p-8 shadow-2xl">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C9A46C]/15 text-[#E2C792]">
            <Lock className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#E2C792]">
              Private Console
            </p>
            <h1 className="font-serif text-2xl font-bold text-[#F5F3EF]">
              Atelier Authentication
            </h1>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#A19D96]">
          Enter your administrator passcode to access product management and catalog controls.
        </p>

        <form action={formAction} className="mt-6 space-y-4">
          {state.error && (
            <div className="rounded-xl border border-red-400/30 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-200">
              {state.error}
            </div>
          )}

          <div>
            <label
              htmlFor="passcode"
              className="block text-xs font-medium text-[#A19D96]"
            >
              Admin Passcode
            </label>
            <input
              id="passcode"
              name="passcode"
              type="password"
              required
              autoFocus
              placeholder="Enter passcode"
              className="mt-1.5 w-full rounded-xl border border-white/[0.12] bg-[#18181B] px-3.5 py-2.5 text-sm text-[#F5F3EF] placeholder:text-[#A19D96]/60 focus:border-[#C9A46C] focus:outline-none focus:ring-1 focus:ring-[#C9A46C]"
            />
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-full bg-[#C9A46C] px-5 py-2.5 text-sm font-semibold text-[#09090B] transition hover:bg-[#E2C792] disabled:opacity-60"
          >
            {pending ? 'Verifying...' : 'Unlock Console'}
          </button>
        </form>
      </div>
    </div>
  );
}
