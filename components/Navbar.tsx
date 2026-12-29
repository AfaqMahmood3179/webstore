import Image from 'next/image';
import Link from 'next/link';
import { Sparkles, User } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { STORE_CONFIG, isSupabaseConfigured } from '@/lib/config';
import { getLocalProducts } from '@/lib/local-catalog';
import { getGarmentCalibration } from '@/lib/tryon-calibration';
import { CartBadge } from '@/components/CartBadge';
import {
  SearchModal,
  type SearchableProduct,
} from '@/components/SearchModal';
import { MobileNavMenu } from '@/components/MobileNavMenu';
import { logoutAction } from '@/app/(auth)/actions';

export async function Navbar() {
  let user: { id: string } | null = null;
  let searchItems: SearchableProduct[] = [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const [
        {
          data: { user: authUser },
        },
        { data: prods },
      ] = await Promise.all([
        supabase.auth.getUser(),
        supabase
          .from('products')
          .select(
            'id, name, slug, description, base_price, category:categories(name, slug), images:product_images(url, sort_order), variants:product_variants(color)'
          )
          .eq('is_active', true)
          .limit(30),
      ]);
      user = authUser;
      if (prods && prods.length > 0) {
        searchItems = prods.map((p: Record<string, unknown>) => {
          const cat = (p.category ?? {}) as { name?: string; slug?: string };
          const imgs = ((p.images ?? []) as Array<{ url: string; sort_order: number }>).sort(
            (a, b) => a.sort_order - b.sort_order
          );
          const vars = (p.variants ?? []) as Array<{ color?: string | null }>;
          const cal = getGarmentCalibration(String(p.slug ?? ''), cat.slug);
          return {
            id: String(p.id),
            name: String(p.name),
            slug: String(p.slug),
            categoryName: cat.name ?? 'Leather Goods',
            description: String(p.description ?? ''),
            basePrice: Number(p.base_price ?? 0),
            imageUrl: imgs[0]?.url || '/images/products/moto-jacket.jpg',
            colors: Array.from(new Set(vars.map((v) => v.color).filter(Boolean) as string[])),
            leatherGrade: cal.leatherGrade,
          };
        });
      }
    } catch {
      // Fallback below
    }
  }

  if (searchItems.length === 0) {
    const localProds = await getLocalProducts();
    searchItems = localProds.map((p) => {
      const cal = getGarmentCalibration(p.slug, p.category?.slug);
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        categoryName: p.category?.name ?? 'Leather Goods',
        description: p.description ?? '',
        basePrice: Number(p.base_price),
        imageUrl: p.images?.[0]?.url || '/images/products/moto-jacket.jpg',
        colors: Array.from(
          new Set(
            (p.variants ?? [])
              .map((v) => v.color)
              .filter(Boolean) as string[]
          )
        ),
        leatherGrade: cal.leatherGrade,
      };
    });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#CC9E4A]/15 bg-[#0B0B0D]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="group flex shrink-0 items-center gap-3 whitespace-nowrap">
          <Image
            src="/images/logo.jpg"
            alt={`${STORE_CONFIG.name} logo`}
            width={52}
            height={34}
            priority
            className="h-9 w-14 shrink-0 rounded-md border border-[#CC9E4A]/30 object-cover transition group-hover:border-[#E0B866]"
          />
          <div className="leading-none">
            <span className="block whitespace-nowrap font-serif text-xl font-semibold tracking-wide text-[#F7EBE0] sm:text-2xl">
              {STORE_CONFIG.name}
            </span>
            <span className="mt-0.5 hidden whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.22em] text-[#E0B866] sm:block">
              Leather &middot; Fashion &middot; Lifestyle
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.14em] text-[#D6CFC5] xl:flex"
        >
          <Link href="/shop" className="shrink-0 whitespace-nowrap transition hover:text-[#E0B866]">
            Shop All
          </Link>
          <Link
            href="/category/leather-jackets"
            className="shrink-0 whitespace-nowrap transition hover:text-[#E0B866]"
          >
            Jackets
          </Link>
          <Link
            href="/category/hand-bags"
            className="shrink-0 whitespace-nowrap transition hover:text-[#E0B866]"
          >
            Bags &amp; Goods
          </Link>
          <Link href="/services" className="shrink-0 whitespace-nowrap transition hover:text-[#E0B866]">
            Bespoke
          </Link>
          <Link href="/inquiry" className="shrink-0 whitespace-nowrap transition hover:text-[#E0B866]">
            Wholesale
          </Link>
          <Link href="/about" className="shrink-0 whitespace-nowrap transition hover:text-[#E0B866]">
            Atelier
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
          <SearchModal items={searchItems} />

          <Link
            href="/try-on"
            className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#CC9E4A]/40 bg-[#18181C] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#E0B866] transition hover:bg-[#CC9E4A] hover:text-[#0B0B0D] sm:inline-flex"
          >
            <Sparkles className="h-3 w-3" />
            Try On
          </Link>

          <CartBadge />

          {user ? (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link
                href="/account"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-[#121215] px-3.5 py-2 text-xs font-semibold text-[#F7EBE0] transition hover:border-[#E0B866]/40"
              >
                <User className="h-3.5 w-3.5 text-[#E0B866]" />
                <span>Account</span>
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 text-xs font-medium text-[#C7BCB0] transition hover:text-[#F7EBE0]"
                >
                  Logout
                </button>
              </form>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden shrink-0 whitespace-nowrap rounded-full bg-[#CC9E4A] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#0B0B0D] transition hover:bg-[#DFB66A] sm:inline-flex"
            >
              Sign In
            </Link>
          )}

          <MobileNavMenu />
        </div>
      </div>
    </header>
  );
}
