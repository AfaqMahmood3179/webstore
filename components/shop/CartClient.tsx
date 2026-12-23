'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { formatPrice } from '@/lib/config';
import { useCartStore } from '@/store/cart';

export function CartClient() {
  const [mounted, setMounted] = useState(false);
  const { items, updateQuantity, removeItem } = useCartStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="glass-panel p-8 text-center text-sm text-[#475569]">
        Loading your cart...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="glass-panel p-10 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-brand-tan" />
        <h2 className="mt-3 font-serif text-xl font-semibold text-[#0F172A]">
          Your cart is empty
        </h2>
        <p className="mt-1 text-sm text-[#475569]">
          Add leather goods or custom apparel to get started.
        </p>
        <Link
          href="/shop"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-cognac px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-amber"
        >
          Browse Products
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        {items.map((item) => (
          <div
            key={item.key}
            className="glass-panel flex gap-4 p-4"
          >
            <Link
              href={`/product/${item.slug}`}
              className="glass-card relative h-24 w-24 shrink-0 overflow-hidden"
            >
              <Image
                src={item.imageUrl || '/images/products/bag.svg'}
                alt={item.name}
                fill
                sizes="96px"
                className="object-cover"
              />
            </Link>

            <div className="flex flex-1 flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link
                    href={`/product/${item.slug}`}
                    className="font-semibold text-[#0F172A] hover:text-brand-tan"
                  >
                    {item.name}
                  </Link>
                  {(item.size || item.color) && (
                    <p className="mt-0.5 text-xs text-[#475569]">
                      {[item.size, item.color].filter(Boolean).join(' / ')}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.key)}
                  aria-label={`Remove ${item.name}`}
                  className="rounded-lg p-1.5 text-[#475569] hover:bg-red-500/20 hover:text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="glass-pill inline-flex items-center px-1">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.key, item.quantity - 1)}
                    className="px-2.5 py-1 text-sm font-semibold text-[#0F172A] hover:text-[#1D4ED8]"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="min-w-8 text-center text-xs font-semibold text-[#0F172A]">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.key, item.quantity + 1)}
                    disabled={item.quantity >= item.maxStock}
                    className="px-2.5 py-1 text-sm font-semibold text-[#0F172A] hover:text-[#1D4ED8] disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <p className="text-sm font-bold text-brand-amber">
                  {formatPrice(item.unitPrice * item.quantity)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Order Summary */}
      <div className="glass-panel h-fit p-6">
        <h2 className="font-serif text-xl font-bold text-[#0F172A]">
          Order Summary
        </h2>

        <div className="mt-4 space-y-2 border-b border-[#0F172A]/[0.08] pb-4 text-sm">
          <div className="flex justify-between text-[#475569]">
            <span>Subtotal</span>
            <span className="font-medium text-[#0F172A]">
              {formatPrice(subtotal)}
            </span>
          </div>
          <div className="flex justify-between text-[#475569]">
            <span>Shipping</span>
            <span className="font-medium text-emerald-300">Free (COD)</span>
          </div>
        </div>

        <div className="mt-4 flex justify-between text-base font-bold text-[#0F172A]">
          <span>Estimated Total</span>
          <span className="text-brand-amber">{formatPrice(subtotal)}</span>
        </div>

        <Link
          href="/checkout"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand-cognac px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(217,119,54,0.4)] transition hover:bg-brand-amber"
        >
          Proceed to Checkout
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}