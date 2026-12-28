import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth/admin';
import { BUYER_STATUSES } from '@/lib/validators/b2b';
import type { Buyer } from '@/lib/supabase/types';
import { BuyerForm } from '@/components/admin/BuyerForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — Buyers CRM',
};

export default async function AdminBuyersPage({
  searchParams,
}: {
  searchParams: Promise<{ country?: string; company?: string; status?: string }>;
}) {
  const sp = await searchParams;
  const country = sp.country?.trim() || '';
  const company = sp.company?.trim() || '';
  const status = sp.status || 'all';

  const { supabase } = await requireAdmin();

  let query = supabase
    .from('buyers')
    .select('*')
    .order('created_at', { ascending: false });

  if (status !== 'all') {
    query = query.eq('status', status);
  }
  if (country) {
    query = query.ilike('country', `%${country}%`);
  }
  if (company) {
    query = query.or(
      `company_name.ilike.%${company}%,contact_name.ilike.%${company}%,email.ilike.%${company}%`
    );
  }

  const { data } = await query;
  const buyers = (data ?? []) as Buyer[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-brand-espresso sm:text-3xl">
          Buyers &amp; Customers CRM
        </h1>
        <p className="text-xs text-neutral-500">
          {buyers.length} buyer records
        </p>
      </div>

      {/* Filter Bar */}
      <form
        method="GET"
        className="grid gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:flex sm:flex-wrap sm:items-end"
      >
        <div className="flex-1">
          <label className="block text-xs font-medium text-neutral-600">
            Company / Contact / Email
          </label>
          <input
            type="text"
            name="company"
            defaultValue={company}
            placeholder="Search company or contact..."
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-600">
            Country
          </label>
          <input
            type="text"
            name="country"
            defaultValue={country}
            placeholder="Country..."
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm sm:w-40"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-600">
            Status
          </label>
          <select
            name="status"
            defaultValue={status}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm capitalize sm:w-36"
          >
            <option value="all">All</option>
            {BUYER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded-lg bg-brand-espresso px-4 py-2 text-xs font-semibold text-white hover:bg-brand-cognac"
          >
            Filter
          </button>
          <Link
            href="/atelier-console/buyers"
            className="rounded-lg border border-neutral-300 px-3 py-2 text-xs font-medium text-neutral-600"
          >
            Reset
          </Link>
        </div>
      </form>

      {/* Buyers Table */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6">
        {buyers.length === 0 ? (
          <p className="text-sm text-neutral-500">No buyers match your filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 text-xs uppercase text-neutral-500">
                <tr>
                  <th className="py-2 pr-4">Company</th>
                  <th className="py-2 pr-4">Contact</th>
                  <th className="py-2 pr-4">Country</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {buyers.map((b) => (
                  <tr key={b.id} className="hover:bg-neutral-50">
                    <td className="py-3 pr-4">
                      <Link
                        href={`/atelier-console/buyers/${b.id}`}
                        className="font-semibold text-brand-espresso hover:text-brand-cognac hover:underline"
                      >
                        {b.company_name}
                      </Link>
                      {b.website && (
                        <p className="text-xs text-neutral-400">{b.website}</p>
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      <p>{b.contact_name}</p>
                      <p className="text-xs text-neutral-500">{b.email}</p>
                    </td>
                    <td className="py-3 pr-4 text-neutral-600">
                      {b.country || '—'}
                    </td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold capitalize">
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href={`/atelier-console/buyers/${b.id}`}
                        className="rounded border border-neutral-300 px-2.5 py-1 text-xs font-semibold hover:bg-neutral-100"
                      >
                        Open CRM
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <BuyerForm />
    </div>
  );
}
