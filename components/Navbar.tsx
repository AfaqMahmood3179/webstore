import Image from 'next/image';
import Link from 'next/link';
import { Sparkles, User } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { STORE_CONFIG, isSupabaseConfigured } from '@/lib/config';
import { CartBadge } from '@/components/CartBadge';
import { logoutAction } from '@/app/(auth)/actions';

export async function Navbar() {
  let user: { id: string } | null = null;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      user = authUser;
    } catch {
      // Allow rendering navigation cleanly
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#CC9E4A]/15 bg-[#0B0B0D]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <Image
            src="/images/logo.jpg"
            alt={`${STORE_CONFIG.name} logo`}
            width={52}
            height={34}
            priority
            className="h-9 w-14 rounded-md border border-[#CC9E4A]/30 object-cover transition group-hover:border-[#CC9E4A]"
          />
          <div className="leading-none">
            <span className="block font-serif text-xl font-semibold tracking-wide text-[#F7EBE0] sm:text-2xl">
              {STORE_CONFIG.name}
            </span>
            <span className="mt-0.5 hidden text-[9px] font-medium uppercase tracking-[0.26em] text-[#CC9E4A] sm:block">
              Leather &middot; Fashion &middot; Lifestyle
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-xs font-medium uppercase tracking-[0.16em] text-[#C7BCB0] lg:flex">
          <Link href="/shop" className="transition hover:text-[#CC9E4A]">
            Shop All
          </Link>
          <Link
            href="/category/leather-jackets"
            className="transition hover:text-[#CC9E4A]"
          >
            Jackets
          </Link>
          <Link
            href="/category/hand-bags"
            className="transition hover:text-[#CC9E4A]"
          >
            Bags &amp; Goods
          </Link>
          <Link href="/services" className="transition hover:text-[#CC9E4A]">
            Bespoke &amp; OEM
          </Link>
          <Link href="/inquiry" className="transition hover:text-[#CC9E4A]">
            Wholesale
          </Link>
          <Link href="/about" className="transition hover:text-[#CC9E4A]">
            Atelier
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/try-on"
            className="hidden items-center gap-1.5 rounded-full border border-[#CC9E4A]/35 bg-[#18181C]/90 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#CC9E4A] transition hover:bg-[#CC9E4A] hover:text-[#0B0B0D] sm:inline-flex"
          >
            <Sparkles className="h-3 w-3" />
            Try On
          </Link>

          <CartBadge />

          {user ? (
            <div className="flex items-center gap-1.5">
              <Link
                href="/account"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-3.5 py-2 text-xs font-semibold text-[#F7EBE0] transition hover:border-[#CC9E4A]/40"
              >
                <User className="h-3.5 w-3.5 text-[#CC9E4A]" />
                <span className="hidden sm:inline">Account</span>
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="rounded-full px-2.5 py-2 text-xs font-medium text-[#C7BCB0] transition hover:text-[#F7EBE0]"
                >
                  Logout
                </button>
              </form>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-[#CC9E4A] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#0B0B0D] transition hover:bg-[#DFB66A]"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
