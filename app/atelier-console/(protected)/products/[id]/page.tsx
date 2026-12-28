import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireProductAdmin } from '@/lib/auth/admin';
import { getLocalCategories, getLocalProductById } from '@/lib/local-catalog';
import type { Category, ProductWithRelations } from '@/lib/supabase/types';
import { ProductForm } from '@/components/admin/ProductForm';
import { ImageManager } from '@/components/admin/ImageManager';
import { VariantManager } from '@/components/admin/VariantManager';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — Edit Product',
};

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, isLocal } = await requireProductAdmin();

  let product: ProductWithRelations | null = null;
  let categories: Category[] = [];

  if (isLocal || !supabase) {
    [product, categories] = await Promise.all([
      getLocalProductById(id),
      getLocalCategories(),
    ]);
  } else {
    const [{ data: productData }, { data: categoriesData }] = await Promise.all([
      supabase
        .from('products')
        .select('*, images:product_images(*), variants:product_variants(*)')
        .eq('id', id)
        .single(),
      supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true }),
    ]);
    product = productData as ProductWithRelations | null;
    categories = (categoriesData ?? []) as Category[];
  }

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/atelier-console/products"
          className="text-xs font-semibold text-brand-cognac hover:underline"
        >
          &larr; Back to Products
        </Link>
        <Link
          href={`/product/${product.slug}`}
          className="text-xs font-semibold text-neutral-600 hover:text-brand-espresso"
        >
          View in store &rarr;
        </Link>
      </div>

      <h1 className="font-serif text-2xl font-bold text-brand-espresso sm:text-3xl">
        Edit: {product.name}
      </h1>

      <ProductForm categories={categories} product={product} />
      <ImageManager productId={product.id} images={product.images ?? []} />
      <VariantManager productId={product.id} variants={product.variants ?? []} />
    </div>
  );
}
