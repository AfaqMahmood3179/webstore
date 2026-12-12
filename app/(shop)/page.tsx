import Link from 'next/link';
import { ArrowRight, Move3d, Shield, Sparkles, Truck } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/config';
import { DEMO_CATEGORIES, DEMO_PRODUCTS } from '@/lib/demo-catalog';
import type { Category, ProductWithRelations } from '@/lib/supabase/types';
import { ProductCard } from '@/components/ProductCard';
import {
  Product3DShowcase,
  type ShowcaseItem,
} from '@/components/shop/Product3DShowcase';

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

  const showcaseItems: ShowcaseItem[] = featuredProducts.slice(0, 3).map((p) => {
    const sorted = [...(p.images ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order
    );
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      subtitle: p.category?.name ?? 'Featured Drop',
      price: Number(p.base_price),
      imageUrl: sorted[0]?.url || '/images/products/jacket.svg',
      badge: p.category?.name?.split(' ')[0] ?? 'Featured',
    };
  });

  return (
    <div className="space-y-14 pb-8">
      {!configured && (
        <div className="mx-auto mt-4 max-w-6xl px-4">
          <div className="glass-card border-amber-400/30 bg-amber-500/10 px-4 py-3 text-center text-xs text-amber-200 sm:text-sm">
            Spatial Demo Mode active — add your Supabase keys to{' '}
            <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs">
              .env.local
            </code>{' '}
            and run <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs">npm run seed</code> for live database sync.
          </div>
        </div>
      )}

      {params.error === 'unauthorized' && (
        <div className="mx-auto mt-4 max-w-6xl px-4">
          <div className="glass-card border-red-400/30 bg-red-500/15 px-4 py-3 text-center text-sm text-red-200">
            You do not have permission to access the admin panel.
          </div>
        </div>
      )}

      {/* Spatial Hero + Interactive 3D Centerpiece */}
      <section className="mx-auto max-w-6xl px-4 pt-6 sm:pt-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <span className="glass-pill inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-brand-tan">
              <Move3d className="h-3.5 w-3.5 text-brand-cognac" />
              Spatial Leather &amp; Apparel Atelier
            </span>

            <h1 className="font-serif text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-6xl">
              Crafted in{' '}
              <span className="bg-gradient-to-r from-brand-tan via-brand-amber to-brand-cognac bg-clip-text text-transparent">
                Full-Grain
              </span>{' '}
              Depth.
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Inspect handcrafted leather jackets, wallets, belts, and bags in
              interactive 3D, or preview any garment directly on your photo before
              ordering with Cash on Delivery.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-brand-cognac px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(217,119,54,0.4)] transition hover:scale-[1.02] hover:bg-brand-amber"
              >
                Explore Drops
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/try-on"
                className="glass-pill inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/[0.15]"
              >
                <Sparkles className="h-4 w-4 text-brand-tan" />
                Photo Try-On
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="glass-card p-3.5">
                <Truck className="h-4 w-4 text-brand-amber" />
                <p className="mt-2 text-xs font-semibold text-white">COD Ready</p>
                <p className="text-[11px] text-slate-400">Nationwide delivery</p>
              </div>
              <div className="glass-card p-3.5">
                <Move3d className="h-4 w-4 text-brand-amber" />
                <p className="mt-2 text-xs font-semibold text-white">3D Inspect</p>
                <p className="text-[11px] text-slate-400">Drag to rotate</p>
              </div>
              <div className="glass-card p-3.5">
                <Shield className="h-4 w-4 text-brand-amber" />
                <p className="mt-2 text-xs font-semibold text-white">Custom Studio</p>
                <p className="text-[11px] text-slate-400">Uniforms &amp; gear</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            {showcaseItems.length > 0 && (
              <Product3DShowcase items={showcaseItems} />
            )}
          </div>
        </div>
      </section>

      {/* Spatial Category Dock */}
      <section className="mx-auto max-w-6xl px-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-tan">
              Collections
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-white sm:text-3xl">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs font-semibold text-brand-amber hover:underline sm:text-sm"
          >
            View all &rarr;
          </Link>
        </div>

        {readyCategories.length > 0 && (
          <div className="mt-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Ready Leather &amp; Essentials
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {readyCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="glass-card group flex items-center justify-between px-4 py-3.5 hover:border-brand-cognac/60 hover:bg-white/[0.1]"
                >
                  <span className="text-sm font-semibold text-white group-hover:text-brand-tan">
                    {cat.name}
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-amber" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {customCategories.length > 0 && (
          <div className="mt-6">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Customizable Apparel
            </p>
            <div className="mt-2.5 flex gap-2.5 overflow-x-auto pb-2 sm:grid sm:grid-cols-5 sm:overflow-visible">
              {customCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="glass-pill shrink-0 flex items-center justify-between gap-2 px-4 py-2.5 text-xs font-semibold text-brand-tan transition hover:border-brand-amber hover:bg-brand-cognac/20 hover:text-white"
                >
                  <span>{cat.name}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Featured 3D Product Grid */}
      <section className="mx-auto max-w-6xl px-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-tan">
              Featured Drops
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-white sm:text-3xl">
              Curated Pieces
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs font-semibold text-brand-amber hover:underline sm:text-sm"
          >
            Browse catalog &rarr;
          </Link>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="glass-panel mt-6 p-8 text-center text-sm text-slate-300">
            No products found yet. Run the seed script to populate sample products.
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Spatial Try-On Feature Banner */}
      <section className="mx-auto max-w-6xl px-4">
        <div className="glass-panel relative overflow-hidden p-6 sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-cognac/25 blur-3xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <span className="glass-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-tan">
                <Sparkles className="h-3.5 w-3.5 text-brand-cognac" />
                Virtual Fitting Room
              </span>
              <h2 className="mt-3 font-serif text-2xl font-bold text-white sm:text-3xl">
                Try Jackets, Hoodies &amp; Bags on Your Own Photo
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Upload a photo, drag and resize any item in real time, and export
                a fitting snapshot before placing your order.
              </p>
            </div>
            <Link
              href="/try-on"
              className="shrink-0 rounded-full bg-white px-6 py-3 text-sm font-bold text-brand-obsidian shadow-lg transition hover:bg-brand-tan"
            >
              Launch Try-On Studio &rarr;
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
