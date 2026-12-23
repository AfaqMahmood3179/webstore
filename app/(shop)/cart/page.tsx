import type { Metadata } from 'next';
import { CartClient } from '@/components/shop/CartClient';

export const metadata: Metadata = {
  title: 'Shopping Cart',
  description: 'Review items in your shopping cart before Cash on Delivery checkout.',
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-brand-tan">
        Bag
      </p>
      <h1 className="mt-1 mb-6 font-serif text-3xl font-bold text-[#0F172A]">
        Shopping Cart
      </h1>
      <CartClient />
    </div>
  );
}