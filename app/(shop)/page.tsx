import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Globe2,
  Layers,
  Mail,
  MapPin,
  Package,
  Phone,
  Ruler,
  Scissors,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured, STORE_CONTACT } from '@/lib/config';
import { getWebsiteContentMap } from '@/lib/cms';
import { getLocalProducts } from '@/lib/local-catalog';
import { RACK_COLLECTIONS } from '@/lib/catalog-collections';
import type { ProductWithRelations } from '@/lib/supabase/types';
import { ProductCard } from '@/components/ProductCard';
import { HeroShowroom } from '@/components/rack/HeroShowroom';
import { CollectionSection } from '@/components/rack/CollectionSection';
import { ContactForm } from '@/components/shop/ContactForm';

export const dynamic = 'force-dynamic';

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Concept & Tech Pack',
    description:
      'Share sketches, reference garments, size charts, or product specifications with our development desk.',
  },
  {
    step: '02',
    title: 'Material Sourcing',
    description:
      'Select hide type, leather finish, fabric weight, linings, zippers, buckles, and trim finishes for approval.',
  },
  {
    step: '03',
    title: 'Prototype Sampling',
    description:
      'Pattern cutting, construction, and physical sample verification before moving to bulk production.',
  },
  {
    step: '04',
    title: 'Multi-Stage AQL Inspection',
    description:
      'In-process stitching checks, hardware verification, finishing review, and final pre-shipment inspection.',
  },
  {
    step: '05',
    title: 'Bulk Production & Export',
    description:
      'Coordinated manufacturing, private-label packaging, documentation, and worldwide shipment handover.',
  },
];

const WHY_CHOOSE = [
  {
    index: '01',
    title: 'Dedicated B2B Development',
    description:
      'Structured communication from initial inquiry and sampling through bulk production and shipment.',
  },
  {
    index: '02',
    title: 'Leather & Apparel Under One Roof',
    description:
      'Develop outerwear, leather accessories, hoodies, caps, bags, and sports uniforms with one coordinated partner.',
  },
  {
    index: '03',
    title: 'Private-Label Execution',
    description:
      'Custom woven labels, embossed marks, branded hardware, sizing runs, and retail-ready packaging.',
  },
  {
    index: '04',
    title: 'Pakistan Manufacturing Hub',
    description:
      'Rooted in an established leather and apparel production region serving domestic and international buyers.',
  },
  {
    index: '05',
    title: 'Consistent Quality Control',
    description:
      'In-house pattern cutting, skiving, lockstitch assembly, embroidery, and multi-stage AQL audits.',
  },
  {
    index: '06',
    title: 'Export-Ready Coordination',
    description:
      'Support for international order planning, export packing, and documentation handover.',
  },
];

const MATERIALS = [
  {
    title: 'Full-Grain Cowhide',
    usage: 'Moto jackets, structured outerwear, heavy belts & travel bags',
    detail:
      'Retains the natural outer grain for character, surface strength, and long-wearing patina.',
  },
  {
    title: 'Supple Lambskin',
    usage: 'Cafe racers, tailored bombers & fashion-forward silhouettes',
    detail:
      'Soft drape and refined handle suited to contemporary outerwear collections.',
  },
  {
    title: 'Vegetable-Tanned Hides',
    usage: 'Wallets, belts & structured leather goods',
    detail:
      'Cleanly skived and edge-burnished for classic small leather goods and accessories.',
  },
  {
    title: 'Pebbled Leather & Apparel Textiles',
    usage: 'Handbags, hoodies, caps & sports uniforms',
    detail:
      'Material weights, weaves, and finishes matched to buyer tech packs during sampling.',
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
  const contactInfo = (cms.contact?.data ?? {}) as {
    email?: string;
    phone?: string;
    address?: string;
    hours?: string;
  };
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

  let featuredProducts: ProductWithRelations[] = [];

  if (configured) {
    try {
      const supabase = await createClient();
      const { data: productsData } = await supabase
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
        .limit(8);

      featuredProducts = (productsData ?? []) as ProductWithRelations[];
    } catch {
      featuredProducts = (await getLocalProducts()).slice(0, 8);
    }
  } else {
    featuredProducts = (await getLocalProducts()).slice(0, 8);
  }

  const email = contactInfo.email || STORE_CONTACT.email;
  const phone = contactInfo.phone || STORE_CONTACT.phone;
  const address =
    contactInfo.address || 'Leather & Apparel Industrial Zone, Pakistan';
  const hours = contactInfo.hours || 'Mon - Sat, 9:00 AM - 6:00 PM PKT';

  return (
    <div className="bg-[#0B0B0D]">
      {params.error === 'unauthorized' && (
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6">
          <div className="rounded-lg border border-red-400/30 bg-red-500/15 px-4 py-3 text-center text-sm text-red-200">
            You do not have permission to access that area.
          </div>
        </div>
      )}

      {/* ==================== HERO SECTION ==================== */}
      <section className="relative flex min-h-[calc(100vh-72px)] items-center overflow-hidden border-b border-[#CC9E4A]/15 bg-[#0B0B0D]">
        {/* Architectural warm leather ambiance */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-[#8C5E35]/[0.1] blur-[120px]"
        />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="space-y-7 lg:col-span-6">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#CC9E4A]" aria-hidden="true" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#DFB66A]">
                Hide&amp;Wear &middot; Pakistan Atelier &amp; Export
              </p>
            </div>

            <h1 className="font-serif text-4xl font-semibold uppercase leading-[1.03] tracking-[0.02em] text-[#F7EBE0] sm:text-6xl xl:text-[64px]">
              Crafted to Wear.
              <br />
              <span className="italic font-normal text-[#CC9E4A]">
                Built to Define.
              </span>
            </h1>

            <p className="max-w-xl text-sm leading-7 text-[#C7BCB0] sm:text-base">
              Premium leather goods and apparel, developed for brands that
              demand quality, craftsmanship, and individuality.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href="#interactive-rack"
                className="inline-flex items-center gap-2 rounded-sm bg-[#CC9E4A] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#0B0B0D] transition hover:bg-[#DFB66A]"
              >
                Explore Collection
                <ArrowDown className="h-4 w-4" />
              </a>
              <Link
                href="/inquiry"
                className="inline-flex items-center gap-2 rounded-sm border border-[#CC9E4A]/45 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#F7EBE0] transition hover:border-[#DFB66A] hover:bg-[#18181C]"
              >
                Start Your Project
                <ArrowUpRight className="h-4 w-4 text-[#CC9E4A]" />
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-6 text-[11px] uppercase tracking-[0.18em] text-[#C7BCB0]">
              <span>Leather Goods</span>
              <span className="text-[#CC9E4A]" aria-hidden="true">
                /
              </span>
              <span>OEM &amp; Private Label</span>
              <span className="text-[#CC9E4A]" aria-hidden="true">
                /
              </span>
              <span>Sportswear &amp; Apparel</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroShowroom />
          </div>
        </div>
      </section>

      {/* ==================== INTERACTIVE 3D CLOTHING RACK CENTERPIECE ==================== */}
      <CollectionSection items={RACK_COLLECTIONS} />

      <div className="editorial-divider" aria-hidden="true" />

      {/* ==================== 1. FEATURED COLLECTIONS ==================== */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#DFB66A]">
              01 &middot; Featured Collections
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#F7EBE0] sm:text-5xl">
              Nine Disciplines of Craft
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#CC9E4A] transition hover:text-[#DFB66A]"
          >
            Browse Catalog
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {RACK_COLLECTIONS.map((col) => (
            <Link
              key={col.id}
              href={`/category/${col.categorySlug}`}
              className="group relative flex flex-col justify-between overflow-hidden rounded-lg border border-white/[0.08] bg-[#121215] p-6 transition duration-300 hover:border-[#CC9E4A]/50 hover:bg-[#16161A]"
            >
              <div className="flex items-start justify-between">
                <span className="font-mono text-xs text-[#CC9E4A]">
                  {col.indexLabel}
                </span>
                <ArrowUpRight className="h-4 w-4 text-[#C7BCB0] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#DFB66A]" />
              </div>

              <div className="relative mx-auto my-6 h-52 w-full max-w-[240px]">
                <Image
                  src={col.imageUrl}
                  alt={col.imageAlt}
                  fill
                  sizes="(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 25vw"
                  className="object-contain drop-shadow-[0_20px_24px_rgba(0,0,0,0.82)] transition duration-500 group-hover:scale-105"
                />
              </div>

              <div className="border-t border-white/[0.08] pt-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#CC9E4A]">
                  {col.tagline}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-[#F7EBE0] transition group-hover:text-[#DFB66A]">
                  {col.name}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#C7BCB0]">
                  {col.description}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* Live Storefront Products (displayed automatically whenever real items exist in DB / console) */}
        {featuredProducts.length > 0 && (
          <div className="mt-16 border-t border-[#CC9E4A]/20 pt-12">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#DFB66A]">
                  Available Now
                </p>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-[#F7EBE0] sm:text-3xl">
                  Current Catalog Releases
                </h3>
              </div>
              <Link
                href="/shop"
                className="text-xs font-semibold uppercase tracking-[0.16em] text-[#CC9E4A] hover:underline"
              >
                View All Products &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ==================== 2. LEATHER CRAFTSMANSHIP (EDITORIAL CREAM CONTRAST) ==================== */}
      <section className="border-y border-[#CC9E4A]/25 bg-[#F3ECE2] py-20 text-[#141210]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8C5E35]">
              02 &middot; Leather Craftsmanship
            </p>
            <h2 className="font-serif text-3xl font-semibold leading-tight text-[#141210] sm:text-5xl">
              Precision at Every Seam, Edge &amp; Stitch.
            </h2>
            <p className="max-w-xl text-sm leading-7 text-[#4A4036] sm:text-base">
              Every hide is cut, skived, assembled, and inspected in-house—balancing
              traditional leathercraft with disciplined production consistency
              for international apparel and accessories labels.
            </p>

            <ul className="grid gap-3 pt-2 sm:grid-cols-2">
              {[
                'In-house pattern cutting & grading',
                'Precision edge skiving & burnishing',
                'Heavy-duty lockstitch assembly',
                'Embroidery & hardware branding',
                'Multi-stage AQL quality audits',
                'Finish matching for bulk runs',
              ].map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm text-[#2E261F]"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8C5E35]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-sm bg-[#141210] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#F3ECE2] transition hover:bg-[#8C5E35]"
              >
                Explore Our Atelier
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5 lg:col-span-6">
            <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-sm border border-[#141210]/10 bg-[#EAE1D4] p-6">
              <Image
                src="/images/rack/cafe-racer-jacket.png"
                alt="Espresso-black calfskin cafe racer leather jacket craftsmanship"
                fill
                sizes="(max-width: 1024px) 45vw, 25vw"
                className="object-contain p-5 drop-shadow-[0_24px_30px_rgba(20,18,16,0.28)]"
              />
            </div>
            <div className="relative mt-8 flex aspect-[4/5] items-center justify-center overflow-hidden rounded-sm border border-[#141210]/10 bg-[#EAE1D4] p-6">
              <Image
                src="/images/rack/womens-handbag.png"
                alt="Structured pebbled leather handbag craftsmanship"
                fill
                sizes="(max-width: 1024px) 45vw, 25vw"
                className="object-contain p-5 drop-shadow-[0_24px_30px_rgba(20,18,16,0.24)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 3. CUSTOM MANUFACTURING ==================== */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#DFB66A]">
              03 &middot; Custom Manufacturing
            </p>
            <h2 className="font-serif text-3xl font-semibold leading-tight text-[#F7EBE0] sm:text-5xl">
              From Tech Pack to Finished Production.
            </h2>
            <p className="text-sm leading-7 text-[#C7BCB0]">
              Built for fashion brands, retailers, wholesalers, and teamwear
              programs requiring bespoke silhouettes, materials, trims, and
              grading across leather and cut-and-sew apparel.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/customize"
                className="inline-flex items-center gap-2 rounded-sm bg-[#CC9E4A] px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#0B0B0D] transition hover:bg-[#DFB66A]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Open Design Studio
              </Link>
              <Link
                href="/rfq"
                className="inline-flex items-center gap-2 rounded-sm border border-[#CC9E4A]/40 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#F7EBE0] transition hover:border-[#DFB66A]"
              >
                Submit Tech Pack
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {[
              {
                icon: Scissors,
                title: 'Cut & Sew Outerwear',
                body: 'Leather jackets, pants, and tailored silhouettes developed from custom measurements or references.',
              },
              {
                icon: Layers,
                title: 'Small Leather Goods & Bags',
                body: 'Handbags, duffels, wallets, and belts with custom linings, pockets, and solid hardware.',
              },
              {
                icon: Package,
                title: 'Hoodies & Casualwear',
                body: 'Brushed fleece hoodies, caps, and team garments tailored with custom print and embroidery.',
              },
              {
                icon: ShieldCheck,
                title: 'Sports & Corporate Uniforms',
                body: 'Performance jerseys and coordinated uniforms built for clubs, schools, and enterprise teams.',
              },
            ].map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="rounded-lg border border-white/[0.08] bg-[#121215] p-6 transition hover:border-[#CC9E4A]/40"
              >
                <Icon className="h-5 w-5 text-[#CC9E4A]" />
                <h3 className="mt-4 font-serif text-xl font-semibold text-[#F7EBE0]">
                  {title}
                </h3>
                <p className="mt-2 text-xs leading-6 text-[#C7BCB0]">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="editorial-divider" aria-hidden="true" />

      {/* ==================== 4. PRIVATE LABEL SOLUTIONS ==================== */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="rounded-xl border border-[#CC9E4A]/25 bg-[#121215] p-7 sm:p-12">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#DFB66A]">
                04 &middot; Private Label Solutions
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#F7EBE0] sm:text-4xl">
                Engineered for Your Brand Identity
              </h2>
              <p className="text-sm leading-7 text-[#C7BCB0]">
                Whether you are an independent fashion house, multi-store
                retailer, importer, or distributor, Hide&amp;Wear delivers every
                touchpoint under your label—from internal neck tags to export
                packaging.
              </p>
              <div className="pt-2">
                <Link
                  href="/inquiry"
                  className="inline-flex items-center gap-2 rounded-sm bg-[#CC9E4A] px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#0B0B0D] transition hover:bg-[#DFB66A]"
                >
                  Start Your Private Label Project
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-6">
              {[
                {
                  icon: Tag,
                  title: 'Woven & Leather Labels',
                  detail: 'Custom neck labels, care tags, and hangtags.',
                },
                {
                  icon: Ruler,
                  title: 'Custom Sizing & Grading',
                  detail: 'Regional fit blocks developed for your audience.',
                },
                {
                  icon: Sparkles,
                  title: 'Hardware & Debossing',
                  detail: 'Zipper pulls, snap buttons, foil stamps, and plaques.',
                },
                {
                  icon: Globe2,
                  title: 'Retail & Export Packing',
                  detail: 'Dust bags, presentation boxes, barcodes, and cartons.',
                },
              ].map(({ icon: Icon, title, detail }) => (
                <div
                  key={title}
                  className="border-l border-[#CC9E4A]/40 bg-[#18181C]/80 p-4"
                >
                  <Icon className="h-4 w-4 text-[#CC9E4A]" />
                  <h3 className="mt-2.5 text-sm font-semibold text-[#F7EBE0]">
                    {title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#C7BCB0]">
                    {detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 5. MATERIAL & PRODUCT DEVELOPMENT ==================== */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="mb-10 border-b border-white/[0.08] pb-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#DFB66A]">
            05 &middot; Material &amp; Product Development
          </p>
          <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#F7EBE0] sm:text-5xl">
            Selected for Character &amp; Longevity
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {MATERIALS.map((mat, i) => (
            <div
              key={mat.title}
              className="flex flex-col justify-between rounded-lg border border-white/[0.08] bg-[#121215] p-6"
            >
              <div>
                <span className="font-mono text-xs text-[#CC9E4A]">
                  0{i + 1}
                </span>
                <h3 className="mt-3 font-serif text-2xl font-semibold text-[#F7EBE0]">
                  {mat.title}
                </h3>
                <p className="mt-2 text-xs leading-6 text-[#C7BCB0]">
                  {mat.detail}
                </p>
              </div>
              <p className="mt-5 border-t border-white/[0.08] pt-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[#DFB66A]">
                {mat.usage}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ==================== 6. OUR MANUFACTURING PROCESS ==================== */}
      <section className="border-y border-white/[0.08] bg-[#101013] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#DFB66A]">
                06 &middot; Our Manufacturing Process
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#F7EBE0] sm:text-5xl">
                Disciplined From Brief to Dispatch
              </h2>
            </div>
            <Link
              href="/services"
              className="text-xs font-semibold uppercase tracking-[0.18em] text-[#CC9E4A] hover:underline"
            >
              View Capabilities &rarr;
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-5">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="border-t border-[#CC9E4A]/40 pt-5"
              >
                <span className="font-mono text-sm font-semibold text-[#CC9E4A]">
                  {item.step}
                </span>
                <h3 className="mt-2.5 font-serif text-xl font-semibold text-[#F7EBE0]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-6 text-[#C7BCB0]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 7. WHY CHOOSE HIDE&WEAR ==================== */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="mb-10 border-b border-white/[0.08] pb-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#DFB66A]">
            07 &middot; Why Choose Hide&amp;Wear
          </p>
          <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#F7EBE0] sm:text-5xl">
            Built for Long-Term Brand Partnerships
          </h2>
        </div>

        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE.map((entry) => (
            <div key={entry.index} className="flex gap-4">
              <span className="font-mono text-xs font-semibold text-[#CC9E4A]">
                {entry.index}
              </span>
              <div>
                <h3 className="font-serif text-xl font-semibold text-[#F7EBE0]">
                  {entry.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#C7BCB0]">
                  {entry.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ==================== 8. REQUEST A QUOTE CTA ==================== */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="relative overflow-hidden rounded-xl border border-[#CC9E4A]/35 bg-gradient-to-br from-[#181512] via-[#121215] to-[#0B0B0D] px-7 py-12 sm:px-12 sm:py-16">
          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#DFB66A]">
                08 &middot; Request a Quote
              </p>
              <h2 className="font-serif text-3xl font-semibold leading-tight text-[#F7EBE0] sm:text-5xl">
                Ready to Develop Your Next Collection?
              </h2>
              <p className="text-sm leading-7 text-[#C7BCB0] sm:text-base">
                Share your product list, target quantities, material direction,
                and branding details. Our trade desk responds directly with
                next steps for sampling and quotation.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
              <Link
                href="/rfq"
                className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#CC9E4A] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#0B0B0D] transition hover:bg-[#DFB66A]"
              >
                Request a Quote
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/inquiry"
                className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#CC9E4A]/45 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#F7EBE0] transition hover:border-[#DFB66A] hover:bg-[#18181C]"
              >
                Discuss Your Requirements
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CMS TESTIMONIALS & FAQS (WHEN POPULATED) ==================== */}
      {(testimonials.length > 0 || faqs.length > 0) && (
        <section className="mx-auto grid max-w-7xl gap-6 px-4 pb-20 sm:px-6 lg:grid-cols-2">
          {testimonials.length > 0 && (
            <div className="rounded-xl border border-white/[0.08] bg-[#121215] p-6 sm:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#CC9E4A]">
                {cms.testimonials?.subtitle || 'Client Feedback'}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[#F7EBE0]">
                {cms.testimonials?.title || 'What Buyers Say'}
              </h2>
              <div className="mt-4 space-y-3">
                {testimonials.slice(0, 3).map((t, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-white/[0.08] bg-[#18181C] p-4"
                  >
                    <p className="text-sm italic text-[#F7EBE0]">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <p className="mt-2 text-xs font-semibold text-[#CC9E4A]">
                      {t.author} &middot;{' '}
                      <span className="font-normal text-[#C7BCB0]">
                        {t.role}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {faqs.length > 0 && (
            <div className="rounded-xl border border-white/[0.08] bg-[#121215] p-6 sm:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#CC9E4A]">
                {cms.faqs?.subtitle || 'FAQs'}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[#F7EBE0]">
                {cms.faqs?.title || 'Frequently Asked Questions'}
              </h2>
              <div className="mt-4 space-y-3">
                {faqs.slice(0, 4).map((f, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-white/[0.08] bg-[#18181C] p-4"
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

      <div className="editorial-divider" aria-hidden="true" />

      {/* ==================== 9. CONTACT SECTION ==================== */}
      <section id="contact" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#DFB66A]">
            09 &middot; Contact Our Team
          </p>
          <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#F7EBE0] sm:text-5xl">
            Speak With Our Trade Desk
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#C7BCB0]">
            Send a direct message for B2B partnerships, private-label sampling,
            custom apparel programs, or product assistance.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <div className="glass-panel space-y-5 p-6 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#CC9E4A]" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C7BCB0]">
                    Email
                  </p>
                  <a
                    href={`mailto:${email}`}
                    className="text-[#F7EBE0] transition hover:text-[#DFB66A]"
                  >
                    {email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#CC9E4A]" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C7BCB0]">
                    Phone / WhatsApp
                  </p>
                  <a
                    href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                    className="text-[#F7EBE0] transition hover:text-[#DFB66A]"
                  >
                    {phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#CC9E4A]" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C7BCB0]">
                    Location
                  </p>
                  <p className="text-[#F7EBE0]">{address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#CC9E4A]" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C7BCB0]">
                    Working Hours
                  </p>
                  <p className="text-[#F7EBE0]">{hours}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
