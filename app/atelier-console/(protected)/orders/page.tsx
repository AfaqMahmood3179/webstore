import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth/admin';
import { formatPrice } from '@/lib/config';
import type { Order, OrderStatus } from '@/lib/supabase/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — Orders',
};

const FILTER_STATUSES: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const activeStatus = params.status || 'all';
  const { supabase } = await requireAdmin();

  let query = supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (
    activeStatus !== 'all' &&
    ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].includes(
      activeStatus
    )
  ) {
    query = query.eq('status', activeStatus as OrderStatus);
  }

  const { data } = await query;
  const orders = (data ?? []) as Order[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-2xl font-bold text-brand-espresso sm:text-3xl">
          Orders
        </h1>

        <div className="flex flex-wrap gap-2">
          {FILTER_STATUSES.map((st) => (
            <Link
              key={st.value}
              href={
                st.value === 'all'
                  ? '/atelier-console/orders'
                  : `/atelier-console/orders?status=${st.value}`
              }
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                activeStatus === st.value
                  ? 'bg-brand-espresso text-white'
                  : 'border border-neutral-300 bg-white text-neutral-700 hover:border-brand-cognac'
              }`}
            >
              {st.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white p-6">
        {orders.length === 0 ? (
          <p className="text-sm text-neutral-500">No orders found for this filter.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 text-xs uppercase text-neutral-500">
                <tr>
                  <th className="py-2 pr-4">Order</th>
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Customer</th>
                  <th className="py-2 pr-4">City</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-neutral-50">
                    <td className="py-3 pr-4 font-mono text-xs font-semibold">
                      <Link
                        href={`/atelier-console/orders/${order.id}`}
                        className="text-brand-cognac hover:underline"
                      >
                        #{order.id.slice(0, 8).toUpperCase()}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-xs text-neutral-500">
                      {new Date(order.created_at).toLocaleDateString('en-PK')}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-medium">{order.shipping_name}</p>
                      <p className="text-xs text-neutral-500">
                        {order.shipping_phone}
                      </p>
                    </td>
                    <td className="py-3 pr-4 text-neutral-600">{order.shipping_city}</td>
                    <td className="py-3 pr-4 capitalize">{order.status}</td>
                    <td className="py-3 text-right font-semibold">
                      {formatPrice(order.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
