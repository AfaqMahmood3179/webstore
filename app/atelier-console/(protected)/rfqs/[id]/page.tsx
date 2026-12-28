import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/admin';
import type { Rfq } from '@/lib/supabase/types';
import { RfqControls } from '@/components/admin/RfqControls';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — RFQ Detail',
};

export default async function AdminRfqDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const { data } = await supabase
    .from('rfqs')
    .select('*, category:categories(id, name, slug)')
    .eq('id', id)
    .single();

  const rfq = data as Rfq | null;
  if (!rfq) notFound();

  const refLinks = await Promise.all(
    (rfq.reference_images ?? []).map(async (att) => {
      const { data: signed } = await supabase.storage
        .from('b2b-attachments')
        .createSignedUrl(att.path, 3600);
      return { ...att, url: signed?.signedUrl ?? '' };
    })
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/atelier-console/rfqs"
          className="text-xs font-semibold text-brand-cognac hover:underline"
        >
          &larr; Back to RFQs
        </Link>

        <div className="flex flex-wrap gap-2">
          {rfq.buyer_id && (
            <Link
              href={`/atelier-console/buyers/${rfq.buyer_id}`}
              className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-neutral-50"
            >
              View Buyer Profile
            </Link>
          )}
          {rfq.buyer_id && (
            <Link
              href={`/atelier-console/quotations/new?buyerId=${rfq.buyer_id}&rfqId=${rfq.id}${
                rfq.inquiry_id ? `&inquiryId=${rfq.inquiry_id}` : ''
              }`}
              className="rounded-lg bg-brand-espresso px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-cognac"
            >
              + Create Quotation from RFQ
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-5 lg:col-span-2">
          <div className="border-b border-neutral-200 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="font-serif text-2xl font-bold text-brand-espresso">
                RFQ: {rfq.company}
              </h1>
              <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold">
                {rfq.status}
              </span>
            </div>
            <p className="mt-1 text-xs text-neutral-500">
              Ref #{rfq.id.slice(0, 8).toUpperCase()} &middot;{' '}
              {new Date(rfq.created_at).toLocaleString('en-PK')}
            </p>
          </div>

          <div className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase text-neutral-500">
                Buyer Details
              </p>
              <p className="mt-1 font-medium">{rfq.buyer_name}</p>
              <p className="text-neutral-600">{rfq.email}</p>
              <p className="text-neutral-600">{rfq.phone}</p>
              <p className="text-neutral-600">
                Destination: {rfq.destination_country}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-neutral-500">
                Specifications
              </p>
              <p className="mt-1">Category: {rfq.category?.name ?? '—'}</p>
              <p>Material: {rfq.material}</p>
              <p>Quantity: {rfq.quantity} units</p>
              <p>Colors: {rfq.colors || '—'}</p>
              <p>Sizes: {rfq.sizes || '—'}</p>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase text-neutral-500">
              Product Specifications
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-neutral-700">
              {rfq.product_specifications}
            </p>
          </div>

          {rfq.branding_requirements && (
            <div>
              <p className="text-xs font-semibold uppercase text-neutral-500">
                Branding Requirements
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-neutral-700">
                {rfq.branding_requirements}
              </p>
            </div>
          )}

          {rfq.packaging_requirements && (
            <div>
              <p className="text-xs font-semibold uppercase text-neutral-500">
                Packaging Requirements
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-neutral-700">
                {rfq.packaging_requirements}
              </p>
            </div>
          )}

          {rfq.additional_instructions && (
            <div>
              <p className="text-xs font-semibold uppercase text-neutral-500">
                Additional Instructions
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-neutral-700">
                {rfq.additional_instructions}
              </p>
            </div>
          )}

          {refLinks.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase text-neutral-500">
                Reference Images / Files
              </p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {refLinks.map((att, idx) => (
                  <li key={idx}>
                    {att.url ? (
                      <a
                        href={att.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-brand-cognac underline"
                      >
                        {att.name} ({Math.round(att.size_bytes / 1024)} KB)
                      </a>
                    ) : (
                      <span>{att.name}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div>
          <RfqControls
            rfqId={rfq.id}
            currentStatus={rfq.status}
            internalNotes={rfq.internal_notes}
          />
        </div>
      </div>
    </div>
  );
}
