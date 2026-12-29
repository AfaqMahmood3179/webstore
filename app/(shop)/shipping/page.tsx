import type { Metadata } from 'next';
import Link from 'next/link';
import { STORE_CONTACT } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Shipping Policy',
  description: 'Nationwide COD and international export shipping information for Hide & Wear.',
};

export default function ShippingPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E0B866]">
        Policies
      </p>
      <h1 className="font-serif text-4xl font-semibold text-[#F7EBE0]">
        Shipping &amp; Delivery Policy
      </h1>
      <div className="glass-panel space-y-4 p-6 text-sm leading-relaxed text-[#D6CFC5] sm:p-8">
        <p>
          <strong className="text-[#F7EBE0]">Domestic Orders (Pakistan):</strong>{' '}
          Ready-to-ship leather jackets and goods dispatch within 1–2 business days with Cash on Delivery (COD) nationwide. Estimated arrival is 3–5 business days.
        </p>
        <p>
          <strong className="text-[#F7EBE0]">Custom &amp; Made-to-Measure:</strong>{' '}
          Tailored outerwear requires 7–14 business days for cutting, stitching, and multi-stage AQL inspection prior to dispatch.
        </p>
        <p>
          <strong className="text-[#F7EBE0]">International &amp; B2B Export:</strong>{' '}
          Bulk wholesale orders ship via DHL, FedEx, or air/sea freight with full commercial invoicing and tracking. Contact{' '}
          <a href={`mailto:${STORE_CONTACT.email}`} className="text-[#E0B866] hover:underline">
            {STORE_CONTACT.email}
          </a>{' '}
          for freight quotes.
        </p>
        <div className="pt-2">
          <Link href="/shop" className="text-xs font-semibold uppercase tracking-wider text-[#E0B866] hover:underline">
            &larr; Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
