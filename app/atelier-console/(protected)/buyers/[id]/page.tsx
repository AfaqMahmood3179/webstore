import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/admin';
import { formatPrice } from '@/lib/config';
import type {
  Buyer,
  Inquiry,
  Order,
  Quotation,
  Rfq,
} from '@/lib/supabase/types';
import { BuyerForm } from '@/components/admin/BuyerForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — Buyer 360°',
};

export default async function AdminBuyerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const { data: buyerData } = await supabase
    .from('buyers')
    .select('*')
    .eq('id', id)
    .single();

  const buyer = buyerData as Buyer | null;
  if (!buyer) notFound();

  const [
    { data: inqData },
    { data: rfqData },
    { data: quoteData },
    { data: orderData },
  ] = await Promise.all([
    supabase
      .from('inquiries')
      .select('*')
      .eq('buyer_id', buyer.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('rfqs')
      .select('*')
      .eq('buyer_id', buyer.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('quotations')
      .select('*')
      .eq('buyer_id', buyer.id)
      .order('created_at', { ascending: false }),
    buyer.profile_id
      ? supabase
          .from('orders')
          .select('*')
          .eq('user_id', buyer.profile_id)
          .order('created_at', { ascending: false })
      : Promise.resolve({ data: [] }),
  ]);

  const inquiries = (inqData ?? []) as Inquiry[];
  const rfqs = (rfqData ?? []) as Rfq[];
  const quotations = (quoteData ?? []) as Quotation[];
  const orders = (orderData ?? []) as Order[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/atelier-console/buyers"
          className="text-xs font-semibold text-brand-cognac hover:underline"
        >
          &larr; Back to Buyers CRM
        </Link>

        <Link
          href={`/atelier-console/quotations/new?buyerId=${buyer.id}`}
          className="rounded-lg bg-brand-espresso px-4 py-2 text-xs font-semibold text-white hover:bg-brand-cognac"
        >
          + Create Quotation
        </Link>
      </div>

      <h1 className="font-serif text-2xl font-bold text-brand-espresso sm:text-3xl">
        {buyer.company_name}
      </h1>

      <BuyerForm buyer={buyer} />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Inquiry History */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <h2 className="font-serif text-lg font-bold text-brand-espresso">
            Inquiry History ({inquiries.length})
          </h2>
          {inquiries.length === 0 ? (
            <p className="mt-3 text-sm text-neutral-500">No inquiries.</p>
          ) : (
            <ul className="mt-3 divide-y divide-neutral-100 text-sm">
              {inquiries.map((inq) => (
                <li key={inq.id} className="flex justify-between py-2.5">
                  <div>
                    <Link
                      href={`/atelier-console/inquiries/${inq.id}`}
                      className="font-semibold text-brand-cognac hover:underline"
                    >
                      {inq.inquiry_type}
                    </Link>
                    <p className="text-xs text-neutral-500">
                      {inq.product_name || 'General'} &middot; Qty{' '}
                      {inq.estimated_quantity ?? '—'}
                    </p>
                  </div>
                  <span className="text-xs font-semibold">{inq.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* RFQ History */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <h2 className="font-serif text-lg font-bold text-brand-espresso">
            RFQ History ({rfqs.length})
          </h2>
          {rfqs.length === 0 ? (
            <p className="mt-3 text-sm text-neutral-500">No RFQs.</p>
          ) : (
            <ul className="mt-3 divide-y divide-neutral-100 text-sm">
              {rfqs.map((r) => (
                <li key={r.id} className="flex justify-between py-2.5">
                  <div>
                    <Link
                      href={`/atelier-console/rfqs/${r.id}`}
                      className="font-semibold text-brand-cognac hover:underline"
                    >
                      {r.material} (Qty {r.quantity})
                    </Link>
                    <p className="text-xs text-neutral-500">
                      {r.destination_country}
                    </p>
                  </div>
                  <span className="text-xs font-semibold">{r.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Quotations */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <h2 className="font-serif text-lg font-bold text-brand-espresso">
            Quotations ({quotations.length})
          </h2>
          {quotations.length === 0 ? (
            <p className="mt-3 text-sm text-neutral-500">No quotations.</p>
          ) : (
            <ul className="mt-3 divide-y divide-neutral-100 text-sm">
              {quotations.map((q) => (
                <li key={q.id} className="flex justify-between py-2.5">
                  <div>
                    <Link
                      href={`/atelier-console/quotations/${q.id}`}
                      className="font-mono font-semibold text-brand-cognac hover:underline"
                    >
                      {q.quote_number}
                    </Link>
                    <p className="text-xs text-neutral-500">
                      Valid until {q.valid_until}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {q.currency} {Number(q.total).toLocaleString()}
                    </p>
                    <p className="text-xs text-neutral-500">{q.status}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Orders */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <h2 className="font-serif text-lg font-bold text-brand-espresso">
            Retail Orders ({orders.length})
          </h2>
          {orders.length === 0 ? (
            <p className="mt-3 text-sm text-neutral-500">
              No linked retail orders.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-neutral-100 text-sm">
              {orders.map((o) => (
                <li key={o.id} className="flex justify-between py-2.5">
                  <Link
                    href={`/atelier-console/orders/${o.id}`}
                    className="font-mono font-semibold text-brand-cognac hover:underline"
                  >
                    #{o.id.slice(0, 8).toUpperCase()}
                  </Link>
                  <span className="font-semibold">{formatPrice(o.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
