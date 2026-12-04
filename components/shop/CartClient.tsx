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
      <div className="rounded-2xl border border-brand-sand bg-white p-8 text-center text-sm text-neutral-500">
        Loading your cart...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-brand-tan bg-white p-10 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-brand-tan" />
        <h2 className="mt-3 font-serif text-xl font-semibold text-brand-espresso">
          Your cart is empty
        </h2>
        <p className="mt-1 text-sm text-neutral-600">
          Add leather goods or custom apparel to get started.
        </p>
        <Link
          href="/shop"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-espresso px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-cognac"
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
            className="flex gap-4 rounded-2xl border border-brand-sand bg-white p-4"
          >
            <Link
              href={`/product/${item.slug}`}
              className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-brand-sand bg-brand-sand/30"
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
                    className="font-semibold text-brand-espresso hover:text-brand-cognac"
                  >
                    {item.name}
                  </Link>
                  {(item.size || item.color) && (
                    <p className="mt-0.5 text-xs text-neutral-500">
                      {[item.size, item.color].filter(Boolean).join(' / ')}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.key)}
                  aria-label={`Remove ${item.name}`}
                  className="rounded-lg p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center rounded-lg border border-neutral-300">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.key, item.quantity - 1)}
                    className="px-2.5 py-1 text-sm font-semibold text-neutral-700"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="min-w-8 text-center text-xs font-semibold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.key, item.quantity + 1)}
                    disabled={item.quantity >= item.maxStock}
                    className="px-2.5 py-1 text-sm font-semibold text-neutral-700 disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <p className="text-sm font-bold text-brand-charcoal">
                  {formatPrice(item.unitPrice * item.quantity)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Order Summary */}
      <div className="h-fit rounded-2xl border border-brand-sand bg-white p-6">
        <h2 className="font-serif text-xl font-bold text-brand-espresso">
          Order Summary
        </h2>

        <div className="mt-4 space-y-2 border-b border-brand-sand pb-4 text-sm">
          <div className="flex justify-between text-neutral-600">
            <span>Subtotal</span>
            <span className="font-medium text-brand-charcoal">
              {formatPrice(subtotal)}
            </span>
          </div>
          <div className="flex justify-between text-neutral-600">
            <span>Shipping</span>
            <span className="font-medium text-emerald-700">Free (COD)</span>
          </div>
        </div>

        <div className="mt-4 flex justify-between text-base font-bold text-brand-espresso">
          <span>Estimated Total</span>
          <span>{formatPrice(subtotal)}</span>
        </div>

        <Link
          href="/checkout"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-espresso px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-cognac"
        >
          Proceed to Checkout
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
