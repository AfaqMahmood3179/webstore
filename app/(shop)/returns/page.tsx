import type { Metadata } from 'next';
import Link from 'next/link';
import { STORE_CONTACT } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Returns & Exchanges',
  description: 'Return, size exchange, and craftsmanship guarantee policy for Hide & Wear.',
};

export default function ReturnsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E0B866]">
        Policies
      </p>
      <h1 className="font-serif text-4xl font-semibold text-[#F7EBE0]">
        Returns &amp; Exchanges
      </h1>
      <div className="glass-panel space-y-4 p-6 text-sm leading-relaxed text-[#D6CFC5] sm:p-8">
        <p>
          <strong className="text-[#F7EBE0]">14-Day Exchange Window:</strong>{' '}
          Unworn standard items in original packaging with tags attached may be exchanged for another size or returned within 14 days of delivery.
        </p>
        <p>
          <strong className="text-[#F7EBE0]">Custom &amp; Private-Label Orders:</strong>{' '}
          Bespoke or custom-branded OEM runs are final sale unless they arrive with a verified manufacturing defect.
        </p>
        <p>
          <strong className="text-[#F7EBE0]">How to Start an Exchange:</strong>{' '}
          Email your order number and preferred size to{' '}
          <a href={`mailto:${STORE_CONTACT.email}`} className="text-[#E0B866] hover:underline">
            {STORE_CONTACT.email}
          </a>{' '}
          and our concierge team will arrange pickup or instructions.
        </p>
        <div className="pt-2">
          <Link href="/contact" className="text-xs font-semibold uppercase tracking-wider text-[#E0B866] hover:underline">
            Contact Concierge &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
