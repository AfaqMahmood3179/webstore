'use client';

import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCartStore } from '@/store/cart';

export function CartBadge() {
  const [mounted, setMounted] = useState(false);
  const items = useCartStore((s) => s.items);

  useEffect(() => {
    setMounted(true);
  }, []);

  const count = mounted ? items.reduce((sum, item) => sum + item.quantity, 0) : 0;

  return (
    <Link
      href="/cart"
      aria-label="Shopping cart"
      className="glass-pill relative inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/[0.14]"
    >
      <ShoppingBag className="h-4 w-4 text-brand-tan" />
      <span className="hidden sm:inline">Cart</span>
      {count > 0 && (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-cognac px-1.5 text-[11px] font-bold text-white shadow">
          {count}
        </span>
      )}
    </Link>
  );
}
