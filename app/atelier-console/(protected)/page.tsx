import type { Metadata } from 'next';
import Link from 'next/link';
import { requireProductAdmin } from '@/lib/auth/admin';
import { formatPrice } from '@/lib/config';
import { getLocalCategories, getLocalProducts } from '@/lib/local-catalog';
import type { AdminActivityLog, Order } from '@/lib/supabase/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Overview',
};

export default async function AdminDashboardPage() {
  const { supabase, isLocal } = await requireProductAdmin();

  if (isLocal || !supabase) {
    const [localProducts, localCategories] = await Promise.all([
      getLocalProducts({ includeInactive: true }),
      getLocalCategories(),
    ]);
    const activeCount = localProducts.filter((p) => p.is_active).length;

    return (
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#0F172A] sm:text-3xl">
              Product Management Overview
            </h1>
            <p className="mt-1 text-xs text-[#475569]">
              Local catalog storage active — add, edit, and upload product images directly.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/atelier-console/products"
              className="rounded-xl border border-[#0F172A]/10 bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F1F5F9]"
            >
              Manage Products
            </Link>
            <Link
              href="/atelier-console/products/new"
              className="rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B82F6]"
            >
              + Add Product
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#0F172A]/[0.08] bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
              Total Products
            </p>
            <p className="mt-2 font-serif text-3xl font-bold text-[#0F172A]">
              {localProducts.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#0F172A]/[0.08] bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
              Active in Store
            </p>
            <p className="mt-2 font-serif text-3xl font-bold text-[#1D4ED8]">
              {activeCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[#0F172A]/[0.08] bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
              Categories
            </p>
            <p className="mt-2 font-serif text-3xl font-bold text-[#0F172A]">
              {localCategories.length}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [
    { count: ordersTodayCount },
    { count: pendingOrdersCount },
    { count: totalProductsCount },
    { count: newInquiriesCount },
    { count: newRfqsCount },
    { count: draftOrSentQuotesCount },
    { count: buyersCount },
    { count: unreadMessagesCount },
    { data: recentOrdersData },
    { data: recentLogsData },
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
      .from('inquiries')
      .select('*', { count: 'exact', head: true })
      .in('status', ['New', 'Contacted', 'Qualified']),
    supabase
      .from('rfqs')
      .select('*', { count: 'exact', head: true })
      .in('status', ['New', 'Under Review']),
    supabase
      .from('quotations')
      .select('*', { count: 'exact', head: true })
      .in('status', ['Draft', 'Sent']),
    supabase.from('buyers').select('*', { count: 'exact', head: true }),
    supabase
      .from('contact_messages')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'new'),
    supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(6),
    supabase
      .from('admin_activity_logs')
      .select('*, actor:profiles(id, full_name)')
      .order('created_at', { ascending: false })
      .limit(8),
  ]);

  const recentOrders = (recentOrdersData ?? []) as Order[];
  const recentLogs = (recentLogsData ?? []) as AdminActivityLog[];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-brand-espresso sm:text-3xl">
            Business Overview
          </h1>
          <p className="mt-1 text-xs text-neutral-500">
            Retail storefront and B2B operations summary.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/atelier-console/quotations/new"
            className="rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-brand-espresso hover:bg-neutral-50"
          >
            + New Quotation
          </Link>
          <Link
            href="/atelier-console/products/new"
            className="rounded-xl bg-brand-espresso px-4 py-2 text-xs font-semibold text-white hover:bg-brand-cognac"
          >
            + Add Product
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/atelier-console/orders"
          className="rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-brand-cognac"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Orders Today
          </p>
          <p className="mt-2 text-3xl font-bold text-brand-espresso">
            {ordersTodayCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-amber-700">
            {pendingOrdersCount ?? 0} pending
          </p>
        </Link>

        <Link
          href="/atelier-console/inquiries"
          className="rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-brand-cognac"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Active Inquiries
          </p>
          <p className="mt-2 text-3xl font-bold text-brand-espresso">
            {newInquiriesCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            B2B pipeline leads
          </p>
        </Link>

        <Link
          href="/atelier-console/rfqs"
          className="rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-brand-cognac"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Open RFQs
          </p>
          <p className="mt-2 text-3xl font-bold text-brand-espresso">
            {newRfqsCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            {draftOrSentQuotesCount ?? 0} active quotations
          </p>
        </Link>

        <Link
          href="/atelier-console/buyers"
          className="rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-brand-cognac"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Buyers &amp; Catalog
          </p>
          <p className="mt-2 text-3xl font-bold text-brand-espresso">
            {buyersCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            {totalProductsCount ?? 0} products &middot; {unreadMessagesCount ?? 0}{' '}
            unread msgs
          </p>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-brand-espresso">
              Recent Orders
            </h2>
            <Link
              href="/atelier-console/orders"
              className="text-xs font-semibold text-brand-cognac hover:underline"
            >
              View all
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-neutral-500">No orders placed yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-neutral-200 text-xs uppercase text-neutral-500">
                  <tr>
                    <th className="py-2 pr-3">Order</th>
                    <th className="py-2 pr-3">Customer</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-neutral-50">
                      <td className="py-2.5 pr-3 font-mono text-xs font-semibold">
                        <Link
                          href={`/atelier-console/orders/${order.id}`}
                          className="text-brand-cognac hover:underline"
                        >
                          #{order.id.slice(0, 8).toUpperCase()}
                        </Link>
                      </td>
                      <td className="py-2.5 pr-3">{order.shipping_name}</td>
                      <td className="py-2.5 pr-3 capitalize">{order.status}</td>
                      <td className="py-2.5 text-right font-semibold">
                        {formatPrice(order.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Admin Activity */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-brand-espresso">
              Recent Activity
            </h2>
            <Link
              href="/atelier-console/logs"
              className="text-xs font-semibold text-brand-cognac hover:underline"
            >
              Full audit log
            </Link>
          </div>

          {recentLogs.length === 0 ? (
            <p className="mt-4 text-sm text-neutral-500">
              No admin activity logged yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-neutral-100 text-xs">
              {recentLogs.map((log) => (
                <li key={log.id} className="py-2.5">
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-brand-espresso">
                      {log.action.replace(/_/g, ' ')}
                    </span>
                    <span className="text-neutral-400">
                      {new Date(log.created_at).toLocaleString('en-PK')}
                    </span>
                  </div>
                  <p className="mt-0.5 text-neutral-600">
                    {log.actor?.full_name || 'Admin'} &middot; {log.entity_type}
                    {log.entity_id ? ` (${log.entity_id.slice(0, 8)})` : ''}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
