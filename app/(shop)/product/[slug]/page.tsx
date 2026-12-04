import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { ProductWithRelations } from '@/lib/supabase/types';
import { ProductDetailClient } from '@/components/shop/ProductDetailClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: product } = await supabase
    .from('products')
    .select('name, description')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (!product) {
    return { title: 'Product Not Found' };
  }

  return {
    title: product.name,
    description:
      product.description || `Order ${product.name} with Cash on Delivery.`,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from('products')
    .select(
      `
      *,
      category:categories(*),
      images:product_images(*),
      variants:product_variants(*)
    `
    )
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  const product = data as ProductWithRelations | null;
  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav className="mb-6 text-xs text-neutral-500">
        <Link href="/" className="hover:text-brand-cognac">
          Home
        </Link>{' '}
        /{' '}
        {product.category && (
          <>
            <Link
              href={`/category/${product.category.slug}`}
              className="hover:text-brand-cognac"
            >
              {product.category.name}
            </Link>{' '}
            /{' '}
          </>
        )}
        <span className="font-medium text-brand-espresso">{product.name}</span>
      </nav>

      <ProductDetailClient product={product} />
    </div>
  );
}
