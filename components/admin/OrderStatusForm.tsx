'use client';

import { useActionState } from 'react';
import {
  updateOrderStatusAction,
  type OrderStatusState,
} from '@/app/atelier-console/(protected)/orders/actions';
import type { OrderStatus } from '@/lib/supabase/types';

const STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled',
];

const initialState: OrderStatusState = {};

export function OrderStatusForm({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatus;
}) {
  const [state, formAction, pending] = useActionState(
    updateOrderStatusAction,
    initialState
  );

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="orderId" value={orderId} />

      {state.error && (
        <p className="rounded bg-red-50 px-3 py-1.5 text-xs text-red-700">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="rounded bg-emerald-50 px-3 py-1.5 text-xs text-emerald-700">
          {state.success}
        </p>
      )}

      <div className="flex items-center gap-2">
        <select
          name="status"
          defaultValue={currentStatus}
          className="rounded-lg border border-neutral-300 px-3 py-2 text-sm capitalize"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-brand-espresso px-4 py-2 text-sm font-semibold text-white hover:bg-brand-cognac disabled:opacity-60"
        >
          {pending ? 'Updating...' : 'Update Status'}
        </button>
      </div>
    </form>
  );
}
