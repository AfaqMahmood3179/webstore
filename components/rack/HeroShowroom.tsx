'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { HERO_RACK_JACKETS } from '@/lib/catalog-collections';
import { Hanger } from '@/components/rack/Hanger';

/**
 * Interactive mini clothing rack inside the full-screen Hero.
 * Showcases Hide&Wear's 3 real studio leather jacket cutouts hanging on
 * a brushed-brass rail with subtle hover-forward 3D depth.
 */
export function HeroShowroom() {
  const [focused, setFocused] = useState(1); // Center jacket (Classic Moto)
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-garment', {
        y: -22,
        opacity: 0,
        duration: 0.9,
        stagger: 0.14,
        ease: 'power3.out',
        clearProps: 'opacity',
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative mx-auto w-full max-w-2xl overflow-hidden rounded-xl border border-[#CC9E4A]/20 bg-gradient-to-b from-[#131210] via-[#0B0B0D] to-[#08080A] pt-9 pb-8"
    >
      {/* Overhead spotlight */}
      <div
        aria-hidden="true"
        className="showroom-spotlight pointer-events-none absolute inset-0"
      />

      {/* Side vertical rack stanchions */}
      <div
        aria-hidden="true"
        className="showroom-pole pointer-events-none absolute bottom-8 left-4 top-8 z-10 w-2 rounded-full sm:left-6"
      />
      <div
        aria-hidden="true"
        className="showroom-pole pointer-events-none absolute bottom-8 right-4 top-8 z-10 w-2 rounded-full sm:right-6"
      />

      {/* Overhead brushed brass horizontal rail */}
      <div
        aria-hidden="true"
        className="showroom-rail pointer-events-none absolute left-3 right-3 top-[46px] z-20 h-2.5 rounded-full sm:left-5 sm:right-5"
      />

      {/* Hanging 3D jacket trio */}
      <div
        style={{ perspective: '1200px' }}
        className="relative z-30 mt-2 flex h-[300px] items-start justify-center sm:h-[360px]"
      >
        <div className="preserve-3d relative flex h-full w-full items-start justify-center">
          {HERO_RACK_JACKETS.map((jacket, idx) => {
            const offset = idx - focused;
            const isCenter = idx === focused;
            const tx = offset * 155;
            const tz = isCenter ? 100 : -90;
            const ry = offset * -19;
            const sc = isCenter ? 1.08 : 0.84;

            return (
              <button
                key={jacket.id}
                type="button"
                onClick={() => setFocused(idx)}
                onMouseEnter={() => setFocused(idx)}
                aria-label={`Highlight ${jacket.name}`}
                style={{
                  transform: `translateX(${tx}px) translateZ(${tz}px) rotateY(${ry}deg) scale(${sc})`,
                  zIndex: isCenter ? 30 : 10,
                  filter: isCenter ? 'brightness(1.06)' : 'brightness(0.68)',
                  transition:
                    'transform 550ms cubic-bezier(0.22,1,0.36,1), filter 420ms ease',
                  transformOrigin: '50% 0%',
                }}
                className="hero-garment absolute top-0 flex w-[180px] flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CC9E4A] sm:w-[225px]"
              >
                <div className="relative z-10 flex justify-center">
                  <Hanger style="jacket" highlighted={isCenter} />
                </div>
                <div className="relative -mt-4 h-[215px] w-[175px] sm:-mt-5 sm:h-[268px] sm:w-[220px]">
                  <Image
                    src={jacket.imageUrl}
                    alt={jacket.alt}
                    fill
                    priority
                    sizes="(max-width: 640px) 180px, 240px"
                    className={`object-contain object-top ${
                      isCenter
                        ? 'drop-shadow-[0_28px_36px_rgba(0,0,0,0.9)]'
                        : 'drop-shadow-[0_18px_22px_rgba(0,0,0,0.75)]'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Focused garment label strip */}
      <div className="relative z-30 mt-3 flex items-center justify-center gap-5 px-4">
        {HERO_RACK_JACKETS.map((j, idx) => (
          <button
            key={j.id}
            type="button"
            onClick={() => setFocused(idx)}
            className={`border-b pb-1 text-[10px] font-semibold uppercase tracking-[0.22em] transition sm:text-[11px] ${
              idx === focused
                ? 'border-[#CC9E4A] text-[#DFB66A]'
                : 'border-transparent text-[#A89F95] hover:text-[#F7EBE0]'
            }`}
          >
            {j.name}
          </button>
        ))}
      </div>
    </div>
  );
}
