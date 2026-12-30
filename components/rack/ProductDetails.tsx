'use client';

import Link from 'next/link';
import { ArrowRight, Check, Eye, Sparkles } from 'lucide-react';
import type { RackCollectionItem } from '@/lib/catalog-collections';

export function ProductDetails({
  item,
  totalCount,
  activeIndex,
  onInspect,
}: {
  item: RackCollectionItem;
  totalCount: number;
  activeIndex: number;
  onInspect: (item: RackCollectionItem) => void;
}) {
  return (
    <div
      key={item.id}
      className="flex flex-col justify-between gap-6 border-t border-[#CC9E4A]/20 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#DFB66A]">
            Piece {String(activeIndex + 1).padStart(2, '0')} /{' '}
            {String(totalCount).padStart(2, '0')}
          </span>
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#C7BCB0]">
            {item.tagline}
          </span>
        </div>

        <div>
          <h3 className="font-serif text-3xl font-semibold leading-tight text-[#F7EBE0] sm:text-4xl">
            {item.name}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[#C7BCB0]">
            {item.description}
          </p>
        </div>

        {/* Material Overview */}
        <div className="border-t border-white/10 pt-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#CC9E4A]">
            Materials &amp; Finish
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-[#D6CFC5]">
            {item.materialInfo}
          </p>

          {item.finishOptions.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {item.finishOptions.map((swatch) => (
                <div
                  key={swatch.label}
                  className="inline-flex items-center gap-1.5 text-[11px] text-[#D6CFC5]"
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-[#CC9E4A]/50"
                    style={{ backgroundColor: swatch.hex }}
                    aria-hidden="true"
                  />
                  <span>{swatch.label}</span>
                </div>
              ))}
            </div>
          )}
          <p className="mt-2 text-[11px] text-[#B8ACA0]">{item.colorNote}</p>
        </div>

        {/* Customization Options */}
        <div className="border-t border-white/10 pt-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#CC9E4A]">
            Customization Options
          </p>
          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {item.customizationOptions.map((opt) => (
              <li
                key={opt}
                className="flex items-start gap-2 text-xs text-[#D6CFC5]"
              >
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#CC9E4A]" />
                <span>{opt}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2.5 pt-2">
        <Link
          href={`/rfq?category=${encodeURIComponent(item.categorySlug)}`}
          className="inline-flex items-center gap-2 rounded-sm bg-[#CC9E4A] px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#0B0B0D] transition hover:bg-[#DFB66A]"
        >
          Request a Quote
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>

        <button
          type="button"
          onClick={() => onInspect(item)}
          className="inline-flex items-center gap-2 rounded-sm border border-[#CC9E4A]/45 bg-transparent px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F7EBE0] transition hover:border-[#DFB66A] hover:bg-[#18181C]"
        >
          <Eye className="h-3.5 w-3.5 text-[#CC9E4A]" />
          Inspect
        </button>

        <Link
          href={`/category/${item.categorySlug}`}
          className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#D6CFC5] transition hover:border-white/35 hover:text-[#F7EBE0]"
        >
          Category
        </Link>

        {item.tryOnEligible && (
          <Link
            href="/try-on"
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#CC9E4A]/25 bg-[#18181C] px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#DFB66A] transition hover:border-[#CC9E4A]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Try On
          </Link>
        )}
      </div>
    </div>
  );
}
