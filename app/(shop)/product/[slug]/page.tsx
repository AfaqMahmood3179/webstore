import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/config';
import { getLocalProductBySlug } from '@/lib/local-catalog';
import type { ProductWithRelations } from '@/lib/supabase/types';
import { ProductDetailClient } from '@/components/shop/ProductDetailClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  if (!isSupabaseConfigured()) {
    const localProd = await getLocalProductBySlug(slug);
    return localProd
      ? { title: localProd.name, description: localProd.description ?? undefined }
      : { title: 'Product Not Found' };
  }

  try {
    const supabase = await createClient();
    const { data: product } = await supabase
      .from('products')
      .select('name, description')
      .eq('slug', slug)
      .eq('is_active', true)
      .single();

    if (product) {
      return {
        title: product.name,
        description:
          product.description || `Order ${product.name} with Cash on Delivery.`,
      };
    }
  } catch {
    // Fall through to local catalog
  }

  const localProd = await getLocalProductBySlug(slug);
  if (!localProd) {
    return { title: 'Product Not Found' };
  }

  return {
    title: localProd.name,
    description:
      localProd.description || `Order ${localProd.name} with Cash on Delivery.`,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let product: ProductWithRelations | null = null;

  if (!isSupabaseConfigured()) {
    product = await getLocalProductBySlug(slug);
  } else {
    try {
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

      product = (data as ProductWithRelations | null) ?? null;
    } catch {
      product = null;
    }

    if (!product) {
      product = await getLocalProductBySlug(slug);
    }
  }

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav className="mb-6 text-xs text-slate-400">
        <Link href="/" className="hover:text-brand-tan">
          Home
        </Link>{' '}
        /{' '}
        {product.category && (
          <>
            <Link
              href={`/category/${product.category.slug}`}
              className="hover:text-brand-tan"
            >
              {product.category.name}
            </Link>{' '}
            /{' '}
          </>
        )}
        <span className="font-medium text-white">{product.name}</span>
      </nav>

      <ProductDetailClient product={product} />
    </div>
  );
}
