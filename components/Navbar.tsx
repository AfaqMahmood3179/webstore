import Link from 'next/link';
import { ShieldCheck, User } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { STORE_CONFIG } from '@/lib/config';
import { CartBadge } from '@/components/CartBadge';
import { logoutAction } from '@/app/(auth)/actions';

export async function Navbar() {
  let user: { id: string } | null = null;
  let isAdmin = false;

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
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
      // Allow rendering navigation cleanly before env vars are configured
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-brand-sand bg-brand-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-serif text-xl font-bold tracking-tight text-brand-espresso sm:text-2xl">
            {STORE_CONFIG.name}
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-neutral-700 md:flex">
          <Link href="/shop" className="hover:text-brand-cognac">
            All Products
          </Link>
          <Link href="/category/leather-jackets" className="hover:text-brand-cognac">
            Leather Jackets
          </Link>
          <Link href="/category/wallets" className="hover:text-brand-cognac">
            Wallets &amp; Belts
          </Link>
          <Link href="/category/hand-bags" className="hover:text-brand-cognac">
            Bags
          </Link>
          <Link href="/category/custom-uniforms" className="hover:text-brand-cognac">
            Custom Apparel
          </Link>
          <Link href="/try-on" className="font-semibold text-brand-cognac hover:underline">
            Try On
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {isAdmin && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 rounded-lg bg-brand-espresso px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-cognac"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}

          <CartBadge />

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/account"
                className="inline-flex items-center gap-1.5 rounded-lg border border-brand-sand bg-white px-3 py-2 text-sm font-medium text-brand-espresso transition hover:border-brand-cognac"
              >
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Account</span>
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="rounded-lg px-2.5 py-2 text-xs font-medium text-neutral-600 hover:bg-brand-sand/60 hover:text-brand-espresso"
                >
                  Logout
                </button>
              </form>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-brand-espresso px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-brand-cognac"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>

      {/* Mobile quick-scroll category strip */}
      <div className="flex gap-4 overflow-x-auto border-t border-brand-sand/70 px-4 py-2 text-xs font-medium text-neutral-700 md:hidden">
        <Link href="/shop" className="shrink-0 hover:text-brand-cognac">
          All
        </Link>
        <Link href="/category/leather-jackets" className="shrink-0 hover:text-brand-cognac">
          Jackets
        </Link>
        <Link href="/category/wallets" className="shrink-0 hover:text-brand-cognac">
          Wallets
        </Link>
        <Link href="/category/belts" className="shrink-0 hover:text-brand-cognac">
          Belts
        </Link>
        <Link href="/category/hand-bags" className="shrink-0 hover:text-brand-cognac">
          Bags
        </Link>
        <Link href="/category/custom-uniforms" className="shrink-0 hover:text-brand-cognac">
          Custom Uniforms
        </Link>
        <Link href="/category/custom-hoodies" className="shrink-0 hover:text-brand-cognac">
          Custom Hoodies
        </Link>
        <Link href="/try-on" className="shrink-0 font-semibold text-brand-cognac">
          Try On
        </Link>
      </div>
    </header>
  );
}
