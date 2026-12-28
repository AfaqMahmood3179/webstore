'use client';

import { useActionState } from 'react';
import { updateRfqAction, type RfqAdminState } from '@/app/atelier-console/(protected)/rfqs/actions';
import { RFQ_STATUSES } from '@/lib/validators/b2b';
import type { RfqStatus } from '@/lib/supabase/types';

const initialState: RfqAdminState = {};

export function RfqControls({
  rfqId,
  currentStatus,
  internalNotes,
}: {
  rfqId: string;
  currentStatus: RfqStatus;
  internalNotes: string | null;
}) {
  const [state, formAction, pending] = useActionState(
    updateRfqAction,
    initialState
  );

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-4"
    >
      <input type="hidden" name="rfqId" value={rfqId} />
      <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
        Review &amp; Status
      </h3>

      {state.error && <p className="text-xs text-red-600">{state.error}</p>}
      {state.success && (
        <p className="text-xs text-emerald-700">{state.success}</p>
      )}

      <div>
        <label className="block text-xs font-medium text-neutral-600">
          Status
        </label>
        <select
          name="status"
          defaultValue={currentStatus}
          className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
        >
          {RFQ_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-neutral-600">
          Internal Costing / Production Notes
        </label>
        <textarea
          name="internal_notes"
          rows={4}
          defaultValue={internalNotes ?? ''}
          placeholder="Material availability, factory unit cost notes..."
          className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-brand-espresso px-4 py-2 text-xs font-semibold text-white hover:bg-brand-cognac disabled:opacity-60"
      >
        {pending ? 'Saving...' : 'Save RFQ Review'}
      </button>
    </form>
  );
}
