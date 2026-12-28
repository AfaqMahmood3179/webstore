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
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-4">
      <div className="glass-panel mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full px-4 py-2.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/images/logo.jpg"
            alt={`${STORE_CONFIG.name} logo`}
            width={44}
            height={30}
            priority
            className="h-8 w-12 rounded-lg border border-[#CC9E4A]/30 object-cover sm:h-9 sm:w-14"
          />
          <span className="font-serif text-xl font-bold tracking-tight text-[#F7EBE0] sm:text-2xl">
            {STORE_CONFIG.name}
          </span>
        </Link>

        {/* Architectural Pill Navigation */}
        <nav className="hidden items-center gap-1 rounded-full border border-[#CC9E4A]/20 bg-[#0A1D4B]/60 p-1 text-xs font-medium text-[#C7BCB0] md:flex">
          <Link
            href="/shop"
            className="rounded-full px-3 py-1.5 transition hover:bg-white/[0.1] hover:text-[#F7EBE0]"
          >
            Shop
          </Link>
          <Link
            href="/category/leather-jackets"
            className="rounded-full px-3 py-1.5 transition hover:bg-white/[0.1] hover:text-[#F7EBE0]"
          >
            Jackets
          </Link>
          <Link
            href="/category/hand-bags"
            className="rounded-full px-3 py-1.5 transition hover:bg-white/[0.1] hover:text-[#F7EBE0]"
          >
            Bags
          </Link>
          <Link
            href="/inquiry"
            className="rounded-full px-3 py-1.5 transition hover:bg-white/[0.1] hover:text-[#F7EBE0]"
          >
            B2B Quote
          </Link>
          <Link
            href="/rfq"
            className="rounded-full px-3 py-1.5 transition hover:bg-white/[0.1] hover:text-[#F7EBE0]"
          >
            RFQ
          </Link>
          <Link
            href="/about"
            className="rounded-full px-3 py-1.5 transition hover:bg-white/[0.1] hover:text-[#F7EBE0]"
          >
            About
          </Link>
          <Link
            href="/try-on"
            className="inline-flex items-center gap-1 rounded-full border border-[#CC9E4A]/40 bg-[#0A1D4B] px-3 py-1.5 font-semibold text-[#CC9E4A] transition hover:bg-[#CC9E4A] hover:text-[#0B0B0D]"
          >
            <Sparkles className="h-3 w-3" />
            Try On
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <CartBadge />

          {user ? (
            <div className="flex items-center gap-1.5">
              <Link
                href="/account"
                className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#F7EBE0] transition hover:bg-white/[0.1]"
              >
                <User className="h-3.5 w-3.5 text-[#CC9E4A]" />
                <span className="hidden sm:inline">Account</span>
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="rounded-full px-2.5 py-2 text-xs font-medium text-[#C7BCB0] transition hover:bg-[#18181C] hover:text-[#F7EBE0]"
                >
                  Logout
                </button>
              </form>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-[#CC9E4A] px-4 py-2 text-xs font-semibold text-[#0B0B0D] transition hover:bg-[#CC9E4A]"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
