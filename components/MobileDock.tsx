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
    { href: '/cart', label: 'Cart', icon: ShoppingBag, badge: cartCount },
    { href: '/account', label: 'Account', icon: User },
  ];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 md:hidden">
      <nav
        aria-label="Mobile spatial dock"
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
                  ? 'bg-brand-cognac text-white shadow'
                  : 'text-slate-300 hover:bg-white/[0.1] hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              {active && <span>{item.label}</span>}
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-brand-obsidian">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
