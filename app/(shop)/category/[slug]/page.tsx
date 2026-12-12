import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/config';
import { DEMO_CATEGORIES, DEMO_PRODUCTS } from '@/lib/demo-catalog';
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
    const demoCat = DEMO_CATEGORIES.find((c) => c.slug === slug);
    return demoCat
      ? { title: demoCat.name, description: `Shop ${demoCat.name}.` }
      : { title: 'Category Not Found' };
  }

  const supabase = await createClient();
  const { data: category } = await supabase
    .from('categories')
    .select('name')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (!category) {
    return { title: 'Category Not Found' };
  }

  return {
    title: category.name,
    description: `Shop ${category.name} crafted with quality materials and Cash on Delivery.`,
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
    category = DEMO_CATEGORIES.find((c) => c.slug === slug) ?? null;
    if (!category) notFound();
    products = DEMO_PRODUCTS.filter((p) => {
      if (p.category?.slug !== slug) return false;
      if (minPrice !== null && Number.isFinite(minPrice) && p.base_price < minPrice) return false;
      if (maxPrice !== null && Number.isFinite(maxPrice) && p.base_price > maxPrice) return false;
      return true;
    }).sort((a, b) => {
      if (sort === 'price_asc') return a.base_price - b.base_price;
      if (sort === 'price_desc') return b.base_price - a.base_price;
      return 0;
    });
  } else {
    const supabase = await createClient();

    const { data: categoryData } = await supabase
      .from('categories')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .single();

    category = categoryData as Category | null;
    if (!category) {
      notFound();
    }

    let query = supabase
      .from('products')
      .select(
        `
        *,
        category:categories(*),
        images:product_images(*)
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav className="text-xs text-slate-400">
        <Link href="/" className="hover:text-brand-tan">
          Home
        </Link>{' '}
        /{' '}
        <Link href="/shop" className="hover:text-brand-tan">
          Shop
        </Link>{' '}
        / <span className="font-medium text-white">{category.name}</span>
      </nav>

      <div className="mt-3">
        <h1 className="font-serif text-3xl font-bold text-white">
          {category.name}
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {products.length} {products.length === 1 ? 'item' : 'items'} in {category.name}
        </p>
      </div>

      {/* Price Filter & Sort */}
      <form
        method="GET"
        className="glass-panel mt-5 grid grid-cols-2 gap-3 p-4 sm:flex sm:flex-wrap sm:items-end"
      >
        <div>
          <label className="block text-xs font-medium text-slate-300">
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
          <label className="block text-xs font-medium text-slate-300">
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
          <label className="block text-xs font-medium text-slate-300">Sort by</label>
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
            Filter
          </button>
          <Link
            href={`/category/${slug}`}
            className="glass-pill px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/[0.14]"
          >
            Reset
          </Link>
        </div>
      </form>

      {products.length === 0 ? (
        <div className="glass-panel mt-8 p-10 text-center text-sm text-slate-300">
          No products found in this category matching your filters.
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
