import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/admin';
import type {
  Inquiry,
  InquiryHistoryItem,
  InquiryNote,
} from '@/lib/supabase/types';
import { InquiryControls } from '@/components/admin/InquiryControls';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — Inquiry Detail',
};

export default async function AdminInquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const [
    { data: inquiryData },
    { data: notesData },
    { data: historyData },
    { data: adminsData },
  ] = await Promise.all([
    supabase.from('inquiries').select('*').eq('id', id).single(),
    supabase
      .from('inquiry_notes')
      .select('*, author:profiles(id, full_name)')
      .eq('inquiry_id', id)
      .order('created_at', { ascending: false }),
    supabase
      .from('inquiry_history')
      .select('*, actor:profiles(id, full_name)')
      .eq('inquiry_id', id)
      .order('created_at', { ascending: false }),
    supabase
      .from('profiles')
      .select('id, full_name')
      .eq('role', 'admin')
      .order('full_name', { ascending: true }),
  ]);

  const inquiry = inquiryData as Inquiry | null;
  if (!inquiry) notFound();

  const notes = (notesData ?? []) as InquiryNote[];
  const history = (historyData ?? []) as InquiryHistoryItem[];
  const admins = (adminsData ?? []) as Array<{
    id: string;
    full_name: string | null;
  }>;

  // Generate signed URLs for private B2B attachments
  const attachmentLinks = await Promise.all(
    (inquiry.attachments ?? []).map(async (att) => {
      const { data } = await supabase.storage
        .from('b2b-attachments')
        .createSignedUrl(att.path, 3600);
      return { ...att, url: data?.signedUrl ?? '' };
    })
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/atelier-console/inquiries"
          className="text-xs font-semibold text-brand-cognac hover:underline"
        >
          &larr; Back to B2B Inquiries
        </Link>

        <div className="flex flex-wrap gap-2">
          {inquiry.buyer_id && (
            <Link
              href={`/atelier-console/buyers/${inquiry.buyer_id}`}
              className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-neutral-50"
            >
              View Buyer Profile
            </Link>
          )}
          {inquiry.buyer_id && (
            <Link
              href={`/atelier-console/quotations/new?buyerId=${inquiry.buyer_id}&inquiryId=${inquiry.id}`}
              className="rounded-lg bg-brand-espresso px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-cognac"
            >
              + Create Quotation
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-5">
            <div className="border-b border-neutral-200 pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="font-serif text-2xl font-bold text-brand-espresso">
                  {inquiry.company}
                </h1>
                <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold">
                  {inquiry.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-neutral-500">
                Ref #{inquiry.id.slice(0, 8).toUpperCase()} &middot;{' '}
                {new Date(inquiry.created_at).toLocaleString('en-PK')}
              </p>
            </div>

            <div className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase text-neutral-500">
                  Contact
                </p>
                <p className="mt-1 font-medium">{inquiry.name}</p>
                <p className="text-neutral-600">{inquiry.business_email}</p>
                <p className="text-neutral-600">{inquiry.phone}</p>
                <p className="text-neutral-600">{inquiry.country}</p>
                {inquiry.website && (
                  <p className="text-xs text-brand-cognac">{inquiry.website}</p>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-neutral-500">
                  Requirements Summary
                </p>
                <p className="mt-1 font-medium">{inquiry.inquiry_type}</p>
                <p className="text-neutral-600">
                  Product: {inquiry.product_name || 'General / Custom'}
                </p>
                <p className="text-neutral-600">
                  Est. Qty: {inquiry.estimated_quantity ?? 'Not specified'}
                </p>
                <p className="text-neutral-600">
                  Target Market: {inquiry.target_market || '—'}
                </p>
              </div>
            </div>

            {inquiry.material_requirements && (
              <div>
                <p className="text-xs font-semibold uppercase text-neutral-500">
                  Material Requirements
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-neutral-700">
                  {inquiry.material_requirements}
                </p>
              </div>
            )}

            {inquiry.customization_requirements && (
              <div>
                <p className="text-xs font-semibold uppercase text-neutral-500">
                  Customization Requirements
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-neutral-700">
                  {inquiry.customization_requirements}
                </p>
              </div>
            )}

            {inquiry.additional_message && (
              <div>
                <p className="text-xs font-semibold uppercase text-neutral-500">
                  Additional Message
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-neutral-700">
                  {inquiry.additional_message}
                </p>
              </div>
            )}

            {attachmentLinks.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase text-neutral-500">
                  Attachments
                </p>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {attachmentLinks.map((att, i) => (
                    <li key={i}>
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
                        <span className="text-neutral-500">{att.name}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-6">
            <h2 className="font-serif text-lg font-bold text-brand-espresso">
              Internal Notes ({notes.length})
            </h2>
            {notes.length === 0 ? (
              <p className="mt-3 text-sm text-neutral-500">No internal notes yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-neutral-100 text-sm">
                {notes.map((n) => (
                  <li key={n.id} className="py-3">
                    <p className="whitespace-pre-wrap text-neutral-800">{n.note}</p>
                    <p className="mt-1 text-xs text-neutral-400">
                      {n.author?.full_name || 'Admin'} &middot;{' '}
                      {new Date(n.created_at).toLocaleString('en-PK')}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* History */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-6">
            <h2 className="font-serif text-lg font-bold text-brand-espresso">
              Inquiry History
            </h2>
            <ul className="mt-3 divide-y divide-neutral-100 text-xs">
              {history.map((h) => (
                <li key={h.id} className="flex justify-between gap-4 py-2.5">
                  <div>
                    <span className="font-semibold text-brand-espresso">
                      {h.action}
                    </span>
                    {h.from_value && (
                      <span className="text-neutral-500">
                        {' '}
                        from {h.from_value}
                      </span>
                    )}
                    {h.to_value && (
                      <span className="text-neutral-700"> &rarr; {h.to_value}</span>
                    )}
                    <span className="text-neutral-400">
                      {' '}
                      ({h.actor?.full_name || 'System'})
                    </span>
                  </div>
                  <span className="shrink-0 text-neutral-400">
                    {new Date(h.created_at).toLocaleString('en-PK')}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div>
          <InquiryControls
            inquiryId={inquiry.id}
            currentStatus={inquiry.status}
            assignedTo={inquiry.assigned_to}
            admins={admins}
          />
        </div>
      </div>
    </div>
  );
}
