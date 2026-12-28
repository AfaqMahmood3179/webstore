'use client';

import Link from 'next/link';
import { ArrowUpRight, BadgeCheck, Boxes, Globe2, Ruler, Scissors } from 'lucide-react';

const capabilities = [
  { icon: Scissors, title: 'Product development', detail: 'Turn references, sketches and tech packs into production-ready samples.' },
  { icon: Ruler, title: 'OEM & private label', detail: 'Custom materials, trims, sizing, branding and packaging for your label.' },
  { icon: Boxes, title: 'Bulk manufacturing', detail: 'Coordinate production with clear specifications and quality checkpoints.' },
  { icon: Globe2, title: 'Export coordination', detail: 'Support for international order planning, documentation and shipment handover.' },
];

export function B2BAtelierSection() {
  return (
    <section className="relative isolate overflow-hidden rounded-[2rem] border border-[#b89a70]/25 bg-[#11100e] px-6 py-10 shadow-[0_30px_90px_rgba(0,0,0,.35)] sm:px-10 sm:py-14">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 -z-10 h-96 w-96 rounded-full bg-[#a87848]/20 blur-[100px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-20 -z-10 h-80 w-80 rounded-full bg-[#d5c0a0]/10 blur-[90px]" />
      <div className="grid gap-10 lg:grid-cols-[.9fr_1.1fr] lg:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[.32em] text-[#c8a77d]">Hide&amp;Wear · Pakistan</p>
          <h2 className="mt-4 max-w-xl font-serif text-3xl leading-tight text-[#f4eee5] sm:text-5xl">
            Your product vision.<br /><span className="text-[#c8a77d]">Our craft.</span>
          </h2>
          <p className="mt-5 max-w-lg text-sm leading-7 text-[#c5bdb2]">
            A manufacturing and sourcing partner for brands, retailers and teams. Develop custom leather goods and apparel with a coordinated path from concept and sampling to bulk production.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/inquiry" className="group inline-flex items-center gap-2 rounded-full bg-[#c8a77d] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#17130f] transition hover:bg-[#e0c49f]">
              Discuss your project <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link href="/rfq" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#f4eee5] transition hover:border-[#c8a77d] hover:bg-white/[0.1]/5">
              Request a quotation
            </Link>
          </div>
          <div className="mt-7 flex items-center gap-2 text-[11px] text-[#a9a096]">
            <BadgeCheck className="h-4 w-4 text-[#c8a77d]" /> Custom development · Private label · Export orders
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {capabilities.map(({ icon: Icon, title, detail }, index) => (
            <article key={title} className="group rounded-2xl border border-white/10 bg-white/[.035] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#c8a77d]/45 hover:bg-white/[0.1]/[.06]">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c8a77d]/30 bg-[#c8a77d]/10 text-[#d7b58b]"><Icon className="h-4 w-4" /></span>
                <span className="font-serif text-sm text-[#9d8a73]">0{index + 1}</span>
              </div>
              <h3 className="mt-5 text-sm font-semibold text-[#f2eade]">{title}</h3>
              <p className="mt-2 text-xs leading-6 text-[#aaa197]">{detail}</p>
            </article>
          ))}
        </div>
      </div>
      <div className="mt-10 border-t border-white/10 pt-5 text-[10px] uppercase tracking-[.24em] text-[#887e72]">
        Leather goods <span className="mx-2 text-[#c8a77d]">/</span> Apparel <span className="mx-2 text-[#c8a77d]">/</span> Sportswear <span className="mx-2 text-[#c8a77d]">/</span> Accessories
      </div>
    </section>
  );
}
