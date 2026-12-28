import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Download } from 'lucide-react';
import { requireAdmin } from '@/lib/auth/admin';
import type { Buyer, Quotation, QuotationItem } from '@/lib/supabase/types';
import { QuotationActions } from '@/components/admin/QuotationActions';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — Quotation Detail',
};

export default async function AdminQuotationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const { data } = await supabase
    .from('quotations')
    .select('*, buyer:buyers(*), items:quotation_items(*)')
    .eq('id', id)
    .single();

  const quote = data as Quotation | null;
  if (!quote || !quote.buyer) notFound();

  const buyer = quote.buyer as Buyer;
  const items = [...((quote.items ?? []) as QuotationItem[])].sort(
    (a, b) => a.sort_order - b.sort_order
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/atelier-console/quotations"
          className="text-xs font-semibold text-brand-cognac hover:underline"
        >
          &larr; Back to Quotations
        </Link>

        <a
          href={`/api/admin/quotations/${quote.id}/pdf`}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-espresso px-4 py-2 text-xs font-semibold text-white hover:bg-brand-cognac"
        >
          <Download className="h-3.5 w-3.5" />
          Download PDF
        </a>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-6 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-200 pb-4">
            <div>
              <h1 className="font-mono text-2xl font-bold text-brand-espresso">
                {quote.quote_number}
              </h1>
              <p className="mt-1 text-xs text-neutral-500">
                Valid until {quote.valid_until} &middot; Currency:{' '}
                {quote.currency}
                {quote.sent_at &&
                  ` · Sent ${new Date(quote.sent_at).toLocaleString('en-PK')}`}
              </p>
            </div>
            <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold">
              {quote.status}
            </span>
          </div>

          <div className="rounded-xl bg-neutral-50 p-4 text-sm">
            <p className="text-xs font-semibold uppercase text-neutral-500">
              Prepared For
            </p>
            <Link
              href={`/atelier-console/buyers/${buyer.id}`}
              className="mt-1 inline-block font-semibold text-brand-cognac hover:underline"
            >
              {buyer.company_name}
            </Link>
            <p className="text-neutral-700">
              {buyer.contact_name} &middot; {buyer.email}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 text-xs uppercase text-neutral-500">
                <tr>
                  <th className="py-2 pr-3">Item</th>
                  <th className="py-2 pr-3">Qty</th>
                  <th className="py-2 pr-3">Unit Price</th>
                  <th className="py-2 text-right">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pr-3">
                      <p className="font-semibold">{item.title}</p>
                      {item.specifications && (
                        <p className="text-xs text-neutral-500">
                          {item.specifications}
                        </p>
                      )}
                    </td>
                    <td className="py-3 pr-3">{item.quantity}</td>
                    <td className="py-3 pr-3">
                      {quote.currency} {Number(item.unit_price).toFixed(2)}
                    </td>
                    <td className="py-3 text-right font-semibold">
                      {quote.currency} {Number(item.line_total).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="ml-auto max-w-xs space-y-1.5 border-t border-neutral-200 pt-4 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span>
                {quote.currency} {Number(quote.subtotal).toFixed(2)}
              </span>
            </div>
            {Number(quote.discount) > 0 && (
              <div className="flex justify-between text-neutral-600">
                <span>Discount</span>
                <span>
                  -{quote.currency} {Number(quote.discount).toFixed(2)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-neutral-600">
              <span>Shipping</span>
              <span>
                {quote.currency} {Number(quote.shipping_cost).toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between border-t border-neutral-200 pt-2 text-base font-bold text-brand-espresso">
              <span>Total</span>
              <span>
                {quote.currency} {Number(quote.total).toFixed(2)}
              </span>
            </div>
          </div>

          <div className="grid gap-4 border-t border-neutral-200 pt-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase text-neutral-500">
                Payment Terms
              </p>
              <p className="mt-1 whitespace-pre-wrap">{quote.payment_terms}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-neutral-500">
                Delivery Terms
              </p>
              <p className="mt-1 whitespace-pre-wrap">{quote.delivery_terms}</p>
            </div>
          </div>

          {quote.notes && (
            <div className="text-sm">
              <p className="text-xs font-semibold uppercase text-neutral-500">
                Notes
              </p>
              <p className="mt-1 whitespace-pre-wrap text-neutral-700">
                {quote.notes}
              </p>
            </div>
          )}
        </div>

        <div>
          <QuotationActions
            quotationId={quote.id}
            currentStatus={quote.status}
            buyerEmail={buyer.email}
          />
        </div>
      </div>
    </div>
  );
}
