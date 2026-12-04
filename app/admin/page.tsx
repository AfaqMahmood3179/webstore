import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth/admin';
import { formatPrice } from '@/lib/config';
import type { Order } from '@/lib/supabase/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
};

export default async function AdminDashboardPage() {
  const { supabase } = await requireAdmin();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [
    { count: ordersTodayCount },
    { count: pendingOrdersCount },
    { count: totalProductsCount },
    { data: recentOrdersData },
  ] = await Promise.all([
    supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', startOfToday.toISOString()),
    supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending'),
    supabase.from('products').select('*', { count: 'exact', head: true }),
    supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(8),
  ]);

  const recentOrders = (recentOrdersData ?? []) as Order[];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-2xl font-bold text-brand-espresso sm:text-3xl">
          Dashboard
        </h1>
        <Link
          href="/admin/products/new"
          className="rounded-xl bg-brand-espresso px-4 py-2 text-sm font-semibold text-white hover:bg-brand-cognac"
        >
          + Add Product
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Orders Today
          </p>
          <p className="mt-2 text-3xl font-bold text-brand-espresso">
            {ordersTodayCount ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Pending Orders
          </p>
          <p className="mt-2 text-3xl font-bold text-amber-700">
            {pendingOrdersCount ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Total Products
          </p>
          <p className="mt-2 text-3xl font-bold text-brand-espresso">
            {totalProductsCount ?? 0}
          </p>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-brand-espresso">
            Recent Orders
          </h2>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-brand-cognac hover:underline"
          >
            View all orders
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-500">No orders placed yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 text-xs uppercase text-neutral-500">
                <tr>
                  <th className="py-2 pr-4">Order</th>
                  <th className="py-2 pr-4">Customer</th>
                  <th className="py-2 pr-4">City</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-neutral-50">
                    <td className="py-3 pr-4 font-mono text-xs font-semibold">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="text-brand-cognac hover:underline"
                      >
                        #{order.id.slice(0, 8).toUpperCase()}
                      </Link>
                    </td>
                    <td className="py-3 pr-4">{order.shipping_name}</td>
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
