import type { Metadata } from 'next';
import Link from 'next/link';
import { requireProductAdmin } from '@/lib/auth/admin';
import { getLocalCategories } from '@/lib/local-catalog';
import type { Category } from '@/lib/supabase/types';
import { ProductForm } from '@/components/admin/ProductForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — Add Product',
};

export default async function AdminNewProductPage() {
  const { supabase, isLocal } = await requireProductAdmin();

  let categories: Category[] = [];
  if (isLocal || !supabase) {
    categories = await getLocalCategories();
  } else {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true });
    categories = (data ?? []) as Category[];
  }

  return (
    <div className="space-y-6">
      <Link
        href="/atelier-console/products"
        className="text-xs font-semibold text-brand-cognac hover:underline"
      >
        &larr; Back to Products
      </Link>
      <h1 className="font-serif text-2xl font-bold text-brand-espresso sm:text-3xl">
        Create Product
      </h1>
      <ProductForm categories={categories} />
    </div>
  );
}
