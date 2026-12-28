'use client';

import { useActionState } from 'react';
import {
  addInquiryNoteAction,
  assignInquiryAction,
  updateInquiryStatusAction,
  type InquiryAdminState,
} from '@/app/atelier-console/(protected)/inquiries/actions';
import { INQUIRY_STATUSES } from '@/lib/validators/b2b';
import type { InquiryStatus } from '@/lib/supabase/types';

const initialState: InquiryAdminState = {};

export function InquiryControls({
  inquiryId,
  currentStatus,
  assignedTo,
  admins,
}: {
  inquiryId: string;
  currentStatus: InquiryStatus;
  assignedTo: string | null;
  admins: Array<{ id: string; full_name: string | null }>;
}) {
  const [statusState, statusAction, statusPending] = useActionState(
    updateInquiryStatusAction,
    initialState
  );
  const [assignState, assignAction, assignPending] = useActionState(
    assignInquiryAction,
    initialState
  );
  const [noteState, noteAction, notePending] = useActionState(
    addInquiryNoteAction,
    initialState
  );

  return (
    <div className="space-y-5">
      {/* Status */}
      <form
        action={statusAction}
        className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-3"
      >
        <input type="hidden" name="inquiryId" value={inquiryId} />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Inquiry Status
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
            {INQUIRY_STATUSES.map((s) => (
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

      {/* Assignee */}
      <form
        action={assignAction}
        className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-3"
      >
        <input type="hidden" name="inquiryId" value={inquiryId} />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Assign Administrator
        </h3>
        {assignState.error && (
          <p className="text-xs text-red-600">{assignState.error}</p>
        )}
        {assignState.success && (
          <p className="text-xs text-emerald-700">{assignState.success}</p>
        )}
        <div className="flex gap-2">
          <select
            name="assignedTo"
            defaultValue={assignedTo ?? ''}
            className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          >
            <option value="">Unassigned</option>
            {admins.map((a) => (
              <option key={a.id} value={a.id}>
                {a.full_name || a.id.slice(0, 8)}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={assignPending}
            className="rounded-lg border border-neutral-300 px-4 py-2 text-xs font-semibold hover:bg-neutral-50 disabled:opacity-60"
          >
            {assignPending ? 'Saving...' : 'Assign'}
          </button>
        </div>
      </form>

      {/* Add Note */}
      <form
        action={noteAction}
        className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-3"
      >
        <input type="hidden" name="inquiryId" value={inquiryId} />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Add Internal Note
        </h3>
        {noteState.error && (
          <p className="text-xs text-red-600">{noteState.error}</p>
        )}
        {noteState.success && (
          <p className="text-xs text-emerald-700">{noteState.success}</p>
        )}
        <textarea
          name="note"
          required
          rows={3}
          placeholder="Call notes, target pricing feedback, sample tracking..."
          className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={notePending}
          className="rounded-lg bg-brand-espresso px-4 py-2 text-xs font-semibold text-white hover:bg-brand-cognac disabled:opacity-60"
        >
          {notePending ? 'Adding...' : 'Add Note'}
        </button>
      </form>
    </div>
  );
}
