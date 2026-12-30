import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Check } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/config';
import {
  getLocalCategories,
  getLocalProducts,
} from '@/lib/local-catalog';
import { RACK_COLLECTIONS } from '@/lib/catalog-collections';
import type { Category, ProductWithRelations } from '@/lib/supabase/types';
import { ProductCard } from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  if (!isSupabaseConfigured()) {
    const localCats = await getLocalCategories();
    const localCat = localCats.find((c) => c.slug === slug);
    return localCat
      ? { title: localCat.name, description: `Shop ${localCat.name}.` }
      : { title: 'Category Not Found' };
  }

  try {
    const supabase = await createClient();
    const { data: category } = await supabase
      .from('categories')
      .select('name')
      .eq('slug', slug)
      .eq('is_active', true)
      .single();

    if (category) {
      return {
        title: category.name,
        description: `Shop ${category.name} crafted with quality materials and Cash on Delivery.`,
      };
    }
  } catch {
    // Fall through to local catalog
  }

  const localCats = await getLocalCategories();
  const localCat = localCats.find((c) => c.slug === slug);
  if (!localCat) {
    return { title: 'Category Not Found' };
  }

  return {
    title: localCat.name,
    description: `Shop ${localCat.name} crafted with quality materials and Cash on Delivery.`,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string; minPrice?: string; maxPrice?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const sort = sp.sort || 'newest';
  const minPrice = sp.minPrice ? Number(sp.minPrice) : null;
  const maxPrice = sp.maxPrice ? Number(sp.maxPrice) : null;

  let category: Category | null = null;
  let products: ProductWithRelations[] = [];

  if (!isSupabaseConfigured()) {
    const localCats = await getLocalCategories();
    category = localCats.find((c) => c.slug === slug) ?? null;
    if (!category) notFound();
    products = await getLocalProducts({
      categorySlug: slug,
      minPrice,
      maxPrice,
      sort,
    });
  } else {
    try {
      const supabase = await createClient();

      const { data: categoryData } = await supabase
        .from('categories')
        .select('*')
        .eq('slug', slug)
        .eq('is_active', true)
        .single();

      category = (categoryData as Category | null) ?? null;

      if (category) {
        let query = supabase
          .from('products')
          .select(
            `
            *,
            category:categories(*),
            images:product_images(*),
            variants:product_variants(*)
          `
          )
          .eq('category_id', category.id)
          .eq('is_active', true);

        if (minPrice !== null && Number.isFinite(minPrice)) {
          query = query.gte('base_price', minPrice);
        }
        if (maxPrice !== null && Number.isFinite(maxPrice)) {
          query = query.lte('base_price', maxPrice);
        }

        if (sort === 'price_asc') {
          query = query.order('base_price', { ascending: true });
        } else if (sort === 'price_desc') {
          query = query.order('base_price', { ascending: false });
        } else {
          query = query.order('created_at', { ascending: false });
        }

        const { data: productsData } = await query;
        products = (productsData ?? []) as ProductWithRelations[];
      }
    } catch {
      category = null;
      products = [];
    }

    if (!category) {
      const localCats = await getLocalCategories();
      category = localCats.find((c) => c.slug === slug) ?? null;
      if (!category) notFound();
    }

    if (products.length === 0) {
      products = await getLocalProducts({
        categorySlug: slug,
        minPrice,
        maxPrice,
        sort,
      });
    }
  }

  const matchedCollection = RACK_COLLECTIONS.find(
    (c) => c.categorySlug === slug
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav className="text-xs text-[#C7BCB0]">
        <Link href="/" className="hover:text-[#CC9E4A]">
          Home
        </Link>{' '}
        /{' '}
        <Link href="/shop" className="hover:text-[#CC9E4A]">
          Shop
        </Link>{' '}
        / <span className="font-medium text-[#F7EBE0]">{category.name}</span>
      </nav>

      <div className="mt-3">
        <h1 className="font-serif text-3xl font-semibold text-[#F7EBE0] sm:text-4xl">
          {category.name}
        </h1>
        <p className="mt-1 text-sm text-[#C7BCB0]">
          {products.length > 0
            ? `${products.length} ${products.length === 1 ? 'item' : 'items'} in ${category.name}`
            : `Custom B2B & private-label manufacturing for ${category.name}`}
        </p>
      </div>

      {/* Price Filter & Sort (shown when catalog products exist) */}
      {products.length > 0 && (
        <form
          method="GET"
          className="glass-panel mt-5 grid grid-cols-2 gap-3 p-4 sm:flex sm:flex-wrap sm:items-end"
        >
          <div>
            <label className="block text-xs font-medium text-[#C7BCB0]">
              Min Price (PKR)
            </label>
            <input
              type="number"
              name="minPrice"
              min={0}
              defaultValue={sp.minPrice ?? ''}
              placeholder="0"
              className="glass-input mt-1 sm:w-32"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#C7BCB0]">
              Max Price (PKR)
            </label>
            <input
              type="number"
              name="maxPrice"
              min={0}
              defaultValue={sp.maxPrice ?? ''}
              placeholder="50000"
              className="glass-input mt-1 sm:w-32"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#C7BCB0]">Sort by</label>
            <select
              name="sort"
              defaultValue={sort}
              className="glass-input mt-1 sm:w-44 [&>option]:bg-[#18181C] [&>option]:text-[#F7EBE0]"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
          <div className="col-span-2 flex items-center gap-2 sm:col-span-1">
            <button
              type="submit"
              className="rounded-sm bg-[#CC9E4A] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0B0B0D] hover:bg-[#DFB66A]"
            >
              Filter
            </button>
            <Link
              href={`/category/${slug}`}
              className="rounded-sm border border-white/15 px-4 py-2.5 text-xs font-medium text-[#F7EBE0] hover:border-[#CC9E4A]"
            >
              Reset
            </Link>
          </div>
        </form>
      )}

      {products.length === 0 ? (
        matchedCollection ? (
          <div className="glass-panel mt-8 grid items-center gap-8 p-6 sm:p-10 md:grid-cols-12">
            <div className="relative mx-auto flex h-72 w-full max-w-[280px] items-center justify-center md:col-span-5">
              <Image
                src={matchedCollection.imageUrl}
                alt={matchedCollection.imageAlt}
                fill
                sizes="(max-width: 768px) 80vw, 320px"
                className="object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.85)]"
              />
            </div>
            <div className="space-y-4 md:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#CC9E4A]">
                {matchedCollection.tagline}
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#F7EBE0]">
                Custom {matchedCollection.name} Manufacturing
              </h2>
              <p className="text-sm leading-relaxed text-[#C7BCB0]">
                {matchedCollection.description} {matchedCollection.materialInfo}
              </p>
              <ul className="grid gap-2 sm:grid-cols-2">
                {matchedCollection.customizationOptions.map((opt) => (
                  <li key={opt} className="flex items-start gap-2 text-xs text-[#D6CFC5]">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#CC9E4A]" />
                    <span>{opt}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-3 pt-3">
                <Link
                  href={`/rfq?category=${encodeURIComponent(slug)}`}
                  className="inline-flex items-center gap-2 rounded-sm bg-[#CC9E4A] px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#0B0B0D] transition hover:bg-[#DFB66A]"
                >
                  Request a Quote
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/inquiry"
                  className="rounded-sm border border-[#CC9E4A]/40 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#F7EBE0] transition hover:border-[#DFB66A]"
                >
                  Discuss Requirements
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="glass-panel mt-8 p-10 text-center">
            <p className="text-sm text-[#C7BCB0]">
              No individual retail listings are published in this category yet.
              Submit an inquiry or RFQ for custom manufacturing.
            </p>
            <Link
              href={`/rfq?category=${encodeURIComponent(slug)}`}
              className="mt-4 inline-flex items-center gap-2 rounded-sm bg-[#CC9E4A] px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#0B0B0D] transition hover:bg-[#DFB66A]"
            >
              Request a Quote
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
