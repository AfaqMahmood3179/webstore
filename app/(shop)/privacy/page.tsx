import type { Metadata } from 'next';
import Link from 'next/link';
import { STORE_CONTACT } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Hide & Wear handles your data and local browser try-on camera privacy.',
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E0B866]">
        Policies
      </p>
      <h1 className="font-serif text-4xl font-semibold text-[#F7EBE0]">
        Privacy Policy
      </h1>
      <div className="glass-panel space-y-4 p-6 text-sm leading-relaxed text-[#D6CFC5] sm:p-8">
        <p>
          <strong className="text-[#F7EBE0]">Camera &amp; Virtual Try-On Privacy:</strong>{' '}
          The live jacket try-on lens processes camera frames and pose tracking locally inside your browser. Frames are never uploaded to third-party try-on servers or paid AI APIs.
        </p>
        <p>
          <strong className="text-[#F7EBE0]">Order &amp; Inquiry Data:</strong>{' '}
          Contact and shipping details submitted during checkout, B2B inquiries, or RFQs are used solely to fulfill orders and respond to trade requests.
        </p>
        <p>
          For privacy requests, reach out to{' '}
          <a href={`mailto:${STORE_CONTACT.email}`} className="text-[#E0B866] hover:underline">
            {STORE_CONTACT.email}
          </a>.
        </p>
        <div className="pt-2">
          <Link href="/" className="text-xs font-semibold uppercase tracking-wider text-[#E0B866] hover:underline">
            &larr; Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
