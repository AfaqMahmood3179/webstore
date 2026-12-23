'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatPrice } from '@/lib/config';
import { useCartStore } from '@/store/cart';

export function CartDrawer() {
  const [mounted, setMounted] = useState(false);
  const { items, isDrawerOpen, closeDrawer, updateQuantity, removeItem } =
    useCartStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!mounted || !isDrawerOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      {/* Frosted Backdrop */}
      <button
        type="button"
        aria-label="Close bag"
        onClick={closeDrawer}
        className="fixed inset-0 bg-[#0F172A]/25 backdrop-blur-sm transition-opacity"
      />

      {/* Slide-Over Glass Bag Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#0F172A]/[0.08] bg-[#F8FAFC]/90 shadow-2xl backdrop-blur-2xl">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-[#0F172A]/[0.08] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DBEAFE] text-[#1D4ED8]">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif text-xl font-bold text-[#0F172A]">
                Your Bag
              </h2>
              <p className="text-xs text-[#475569]">
                {totalCount} {totalCount === 1 ? 'piece' : 'pieces'} selected
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close bag drawer"
            className="glass-pill p-2 text-[#475569] transition hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Bag Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="glass-card flex flex-col items-center justify-center px-6 py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#DBEAFE] text-[#1D4ED8]">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <p className="mt-4 font-serif text-xl font-semibold text-[#0F172A]">
                Your bag is empty
              </p>
              <p className="mt-1 text-xs text-[#475569]">
                Explore our full-grain outerwear or quick-add any jacket from the catalog.
              </p>
              <Link
                href="/shop"
                onClick={closeDrawer}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3B82F6]"
              >
                Browse Collection
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={item.key}
                  className="glass-card flex gap-3.5 p-3"
                >
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={closeDrawer}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#0F172A]/[0.06] bg-[#F1F5F9]"
                  >
                    <Image
                      src={item.imageUrl || '/images/products/moto-jacket.png'}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-contain p-1.5"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={closeDrawer}
                          className="line-clamp-1 text-sm font-semibold text-[#0F172A] hover:text-[#1D4ED8]"
                        >
                          {item.name}
                        </Link>
                        {(item.size || item.color) && (
                          <p className="mt-0.5 text-[11px] text-[#475569]">
                            {[item.size, item.color].filter(Boolean).join(' · ')}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#475569] transition hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="glass-pill inline-flex items-center gap-1 px-1.5 py-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.key, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="rounded-full p-1 text-[#475569] hover:text-[#0F172A]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-5 text-center text-xs font-semibold text-[#0F172A]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.key, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="rounded-full p-1 text-[#475569] hover:text-[#0F172A]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <p className="text-sm font-bold text-[#1D4ED8]">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Actions */}
        {items.length > 0 && (
          <div className="border-t border-[#0F172A]/[0.08] bg-white/80 px-6 py-5 backdrop-blur-xl">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-[#475569]">Subtotal</span>
              <span className="font-serif text-xl font-bold text-[#0F172A]">
                {formatPrice(subtotal)}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[#475569]">
              Cash on Delivery &amp; B2B invoicing available at checkout.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="glass-pill flex items-center justify-center px-4 py-2.5 text-xs font-semibold text-[#0F172A] transition hover:bg-white"
              >
                View Full Bag
              </Link>
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="flex items-center justify-center gap-1.5 rounded-full bg-[#1D4ED8] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3B82F6]"
              >
                Checkout
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
