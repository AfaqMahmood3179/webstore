'use client';

import { ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCartStore } from '@/store/cart';

export function CartBadge() {
  const [mounted, setMounted] = useState(false);
  const items = useCartStore((s) => s.items);
  const openDrawer = useCartStore((s) => s.openDrawer);

  useEffect(() => {
    setMounted(true);
  }, []);

  const count = mounted ? items.reduce((sum, item) => sum + item.quantity, 0) : 0;

  return (
    <button
      type="button"
      onClick={openDrawer}
      aria-label="Open shopping bag"
      className="glass-pill relative inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition hover:border-[#1D4ED8]/30 hover:bg-white"
    >
      <ShoppingBag className="h-4 w-4 text-[#1D4ED8]" />
      <span className="hidden sm:inline">Bag</span>
      {count > 0 && (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1D4ED8] px-1.5 text-[11px] font-bold text-white">
          {count}
        </span>
      )}
    </button>
  );
}
