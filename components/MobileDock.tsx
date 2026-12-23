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
    { href: '/', label: 'Home', icon: Home },
    { href: '/shop', label: 'Shop', icon: Store },
    { href: '/try-on', label: 'Try On', icon: Sparkles },
    { href: '/account', label: 'Account', icon: User },
  ];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 md:hidden">
      <nav
        aria-label="Mobile navigation dock"
        className="glass-panel pointer-events-auto flex items-center gap-1 rounded-full px-2 py-1.5"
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
              className={`relative flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {active && <span>{item.label}</span>}
            </Link>
          );
        })}

        <button
          type="button"
          onClick={openDrawer}
          aria-label="Open bag"
          className="relative flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-[#475569] transition hover:bg-[#F1F5F9] hover:text-[#0F172A]"
        >
          <ShoppingBag className="h-4 w-4 text-[#1D4ED8]" />
          {cartCount > 0 && (
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1D4ED8] px-1 text-[10px] font-bold text-white">
              {cartCount}
            </span>
          )}
        </button>
      </nav>
    </div>
  );
}
