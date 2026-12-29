import type { Metadata } from 'next';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/config';
import { getLocalProducts } from '@/lib/local-catalog';
import { InquiryForm } from '@/components/shop/InquiryForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'B2B & Wholesale Inquiry',
  description:
    'Submit a B2B, wholesale, private-label OEM, or custom uniform inquiry without creating an account.',
};

export default async function InquiryPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  const params = await searchParams;
  let products: Array<{ id: string; name: string }> = [];

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from('products')
      .select('id, name')
      .eq('is_active', true)
      .order('name', { ascending: true });
    products = (data ?? []) as Array<{ id: string; name: string }>;
  } else {
    const localProds = await getLocalProducts();
    products = localProds.map((p) => ({ id: p.id, name: p.name }));
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="glass-pill inline-block px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-tan">
            Global B2B Trade Desk
          </span>
          <h1 className="mt-2 font-serif text-3xl font-bold text-[#F7EBE0] sm:text-4xl">
            B2B &amp; Private Label Inquiry
          </h1>
          <p className="mt-1 text-sm text-[#C7BCB0]">
            No account required. Share your company details, product interest,
            and target volume.
          </p>
        </div>

        <Link
          href="/rfq"
          className="glass-pill px-4 py-2 text-xs font-semibold text-brand-tan hover:bg-[#18181C]/80"
        >
          Need detailed custom specs? Go to RFQ &rarr;
        </Link>
      </div>

      <InquiryForm
        products={products}
        preselectedProductId={params.product}
      />
    </div>
  );
}