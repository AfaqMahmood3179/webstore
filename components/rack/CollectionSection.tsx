'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeftRight, ChevronDown } from 'lucide-react';
import type { RackCollectionItem } from '@/lib/catalog-collections';
import { ClothingRack } from '@/components/rack/ClothingRack';
import { ProductDetails } from '@/components/rack/ProductDetails';
import { ProductShowcase } from '@/components/rack/ProductShowcase';

gsap.registerPlugin(ScrollTrigger);

/**
 * Centerpiece Interactive 3D Clothing Rack Showroom.
 * - Desktop (>=1024px, motion enabled): pinned GSAP ScrollTrigger scrubs smoothly
 *   through every garment on the horizontal rail with 3D depth transitions.
 * - Mobile / Tablet / prefers-reduced-motion: touch-friendly horizontal garment strip
 *   with zero scroll-jacking and clean vertical detail presentation.
 */
export function CollectionSection({
  items,
}: {
  items: RackCollectionItem[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollFloat, setScrollFloat] = useState(0);
  const [inspectedItem, setInspectedItem] = useState<RackCollectionItem | null>(
    null
  );
  const [reducedMotion, setReducedMotion] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const mobileStripRef = useRef<HTMLDivElement | null>(null);

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // GSAP ScrollTrigger setup on desktop with strict React cleanup
  useEffect(() => {
    const section = sectionRef.current;
    const pinTarget = pinRef.current;
    if (!section || !pinTarget || items.length <= 1) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Desktop scroll-driven 3D showroom
      mm.add(
        '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
        () => {
          const maxIndex = items.length - 1;
          const scrollDistance = maxIndex * 340;

          const st = ScrollTrigger.create({
            trigger: pinTarget,
            start: 'top 72px',
            end: `+=${scrollDistance}`,
            pin: true,
            scrub: 0.75,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const floatPos = self.progress * maxIndex;
              setScrollFloat(floatPos);
              const nextIdx = Math.round(floatPos);
              setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
            },
          });

          scrollTriggerRef.current = st;

          // Subtle showroom reveal on scroll entry
          gsap.from('.rack-reveal', {
            y: 26,
            opacity: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              once: true,
            },
          });

          return () => {
            scrollTriggerRef.current = null;
          };
        }
      );

      // Mobile / Tablet: gentle non-pinned entrance animation only
      mm.add(
        '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
        () => {
          gsap.from('.rack-reveal', {
            y: 18,
            opacity: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 85%',
              once: true,
            },
          });
        }
      );
    }, sectionRef);

    return () => {
      scrollTriggerRef.current = null;
      ctx.revert();
    };
  }, [items.length]);

  const handleSelect = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(items.length - 1, index));
      setActiveIndex(clamped);
      setScrollFloat(clamped);

      // Keep desktop ScrollTrigger synchronized if pinned
      const st = scrollTriggerRef.current;
      if (st && items.length > 1) {
        const targetScroll =
          st.start + (clamped / (items.length - 1)) * (st.end - st.start);
        window.scrollTo({
          top: targetScroll,
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
      }

      // Sync mobile snap strip card into view
      const strip = mobileStripRef.current;
      if (strip) {
        const btn = strip.querySelector<HTMLElement>(
          `[data-mobile-card="${clamped}"]`
        );
        btn?.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          inline: 'center',
          block: 'nearest',
        });
      }
    },
    [items.length, reducedMotion]
  );

  // Keyboard navigation across rack
  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleSelect(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleSelect(activeIndex - 1);
    }
  };

  const activeItem = items[activeIndex] ?? items[0];
  if (!activeItem) return null;

  const progressPct =
    items.length > 1 ? (activeIndex / (items.length - 1)) * 100 : 100;

  return (
    <section
      id="interactive-rack"
      ref={sectionRef}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      aria-label="Interactive 3D Clothing Rack Showroom"
      className="relative bg-[#0B0B0D] py-16 sm:py-24"
    >
      <div ref={pinRef} className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="rack-reveal mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#DFB66A]">
              Interactive Showroom
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#F7EBE0] sm:text-5xl">
              Walk the Collection Rack
            </h2>
          </div>

          <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.2em] text-[#C7BCB0]">
            <span className="hidden items-center gap-1.5 lg:inline-flex">
              <ChevronDown className="h-3.5 w-3.5 text-[#CC9E4A]" />
              Scroll to browse
            </span>
            <span className="inline-flex items-center gap-1.5 lg:hidden">
              <ArrowLeftRight className="h-3.5 w-3.5 text-[#CC9E4A]" />
              Swipe or tap
            </span>
            <span className="font-mono text-[#DFB66A]">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(items.length).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Category Jump Strip (Zero Native Scrollbar) */}
        <div className="rack-reveal no-scrollbar mb-6 flex items-center gap-2 overflow-x-auto pb-1">
          {items.map((item, idx) => {
            const selected = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(idx)}
                className={`shrink-0 whitespace-nowrap rounded-sm border px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition ${
                  selected
                    ? 'border-[#CC9E4A] bg-[#CC9E4A] text-[#0B0B0D]'
                    : 'border-white/10 bg-[#121215] text-[#D6CFC5] hover:border-[#CC9E4A]/50 hover:text-[#F7EBE0]'
                }`}
              >
                <span className="mr-1.5 font-mono opacity-75">
                  {item.indexLabel}
                </span>
                {item.name}
              </button>
            );
          })}
        </div>

        {/* Desktop 3D Showroom Grid (Rack + Live Editorial Spec Sheet) */}
        <div className="rack-reveal hidden items-stretch gap-8 lg:grid lg:grid-cols-12">
          <div className="lg:col-span-7 xl:col-span-8">
            <ClothingRack
              items={items}
              activeIndex={activeIndex}
              scrollFloat={reducedMotion ? undefined : scrollFloat}
              onSelect={handleSelect}
              onInspect={setInspectedItem}
              reducedMotion={reducedMotion}
            />
          </div>
          <div className="flex flex-col justify-center lg:col-span-5 xl:col-span-4">
            <ProductDetails
              item={activeItem}
              totalCount={items.length}
              activeIndex={activeIndex}
              onInspect={setInspectedItem}
            />
          </div>
        </div>

        {/* Mobile / Tablet Dedicated Touch Rack Experience */}
        <div className="rack-reveal space-y-6 lg:hidden">
          <ClothingRack
            items={items}
            activeIndex={activeIndex}
            onSelect={handleSelect}
            onInspect={setInspectedItem}
            compact
            reducedMotion={reducedMotion}
          />

          {/* Quick Thumb Strip with Real Cutouts */}
          <div
            ref={mobileStripRef}
            className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1"
          >
            {items.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  data-mobile-card={idx}
                  type="button"
                  onClick={() => handleSelect(idx)}
                  className={`flex w-24 shrink-0 snap-center flex-col items-center gap-1.5 rounded-lg border p-2 transition ${
                    selected
                      ? 'border-[#CC9E4A] bg-[#18181C]'
                      : 'border-white/10 bg-[#121215]'
                  }`}
                >
                  <div className="relative h-14 w-14">
                    <Image
                      src={item.imageUrl}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-contain"
                    />
                  </div>
                  <span className="w-full truncate text-center text-[10px] font-medium text-[#F7EBE0]">
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>

          <ProductDetails
            item={activeItem}
            totalCount={items.length}
            activeIndex={activeIndex}
            onInspect={setInspectedItem}
          />
        </div>

        {/* Hairline Scroll Progress Track */}
        <div className="mt-6 h-px w-full bg-white/10">
          <div
            className="h-px bg-[#CC9E4A] transition-all duration-300"
            style={{ width: `${Math.max(10, progressPct)}%` }}
          />
        </div>
      </div>

      <ProductShowcase
        item={inspectedItem}
        onClose={() => setInspectedItem(null)}
      />
    </section>
  );
}
