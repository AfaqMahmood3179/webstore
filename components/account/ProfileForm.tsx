'use client';

import { useActionState } from 'react';
import { updateProfileAction, type ProfileActionState } from '@/app/account/actions';

const initialState: ProfileActionState = {};

export function ProfileForm({
  fullName,
  phone,
  email,
}: {
  fullName: string;
  phone: string;
  email: string;
}) {
  const [state, formAction, pending] = useActionState(
    updateProfileAction,
    initialState
  );

  return (
    <form action={formAction} className="mt-4 space-y-4">
      {state.error && (
        <div className="rounded-xl border border-red-400/30 bg-red-500/15 px-3 py-2 text-sm text-red-200">
          {state.error}
        </div>
      )}
      {state.success && (
        <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-sm text-emerald-200">
          {state.success}
        </div>
      )}

      <div>
        <label className="block text-xs font-medium text-[#475569]">Email</label>
        <input
          type="email"
          disabled
          value={email}
          className="glass-input mt-1 opacity-60"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#475569]">
          Full Name
        </label>
        <input
          type="text"
          name="full_name"
          required
          defaultValue={fullName}
          className="glass-input mt-1"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#475569]">Phone</label>
        <input
          type="tel"
          name="phone"
          defaultValue={phone}
          className="glass-input mt-1"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-brand-cognac px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-amber disabled:opacity-60"
      >
        {pending ? 'Saving...' : 'Save Profile'}
      </button>
    </form>
  );
}
