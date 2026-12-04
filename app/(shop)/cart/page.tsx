import type { Metadata } from 'next';
import { CartClient } from '@/components/shop/CartClient';

export const metadata: Metadata = {
  title: 'Shopping Cart',
  description: 'Review items in your shopping cart before Cash on Delivery checkout.',
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 font-serif text-3xl font-bold text-brand-espresso">
        Shopping Cart
      </h1>
      <CartClient />
    </div>
  );
}
