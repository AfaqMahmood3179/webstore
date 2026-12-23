'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Banknote, Lock } from 'lucide-react';
import { STORE_CONFIG, formatPrice } from '@/lib/config';
import { useCartStore } from '@/store/cart';
import { placeOrderAction } from '@/app/(shop)/checkout/actions';

export function CheckoutClient({
  defaultName,
  defaultPhone,
}: {
  defaultName: string;
  defaultPhone: string;
}) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const { items, clearCart } = useCartStore();

  const [shippingName, setShippingName] = useState(defaultName);
  const [shippingPhone, setShippingPhone] = useState(defaultPhone);
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod'>('cod');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="glass-panel p-8 text-center text-sm text-[#475569]">
        Loading checkout...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="glass-panel p-10 text-center">
        <p className="font-serif text-xl font-semibold text-[#0F172A]">
          Your cart is empty
        </p>
        <p className="mt-1 text-sm text-[#475569]">
          Add products before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="mt-5 inline-block rounded-full bg-brand-cognac px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-amber"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const result = await placeOrderAction({
      shipping_name: shippingName,
      shipping_phone: shippingPhone,
      shipping_address: shippingAddress,
      shipping_city: shippingCity,
      notes,
      payment_method: paymentMethod,
      items: items.map((i) => ({
        productId: i.productId,
        variantId: i.variantId,
        quantity: i.quantity,
      })),
    });

    if (result.error) {
      setError(result.error);
      setSubmitting(false);
      return;
    }

    if (result.orderId) {
      clearCart();
      router.push(`/checkout/thank-you/${result.orderId}`);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <div className="glass-panel p-6">
          <h2 className="font-serif text-xl font-bold text-[#0F172A]">
            Shipping Details
          </h2>

          {error && (
            <div className="mt-4 rounded-xl border border-red-400/30 bg-red-500/15 px-3 py-2 text-sm text-red-200">
              {error}
            </div>
          )}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-[#475569]">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={shippingName}
                onChange={(e) => setShippingName(e.target.value)}
                placeholder="Recipient full name"
                className="glass-input mt-1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#475569]">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={shippingPhone}
                onChange={(e) => setShippingPhone(e.target.value)}
                placeholder="0300-1234567"
                className="glass-input mt-1"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-[#475569]">
                Delivery Address *
              </label>
              <input
                type="text"
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="House, street, sector / area"
                className="glass-input mt-1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#475569]">
                City *
              </label>
              <input
                type="text"
                required
                value={shippingCity}
                onChange={(e) => setShippingCity(e.target.value)}
                placeholder="Lahore, Karachi, Islamabad..."
                className="glass-input mt-1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#475569]">
                Delivery Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Call before delivery, landmark..."
                className="glass-input mt-1"
              />
            </div>
          </div>
        </div>

        <div className="glass-panel p-6">
          <h2 className="font-serif text-xl font-bold text-[#0F172A]">
            Payment Method
          </h2>
          <div className="mt-4 space-y-3">
            {STORE_CONFIG.paymentMethods.map((method) => (
              <label
                key={method.id}
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                  paymentMethod === method.id
                    ? 'border-brand-cognac bg-brand-cognac/15'
                    : 'border-[#0F172A]/[0.08] bg-[#F1F5F9]/80'
                }`}
              >
                <input
                  type="radio"
                  name="payment_method"
                  value={method.id}
                  checked={paymentMethod === method.id}
                  onChange={() => setPaymentMethod(method.id)}
                  className="mt-1"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 font-semibold text-[#0F172A]">
                    <Banknote className="h-4 w-4 text-brand-amber" />
                    {method.label}
                  </div>
                  <p className="mt-0.5 text-xs text-[#475569]">
                    {method.description}
                  </p>
                </div>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="glass-panel h-fit p-6">
        <h2 className="font-serif text-xl font-bold text-[#0F172A]">
          Order Summary
        </h2>

        <ul className="mt-4 divide-y divide-white/10 text-sm">
          {items.map((item) => (
            <li key={item.key} className="flex justify-between gap-2 py-2.5">
              <div>
                <p className="font-medium text-[#0F172A]">{item.name}</p>
                <p className="text-xs text-[#475569]">
                  Qty {item.quantity}
                  {(item.size || item.color) &&
                    ` · ${[item.size, item.color].filter(Boolean).join(' / ')}`}
                </p>
              </div>
              <span className="font-semibold text-brand-amber">
                {formatPrice(item.unitPrice * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex justify-between border-t border-[#0F172A]/[0.08] pt-4 text-base font-bold text-[#0F172A]">
          <span>Total</span>
          <span className="text-brand-amber">{formatPrice(subtotal)}</span>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand-cognac px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(217,119,54,0.4)] transition hover:bg-brand-amber disabled:opacity-60"
        >
          <Lock className="h-4 w-4" />
          {submitting ? 'Placing Order...' : 'Place COD Order'}
        </button>
      </div>
    </form>
  );
}