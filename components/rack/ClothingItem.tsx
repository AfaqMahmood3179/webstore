'use client';

import Image from 'next/image';
import type { RackCollectionItem } from '@/lib/catalog-collections';
import { Hanger } from '@/components/rack/Hanger';

interface ClothingItemProps {
  item: RackCollectionItem;
  index: number;
  offset: number; // distance from active garment (0 = active focus)
  isActive: boolean;
  onSelect: (index: number) => void;
  onInspect: (item: RackCollectionItem) => void;
  compact?: boolean;
  reducedMotion?: boolean;
}

/**
 * Individual 3D hanging garment mounted along the physical horizontal rail.
 * Depth, rotation, brightness, and z-index are computed continuously from offset
 * so scrolling smoothly brings each garment forward while neighbors recede.
 */
export function ClothingItem({
  item,
  index,
  offset,
  isActive,
  onSelect,
  onInspect,
  compact = false,
  reducedMotion = false,
}: ClothingItemProps) {
  const absOffset = Math.abs(offset);

  // Horizontal spacing tightens naturally on deeper receding garments
  const baseSpacing = compact ? 165 : 228;
  const translateX =
    offset * baseSpacing - Math.sign(offset) * Math.min(absOffset * absOffset * 8, 56);
  const translateZ = isActive ? 135 : Math.max(-240, -absOffset * 86);
  const rotateY = Math.max(-34, Math.min(34, offset * -17));
  const scale = isActive
    ? 1.07
    : Math.max(0.68, 0.9 - (absOffset - 1) * 0.08);
  const opacity = absOffset > 3.6 ? 0 : Math.max(0.28, 1 - absOffset * 0.2);
  const brightness = isActive ? 1.06 : Math.max(0.45, 0.8 - absOffset * 0.12);
  const zIndex = Math.round(50 - absOffset * 10);

  const stageW = Math.round((compact ? 176 : 230) * item.widthFactor);
  const stageH = Math.round((compact ? 215 : 290) * item.heightFactor);

  return (
    <div
      data-rack-item={index}
      style={{
        transform: reducedMotion
          ? `translateX(${offset * (compact ? 185 : 240)}px) translateZ(${isActive ? 60 : -40}px) scale(${isActive ? 1.04 : 0.88})`
          : `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
        opacity,
        zIndex,
        transition: reducedMotion
          ? 'opacity 250ms ease'
          : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease, filter 420ms ease',
        filter: `brightness(${brightness})`,
        transformOrigin: '50% 0%',
      }}
      className="preserve-3d absolute left-1/2 top-0 -ml-[125px] flex w-[250px] flex-col items-center will-change-transform"
    >
      <button
        type="button"
        onClick={() => {
          if (isActive) {
            onInspect(item);
          } else {
            onSelect(index);
          }
        }}
        aria-pressed={isActive}
        aria-label={`${item.name} — ${isActive ? 'inspect details' : 'bring into focus on rack'}`}
        className="group relative flex w-full flex-col items-center rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CC9E4A]"
      >
        {/* Realistic hanger clasping the overhead rail */}
        <div
          className={`relative z-10 flex w-full justify-center ${
            isActive && !reducedMotion ? 'origin-top' : ''
          }`}
        >
          <Hanger style={item.hangerStyle} highlighted={isActive} />
        </div>

        {/* Transparent garment cutout hanging from hanger */}
        <div
          style={{
            marginTop: `${item.hangDropPx - 20}px`,
            width: `${stageW}px`,
            height: `${stageH}px`,
          }}
          className={`relative flex items-start justify-center transition-transform duration-500 ${
            isActive && !reducedMotion
              ? 'animate-rack-sway'
              : 'group-hover:-translate-y-1'
          }`}
        >
          <Image
            src={item.imageUrl}
            alt={item.imageAlt}
            fill
            priority={index <= 2}
            sizes={compact ? '200px' : '280px'}
            className={`object-contain object-top ${
              isActive
                ? 'drop-shadow-[0_28px_36px_rgba(0,0,0,0.88)]'
                : 'drop-shadow-[0_18px_22px_rgba(0,0,0,0.72)]'
            }`}
          />

          {/* Subtle display plinth for wallet & cap cutouts */}
          {item.hangerStyle === 'display' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-3 left-1/2 h-4 w-[76%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(204,158,74,0.22),rgba(0,0,0,0)_72%)]"
            />
          )}
        </div>

        {/* Minimal showroom floor tag under active garment */}
        <div
          className={`mt-4 flex flex-col items-center text-center transition-all duration-300 ${
            isActive ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
          }`}
        >
          <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#CC9E4A]">
            {item.indexLabel} &middot; Focus
          </span>
          <span className="mt-0.5 font-serif text-base font-semibold tracking-wide text-[#F7EBE0]">
            {item.name}
          </span>
        </div>
      </button>
    </div>
  );
}
