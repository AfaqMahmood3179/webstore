import Image from 'next/image';
import Link from 'next/link';
import { ShieldCheck, Sparkles, User } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { STORE_CONFIG, isSupabaseConfigured } from '@/lib/config';
import { CartBadge } from '@/components/CartBadge';
import { logoutAction } from '@/app/(auth)/actions';

export async function Navbar() {
  let user: { id: string } | null = null;
  let isAdmin = false;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      user = authUser;

      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();
        isAdmin = profile?.role === 'admin';
      }
    } catch {
      // Allow rendering navigation cleanly
    }
  }

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-4">
      <div className="glass-panel mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full px-4 py-2.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/images/logo.png"
            alt={`${STORE_CONFIG.name} logo`}
            width={34}
            height={34}
            priority
            className="h-8 w-8 object-contain sm:h-9 sm:w-9"
          />
          <span className="font-serif text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
            {STORE_CONFIG.name}
          </span>
        </Link>

        {/* Architectural Pill Navigation */}
        <nav className="hidden items-center gap-1 rounded-full border border-[#0F172A]/[0.06] bg-[#F1F5F9]/75 p-1 text-xs font-medium text-[#475569] md:flex">
          <Link
            href="/shop"
            className="rounded-full px-3 py-1.5 transition hover:bg-white hover:text-[#0F172A]"
          >
            Shop
          </Link>
          <Link
            href="/category/leather-jackets"
            className="rounded-full px-3 py-1.5 transition hover:bg-white hover:text-[#0F172A]"
          >
            Jackets
          </Link>
          <Link
            href="/category/hand-bags"
            className="rounded-full px-3 py-1.5 transition hover:bg-white hover:text-[#0F172A]"
          >
            Bags
          </Link>
          <Link
            href="/inquiry"
            className="rounded-full px-3 py-1.5 transition hover:bg-white hover:text-[#0F172A]"
          >
            B2B Quote
          </Link>
          <Link
            href="/rfq"
            className="rounded-full px-3 py-1.5 transition hover:bg-white hover:text-[#0F172A]"
          >
            RFQ
          </Link>
          <Link
            href="/about"
            className="rounded-full px-3 py-1.5 transition hover:bg-white hover:text-[#0F172A]"
          >
            About
          </Link>
          <Link
            href="/try-on"
            className="inline-flex items-center gap-1 rounded-full bg-[#DBEAFE] px-3 py-1.5 font-semibold text-[#1D4ED8] transition hover:bg-[#1D4ED8] hover:text-white"
          >
            <Sparkles className="h-3 w-3" />
            Try On
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {(isAdmin || !isSupabaseConfigured()) && (
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1 rounded-full bg-[#1D4ED8] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#3B82F6]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}

          <CartBadge />

          {user ? (
            <div className="flex items-center gap-1.5">
              <Link
                href="/account"
                className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition hover:bg-white"
              >
                <User className="h-3.5 w-3.5 text-[#1D4ED8]" />
                <span className="hidden sm:inline">Account</span>
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="rounded-full px-2.5 py-2 text-xs font-medium text-[#475569] transition hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                >
                  Logout
                </button>
              </form>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#3B82F6]"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
