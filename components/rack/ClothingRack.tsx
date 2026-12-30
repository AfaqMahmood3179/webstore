'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { RackCollectionItem } from '@/lib/catalog-collections';
import { ClothingItem } from '@/components/rack/ClothingItem';

interface ClothingRackProps {
  items: RackCollectionItem[];
  activeIndex: number;
  /** Optional continuous scroll position (0 .. items.length - 1) for silky ScrollTrigger parallax */
  scrollFloat?: number;
  onSelect: (index: number) => void;
  onInspect: (item: RackCollectionItem) => void;
  compact?: boolean;
  reducedMotion?: boolean;
}

/**
 * Physical 3D horizontal clothing rack built with CSS 3D transforms.
 * Renders overhead brushed-brass & steel rail, vertical stanchion poles,
 * directional showroom spotlight, floor shadow plane, and hanging garments.
 */
export function ClothingRack({
  items,
  activeIndex,
  scrollFloat,
  onSelect,
  onInspect,
  compact = false,
  reducedMotion = false,
}: ClothingRackProps) {
  const focusPos = typeof scrollFloat === 'number' ? scrollFloat : activeIndex;

  return (
    <div
      className={`relative w-full select-none overflow-hidden rounded-xl border border-[#CC9E4A]/20 bg-gradient-to-b from-[#11100F] via-[#0B0B0D] to-[#08080A] ${
        compact ? 'min-h-[390px] pt-8 pb-6' : 'min-h-[470px] pt-10 pb-8 sm:min-h-[520px]'
      }`}
    >
      {/* Overhead showroom spotlight casting warm light onto focused garment */}
      <div
        aria-hidden="true"
        className="showroom-spotlight pointer-events-none absolute inset-0"
      />

      {/* Subtle architectural wall ribbing behind rack */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(204,158,74,0.45) 0px, rgba(204,158,74,0.45) 1px, transparent 1px, transparent 96px)',
        }}
      />

      {/* Vertical left & right matte-black rack stanchion poles */}
      <div
        aria-hidden="true"
        className="showroom-pole pointer-events-none absolute bottom-10 left-4 top-8 z-10 hidden w-2.5 rounded-full sm:left-7 sm:block"
      />
      <div
        aria-hidden="true"
        className="showroom-pole pointer-events-none absolute bottom-10 right-4 top-8 z-10 hidden w-2.5 rounded-full sm:right-7 sm:block"
      />

      {/* Base stanchion floor plates */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-8 left-2 hidden h-3 w-7 rounded-sm bg-[#262320] shadow-lg sm:left-5 sm:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-8 right-2 hidden h-3 w-7 rounded-sm bg-[#262320] shadow-lg sm:right-5 sm:block"
      />

      {/* Overhead brushed brass & blackened steel horizontal rail */}
      <div
        aria-hidden="true"
        className={`showroom-rail pointer-events-none absolute left-2 right-2 z-20 h-3 rounded-full sm:left-6 sm:right-6 ${
          compact ? 'top-[40px]' : 'top-[52px]'
        }`}
      >
        {/* Subtle specular end caps */}
        <span className="absolute left-0 top-0 h-3 w-3 rounded-full bg-[#B79A66]/70" />
        <span className="absolute right-0 top-0 h-3 w-3 rounded-full bg-[#B79A66]/70" />
      </div>

      {/* 3D Perspective Garment Stage */}
      <div
        style={{
          perspective: compact ? '1000px' : '1350px',
          perspectiveOrigin: '50% 35%',
        }}
        className={`relative z-30 w-full ${
          compact ? 'mt-[8px] h-[310px]' : 'mt-[10px] h-[385px] sm:h-[425px]'
        }`}
      >
        <div className="preserve-3d relative h-full w-full">
          {items.map((item, idx) => (
            <ClothingItem
              key={item.id}
              item={item}
              index={idx}
              offset={idx - focusPos}
              isActive={idx === activeIndex}
              onSelect={onSelect}
              onInspect={onInspect}
              compact={compact}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>
      </div>

      {/* Showroom floor plane with grounded contact reflection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#050506] via-[#0B0B0D]/80 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-5 left-1/2 h-6 w-64 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(204,158,74,0.12),transparent_72%)]"
      />

      {/* Keyboard & Mouse Prev / Next Controls */}
      <button
        type="button"
        onClick={() => onSelect(Math.max(0, activeIndex - 1))}
        disabled={activeIndex === 0}
        aria-label="Previous garment on rack"
        className="absolute left-3 top-1/2 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#CC9E4A]/35 bg-[#0B0B0D]/90 text-[#F7EBE0] transition hover:border-[#DFB66A] hover:bg-[#CC9E4A] hover:text-[#0B0B0D] disabled:opacity-25 sm:left-5"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={() => onSelect(Math.min(items.length - 1, activeIndex + 1))}
        disabled={activeIndex === items.length - 1}
        aria-label="Next garment on rack"
        className="absolute right-3 top-1/2 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#CC9E4A]/35 bg-[#0B0B0D]/90 text-[#F7EBE0] transition hover:border-[#DFB66A] hover:bg-[#CC9E4A] hover:text-[#0B0B0D] disabled:opacity-25 sm:right-5"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
