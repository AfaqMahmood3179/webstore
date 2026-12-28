import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth/admin';
import { QuotationBuilder } from '@/components/admin/QuotationBuilder';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — Create Quotation',
};

export default async function AdminNewQuotationPage({
  searchParams,
}: {
  searchParams: Promise<{
    buyerId?: string;
    inquiryId?: string;
    rfqId?: string;
  }>;
}) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();

  const [{ data: buyersData }, { data: productsData }] = await Promise.all([
    supabase
      .from('buyers')
      .select('id, company_name, contact_name')
      .order('company_name', { ascending: true }),
    supabase
      .from('products')
      .select('id, name')
      .order('name', { ascending: true }),
  ]);

  const buyers = (buyersData ?? []) as Array<{
    id: string;
    company_name: string;
    contact_name: string;
  }>;
  const products = (productsData ?? []) as Array<{ id: string; name: string }>;

  return (
    <div className="space-y-6">
      <Link
        href="/atelier-console/quotations"
        className="text-xs font-semibold text-brand-cognac hover:underline"
      >
        &larr; Back to Quotations
      </Link>
      <h1 className="font-serif text-2xl font-bold text-brand-espresso sm:text-3xl">
        Create Official Quotation
      </h1>

      {buyers.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 text-sm text-neutral-600">
          No buyer profiles exist yet.{' '}
          <Link href="/atelier-console/buyers" className="font-semibold text-brand-cognac underline">
            Create a buyer profile first
          </Link>
          .
        </div>
      ) : (
        <QuotationBuilder
          buyers={buyers}
          products={products}
          defaultBuyerId={sp.buyerId}
          defaultInquiryId={sp.inquiryId}
          defaultRfqId={sp.rfqId}
        />
      )}
    </div>
  );
}
