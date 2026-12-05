import Link from 'next/link';
import { ArrowRight, Sparkles, Truck, Shield } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/config';
import { DEMO_CATEGORIES, DEMO_PRODUCTS } from '@/lib/demo-catalog';
import type { Category, ProductWithRelations } from '@/lib/supabase/types';
import { ProductCard } from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();

  let categories: Category[] = [];
  let featuredProducts: ProductWithRelations[] = [];

  if (configured) {
    const supabase = await createClient();
    const [{ data: categoriesData }, { data: productsData }] = await Promise.all([
      supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true }),
      supabase
        .from('products')
        .select(
          `
          *,
          category:categories(*),
          images:product_images(*)
        `
        )
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(8),
    ]);

    categories = (categoriesData ?? []) as Category[];
    featuredProducts = (productsData ?? []) as ProductWithRelations[];
  } else {
    categories = DEMO_CATEGORIES;
    featuredProducts = DEMO_PRODUCTS;
  }

  const readyCategories = categories.filter((c) => !c.slug.startsWith('custom-'));
  const customCategories = categories.filter((c) => c.slug.startsWith('custom-'));

  return (
    <div>
      {!configured && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm text-amber-900">
          Supabase is not configured yet. Add your project keys to{' '}
          <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
            .env.local
          </code>{' '}
          and run <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">npm run seed</code> to load catalog data.
        </div>
      )}

      {params.error === 'unauthorized' && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3 text-center text-sm text-amber-900">
          You do not have permission to access the admin panel.
        </div>
      )}

      {/* Hero */}
      <section className="bg-brand-espresso text-brand-cream">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 sm:py-20 md:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-tan">
              Crafted in Full-Grain Leather &amp; Custom Apparel
            </span>
            <h1 className="mt-4 font-serif text-3xl font-bold leading-tight text-white sm:text-5xl">
              Built to Wear. Tailored to Your Brand.
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-brand-sand/85 sm:text-base">
              Discover timeless leather jackets, wallets, belts, and bags alongside
              customizable team uniforms, caps, shirts, and hoodies. Delivered
              nationwide with Cash on Delivery.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-cognac px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-tan hover:text-brand-espresso"
              >
                Shop Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/try-on"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Photo Try-On
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-tan">
                Ready Leather Goods
              </p>
              <p className="mt-2 font-serif text-xl font-bold text-white">
                Jackets, Wallets &amp; Bags
              </p>
              <p className="mt-1 text-xs text-brand-sand/75">
                Full-grain hides &amp; solid brass hardware
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-tan">
                Custom Apparel
              </p>
              <p className="mt-2 font-serif text-xl font-bold text-white">
                Uniforms, Caps &amp; Hoodies
              </p>
              <p className="mt-1 text-xs text-brand-sand/75">
                Interactive design studio coming soon
              </p>
            </div>
            <div className="col-span-2 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-xs text-brand-sand">
              <span className="inline-flex items-center gap-2">
                <Truck className="h-4 w-4 text-brand-tan" />
                Cash on Delivery Available
              </span>
              <span className="inline-flex items-center gap-2">
                <Shield className="h-4 w-4 text-brand-tan" />
                Verified Artisan Quality
              </span>
              <span className="inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-brand-tan" />
                Custom Orders Ready
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-brand-espresso sm:text-3xl">
              Shop by Category
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Ready-to-ship leather essentials and customizable team apparel.
            </p>
          </div>
          <Link
            href="/shop"
            className="text-sm font-semibold text-brand-cognac hover:underline"
          >
            View all
          </Link>
        </div>

        {readyCategories.length > 0 && (
          <div className="mt-6">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Ready Products
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {readyCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="group flex items-center justify-between rounded-xl border border-brand-sand bg-white px-4 py-3.5 transition hover:border-brand-cognac hover:shadow-sm"
                >
                  <span className="text-sm font-semibold text-brand-espresso group-hover:text-brand-cognac">
                    {cat.name}
                  </span>
                  <ArrowRight className="h-4 w-4 text-neutral-400 transition group-hover:translate-x-0.5 group-hover:text-brand-cognac" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {customCategories.length > 0 && (
          <div className="mt-8">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Custom Products
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {customCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="group flex items-center justify-between rounded-xl border border-brand-tan/60 bg-brand-sand/40 px-4 py-3.5 transition hover:border-brand-cognac hover:bg-white"
                >
                  <span className="text-sm font-semibold text-brand-espresso group-hover:text-brand-cognac">
                    {cat.name}
                  </span>
                  <ArrowRight className="h-4 w-4 text-neutral-500 transition group-hover:translate-x-0.5 group-hover:text-brand-cognac" />
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-6xl px-4 pb-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-brand-espresso sm:text-3xl">
              Featured Products
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Fresh arrivals from our leather workshop and apparel studio.
            </p>
          </div>
          <Link
            href="/shop"
            className="text-sm font-semibold text-brand-cognac hover:underline"
          >
            Browse catalog
          </Link>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-brand-tan bg-white p-8 text-center text-sm text-neutral-600">
            No products found yet. Run the database seed script to populate sample
            products.
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
