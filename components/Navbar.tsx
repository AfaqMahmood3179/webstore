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
          <span className="font-serif text-lg font-bold tracking-tight text-white sm:text-xl">
            {STORE_CONFIG.name}
          </span>
        </Link>

        {/* Spatial Pill Navigation */}
        <nav className="hidden items-center gap-1 rounded-full bg-white/[0.04] p-1 text-xs font-medium text-slate-300 md:flex">
          <Link
            href="/shop"
            className="rounded-full px-3 py-1.5 transition hover:bg-white/[0.1] hover:text-white"
          >
            Shop
          </Link>
          <Link
            href="/category/leather-jackets"
            className="rounded-full px-3 py-1.5 transition hover:bg-white/[0.1] hover:text-white"
          >
            Jackets
          </Link>
          <Link
            href="/category/hand-bags"
            className="rounded-full px-3 py-1.5 transition hover:bg-white/[0.1] hover:text-white"
          >
            Bags
          </Link>
          <Link
            href="/inquiry"
            className="rounded-full px-3 py-1.5 transition hover:bg-white/[0.1] hover:text-white"
          >
            B2B Quote
          </Link>
          <Link
            href="/rfq"
            className="rounded-full px-3 py-1.5 transition hover:bg-white/[0.1] hover:text-white"
          >
            RFQ
          </Link>
          <Link
            href="/about"
            className="rounded-full px-3 py-1.5 transition hover:bg-white/[0.1] hover:text-white"
          >
            About
          </Link>
          <Link
            href="/try-on"
            className="inline-flex items-center gap-1 rounded-full bg-brand-cognac/20 px-3 py-1.5 font-semibold text-brand-tan transition hover:bg-brand-cognac hover:text-white"
          >
            <Sparkles className="h-3 w-3" />
            Try On
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {isAdmin && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 rounded-full bg-brand-cognac px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-amber"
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
                className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/[0.14]"
              >
                <User className="h-3.5 w-3.5 text-brand-tan" />
                <span className="hidden sm:inline">Account</span>
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="rounded-full px-2.5 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/[0.08] hover:text-white"
                >
                  Logout
                </button>
              </form>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-white px-4 py-2 text-xs font-bold text-brand-obsidian transition hover:bg-brand-tan"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
