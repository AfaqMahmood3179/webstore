import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms and conditions for purchasing from Hide & Wear.',
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E0B866]">
        Policies
      </p>
      <h1 className="font-serif text-4xl font-semibold text-[#F7EBE0]">
        Terms of Service
      </h1>
      <div className="glass-panel space-y-4 p-6 text-sm leading-relaxed text-[#D6CFC5] sm:p-8">
        <p>
          <strong className="text-[#F7EBE0]">Product Craftsmanship:</strong>{' '}
          Because our garments are cut from natural full-grain hides, slight variations in grain pattern and sheen are hallmarks of authentic leather.
        </p>
        <p>
          <strong className="text-[#F7EBE0]">Pricing &amp; Orders:</strong>{' '}
          Prices are displayed in PKR unless otherwise specified on a formal B2B quotation. Final totals and availability are confirmed upon order review.
        </p>
        <p>
          <strong className="text-[#F7EBE0]">Wholesale Agreements:</strong>{' '}
          Custom OEM production schedules, MOQs, and payment milestones are governed by the signed Proforma Invoice or Quotation issued by Hide &amp; Wear.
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
