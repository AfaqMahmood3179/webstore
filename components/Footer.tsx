import Image from 'next/image';
import Link from 'next/link';
import { STORE_CONFIG } from '@/lib/config';

export function Footer() {
  return (
    <footer className="mt-20 pb-24 md:pb-8 px-4">
      <div className="glass-panel mx-auto max-w-6xl overflow-hidden">
        <div className="grid gap-8 px-6 py-10 sm:grid-cols-3 sm:px-8">
          <div>
            <div className="flex items-center gap-2.5">
              <Image
                src="/images/logo.png"
                alt={`${STORE_CONFIG.name} logo`}
                width={38}
                height={38}
                className="h-9 w-9 object-contain"
              />
              <p className="font-serif text-xl font-bold text-white">
                {STORE_CONFIG.name}
              </p>
            </div>
            <p className="mt-2 text-sm text-slate-300/80">
              {STORE_CONFIG.tagline}. Spatial 3D shopping, photo try-on, and
              nationwide Cash on Delivery.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-tan">
              Shop
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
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
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-tan">
              Customer Care
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>
                <Link href="/try-on" className="hover:text-white">
                  Photo Try-On Studio
                </Link>
              </li>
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
              <li className="text-slate-400">
                Payment: Cash on Delivery ({STORE_CONFIG.currency.code})
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400">
          &copy; {new Date().getFullYear()} {STORE_CONFIG.name}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
