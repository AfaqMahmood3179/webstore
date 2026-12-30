import type { Metadata } from 'next';
import Link from 'next/link';
import { getWebsiteContentMap } from '@/lib/cms';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Services & Capabilities',
  description:
    'Private-label OEM leather goods, corporate uniforms, custom sampling, and global wholesale export.',
};

export default async function ServicesPage() {
  const cms = await getWebsiteContentMap();
  const services = cms.services;
  const items = Array.isArray(services.data?.items)
    ? (services.data.items as Array<{ title: string; description: string }>)
    : [];

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10">
      <div>
        <span className="glass-pill inline-block px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-tan">
          {services.subtitle}
        </span>
        <h1 className="mt-3 font-serif text-3xl font-bold text-[#F7EBE0] sm:text-4xl">
          {services.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#C7BCB0] sm:text-base">
          {services.body}
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {items.map((item, idx) => (
          <div key={idx} className="glass-panel p-6">
            <span className="text-xs font-bold text-brand-amber">
              0{idx + 1}
            </span>
            <h2 className="mt-2 font-serif text-xl font-bold text-[#F7EBE0]">
              {item.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#C7BCB0]">
              {item.description}
            </p>
          </div>
        ))}
      </div>

      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 p-6 sm:p-8">
        <div>
          <h3 className="font-serif text-xl font-bold text-[#F7EBE0]">
            Ready to start a custom production run?
          </h3>
          <p className="mt-1 text-sm text-[#C7BCB0]">
            Send your specs or request a private-label quote directly.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/rfq"
            className="rounded-sm bg-[#CC9E4A] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0B0B0D] hover:bg-[#DFB66A]"
          >
            Submit RFQ
          </Link>
          <Link
            href="/contact"
            className="glass-pill px-5 py-2.5 text-sm font-semibold text-[#F7EBE0] hover:bg-[#18181C]/80"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}