import type { Metadata } from 'next';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/config';
import { DEMO_CATEGORIES } from '@/lib/demo-catalog';
import { RfqForm } from '@/components/shop/RfqForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Request for Quotation (RFQ)',
  description:
    'Submit technical specifications, materials, quantities, and branding requirements for custom leather and apparel manufacturing.',
};

export default async function RfqPage({
  searchParams,
}: {
  searchParams: Promise<{ design?: string; category?: string }>;
}) {
  const params = await searchParams;
  let initialDesign: Record<string, string> | undefined;
  if (params.design) {
    try {
      const parsed: unknown = JSON.parse(params.design);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        initialDesign = Object.fromEntries(Object.entries(parsed).filter((entry): entry is [string, string] => typeof entry[1] === 'string'));
      }
    } catch {
      initialDesign = undefined;
    }
  }
  let categories: Array<{ id: string; name: string; slug?: string }> = [];
  let defaultName = '';
  let defaultPhone = '';
  let defaultEmail = '';

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const [{ data: catData }, { data: authData }] = await Promise.all([
      supabase
        .from('categories')
        .select('id, name, slug')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
      supabase.auth.getUser(),
    ]);

    categories = (catData ?? []) as Array<{ id: string; name: string; slug?: string }>;

    if (authData.user) {
      defaultEmail = authData.user.email ?? '';
      const { data: prof } = await supabase
        .from('profiles')
        .select('full_name, phone')
        .eq('id', authData.user.id)
        .single();
      defaultName = prof?.full_name ?? '';
      defaultPhone = prof?.phone ?? '';
    }
  } else {
    categories = DEMO_CATEGORIES.map((c) => ({ id: c.id, name: c.name, slug: c.slug }));
  }

  const matchedCategory = params.category
    ? categories.find((c) => c.slug === params.category)
    : undefined;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="glass-pill inline-block px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-tan">
            Custom Manufacturing
          </span>
          <h1 className="mt-2 font-serif text-3xl font-bold text-[#F7EBE0] sm:text-4xl">
            Request for Quotation (RFQ)
          </h1>
          <p className="mt-1 text-sm text-[#C7BCB0]">
            Provide material, sizing, branding, packaging, and destination
            details for an itemized quotation.
          </p>
        </div>

        <Link
          href="/inquiry"
          className="glass-pill px-4 py-2 text-xs font-semibold text-brand-tan hover:bg-[#18181C]/80"
        >
          General B2B Inquiry &rarr;
        </Link>
      </div>

      <RfqForm
        categories={categories}
        defaultName={defaultName}
        defaultPhone={defaultPhone}
        defaultEmail={defaultEmail}
        defaultCategoryId={matchedCategory?.id}
        initialDesign={initialDesign}
      />
    </div>
  );
}