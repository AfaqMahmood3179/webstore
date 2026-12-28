'use client';

import { useActionState } from 'react';
import { Mail } from 'lucide-react';
import {
  sendQuotationEmailAction,
  updateQuotationStatusAction,
  type QuotationActionResult,
} from '@/app/atelier-console/(protected)/quotations/actions';
import { QUOTATION_STATUSES } from '@/lib/validators/b2b';
import type { QuotationStatus } from '@/lib/supabase/types';

const initialState: QuotationActionResult = {};

export function QuotationActions({
  quotationId,
  currentStatus,
  buyerEmail,
}: {
  quotationId: string;
  currentStatus: QuotationStatus;
  buyerEmail: string;
}) {
  const [statusState, statusAction, statusPending] = useActionState(
    updateQuotationStatusAction,
    initialState
  );
  const [emailState, emailAction, emailPending] = useActionState(
    sendQuotationEmailAction,
    initialState
  );

  return (
    <div className="space-y-4">
      <form
        action={statusAction}
        className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-3"
      >
        <input type="hidden" name="quotationId" value={quotationId} />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Quotation Status
        </h3>
        {statusState.error && (
          <p className="text-xs text-red-600">{statusState.error}</p>
        )}
        {statusState.success && (
          <p className="text-xs text-emerald-700">{statusState.success}</p>
        )}
        <div className="flex gap-2">
          <select
            name="status"
            defaultValue={currentStatus}
            className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          >
            {QUOTATION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={statusPending}
            className="rounded-lg bg-brand-espresso px-4 py-2 text-xs font-semibold text-white hover:bg-brand-cognac disabled:opacity-60"
          >
            {statusPending ? 'Saving...' : 'Update'}
          </button>
        </div>
      </form>

      <form
        action={emailAction}
        className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-3"
      >
        <input type="hidden" name="quotationId" value={quotationId} />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Email PDF to Buyer
        </h3>
        <p className="text-xs text-neutral-600">
          Recipient: <strong>{buyerEmail}</strong>
        </p>
        {emailState.error && (
          <p className="rounded bg-red-50 px-3 py-2 text-xs text-red-700">
            {emailState.error}
          </p>
        )}
        {emailState.success && (
          <p className="rounded bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
            {emailState.success}
          </p>
        )}
        <button
          type="submit"
          disabled={emailPending}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand-cognac px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-espresso disabled:opacity-60"
        >
          <Mail className="h-3.5 w-3.5" />
          {emailPending ? 'Sending PDF...' : 'Send Quotation Email'}
        </button>
      </form>
    </div>
  );
}
