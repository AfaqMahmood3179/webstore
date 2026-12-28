import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/admin';
import { formatPrice } from '@/lib/config';
import type { OrderWithItems } from '@/lib/supabase/types';
import { OrderStatusForm } from '@/components/admin/OrderStatusForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — Order Detail',
};

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const { data } = await supabase
    .from('orders')
    .select('*, items:order_items(*), profile:profiles(id, full_name, phone)')
    .eq('id', id)
    .single();

  const order = data as OrderWithItems | null;
  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Link
        href="/atelier-console/orders"
        className="text-xs font-semibold text-brand-cognac hover:underline"
      >
        &larr; Back to Orders
      </Link>

      <div className="rounded-2xl border border-neutral-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-200 pb-5">
          <div>
            <h1 className="font-mono text-2xl font-bold text-brand-espresso">
              Order #{order.id.slice(0, 8).toUpperCase()}
            </h1>
            <p className="mt-1 text-xs text-neutral-500">
              Placed on {new Date(order.created_at).toLocaleString('en-PK')} &middot;{' '}
              Payment: <span className="uppercase">{order.payment_method}</span>
            </p>
          </div>

          <OrderStatusForm orderId={order.id} currentStatus={order.status} />
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="rounded-xl bg-neutral-50 p-4 text-sm">
            <p className="text-xs font-semibold uppercase text-neutral-500">
              Shipping Details
            </p>
            <p className="mt-2 font-semibold text-brand-espresso">
              {order.shipping_name}
            </p>
            <p className="text-neutral-700">{order.shipping_phone}</p>
            <p className="text-neutral-700">
              {order.shipping_address}, {order.shipping_city}
            </p>
            {order.notes && (
              <p className="mt-2 text-xs text-neutral-500">Notes: {order.notes}</p>
            )}
          </div>

          <div className="rounded-xl bg-neutral-50 p-4 text-sm">
            <p className="text-xs font-semibold uppercase text-neutral-500">
              Customer Account
            </p>
            <p className="mt-2 font-semibold text-brand-espresso">
              {order.profile?.full_name || order.shipping_name}
            </p>
            <p className="text-neutral-700">
              {order.profile?.phone || 'No account phone set'}
            </p>
            <p className="mt-1 font-mono text-xs text-neutral-400">
              User ID: {order.user_id}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-xs font-semibold uppercase text-neutral-500">
            Ordered Items
          </h2>
          <table className="mt-3 w-full text-left text-sm">
            <thead className="border-b border-neutral-200 text-xs uppercase text-neutral-500">
              <tr>
                <th className="py-2 pr-4">Product</th>
                <th className="py-2 pr-4">Unit Price</th>
                <th className="py-2 pr-4">Qty</th>
                <th className="py-2 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {(order.items ?? []).map((item) => (
                <tr key={item.id}>
                  <td className="py-3 pr-4 font-medium">{item.name_snapshot}</td>
                  <td className="py-3 pr-4">{formatPrice(item.unit_price)}</td>
                  <td className="py-3 pr-4">{item.quantity}</td>
                  <td className="py-3 text-right font-semibold">
                    {formatPrice(Number(item.unit_price) * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 flex justify-between border-t border-neutral-200 pt-4 text-lg font-bold text-brand-espresso">
            <span>Order Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
