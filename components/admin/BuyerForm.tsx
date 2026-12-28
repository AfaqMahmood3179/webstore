'use client';

import { useActionState } from 'react';
import {
  createBuyerAction,
  updateBuyerAction,
  type BuyerAdminState,
} from '@/app/atelier-console/(protected)/buyers/actions';
import { BUYER_STATUSES } from '@/lib/validators/b2b';
import type { Buyer } from '@/lib/supabase/types';

const initialState: BuyerAdminState = {};

export function BuyerForm({ buyer }: { buyer?: Buyer }) {
  const isEditing = Boolean(buyer);
  const [state, formAction, pending] = useActionState(
    isEditing ? updateBuyerAction : createBuyerAction,
    initialState
  );

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4"
    >
      {buyer && <input type="hidden" name="buyerId" value={buyer.id} />}
      <h2 className="font-serif text-lg font-bold text-brand-espresso">
        {isEditing ? 'Buyer Profile Details' : 'Add Buyer Profile'}
      </h2>

      {state.error && (
        <p className="rounded bg-red-50 px-3 py-2 text-xs text-red-700">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="rounded bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
          {state.success}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-neutral-600">
            Company Name *
          </label>
          <input
            type="text"
            name="company_name"
            required
            defaultValue={buyer?.company_name ?? ''}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-600">
            Contact Name *
          </label>
          <input
            type="text"
            name="contact_name"
            required
            defaultValue={buyer?.contact_name ?? ''}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-600">
            Email *
          </label>
          <input
            type="email"
            name="email"
            required
            defaultValue={buyer?.email ?? ''}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-600">
            Phone
          </label>
          <input
            type="tel"
            name="phone"
            defaultValue={buyer?.phone ?? ''}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-600">
            Country
          </label>
          <input
            type="text"
            name="country"
            defaultValue={buyer?.country ?? ''}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-600">
            Website
          </label>
          <input
            type="text"
            name="website"
            defaultValue={buyer?.website ?? ''}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-600">
            Status
          </label>
          <select
            name="status"
            defaultValue={buyer?.status ?? 'lead'}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm capitalize"
          >
            {BUYER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-neutral-600">
          Internal CRM Notes
        </label>
        <textarea
          name="internal_notes"
          rows={3}
          defaultValue={buyer?.internal_notes ?? ''}
          className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-brand-espresso px-5 py-2 text-xs font-semibold text-white hover:bg-brand-cognac disabled:opacity-60"
      >
        {pending
          ? 'Saving...'
          : isEditing
          ? 'Save Buyer Changes'
          : 'Create Buyer'}
      </button>
    </form>
  );
}
