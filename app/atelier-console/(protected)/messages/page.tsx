import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth/admin';
import { CONTACT_STATUSES } from '@/lib/validators/b2b';
import type { ContactMessage } from '@/lib/supabase/types';
import { updateContactMessageAction } from '@/app/atelier-console/(protected)/messages/actions';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — Contact Messages',
};

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const sp = await searchParams;
  const activeStatus = sp.status || 'all';
  const { supabase } = await requireAdmin();

  let query = supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });

  if (activeStatus !== 'all') {
    query = query.eq('status', activeStatus);
  }

  const { data } = await query;
  const messages = (data ?? []) as ContactMessage[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-brand-espresso sm:text-3xl">
            Contact Messages
          </h1>
          <p className="text-xs text-neutral-500">
            {messages.length} messages
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/atelier-console/messages"
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              activeStatus === 'all'
                ? 'bg-brand-espresso text-white'
                : 'border border-neutral-300 bg-white'
            }`}
          >
            All
          </Link>
          {CONTACT_STATUSES.map((s) => (
            <Link
              key={s}
              href={`/atelier-console/messages?status=${s}`}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                activeStatus === s
                  ? 'bg-brand-espresso text-white'
                  : 'border border-neutral-300 bg-white'
              }`}
            >
              {s}
            </Link>
          ))}
        </div>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 text-sm text-neutral-500">
          No contact messages found.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-neutral-100 pb-3">
                <div>
                  <h2 className="font-semibold text-brand-espresso">
                    {m.subject}
                  </h2>
                  <p className="text-xs text-neutral-500">
                    {m.name} &middot; {m.email}
                    {m.phone ? ` · ${m.phone}` : ''} &middot;{' '}
                    {new Date(m.created_at).toLocaleString('en-PK')}
                  </p>
                </div>
                <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold capitalize">
                  {m.status}
                </span>
              </div>

              <p className="whitespace-pre-wrap text-sm text-neutral-700">
                {m.message}
              </p>

              <form
                action={updateContactMessageAction}
                className="flex flex-wrap items-center gap-2 border-t border-neutral-100 pt-3"
              >
                <input type="hidden" name="id" value={m.id} />
                <select
                  name="status"
                  defaultValue={m.status}
                  className="rounded-lg border border-neutral-300 px-2.5 py-1.5 text-xs capitalize"
                >
                  {CONTACT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  name="internal_notes"
                  defaultValue={m.internal_notes ?? ''}
                  placeholder="Internal response note..."
                  className="flex-1 rounded-lg border border-neutral-300 px-3 py-1.5 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-brand-espresso px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-cognac"
                >
                  Save
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
