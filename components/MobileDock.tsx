'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, ShoppingBag, Sparkles, Store, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCartStore } from '@/store/cart';

export function MobileDock() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const items = useCartStore((s) => s.items);
  const openDrawer = useCartStore((s) => s.openDrawer);

  useEffect(() => {
    setMounted(true);
  }, []);

  const cartCount = mounted
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  const navItems = [
    { href: '/', label: 'Home', ariaLabel: 'Home page', icon: Home },
    { href: '/shop', label: 'Shop', ariaLabel: 'Browse shop catalog', icon: Store },
    { href: '/try-on', label: 'Try On', ariaLabel: 'Open live jacket try-on', icon: Sparkles },
    { href: '/account', label: 'Account', ariaLabel: 'My account and orders', icon: User },
  ];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-40 flex justify-center px-3 md:hidden">
      <nav
        aria-label="Mobile navigation dock"
        className="pointer-events-auto flex w-full max-w-sm items-center justify-around gap-1 rounded-2xl border border-[#CC9E4A]/25 bg-[#0B0B0D]/95 px-2 py-2 shadow-2xl backdrop-blur-xl"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.ariaLabel}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[10px] font-semibold transition ${
                active
                  ? 'bg-[#CC9E4A] text-[#0B0B0D]'
                  : 'text-[#D6CFC5] hover:bg-[#18181C] hover:text-[#F7EBE0]'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={openDrawer}
          aria-label={`Open shopping bag (${cartCount} items)`}
          className="relative flex flex-1 flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[10px] font-semibold text-[#D6CFC5] transition hover:bg-[#18181C] hover:text-[#F7EBE0]"
        >
          <span className="relative">
            <ShoppingBag className="h-4 w-4 text-[#E0B866]" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -right-2.5 -top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#CC9E4A] px-1 text-[9px] font-bold text-[#0B0B0D]">
                {cartCount}
              </span>
            )}
          </span>
          <span>Bag</span>
        </button>
      </nav>
    </div>
  );
}
