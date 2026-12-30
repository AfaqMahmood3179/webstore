import type { Metadata } from 'next';
import { ProductCustomizer } from '@/components/shop/ProductCustomizer';
import { Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Custom Product Studio',
  description: 'Configure custom leather jackets, hoodies and sports uniforms for OEM and private-label production.',
};

export default function CustomizePage() {
  return <main className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
    <div className="mb-8 max-w-3xl">
      <span className="glass-pill inline-flex items-center gap-2 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[.25em] text-brand-tan"><Sparkles className="h-3 w-3"/>Hide&amp;Wear Design Studio</span>
      <h1 className="mt-4 font-serif text-3xl font-bold text-[#F7EBE0] sm:text-5xl">Make it <span className="text-[#CC9E4A]">yours.</span></h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-[#C7BCB0]">Choose a garment, select materials and colors, define trims and branding, then send your specification to our team for a production quotation.</p>
    </div>
    <ProductCustomizer/>
  </main>;
}
