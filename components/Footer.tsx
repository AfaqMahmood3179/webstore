import Link from 'next/link';
import { STORE_CONFIG } from '@/lib/config';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-brand-sand bg-brand-espresso text-brand-sand">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3">
        <div>
          <p className="font-serif text-xl font-bold text-white">{STORE_CONFIG.name}</p>
          <p className="mt-2 text-sm text-brand-sand/80">
            {STORE_CONFIG.tagline}. Ready-to-wear leather craft and bespoke team apparel
            delivered nationwide with Cash on Delivery.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-tan">
            Shop
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/category/leather-jackets" className="hover:text-white">
                Leather Jackets
              </Link>
            </li>
            <li>
              <Link href="/category/wallets" className="hover:text-white">
                Wallets &amp; Belts
              </Link>
            </li>
            <li>
              <Link href="/category/women-bags" className="hover:text-white">
                Women &amp; School Bags
              </Link>
            </li>
            <li>
              <Link href="/category/custom-uniforms" className="hover:text-white">
                Custom Uniforms &amp; Hoodies
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-tan">
            Customer Care
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/account" className="hover:text-white">
                My Orders
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-white">
                Shopping Cart
              </Link>
            </li>
            <li className="text-brand-sand/75">Payment: Cash on Delivery (COD)</li>
            <li className="text-brand-sand/75">Currency: {STORE_CONFIG.currency.code}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-brand-sand/60">
        &copy; {new Date().getFullYear()} {STORE_CONFIG.name}. All rights reserved.
      </div>
    </footer>
  );
}
