import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { getWebsiteContentMap } from '@/lib/cms';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Learn about Hide and Wear leather craftsmanship and OEM apparel manufacturing capabilities.',
};

export default async function AboutPage() {
  const cms = await getWebsiteContentMap();
  const about = cms.about;
  const manufacturing = cms.manufacturing;
  const highlights = Array.isArray(about.data?.highlights)
    ? (about.data.highlights as string[])
    : [];
  const metrics = Array.isArray(manufacturing.data?.metrics)
    ? (manufacturing.data.metrics as Array<{ label: string; value: string }>)
    : [];

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-10">
      <div className="glass-panel p-8 sm:p-10">
        <span className="glass-pill inline-block px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-tan">
          {about.subtitle || 'About Us'}
        </span>
        <h1 className="mt-3 font-serif text-3xl font-bold text-[#0F172A] sm:text-4xl">
          {about.title}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#475569] sm:text-base">
          {about.body}
        </p>

        {highlights.length > 0 && (
          <ul className="mt-6 space-y-2.5">
            {highlights.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-[#0F172A]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-amber" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="glass-panel p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-tan">
          {manufacturing.subtitle}
        </p>
        <h2 className="mt-1 font-serif text-2xl font-bold text-[#0F172A]">
          {manufacturing.title}
        </h2>
        <p className="mt-2 text-sm text-[#475569]">{manufacturing.body}</p>

        {metrics.length > 0 && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map((m, idx) => (
              <div key={idx} className="glass-card p-4">
                <p className="text-xs uppercase tracking-wider text-[#475569]">
                  {m.label}
                </p>
                <p className="mt-1 text-base font-bold text-brand-amber">
                  {m.value}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/inquiry"
            className="rounded-full bg-brand-cognac px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-amber"
          >
            Submit B2B Inquiry
          </Link>
          <Link
            href="/rfq"
            className="glass-pill px-6 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-[#F1F5F9]/80"
          >
            Request for Quotation
          </Link>
        </div>
      </div>
    </div>
  );
}