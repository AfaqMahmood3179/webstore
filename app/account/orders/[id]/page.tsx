import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { formatPrice } from '@/lib/config';
import type { OrderWithItems } from '@/lib/supabase/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Order Details',
  description: 'View order items, shipping address, and delivery status.',
};

export default async function AccountOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?redirect=/account/orders/${id}`);
  }

  // RLS ensures users can only fetch their own orders
  const { data } = await supabase
    .from('orders')
    .select('*, items:order_items(*)')
    .eq('id', id)
    .eq('user_id', user.id)
    .single();

  const order = data as OrderWithItems | null;
  if (!order) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/account"
        className="text-xs font-semibold text-brand-tan hover:underline"
      >
        &larr; Back to My Orders
      </Link>

      <div className="glass-panel mt-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
          <div>
            <h1 className="font-mono text-xl font-bold text-white">
              Order #{order.id.slice(0, 8).toUpperCase()}
            </h1>
            <p className="text-xs text-slate-400">
              Placed on {new Date(order.created_at).toLocaleString('en-PK')}
            </p>
          </div>
          <span className="glass-pill px-3 py-1 text-xs font-semibold capitalize text-brand-tan">
            {order.status}
          </span>
        </div>

        <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">
              Shipping Address
            </p>
            <p className="mt-1 font-medium text-white">
              {order.shipping_name}
            </p>
            <p className="text-slate-300">{order.shipping_phone}</p>
            <p className="text-slate-300">
              {order.shipping_address}, {order.shipping_city}
            </p>
            {order.notes && (
              <p className="mt-1 text-xs text-slate-400">Notes: {order.notes}</p>
            )}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">
              Payment
            </p>
            <p className="mt-1 font-medium uppercase text-white">
              {order.payment_method}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-xs font-semibold uppercase text-slate-400">
            Items
          </h2>
          <ul className="mt-2 divide-y divide-white/10 text-sm">
            {(order.items ?? []).map((item) => (
              <li key={item.id} className="flex justify-between py-3">
                <div>
                  <p className="font-medium text-white">
                    {item.name_snapshot}
                  </p>
                  <p className="text-xs text-slate-400">
                    {formatPrice(item.unit_price)} &times; {item.quantity}
                  </p>
                </div>
                <span className="font-semibold text-brand-amber">
                  {formatPrice(Number(item.unit_price) * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex justify-between border-t border-white/10 pt-4 text-base font-bold text-white">
            <span>Total</span>
            <span className="text-brand-amber">{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
