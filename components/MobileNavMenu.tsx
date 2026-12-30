'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, Sparkles, X } from 'lucide-react';

const LINKS = [
  { href: '/#interactive-rack', label: '3D Showroom Rack' },
  { href: '/shop', label: 'Collections' },
  { href: '/category/leather-jackets', label: 'Leather Jackets' },
  { href: '/customize', label: 'Design Studio' },
  { href: '/services', label: 'OEM & Services' },
  { href: '/inquiry', label: 'B2B Inquiry' },
  { href: '/rfq', label: 'Request a Quote (RFQ)' },
  { href: '/about', label: 'Atelier' },
  { href: '/contact', label: 'Contact' },
];

export function MobileNavMenu() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={open}
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#121215] text-[#F7EBE0] transition hover:border-[#E0B866]/50 xl:hidden"
      >
        <Menu className="h-4 w-4" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end xl:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <nav className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-l border-[#CC9E4A]/25 bg-[#0B0B0D] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="font-serif text-xl font-semibold text-[#F7EBE0]">
                Menu
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="rounded-full p-1.5 text-[#C7BCB0] hover:bg-white/10 hover:text-[#F7EBE0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex flex-col gap-1">
              {LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#F7EBE0] transition hover:bg-[#18181C] hover:text-[#E0B866]"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/try-on"
                onClick={() => setOpen(false)}
                className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-[#CC9E4A] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0B0B0D] transition hover:bg-[#DFB66A]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Live AR Try-On
              </Link>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
