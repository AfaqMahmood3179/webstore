import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth/admin';
import { RFQ_STATUSES } from '@/lib/validators/b2b';
import type { Rfq } from '@/lib/supabase/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — RFQs',
};

export default async function AdminRfqsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const activeStatus = sp.status || 'all';
  const q = sp.q?.trim() || '';

  const { supabase } = await requireAdmin();

  let query = supabase
    .from('rfqs')
    .select('*, category:categories(id, name, slug)')
    .order('created_at', { ascending: false });

  if (activeStatus !== 'all') {
    query = query.eq('status', activeStatus);
  }
  if (q) {
    query = query.or(
      `buyer_name.ilike.%${q}%,company.ilike.%${q}%,email.ilike.%${q}%,material.ilike.%${q}%`
    );
  }

  const { data } = await query;
  const rfqs = (data ?? []) as Rfq[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-brand-espresso sm:text-3xl">
          Requests for Quotation (RFQs)
        </h1>
        <p className="text-xs text-neutral-500">{rfqs.length} RFQs</p>
      </div>

      <form
        method="GET"
        className="grid gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:flex sm:flex-wrap sm:items-end"
      >
        <div className="flex-1">
          <label className="block text-xs font-medium text-neutral-600">
            Search
          </label>
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Buyer, company, email, material..."
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-600">
            Status
          </label>
          <select
            name="status"
            defaultValue={activeStatus}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm sm:w-44"
          >
            <option value="all">All Statuses</option>
            {RFQ_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="rounded-lg bg-brand-espresso px-4 py-2 text-xs font-semibold text-white hover:bg-brand-cognac"
        >
          Filter
        </button>
      </form>

      <div className="rounded-2xl border border-neutral-200 bg-white p-6">
        {rfqs.length === 0 ? (
          <p className="text-sm text-neutral-500">No RFQs found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 text-xs uppercase text-neutral-500">
                <tr>
                  <th className="py-2 pr-4">Company &amp; Buyer</th>
                  <th className="py-2 pr-4">Category / Material</th>
                  <th className="py-2 pr-4">Qty</th>
                  <th className="py-2 pr-4">Destination</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {rfqs.map((r) => (
                  <tr key={r.id} className="hover:bg-neutral-50">
                    <td className="py-3 pr-4">
                      <Link
                        href={`/atelier-console/rfqs/${r.id}`}
                        className="font-semibold text-brand-espresso hover:text-brand-cognac hover:underline"
                      >
                        {r.company}
                      </Link>
                      <p className="text-xs text-neutral-500">
                        {r.buyer_name} &middot; {r.email}
                      </p>
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-medium">{r.category?.name ?? '—'}</p>
                      <p className="text-xs text-neutral-500">{r.material}</p>
                    </td>
                    <td className="py-3 pr-4 font-semibold">{r.quantity}</td>
                    <td className="py-3 pr-4 text-neutral-600">
                      {r.destination_country}
                    </td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold">
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 text-right text-xs text-neutral-500">
                      {new Date(r.created_at).toLocaleDateString('en-PK')}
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
