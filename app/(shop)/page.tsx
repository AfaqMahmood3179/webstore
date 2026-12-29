import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Clock,
  Move3d,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/config';
import { getWebsiteContentMap } from '@/lib/cms';
import {
  getLocalCategories,
  getLocalProducts,
} from '@/lib/local-catalog';
import type { Category, ProductWithRelations } from '@/lib/supabase/types';
import { ProductCard } from '@/components/ProductCard';
import {
  Product3DShowcase,
  type ShowcaseItem,
} from '@/components/shop/Product3DShowcase';

export const dynamic = 'force-dynamic';

const SIGNATURE_LOOKBOOK: ShowcaseItem[] = [
  {
    id: 'lookbook-moto',
    name: 'Classic Moto Leather Jacket',
    slug: 'classic-moto-leather-jacket',
    subtitle: 'Full-Grain Cowhide · Atelier Signature',
    price: 28500,
    imageUrl: '/images/products/moto-jacket.jpg',
    badge: 'Moto',
  },
  {
    id: 'lookbook-cafe',
    name: 'Atelier Cafe Racer Jacket',
    slug: 'atelier-cafe-racer-jacket',
    subtitle: 'Supple Calfskin · Mandarin Collar',
    price: 29800,
    imageUrl: '/images/products/cafe-racer-jacket.jpg',
    badge: 'Cafe Racer',
  },
  {
    id: 'lookbook-bomber',
    name: 'Nordic Shearling Bomber Jacket',
    slug: 'nordic-shearling-bomber-jacket',
    subtitle: 'Full-Grain Lambskin · Gunmetal Zip',
    price: 32500,
    imageUrl: '/images/products/bomber-jacket.jpg',
    badge: 'Bomber',
  },
];

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();
  const cms = await getWebsiteContentMap();
  const heroCms = cms.hero;
  const heroData = (heroCms?.data ?? {}) as Record<string, string>;
  const faqs = Array.isArray(cms.faqs?.data?.items)
    ? (cms.faqs.data.items as Array<{ question: string; answer: string }>)
    : [];
  const testimonials = Array.isArray(cms.testimonials?.data?.items)
    ? (cms.testimonials.data.items as Array<{
        author: string;
        role: string;
        quote: string;
      }>)
    : [];

  let categories: Category[] = [];
  let featuredProducts: ProductWithRelations[] = [];

  if (configured) {
    try {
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
            images:product_images(*),
            variants:product_variants(*)
          `
          )
          .eq('is_active', true)
          .order('created_at', { ascending: false })
          .limit(8),
      ]);

      categories = (categoriesData ?? []) as Category[];
      featuredProducts = (productsData ?? []) as ProductWithRelations[];
    } catch {
      [categories, featuredProducts] = await Promise.all([
        getLocalCategories(),
        getLocalProducts(),
      ]);
      featuredProducts = featuredProducts.slice(0, 8);
    }
  } else {
    [categories, featuredProducts] = await Promise.all([
      getLocalCategories(),
      getLocalProducts(),
    ]);
    featuredProducts = featuredProducts.slice(0, 8);
  }

  const readyCategories = categories.filter((c) => !c.slug.startsWith('custom-'));
  const customCategories = categories.filter((c) => c.slug.startsWith('custom-'));

  const showcaseItems: ShowcaseItem[] =
    featuredProducts.length > 0
      ? featuredProducts.slice(0, 3).map((p) => {
          const sorted = [...(p.images ?? [])].sort(
            (a, b) => a.sort_order - b.sort_order
          );
          return {
            id: p.id,
            name: p.name,
            slug: p.slug,
            subtitle: p.category?.name ?? 'Studio Outerwear',
            price: Number(p.base_price),
            imageUrl: sorted[0]?.url || '/images/products/moto-jacket.jpg',
            badge: p.name.includes('Moto')
              ? 'Moto'
              : p.name.includes('Cafe')
                ? 'Cafe Racer'
                : p.name.includes('Bomber')
                  ? 'Bomber'
                  : p.category?.name?.split(' ')[0] ?? 'Featured',
          };
        })
      : SIGNATURE_LOOKBOOK;

  return (
    <div className="space-y-20 pb-12">
      {params.error === 'unauthorized' && (
        <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6">
          <div className="rounded-2xl border border-red-400/30 bg-red-500/15 px-4 py-3 text-center text-sm text-red-200">
            You do not have permission to access that area.
          </div>
        </div>
      )}

      {/* Editorial Luxury Hero */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-12">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-7 lg:col-span-6">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#CC9E4A]/30 bg-[#18181C]/90 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#CC9E4A]">
              <Move3d className="h-3.5 w-3.5" />
              {heroCms?.subtitle || 'Hide & Wear Atelier'}
            </div>

            <h1 className="font-serif text-4xl font-semibold leading-[1.06] tracking-tight text-[#F7EBE0] sm:text-6xl">
              {heroCms?.title || (
                <>
                  Timeless Leather,{' '}
                  <span className="italic text-[#CC9E4A]">Tailored</span> Without
                  Compromise.
                </>
              )}
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[#C7BCB0] sm:text-base">
              {heroCms?.body ||
                'Handcrafted full-grain leather jackets, wallets, belts, and structured bags—alongside bespoke private-label apparel manufacturing for global brands.'}
            </p>

            <div className="flex flex-wrap gap-3.5">
              <Link
                href={heroData.primaryCtaHref || '/shop'}
                className="inline-flex items-center gap-2 rounded-full bg-[#CC9E4A] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#0B0B0D] transition hover:bg-[#DFB66A]"
              >
                {heroData.primaryCtaLabel || 'Explore Collection'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={heroData.secondaryCtaHref || '/inquiry'}
                className="inline-flex items-center gap-2 rounded-full border border-[#CC9E4A]/35 bg-[#18181C]/90 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#F7EBE0] transition hover:border-[#CC9E4A] hover:bg-[#1F1F24]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#CC9E4A]" />
                {heroData.secondaryCtaLabel || 'Bespoke & B2B'}
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-white/[0.08] pt-6">
              <div>
                <div className="flex items-center gap-1.5 text-[#CC9E4A]">
                  <Award className="h-4 w-4" />
                  <span className="text-[11px] font-semibold uppercase tracking-wider">
                    Full-Grain
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#C7BCB0]">
                  Grade A+ cowhide &amp; lambskin
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[#CC9E4A]">
                  <Truck className="h-4 w-4" />
                  <span className="text-[11px] font-semibold uppercase tracking-wider">
                    COD &amp; Export
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#C7BCB0]">
                  Nationwide &amp; global dispatch
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[#CC9E4A]">
                  <ShieldCheck className="h-4 w-4" />
                  <span className="text-[11px] font-semibold uppercase tracking-wider">
                    OEM Studio
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#C7BCB0]">
                  Private-label craftsmanship
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <Product3DShowcase items={showcaseItems} />
          </div>
        </div>
      </section>

      {/* Curated Collection or Signature Lookbook */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#CC9E4A]">
              {featuredProducts.length > 0 ? 'Latest Releases' : 'Atelier Lookbook'}
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#F7EBE0] sm:text-4xl">
              {featuredProducts.length > 0
                ? 'Curated Leather Pieces'
                : 'Signature Outerwear Silhouettes'}
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[#CC9E4A] transition hover:text-[#DFB66A]"
          >
            View full catalog &rarr;
          </Link>
        </div>

        {featuredProducts.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {SIGNATURE_LOOKBOOK.map((item) => (
              <Link
                key={item.id}
                href={item.slug}
                className="group overflow-hidden rounded-2xl border border-[#CC9E4A]/20 bg-[#121215] transition hover:border-[#CC9E4A]/60"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#ECEEF2] p-6">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-contain p-4 transition duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#CC9E4A]">
                    {item.subtitle}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between">
                    <h3 className="font-serif text-xl font-semibold text-[#F7EBE0] group-hover:text-[#CC9E4A]">
                      {item.name}
                    </h3>
                    <ArrowRight className="h-4 w-4 text-[#CC9E4A] transition group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Collections by Category */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#CC9E4A]">
              Departments
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#F7EBE0] sm:text-4xl">
              Leather Goods &amp; Custom Apparel
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[#CC9E4A] transition hover:text-[#DFB66A]"
          >
            Browse all &rarr;
          </Link>
        </div>

        {readyCategories.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {readyCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                className="group flex items-center justify-between rounded-2xl border border-[#CC9E4A]/15 bg-[#121215] px-5 py-4 transition hover:border-[#CC9E4A]/50 hover:bg-[#18181C]"
              >
                <span className="font-serif text-lg font-medium text-[#F7EBE0] group-hover:text-[#CC9E4A]">
                  {cat.name}
                </span>
                <ArrowRight className="h-4 w-4 text-[#C7BCB0] transition group-hover:translate-x-1 group-hover:text-[#CC9E4A]" />
              </Link>
            ))}
          </div>
        )}

        {customCategories.length > 0 && (
          <div className="mt-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C7BCB0]">
              Bespoke &amp; Private Label Lines
            </p>
            <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto pb-2 sm:grid sm:grid-cols-5 sm:overflow-visible">
              {customCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="flex shrink-0 items-center justify-between gap-2 rounded-full border border-[#CC9E4A]/30 bg-[#18181C]/90 px-4 py-2.5 text-xs font-semibold text-[#F7EBE0] transition hover:border-[#CC9E4A] hover:bg-[#CC9E4A] hover:text-[#0B0B0D]"
                >
                  <span>{cat.name}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* B2B Wholesale & Tannery Standards */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-[#CC9E4A]/25 bg-gradient-to-br from-[#18181C] via-[#121215] to-[#0B0B0D] p-7 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#CC9E4A]">
                Trade &amp; Private Label
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#F7EBE0] sm:text-4xl">
                Built for Luxury Houses &amp; Global Retailers
              </h2>
              <p className="text-sm leading-relaxed text-[#C7BCB0]">
                Direct tannery sourcing, custom hardware engraving, and multi-stage AQL inspection with transparent production timelines.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/rfq"
                  className="inline-flex items-center gap-2 rounded-full bg-[#CC9E4A] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0B0B0D] transition hover:bg-[#DFB66A]"
                >
                  Request Quotation
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/inquiry"
                  className="rounded-full border border-[#CC9E4A]/35 bg-[#0B0B0D]/60 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#F7EBE0] transition hover:border-[#CC9E4A]"
                >
                  Wholesale Desk
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
              <div className="rounded-2xl border border-[#CC9E4A]/20 bg-[#0B0B0D]/75 p-5">
                <PackageCheck className="h-5 w-5 text-[#CC9E4A]" />
                <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C7BCB0]">
                  Minimum Order
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold text-[#F7EBE0]">
                  25 Pieces
                </p>
                <p className="mt-1 text-xs text-[#C7BCB0]">
                  Mixed sizing per silhouette
                </p>
              </div>

              <div className="rounded-2xl border border-[#CC9E4A]/20 bg-[#0B0B0D]/75 p-5">
                <Clock className="h-5 w-5 text-[#CC9E4A]" />
                <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C7BCB0]">
                  Lead Time
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold text-[#F7EBE0]">
                  14–21 Days
                </p>
                <p className="mt-1 text-xs text-[#C7BCB0]">
                  7-day prototype sampling
                </p>
              </div>

              <div className="rounded-2xl border border-[#CC9E4A]/20 bg-[#0B0B0D]/75 p-5">
                <Award className="h-5 w-5 text-[#CC9E4A]" />
                <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C7BCB0]">
                  Leather Grade
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold text-[#F7EBE0]">
                  Grade A+
                </p>
                <p className="mt-1 text-xs text-[#C7BCB0]">
                  Aniline &amp; full-grain hides
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Virtual Fitting Room Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#CC9E4A]/20 bg-[#121215] p-7 sm:p-10 md:flex-row md:items-center">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CC9E4A]/35 bg-[#18181C]/90 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#CC9E4A]">
              <Sparkles className="h-3 w-3" />
              Virtual Fitting Room
            </span>
            <h2 className="mt-3 font-serif text-2xl font-semibold text-[#F7EBE0] sm:text-3xl">
              Preview Outerwear &amp; Bags on Your Own Photo
            </h2>
            <p className="mt-2 text-sm text-[#C7BCB0]">
              Upload a portrait, position any piece in real time, and export a studio fitting snapshot before ordering.
            </p>
          </div>
          <Link
            href="/try-on"
            className="shrink-0 rounded-full bg-[#CC9E4A] px-7 py-3 text-xs font-bold uppercase tracking-wider text-[#0B0B0D] transition hover:bg-[#DFB66A]"
          >
            Open Try-On Studio &rarr;
          </Link>
        </div>
      </section>

      {/* CMS Testimonials & FAQs */}
      {(testimonials.length > 0 || faqs.length > 0) && (
        <section className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-2">
          {testimonials.length > 0 && (
            <div className="rounded-3xl border border-[#CC9E4A]/20 bg-[#121215] p-6 sm:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#CC9E4A]">
                {cms.testimonials?.subtitle || 'Client Feedback'}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[#F7EBE0]">
                {cms.testimonials?.title || 'What Buyers Say'}
              </h2>
              <div className="mt-4 space-y-3">
                {testimonials.slice(0, 3).map((t, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-white/[0.08] bg-[#18181C] p-4"
                  >
                    <p className="text-sm italic text-[#F7EBE0]">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <p className="mt-2 text-xs font-semibold text-[#CC9E4A]">
                      {t.author} &middot;{' '}
                      <span className="font-normal text-[#C7BCB0]">{t.role}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {faqs.length > 0 && (
            <div className="rounded-3xl border border-[#CC9E4A]/20 bg-[#121215] p-6 sm:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#CC9E4A]">
                {cms.faqs?.subtitle || 'FAQs'}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[#F7EBE0]">
                {cms.faqs?.title || 'Frequently Asked Questions'}
              </h2>
              <div className="mt-4 space-y-3">
                {faqs.slice(0, 4).map((f, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-white/[0.08] bg-[#18181C] p-4"
                  >
                    <p className="text-sm font-semibold text-[#F7EBE0]">
                      {f.question}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#C7BCB0]">
                      {f.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
