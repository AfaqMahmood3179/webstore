import type { Metadata } from 'next';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/config';
import { DEMO_CATEGORIES, DEMO_PRODUCTS } from '@/lib/demo-catalog';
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
    const supabase = await createClient();

    let query = supabase
      .from('products')
      .select(
        `
        *,
        category:categories(*),
        images:product_images(*)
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
  } else {
    categories = DEMO_CATEGORIES;
    products = DEMO_PRODUCTS.filter((p) => {
      if (minPrice !== null && Number.isFinite(minPrice) && p.base_price < minPrice) return false;
      if (maxPrice !== null && Number.isFinite(maxPrice) && p.base_price > maxPrice) return false;
      if (productType && p.product_type !== productType) return false;
      return true;
    }).sort((a, b) => {
      if (sort === 'price_asc') return a.base_price - b.base_price;
      if (sort === 'price_desc') return b.base_price - a.base_price;
      return 0;
    });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-tan">
            Catalog
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-white">
            All Products
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {products.length} {products.length === 1 ? 'product' : 'products'} available
          </p>
        </div>
      </div>

      {/* Category pills */}
      <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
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
            className="glass-pill shrink-0 px-4 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/[0.14] hover:text-white"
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
          <label className="block text-xs font-medium text-slate-300">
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
          <label className="block text-xs font-medium text-slate-300">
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
          <label className="block text-xs font-medium text-slate-300">Type</label>
          <select
            name="type"
            defaultValue={params.type ?? ''}
            className="glass-input mt-1 sm:w-40 [&>option]:bg-brand-charcoal [&>option]:text-white"
          >
            <option value="">All types</option>
            <option value="standard">Ready Products</option>
            <option value="customizable">Customizable</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">Sort</label>
          <select
            name="sort"
            defaultValue={sort}
            className="glass-input mt-1 sm:w-44 [&>option]:bg-brand-charcoal [&>option]:text-white"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
        <div className="col-span-2 flex items-center gap-2 sm:col-span-1">
          <button
            type="submit"
            className="rounded-full bg-brand-cognac px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-amber"
          >
            Apply
          </button>
          <Link
            href="/shop"
            className="glass-pill px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/[0.14]"
          >
            Reset
          </Link>
        </div>
      </form>

      {products.length === 0 ? (
        <div className="glass-panel mt-8 p-10 text-center text-sm text-slate-300">
          No products match these filters.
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
