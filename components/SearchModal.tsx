'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { formatPrice } from '@/lib/config';

export interface SearchableProduct {
  id: string;
  name: string;
  slug: string;
  categoryName: string;
  description: string;
  basePrice: number;
  imageUrl: string;
  colors: string[];
  leatherGrade: string;
}

export function SearchModal({ items }: { items: SearchableProduct[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 6);
    return items.filter((item) => {
      const haystack = [
        item.name,
        item.categoryName,
        item.description,
        item.leatherGrade,
        ...item.colors,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [items, query]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search catalog"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#121215] text-[#F7EBE0] transition hover:border-[#E0B866]/50 hover:text-[#E0B866]"
      >
        <Search className="h-4 w-4" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24"
          role="dialog"
          aria-modal="true"
          aria-label="Search Hide & Wear catalog"
        >
          <button
            type="button"
            aria-label="Close search"
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl border border-[#CC9E4A]/30 bg-[#121215] shadow-2xl">
            <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
              <Search className="h-4 w-4 shrink-0 text-[#E0B866]" />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by title, silhouette (moto, bomber), leather grade, or color..."
                className="w-full bg-transparent text-sm text-[#F7EBE0] placeholder:text-[#C7BCB0] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close search modal"
                className="rounded-full p-1.5 text-[#C7BCB0] transition hover:bg-white/10 hover:text-[#F7EBE0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-4">
              {filtered.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm text-[#C7BCB0]">
                    No pieces match &ldquo;{query}&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="mt-3 text-xs font-semibold text-[#E0B866] hover:underline"
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                <ul className="space-y-2">
                  {filtered.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-4 rounded-2xl border border-white/[0.06] bg-[#18181C]/90 p-3 transition hover:border-[#CC9E4A]/45"
                      >
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#0B0B0D]">
                          <Image
                            src={item.imageUrl}
                            alt={item.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-serif text-base font-semibold text-[#F7EBE0]">
                            {item.name}
                          </p>
                          <p className="truncate text-xs text-[#C7BCB0]">
                            {item.categoryName} &middot; {item.leatherGrade}
                            {item.colors.length > 0
                              ? ` · ${item.colors.join(', ')}`
                              : ''}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-xs font-bold text-[#E0B866]">
                            {formatPrice(item.basePrice)}
                          </p>
                          <span className="mt-0.5 inline-flex items-center gap-0.5 text-[11px] text-[#C7BCB0]">
                            View <ArrowRight className="h-3 w-3" />
                          </span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
