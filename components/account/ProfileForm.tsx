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
        <label className="block text-xs font-medium text-neutral-600">Email</label>
        <input
          type="email"
          disabled
          value={email}
          className="mt-1 w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-500"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-neutral-600">
          Full Name
        </label>
        <input
          type="text"
          name="full_name"
          required
          defaultValue={fullName}
          className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-brand-cognac focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-neutral-600">Phone</label>
        <input
          type="tel"
          name="phone"
          defaultValue={phone}
          className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-brand-cognac focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-brand-espresso px-4 py-2 text-sm font-semibold text-white hover:bg-brand-cognac disabled:opacity-60"
      >
        {pending ? 'Saving...' : 'Save Profile'}
      </button>
    </form>
  );
}
