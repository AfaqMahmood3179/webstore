'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Check, Move3d, Sparkles, X } from 'lucide-react';
import type { RackCollectionItem } from '@/lib/catalog-collections';

/**
 * Interactive showroom detail sheet opened when a visitor selects/inspects
 * a highlighted garment on the 3D clothing rack.
 */
export function ProductShowcase({
  item,
  onClose,
}: {
  item: RackCollectionItem | null;
  onClose: () => void;
}) {
  const [rotY, setRotY] = useState(-6);
  const [dragging, setDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [baseRot, setBaseRot] = useState(-6);

  useEffect(() => {
    setRotY(-6);
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="showcase-title"
    >
      <button
        type="button"
        aria-label="Close product showcase"
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
      />

      <div className="relative z-10 grid max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-lg border border-[#CC9E4A]/35 bg-[#101013] shadow-[0_32px_90px_rgba(0,0,0,0.9)] md:grid-cols-12">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#0B0B0D]/90 text-[#F7EBE0] transition hover:border-[#CC9E4A] hover:text-[#CC9E4A]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Interactive 3D Cutout Inspection Stage */}
        <div
          style={{ perspective: '1000px' }}
          onPointerDown={(e) => {
            setDragging(true);
            setStartX(e.clientX);
            setBaseRot(rotY);
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!dragging) return;
            const delta = e.clientX - startX;
            setRotY(Math.max(-38, Math.min(38, baseRot + delta * 0.35)));
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          className="relative flex min-h-[340px] cursor-grab flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,rgba(140,94,53,0.18),#0B0B0D_75%)] p-8 active:cursor-grabbing md:col-span-6 md:min-h-[520px]"
        >
          <div className="absolute left-5 top-5 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#DFB66A]">
            <Move3d className="h-3.5 w-3.5" />
            Drag to angle
          </div>

          <div
            style={{
              transform: `rotateY(${rotY}deg) translateZ(20px)`,
              transition: dragging ? 'none' : 'transform 350ms cubic-bezier(0.22,1,0.36,1)',
            }}
            className="preserve-3d relative h-72 w-full max-w-[300px] sm:h-96"
          >
            <Image
              src={item.imageUrl}
              alt={item.imageAlt}
              fill
              sizes="(max-width: 768px) 80vw, 400px"
              className="object-contain drop-shadow-[0_32px_40px_rgba(0,0,0,0.88)]"
            />
          </div>

          <div
            aria-hidden="true"
            className="mt-4 h-3 w-48 rounded-full bg-[radial-gradient(ellipse,rgba(0,0,0,0.85),transparent_72%)]"
          />
        </div>

        {/* Right: Specification & B2B Quote Actions */}
        <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 md:col-span-6">
          <div className="space-y-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#DFB66A]">
                {item.indexLabel} &middot; {item.tagline}
              </p>
              <h2
                id="showcase-title"
                className="mt-2 font-serif text-3xl font-semibold text-[#F7EBE0] sm:text-4xl"
              >
                {item.name}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#C7BCB0]">
                {item.description}
              </p>
            </div>

            <div className="border-t border-white/10 pt-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#CC9E4A]">
                Material Information
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#D6CFC5]">
                {item.materialInfo}
              </p>
            </div>

            <div className="border-t border-white/10 pt-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#CC9E4A]">
                Private-Label &amp; Customization
              </p>
              <ul className="mt-2.5 space-y-2">
                {item.customizationOptions.map((opt) => (
                  <li
                    key={opt}
                    className="flex items-start gap-2.5 text-xs text-[#D6CFC5]"
                  >
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#CC9E4A]" />
                    <span>{opt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {item.finishOptions.length > 0 && (
              <div className="border-t border-white/10 pt-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#CC9E4A]">
                  Finish Direction
                </p>
                <div className="mt-2 flex flex-wrap gap-3">
                  {item.finishOptions.map((sw) => (
                    <span
                      key={sw.label}
                      className="inline-flex items-center gap-1.5 text-xs text-[#D6CFC5]"
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-[#CC9E4A]/50"
                        style={{ backgroundColor: sw.hex }}
                      />
                      {sw.label}
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-[11px] text-[#B8ACA0]">
                  {item.colorNote}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2.5 border-t border-white/10 pt-5">
            <Link
              href={`/rfq?category=${encodeURIComponent(item.categorySlug)}`}
              onClick={onClose}
              className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#CC9E4A] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#0B0B0D] transition hover:bg-[#DFB66A]"
            >
              Request a Quote for {item.name}
              <ArrowRight className="h-4 w-4" />
            </Link>

            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href={`/inquiry`}
                onClick={onClose}
                className="flex items-center justify-center rounded-sm border border-[#CC9E4A]/40 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#F7EBE0] transition hover:border-[#DFB66A] hover:bg-[#18181C]"
              >
                Discuss Project
              </Link>
              {item.customizableStudioKind ? (
                <Link
                  href="/customize"
                  onClick={onClose}
                  className="flex items-center justify-center gap-1.5 rounded-sm border border-white/15 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#DFB66A] transition hover:border-[#CC9E4A]"
                >
                  <Sparkles className="h-3 w-3" />
                  Design Studio
                </Link>
              ) : (
                <Link
                  href={`/category/${item.categorySlug}`}
                  onClick={onClose}
                  className="flex items-center justify-center rounded-sm border border-white/15 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#D6CFC5] transition hover:border-white/35 hover:text-[#F7EBE0]"
                >
                  View Category
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
