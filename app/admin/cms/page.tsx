import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth/admin';
import type { WebsiteContent } from '@/lib/supabase/types';
import {
  CmsSectionCard,
  ProductDescriptionRow,
} from '@/components/admin/CmsEditor';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — Website CMS',
};

export default async function AdminCmsPage() {
  const { supabase } = await requireAdmin();

  const [{ data: cmsData }, { data: prodData }] = await Promise.all([
    supabase
      .from('website_content')
      .select('*')
      .order('key', { ascending: true }),
    supabase
      .from('products')
      .select('id, name, description')
      .order('name', { ascending: true }),
  ]);

  const sections = (cmsData ?? []) as WebsiteContent[];
  const products = (prodData ?? []) as Array<{
    id: string;
    name: string;
    description: string | null;
  }>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-bold text-brand-espresso sm:text-3xl">
          Website CMS
        </h1>
        <p className="mt-1 text-xs text-neutral-500">
          Manage homepage banners, About Us, Services, Manufacturing, FAQs,
          Testimonials, Contact, Footer, Social links, and SEO metadata live.
        </p>
      </div>

      <div className="space-y-5">
        {sections.map((item) => (
          <CmsSectionCard key={item.id} item={item} />
        ))}
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4">
        <h2 className="font-serif text-lg font-bold text-brand-espresso">
          Product Descriptions ({products.length})
        </h2>
        <div className="space-y-3">
          {products.map((p) => (
            <ProductDescriptionRow key={p.id} product={p} />
          ))}
        </div>
      </div>
    </div>
  );
}
