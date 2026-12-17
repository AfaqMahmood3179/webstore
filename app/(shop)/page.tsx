import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, Globe2, Layers3, Scissors } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/config';
import { getWebsiteContentMap } from '@/lib/cms';
import { DEMO_CATEGORIES, DEMO_PRODUCTS } from '@/lib/demo-catalog';
import type { Category, ProductWithRelations } from '@/lib/supabase/types';
import { ProductCard } from '@/components/ProductCard';
import { B2BAtelierSection } from '@/components/shop/B2BAtelierSection';
import { Product3DShowcase, type ShowcaseItem } from '@/components/shop/Product3DShowcase';

export const dynamic = 'force-dynamic';

export default async function HomePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();
  const cms = await getWebsiteContentMap();
  const heroCms = cms.hero;
  const heroData = (heroCms?.data ?? {}) as Record<string,string>;
  let categories: Category[] = [];
  let featuredProducts: ProductWithRelations[] = [];

  if (configured) {
    const supabase = await createClient();
    const [{data: categoryRows},{data: productRows}] = await Promise.all([
      supabase.from('categories').select('*').eq('is_active',true).order('sort_order',{ascending:true}).order('name',{ascending:true}),
      supabase.from('products').select('*, category:categories(*), images:product_images(*)').eq('is_active',true).order('created_at',{ascending:false}).limit(8),
    ]);
    categories = (categoryRows ?? []) as Category[];
    featuredProducts = (productRows ?? []) as ProductWithRelations[];
  } else {
    categories = DEMO_CATEGORIES;
    featuredProducts = DEMO_PRODUCTS;
  }

  const readyCategories = categories.filter((c)=>!c.slug.startsWith('custom-'));
  const customCategories = categories.filter((c)=>c.slug.startsWith('custom-'));
  const showcaseItems: ShowcaseItem[] = featuredProducts.slice(0,3).map((p)=>{
    const images = [...(p.images ?? [])].sort((a,b)=>a.sort_order-b.sort_order);
    return {id:p.id,name:p.name,slug:p.slug,subtitle:p.category?.name ?? 'Featured collection',price:Number(p.base_price),imageUrl:images[0]?.url || '/images/products/jacket.svg',badge:p.category?.name?.split(' ')[0] ?? 'Featured'};
  });

  return (
    <div className="pb-10">
      {!configured && <div className="mx-auto max-w-[1440px] px-5 pt-4"><div className="border border-[#d6b18a]/20 bg-[#d6b18a]/[.07] px-4 py-2.5 text-center text-[11px] tracking-wide text-[#d8c9b6]">Preview environment · Connect your private Supabase environment variables and seed the catalogue to enable live store data.</div></div>}
      {params.error === 'unauthorized' && <div className="mx-auto max-w-[1440px] px-5 pt-4"><div className="rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-center text-sm text-red-200">You do not have permission to access the admin panel.</div></div>}

      <section className="relative mx-auto grid min-h-[650px] max-w-[1600px] items-center gap-8 overflow-hidden px-5 pb-14 pt-12 lg:min-h-[740px] lg:grid-cols-[.88fr_1.12fr] lg:px-12 lg:py-16">
        <div aria-hidden="true" className="pointer-events-none absolute -left-48 top-24 h-[32rem] w-[32rem] rounded-full bg-[#98663f]/10 blur-[100px]" />
        <div className="relative z-10 max-w-2xl py-8 lg:pl-8">
          <p className="eyebrow flex items-center gap-3"><span className="h-px w-8 bg-brand-tan"/> Hide&amp;Wear · Leather &amp; Apparel Atelier</p>
          <h1 className="mt-7 max-w-2xl font-serif text-[3.4rem] font-medium leading-[.98] tracking-[-.045em] text-[#f0e7dc] sm:text-7xl xl:text-[5.7rem]">
            Made with <span className="italic text-[#c9a77e]">purpose.</span><br/>Built to be<br/><span className="text-[#c9a77e]">remembered.</span>
          </h1>
          <p className="mt-7 max-w-lg text-sm leading-7 text-[#bdb1a2] sm:text-base">
            {heroCms?.body || 'A leather goods and apparel partner for brands with a point of view. Develop your next collection through considered materials, custom details and coordinated production.'}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href={heroData.primaryCtaHref || '/shop'} className="inline-flex items-center gap-3 rounded-full bg-[#d8c4a8] px-7 py-3.5 text-[10px] font-bold uppercase tracking-[.16em] text-[#211a14] transition hover:bg-[#f0e7dc]">{heroData.primaryCtaLabel || 'Explore collections'}<ArrowUpRight className="h-4 w-4"/></Link>
            <Link href={heroData.secondaryCtaHref || '/inquiry'} className="inline-flex items-center gap-3 rounded-full border border-[#d6b18a]/40 px-7 py-3.5 text-[10px] font-semibold uppercase tracking-[.16em] text-[#e8ded1] transition hover:border-brand-tan hover:bg-white/5">{heroData.secondaryCtaLabel || 'Start a project'}<ArrowRight className="h-3.5 w-3.5"/></Link>
          </div>
          <div className="mt-14 grid max-w-lg grid-cols-3 border-t border-[#d6b18a]/20 pt-5">
            <div><p className="font-serif text-xl text-[#e7d7c2]">01</p><p className="mt-1 text-[9px] uppercase tracking-[.16em] text-[#9d9081]">Develop</p></div>
            <div className="border-l border-[#d6b18a]/20 pl-5"><p className="font-serif text-xl text-[#e7d7c2]">02</p><p className="mt-1 text-[9px] uppercase tracking-[.16em] text-[#9d9081]">Refine</p></div>
            <div className="border-l border-[#d6b18a]/20 pl-5"><p className="font-serif text-xl text-[#e7d7c2]">03</p><p className="mt-1 text-[9px] uppercase tracking-[.16em] text-[#9d9081]">Produce</p></div>
          </div>
        </div>
        <div className="relative z-10 mx-auto w-full max-w-2xl lg:max-w-none">
          <div className="absolute -right-3 top-10 hidden h-[78%] w-[78%] border border-[#d6b18a]/15 lg:block"/>
          <div className="relative">
            {showcaseItems.length>0 ? <Product3DShowcase items={showcaseItems} heightClass="h-[390px] sm:h-[510px] lg:h-[590px]" /> : <div className="flex h-[390px] items-center justify-center border border-[#d6b18a]/20 bg-[#261e17] text-sm text-[#b8aa98]">Product imagery coming soon</div>}
            <p className="mt-3 text-right text-[9px] uppercase tracking-[.22em] text-[#897d70]">Material · Form · Finish</p>
          </div>
          <div className="absolute -bottom-5 -left-3 hidden bg-[#d8c4a8] px-5 py-4 text-[#211a14] shadow-2xl sm:block">
            <p className="text-[9px] font-bold uppercase tracking-[.2em]">From concept to collection</p>
            <p className="mt-1 font-serif text-lg">Your label. Your details.</p>
          </div>
        </div>
        <div className="absolute bottom-5 left-6 hidden items-center gap-3 text-[9px] uppercase tracking-[.2em] text-[#8d8174] lg:flex"><ArrowDown className="h-3.5 w-3.5"/> Scroll to explore</div>
      </section>

      <section className="border-y border-[#d6b18a]/15 bg-[#100e0c]/55">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-y-5 px-5 py-7 sm:grid-cols-4 lg:px-12">
          {[{icon:Scissors,title:'Custom development',desc:'From idea to sample'},{icon:Layers3,title:'OEM & private label',desc:'Built around your brand'},{icon:BadgeCheck,title:'Quality-led process',desc:'Clear product specifications'},{icon:Globe2,title:'Export coordination',desc:'Worldwide buyer enquiries'}].map(({icon:Icon,title,desc})=><div key={title} className="flex items-center gap-3 sm:justify-center"><Icon className="h-5 w-5 shrink-0 text-brand-tan"/><div><p className="text-[10px] font-semibold uppercase tracking-[.12em] text-[#e6dbce]">{title}</p><p className="mt-1 text-[10px] text-[#938779]">{desc}</p></div></div>)}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-20 lg:px-12">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div><p className="eyebrow">Explore the range</p><h2 className="mt-3 font-serif text-4xl font-medium tracking-tight text-[#eee5da] sm:text-5xl">Objects of <span className="italic text-[#c9a77e]">character.</span></h2></div>
          <Link href="/shop" className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.16em] text-brand-tan hover:text-white">View all collections <ArrowUpRight className="h-4 w-4"/></Link>
        </div>
        {readyCategories.length>0 && <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">{readyCategories.slice(0,8).map((cat,index)=><Link key={cat.id} href={'/category/'+cat.slug} className="group relative flex min-h-36 flex-col justify-between overflow-hidden border border-[#d6b18a]/15 bg-gradient-to-br from-[#30251c] to-[#171411] p-5 transition hover:border-[#c9a77e]/60 sm:min-h-44 sm:p-6"><span className="text-[9px] uppercase tracking-[.2em] text-[#968675]">Collection · 0{index+1}</span><span className="flex items-end justify-between gap-2 font-serif text-xl text-[#e8ded1] sm:text-2xl">{cat.name}<ArrowUpRight className="mb-1 h-4 w-4 text-brand-tan transition group-hover:-translate-y-1 group-hover:translate-x-1"/></span><span aria-hidden="true" className="absolute -right-8 -top-10 h-28 w-28 rounded-full border border-[#d6b18a]/10 transition group-hover:scale-125"/></Link>)}</div>}
        {customCategories.length>0 && <div className="mt-5 flex flex-wrap gap-2">{customCategories.map((cat)=><Link key={cat.id} href={'/category/'+cat.slug} className="rounded-full border border-[#d6b18a]/20 px-4 py-2 text-[10px] uppercase tracking-[.12em] text-[#c6b8a7] transition hover:border-brand-tan hover:text-white">{cat.name}</Link>)}</div>}
      </section>

      <section className="border-y border-[#d6b18a]/15 bg-[#100e0c]/50 py-20">
        <div className="mx-auto max-w-[1440px] px-5 lg:px-12">
          <div className="flex items-end justify-between gap-4"><div><p className="eyebrow">Selected pieces</p><h2 className="mt-3 font-serif text-4xl font-medium text-[#eee5da] sm:text-5xl">The edit.</h2><p className="mt-3 max-w-md text-sm leading-6 text-[#a99d8e]">A considered look at products and starting points for your next range.</p></div><Link href="/shop" className="hidden items-center gap-2 text-[10px] font-semibold uppercase tracking-[.16em] text-brand-tan hover:text-white sm:inline-flex">Browse catalogue <ArrowUpRight className="h-4 w-4"/></Link></div>
          {featuredProducts.length===0 ? <div className="mt-8 border border-[#d6b18a]/15 p-8 text-center text-sm text-[#b8aa98]">Product catalogue will appear here once products are added.</div> : <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{featuredProducts.map((product)=><ProductCard key={product.id} product={product}/>)}</div>}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-20 lg:px-12"><B2BAtelierSection/></section>

      <section className="mx-auto max-w-[1440px] px-5 pb-10 lg:px-12">
        <div className="relative overflow-hidden border border-[#d6b18a]/20 bg-[#d8c4a8] px-7 py-10 text-[#211a14] sm:px-12 sm:py-14">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border border-[#211a14]/15"/>
          <div aria-hidden="true" className="pointer-events-none absolute -right-4 -top-12 h-56 w-56 rounded-full border border-[#211a14]/15"/>
          <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
            <div className="max-w-2xl"><p className="text-[9px] font-bold uppercase tracking-[.25em] text-[#70573e]">Make it yours</p><h2 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">A collection starts<br/><span className="italic">with a conversation.</span></h2><p className="mt-4 max-w-lg text-sm leading-6 text-[#574735]">Choose a product, define the details and send your brief to our team. We will review the requirements and discuss the next steps.</p></div>
            <div className="flex flex-wrap gap-3"><Link href="/customize" className="inline-flex items-center gap-2 rounded-full bg-[#211a14] px-6 py-3.5 text-[10px] font-bold uppercase tracking-[.14em] text-[#f0e7dc] transition hover:bg-[#3b2c20]">Open design studio <ArrowUpRight className="h-4 w-4"/></Link><Link href="/rfq" className="inline-flex items-center gap-2 rounded-full border border-[#211a14]/30 px-6 py-3.5 text-[10px] font-bold uppercase tracking-[.14em] text-[#211a14] transition hover:bg-[#211a14]/5">Send an RFQ</Link></div>
          </div>
        </div>
      </section>
    </div>
  );
}
