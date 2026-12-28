import type { Metadata } from 'next';
import Link from 'next/link';
import { Download } from 'lucide-react';
import { requireAdmin } from '@/lib/auth/admin';
import { INQUIRY_STATUSES } from '@/lib/validators/b2b';
import type { Inquiry } from '@/lib/supabase/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — B2B Inquiries',
};

export default async function AdminInquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; country?: string }>;
}) {
  const sp = await searchParams;
  const activeStatus = sp.status || 'all';
  const q = sp.q?.trim() || '';
  const country = sp.country?.trim() || '';

  const { supabase } = await requireAdmin();

  let query = supabase
    .from('inquiries')
    .select('*')
    .order('created_at', { ascending: false });

  if (activeStatus !== 'all') {
    query = query.eq('status', activeStatus);
  }
  if (country) {
    query = query.ilike('country', `%${country}%`);
  }
  if (q) {
    query = query.or(
      `name.ilike.%${q}%,company.ilike.%${q}%,business_email.ilike.%${q}%,product_name.ilike.%${q}%`
    );
  }

  const { data } = await query;
  const inquiries = (data ?? []) as Inquiry[];

  const exportParams = new URLSearchParams();
  if (activeStatus !== 'all') exportParams.set('status', activeStatus);
  if (q) exportParams.set('q', q);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-brand-espresso sm:text-3xl">
            B2B Inquiries
          </h1>
          <p className="text-xs text-neutral-500">
            {inquiries.length} inquiries matching filters
          </p>
        </div>

        <a
          href={`/api/admin/inquiries/export?${exportParams.toString()}`}
          className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-brand-espresso hover:bg-neutral-50"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </a>
      </div>

      {/* Filters */}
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
            placeholder="Name, company, email, product..."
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
            placeholder="UK, USA, UAE..."
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm sm:w-40"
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
            {INQUIRY_STATUSES.map((s) => (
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
            Apply
          </button>
          <Link
            href="/atelier-console/inquiries"
            className="rounded-lg border border-neutral-300 px-3 py-2 text-xs font-medium text-neutral-600"
          >
            Reset
          </Link>
        </div>
      </form>

      <div className="rounded-2xl border border-neutral-200 bg-white p-6">
        {inquiries.length === 0 ? (
          <p className="text-sm text-neutral-500">No inquiries found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 text-xs uppercase text-neutral-500">
                <tr>
                  <th className="py-2 pr-4">Company &amp; Contact</th>
                  <th className="py-2 pr-4">Country</th>
                  <th className="py-2 pr-4">Type / Product</th>
                  <th className="py-2 pr-4">Est. Qty</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {inquiries.map((inq) => (
                  <tr key={inq.id} className="hover:bg-neutral-50">
                    <td className="py-3 pr-4">
                      <Link
                        href={`/atelier-console/inquiries/${inq.id}`}
                        className="font-semibold text-brand-espresso hover:text-brand-cognac hover:underline"
                      >
                        {inq.company}
                      </Link>
                      <p className="text-xs text-neutral-500">
                        {inq.name} &middot; {inq.business_email}
                      </p>
                    </td>
                    <td className="py-3 pr-4 text-neutral-600">{inq.country}</td>
                    <td className="py-3 pr-4">
                      <p className="font-medium">{inq.inquiry_type}</p>
                      {inq.product_name && (
                        <p className="text-xs text-neutral-500">
                          {inq.product_name}
                        </p>
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      {inq.estimated_quantity ?? '—'}
                    </td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold text-brand-espresso">
                        {inq.status}
                      </span>
                    </td>
                    <td className="py-3 text-right text-xs text-neutral-500">
                      {new Date(inq.created_at).toLocaleDateString('en-PK')}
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
