import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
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

export const metadata: Metadata = {
  title: 'All Products',
  description:
    'Browse all leather jackets, wallets, belts, bags, pants, and custom apparel.',
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
    type?: string;
  }>;
}) {
  const params = await searchParams;
  const sort = params.sort || 'newest';
  const minPrice = params.minPrice ? Number(params.minPrice) : null;
  const maxPrice = params.maxPrice ? Number(params.maxPrice) : null;
  const productType =
    params.type === 'standard' || params.type === 'customizable'
      ? params.type
      : null;

  const configured = isSupabaseConfigured();
  let products: ProductWithRelations[] = [];
  let categories: Category[] = [];

  if (configured) {
    try {
      const supabase = await createClient();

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
        .eq('is_active', true);

      if (minPrice !== null && Number.isFinite(minPrice)) {
        query = query.gte('base_price', minPrice);
      }
      if (maxPrice !== null && Number.isFinite(maxPrice)) {
        query = query.lte('base_price', maxPrice);
      }
      if (productType) {
        query = query.eq('product_type', productType);
      }

      if (sort === 'price_asc') {
        query = query.order('base_price', { ascending: true });
      } else if (sort === 'price_desc') {
        query = query.order('base_price', { ascending: false });
      } else {
        query = query.order('created_at', { ascending: false });
      }

      const [{ data: productsData }, { data: categoriesData }] = await Promise.all([
        query,
        supabase
          .from('categories')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true }),
      ]);

      products = (productsData ?? []) as ProductWithRelations[];
      categories = (categoriesData ?? []) as Category[];
    } catch {
      [categories, products] = await Promise.all([
        getLocalCategories(),
        getLocalProducts({ minPrice, maxPrice, productType, sort }),
      ]);
    }

    if (products.length === 0) {
      [categories, products] = await Promise.all([
        categories.length > 0 ? Promise.resolve(categories) : getLocalCategories(),
        getLocalProducts({ minPrice, maxPrice, productType, sort }),
      ]);
    }
  } else {
    [categories, products] = await Promise.all([
      getLocalCategories(),
      getLocalProducts({
        minPrice,
        maxPrice,
        productType,
        sort,
      }),
    ]);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-tan">
            Catalog
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#F7EBE0]">
            All Products
          </h1>
          <p className="mt-1 text-sm text-[#C7BCB0]">
            {products.length} {products.length === 1 ? 'product' : 'products'} available
          </p>
        </div>
      </div>

      {/* Category pills */}
      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-2">
        <Link
          href="/shop"
          className="shrink-0 rounded-full bg-brand-cognac px-4 py-1.5 text-xs font-semibold text-white"
        >
          All
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/category/${cat.slug}`}
            className="glass-pill shrink-0 px-4 py-1.5 text-xs font-medium text-[#F7EBE0] transition hover:bg-[#18181C]/80 hover:text-[#CC9E4A]"
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Filter & Sort bar */}
      <form
        method="GET"
        className="glass-panel mt-4 grid grid-cols-2 gap-3 p-4 sm:flex sm:flex-wrap sm:items-end"
      >
        <div>
          <label className="block text-xs font-medium text-[#C7BCB0]">
            Min Price (PKR)
          </label>
          <input
            type="number"
            name="minPrice"
            min={0}
            defaultValue={params.minPrice ?? ''}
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
            defaultValue={params.maxPrice ?? ''}
            placeholder="50000"
            className="glass-input mt-1 sm:w-32"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#C7BCB0]">Type</label>
          <select
            name="type"
            defaultValue={params.type ?? ''}
            className="glass-input mt-1 sm:w-40 [&>option]:bg-[#18181C] [&>option]:text-[#F7EBE0]"
          >
            <option value="">All types</option>
            <option value="standard">Ready Products</option>
            <option value="customizable">Customizable</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#C7BCB0]">Sort</label>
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
            Apply
          </button>
          <Link
            href="/shop"
            className="rounded-sm border border-white/15 px-4 py-2.5 text-xs font-medium text-[#F7EBE0] hover:border-[#CC9E4A]"
          >
            Reset
          </Link>
        </div>
      </form>

      {products.length === 0 ? (
        <div className="mt-10 space-y-8">
          <div className="glass-panel flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#CC9E4A]">
                Custom Manufacturing Catalog
              </p>
              <p className="mt-1 text-sm text-[#C7BCB0]">
                Individual ready-stock listings are published through our catalog
                manager. Explore our 9 manufacturing categories below or walk the
                3D rack showroom.
              </p>
            </div>
            <Link
              href="/#interactive-rack"
              className="inline-flex items-center gap-2 rounded-sm bg-[#CC9E4A] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0B0B0D] hover:bg-[#DFB66A]"
            >
              3D Showroom Rack
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {RACK_COLLECTIONS.map((col) => (
              <div
                key={col.id}
                className="group flex flex-col justify-between rounded-lg border border-white/[0.08] bg-[#121215] p-6 transition hover:border-[#CC9E4A]/45"
              >
                <div className="flex items-start justify-between">
                  <span className="font-mono text-xs text-[#CC9E4A]">
                    {col.indexLabel}
                  </span>
                  <Link
                    href={`/category/${col.categorySlug}`}
                    aria-label={`View ${col.name}`}
                    className="text-[#C7BCB0] transition hover:text-[#DFB66A]"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>

                <Link
                  href={`/category/${col.categorySlug}`}
                  className="relative mx-auto my-5 h-48 w-full max-w-[220px]"
                >
                  <Image
                    src={col.imageUrl}
                    alt={col.imageAlt}
                    fill
                    sizes="(max-width: 640px) 80vw, 25vw"
                    className="object-contain drop-shadow-[0_18px_24px_rgba(0,0,0,0.82)] transition duration-500 group-hover:scale-105"
                  />
                </Link>

                <div className="border-t border-white/[0.08] pt-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#CC9E4A]">
                    {col.tagline}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-[#F7EBE0]">
                    {col.name}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#C7BCB0]">
                    {col.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href={`/rfq?category=${encodeURIComponent(col.categorySlug)}`}
                      className="rounded-sm bg-[#CC9E4A] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#0B0B0D] transition hover:bg-[#DFB66A]"
                    >
                      Request Quote
                    </Link>
                    <Link
                      href={`/category/${col.categorySlug}`}
                      className="rounded-sm border border-white/15 px-4 py-2 text-[11px] font-medium uppercase tracking-wider text-[#D6CFC5] transition hover:border-[#CC9E4A]/50 hover:text-[#F7EBE0]"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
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