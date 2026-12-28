import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Clock,
  Move3d,
  PackageCheck,
  Shield,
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

  const showcaseItems: ShowcaseItem[] = featuredProducts.slice(0, 3).map((p) => {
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
  });

  return (
    <div className="space-y-14 pb-8">
      {params.error === 'unauthorized' && (
        <div className="mx-auto mt-4 max-w-6xl px-4">
          <div className="glass-card border-red-300 bg-red-50 px-4 py-3 text-center text-sm text-red-800">
            You do not have permission to access the admin panel.
          </div>
        </div>
      )}

      {/* Editorial Split Hero + Interactive 3D Glass Showcase */}
      <section className="mx-auto max-w-6xl px-4 pt-6 sm:pt-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <span className="glass-pill inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#E2C792]">
              <Move3d className="h-3.5 w-3.5 text-[#E2C792]" />
              {heroCms?.subtitle || 'Architectural Leather Atelier & B2B Portal'}
            </span>

            <h1 className="font-serif text-4xl font-bold leading-[1.06] tracking-tight text-[#F5F3EF] sm:text-6xl">
              {heroCms?.title || (
                <>
                  Tailored in{' '}
                  <span className="text-[#E2C792]">Full-Grain</span>{' '}
                  Precision.
                </>
              )}
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[#A19D96] sm:text-base">
              {heroCms?.body ||
                'Explore studio-crafted moto, cafe racer, and bomber silhouettes in interactive 3D, preview garments on your photo, or launch custom OEM production.'}
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href={heroData.primaryCtaHref || '/shop'}
                className="inline-flex items-center gap-2 rounded-full bg-[#C9A46C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#E2C792]"
              >
                {heroData.primaryCtaLabel || 'Explore Collection'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={heroData.secondaryCtaHref || '/inquiry'}
                className="glass-pill inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#F5F3EF] transition hover:border-[#C9A46C]/30 hover:bg-white/[0.1]"
              >
                <Sparkles className="h-4 w-4 text-[#E2C792]" />
                {heroData.secondaryCtaLabel || 'Request B2B Quote'}
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="glass-card p-3.5">
                <Truck className="h-4 w-4 text-[#E2C792]" />
                <p className="mt-2 text-xs font-semibold text-[#F5F3EF]">
                  COD Ready
                </p>
                <p className="text-[11px] text-[#A19D96]">Nationwide dispatch</p>
              </div>
              <div className="glass-card p-3.5">
                <Move3d className="h-4 w-4 text-[#E2C792]" />
                <p className="mt-2 text-xs font-semibold text-[#F5F3EF]">
                  3D &amp; Arc View
                </p>
                <p className="text-[11px] text-[#A19D96]">Interactive stage</p>
              </div>
              <div className="glass-card p-3.5">
                <Shield className="h-4 w-4 text-[#E2C792]" />
                <p className="mt-2 text-xs font-semibold text-[#F5F3EF]">
                  OEM Studio
                </p>
                <p className="text-[11px] text-[#A19D96]">Private label gear</p>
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

      {/* B2B Wholesale KPI Panel */}
      <section className="mx-auto max-w-6xl px-4">
        <div className="glass-panel relative overflow-hidden p-6 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#C9A46C]/15 opacity-80 blur-3xl"
          />
          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-md space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#E2C792]">
                B2B Wholesale &amp; OEM Portal
              </p>
              <h2 className="font-serif text-2xl font-bold text-[#F5F3EF] sm:text-3xl">
                Direct Tannery Production Metrics
              </h2>
              <p className="text-sm text-[#A19D96]">
                Transparent minimums, rapid sampling, and export-grade hides for global retail partners.
              </p>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="glass-card p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A19D96]">
                    MOQ
                  </span>
                  <PackageCheck className="h-4 w-4 text-[#E2C792]" />
                </div>
                <p className="mt-2 font-serif text-2xl font-bold text-[#F5F3EF]">
                  25 Units
                </p>
                <p className="mt-0.5 text-xs text-[#A19D96]">
                  Per style &middot; mixed sizing
                </p>
              </div>

              <div className="glass-card p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A19D96]">
                    Lead Time
                  </span>
                  <Clock className="h-4 w-4 text-[#E2C792]" />
                </div>
                <p className="mt-2 font-serif text-2xl font-bold text-[#F5F3EF]">
                  14–21 Days
                </p>
                <p className="mt-0.5 text-xs text-[#A19D96]">
                  7-day proto sampling
                </p>
              </div>

              <div className="glass-card p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A19D96]">
                    Leather Grade
                  </span>
                  <Award className="h-4 w-4 text-[#E2C792]" />
                </div>
                <p className="mt-2 font-serif text-2xl font-bold text-[#F5F3EF]">
                  Grade A+
                </p>
                <p className="mt-0.5 text-xs text-[#A19D96]">
                  Full-grain &amp; aniline hides
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2.5 lg:flex-col">
              <Link
                href="/rfq"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C9A46C] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#E2C792]"
              >
                Submit RFQ
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/inquiry"
                className="glass-pill inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold text-[#F5F3EF] transition hover:bg-white/[0.1]"
              >
                Wholesale Inquiry
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured 4-Column Product Grid */}
      <section className="mx-auto max-w-6xl px-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E2C792]">
              Studio Collection
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-[#F5F3EF] sm:text-3xl">
              Curated Leather Pieces
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs font-semibold text-[#E2C792] hover:underline sm:text-sm"
          >
            Browse catalog &rarr;
          </Link>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="glass-panel mt-6 p-8 text-center">
            <p className="text-sm text-[#A19D96]">
              New studio leather pieces are being curated. Check back shortly or request a custom B2B run.
            </p>
            <Link
              href="/inquiry"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#C9A46C] px-5 py-2.5 text-xs font-semibold text-[#09090B] transition hover:bg-[#E2C792]"
            >
              Request Custom Production &rarr;
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Spatial Category Dock */}
      <section className="mx-auto max-w-6xl px-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E2C792]">
              Collections
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-[#F5F3EF] sm:text-3xl">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs font-semibold text-[#E2C792] hover:underline sm:text-sm"
          >
            View all &rarr;
          </Link>
        </div>

        {readyCategories.length > 0 && (
          <div className="mt-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A19D96]">
              Ready Leather &amp; Essentials
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {readyCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="glass-card group flex items-center justify-between px-4 py-3.5 hover:border-[#C9A46C]/30 hover:bg-white/[0.1]"
                >
                  <span className="text-sm font-semibold text-[#F5F3EF] group-hover:text-[#E2C792]">
                    {cat.name}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#A19D96] transition group-hover:translate-x-0.5 group-hover:text-[#E2C792]" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {customCategories.length > 0 && (
          <div className="mt-6">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A19D96]">
              Customizable OEM Apparel
            </p>
            <div className="mt-2.5 flex gap-2.5 overflow-x-auto pb-2 sm:grid sm:grid-cols-5 sm:overflow-visible">
              {customCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="glass-pill shrink-0 flex items-center justify-between gap-2 px-4 py-2.5 text-xs font-semibold text-[#E2C792] transition hover:border-[#C9A46C] hover:bg-[#C9A46C] hover:text-white"
                >
                  <span>{cat.name}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Virtual Try-On Feature Banner */}
      <section className="mx-auto max-w-6xl px-4">
        <div className="glass-panel relative overflow-hidden p-6 sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#C9A46C]/25 blur-3xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <span className="glass-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#E2C792]">
                <Sparkles className="h-3.5 w-3.5 text-[#E2C792]" />
                3D Virtual Fitting Room
              </span>
              <h2 className="mt-3 font-serif text-2xl font-bold text-[#F5F3EF] sm:text-3xl">
                Try Jackets, Hoodies &amp; Bags on Your Own Photo
              </h2>
              <p className="mt-2 text-sm text-[#A19D96]">
                Upload a photo, drag and resize any garment in real time, and
                export a fitting snapshot before placing your order.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/try-on"
                className="shrink-0 rounded-full bg-[#C9A46C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#E2C792]"
              >
                Launch Try-On Studio &rarr;
              </Link>
              <Link
                href="/rfq"
                className="glass-pill shrink-0 px-6 py-3 text-sm font-semibold text-[#F5F3EF] hover:bg-white/[0.1]"
              >
                Submit Custom RFQ
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CMS Testimonials & FAQs */}
      {(testimonials.length > 0 || faqs.length > 0) && (
        <section className="mx-auto grid max-w-6xl gap-6 px-4 lg:grid-cols-2">
          {testimonials.length > 0 && (
            <div className="glass-panel p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#E2C792]">
                {cms.testimonials?.subtitle || 'Client Feedback'}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#F5F3EF]">
                {cms.testimonials?.title || 'What Buyers Say'}
              </h2>
              <div className="mt-4 space-y-3">
                {testimonials.slice(0, 3).map((t, i) => (
                  <div key={i} className="glass-card p-4">
                    <p className="text-sm italic text-[#F5F3EF]">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <p className="mt-2 text-xs font-semibold text-[#E2C792]">
                      {t.author} &middot;{' '}
                      <span className="font-normal text-[#A19D96]">{t.role}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {faqs.length > 0 && (
            <div className="glass-panel p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#E2C792]">
                {cms.faqs?.subtitle || 'FAQs'}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#F5F3EF]">
                {cms.faqs?.title || 'Frequently Asked Questions'}
              </h2>
              <div className="mt-4 space-y-3">
                {faqs.slice(0, 4).map((f, i) => (
                  <div key={i} className="glass-card p-4">
                    <p className="text-sm font-semibold text-[#F5F3EF]">
                      {f.question}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#A19D96]">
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
