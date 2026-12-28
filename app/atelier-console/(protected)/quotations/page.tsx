import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth/admin';
import { QUOTATION_STATUSES } from '@/lib/validators/b2b';
import type { Quotation } from '@/lib/supabase/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — Quotations',
};

export default async function AdminQuotationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const sp = await searchParams;
  const activeStatus = sp.status || 'all';
  const { supabase } = await requireAdmin();

  let query = supabase
    .from('quotations')
    .select('*, buyer:buyers(id, company_name, contact_name)')
    .order('created_at', { ascending: false });

  if (activeStatus !== 'all') {
    query = query.eq('status', activeStatus);
  }

  const { data } = await query;
  const quotations = (data ?? []) as Quotation[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-brand-espresso sm:text-3xl">
            Quotations
          </h1>
          <p className="text-xs text-neutral-500">
            {quotations.length} quotations
          </p>
        </div>

        <Link
          href="/atelier-console/quotations/new"
          className="rounded-xl bg-brand-espresso px-4 py-2 text-xs font-semibold text-white hover:bg-brand-cognac"
        >
          + Create Quotation
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/atelier-console/quotations"
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
            activeStatus === 'all'
              ? 'bg-brand-espresso text-white'
              : 'border border-neutral-300 bg-white text-neutral-700'
          }`}
        >
          All
        </Link>
        {QUOTATION_STATUSES.map((s) => (
          <Link
            key={s}
            href={`/atelier-console/quotations?status=${s}`}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              activeStatus === s
                ? 'bg-brand-espresso text-white'
                : 'border border-neutral-300 bg-white text-neutral-700'
            }`}
          >
            {s}
          </Link>
        ))}
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white p-6">
        {quotations.length === 0 ? (
          <p className="text-sm text-neutral-500">No quotations found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 text-xs uppercase text-neutral-500">
                <tr>
                  <th className="py-2 pr-4">Quote #</th>
                  <th className="py-2 pr-4">Buyer</th>
                  <th className="py-2 pr-4">Valid Until</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {quotations.map((q) => (
                  <tr key={q.id} className="hover:bg-neutral-50">
                    <td className="py-3 pr-4 font-mono text-xs font-semibold">
                      <Link
                        href={`/atelier-console/quotations/${q.id}`}
                        className="text-brand-cognac hover:underline"
                      >
                        {q.quote_number}
                      </Link>
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-medium">
                        {q.buyer?.company_name ?? '—'}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {q.buyer?.contact_name ?? ''}
                      </p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-neutral-600">
                      {q.valid_until}
                    </td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold">
                        {q.status}
                      </span>
                    </td>
                    <td className="py-3 text-right font-semibold">
                      {q.currency} {Number(q.total).toFixed(2)}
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
