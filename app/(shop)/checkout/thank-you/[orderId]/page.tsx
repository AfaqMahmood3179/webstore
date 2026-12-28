import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { formatPrice } from '@/lib/config';
import type { OrderWithItems } from '@/lib/supabase/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Order Confirmed',
  description: 'Thank you for your order.',
};

export default async function ThankYouPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from('orders')
    .select('*, items:order_items(*)')
    .eq('id', orderId)
    .single();

  const order = data as OrderWithItems | null;
  if (!order) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="glass-panel p-6 text-center sm:p-8">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
        <h1 className="mt-3 font-serif text-2xl font-bold text-white sm:text-3xl">
          Thank You! Order Received
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Order Reference:{' '}
          <span className="font-mono font-semibold text-brand-tan">
            #{order.id.slice(0, 8).toUpperCase()}
          </span>
        </p>

        <div className="glass-card mt-6 p-4 text-left text-sm">
          <p className="font-semibold text-white">Delivery Information</p>
          <p className="mt-1 text-slate-300">{order.shipping_name}</p>
          <p className="text-slate-300">{order.shipping_phone}</p>
          <p className="text-slate-300">
            {order.shipping_address}, {order.shipping_city}
          </p>
          <p className="mt-2 text-xs font-medium uppercase text-brand-amber">
            Payment: {order.payment_method.toUpperCase()} &middot; Status:{' '}
            {order.status}
          </p>
        </div>

        <ul className="mt-5 divide-y divide-white/10 text-left text-sm">
          {(order.items ?? []).map((item) => (
            <li key={item.id} className="flex justify-between py-2.5 text-slate-200">
              <span>
                {item.name_snapshot} &times; {item.quantity}
              </span>
              <span className="font-semibold text-brand-amber">
                {formatPrice(Number(item.unit_price) * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex justify-between border-t border-white/10 pt-4 text-base font-bold text-white">
          <span>Total Payable on Delivery</span>
          <span className="text-brand-amber">{formatPrice(order.total)}</span>
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href={`/account/orders/${order.id}`}
            className="rounded-full bg-brand-cognac px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-amber"
          >
            View Order Details
          </Link>
          <Link
            href="/shop"
            className="glass-pill px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/[0.1]/[0.15]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
