'use client';

import type { HangerStyle } from '@/lib/catalog-collections';

/**
 * Realistic showroom hanger rendered with crisp SVG + metallic brass/walnut gradients.
 * Sits directly onto the horizontal brushed-steel clothing rail.
 */
export function Hanger({
  style,
  highlighted = false,
}: {
  style: HangerStyle;
  highlighted?: boolean;
}) {
  if (style === 'display') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none flex flex-col items-center"
      >
        {/* Minimal brass suspension rod connecting to the overhead rail */}
        <div
          className={`h-2.5 w-2.5 rounded-full border transition-colors duration-300 ${
            highlighted
              ? 'border-[#DFB66A] bg-[#CC9E4A]'
              : 'border-[#8E734C]/70 bg-[#2A2622]'
          }`}
        />
        <div
          className={`h-12 w-px transition-colors duration-300 ${
            highlighted
              ? 'bg-gradient-to-b from-[#DFB66A] via-[#CC9E4A]/70 to-transparent'
              : 'bg-gradient-to-b from-[#8E734C]/60 to-transparent'
          }`}
        />
      </div>
    );
  }

  if (style === 'accessory') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none flex flex-col items-center"
      >
        <svg
          width="44"
          height="58"
          viewBox="0 0 44 58"
          fill="none"
          className="overflow-visible drop-shadow-[0_4px_8px_rgba(0,0,0,0.65)]"
        >
          <defs>
            <linearGradient id="brassHookAcc" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={highlighted ? '#F0D59A' : '#C9AE7C'} />
              <stop offset="55%" stopColor={highlighted ? '#CC9E4A' : '#8A6F44'} />
              <stop offset="100%" stopColor="#4F3D22" />
            </linearGradient>
          </defs>
          {/* Hook ring clasping around rail */}
          <path
            d="M14 14C14 6.5 18 2 22.5 2C27.5 2 30.5 6 30.5 11.5C30.5 18 22 21 22 29V40"
            stroke="url(#brassHookAcc)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* S-hook lower cradle */}
          <path
            d="M16 42C16 48 18.8 54 22 54C25.2 54 28 48 28 42"
            stroke="url(#brassHookAcc)"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="22" cy="39" r="3" fill="url(#brassHookAcc)" />
        </svg>
      </div>
    );
  }

  if (style === 'pants') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none flex flex-col items-center"
      >
        <svg
          width="176"
          height="56"
          viewBox="0 0 176 56"
          fill="none"
          className="overflow-visible drop-shadow-[0_6px_10px_rgba(0,0,0,0.72)]"
        >
          <defs>
            <linearGradient id="brassHookPants" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={highlighted ? '#F0D59A' : '#C9AE7C'} />
              <stop offset="55%" stopColor={highlighted ? '#CC9E4A' : '#8A6F44'} />
              <stop offset="100%" stopColor="#4F3D22" />
            </linearGradient>
            <linearGradient id="walnutBar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5C3E26" />
              <stop offset="45%" stopColor="#2E1F14" />
              <stop offset="100%" stopColor="#140E09" />
            </linearGradient>
          </defs>
          {/* Brass hook */}
          <path
            d="M80 14C80 6.5 84 2 88.5 2C93.5 2 96.5 6 96.5 11.5C96.5 18 88 21 88 29V35"
            stroke="url(#brassHookPants)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Horizontal dark walnut trouser bar */}
          <rect
            x="16"
            y="34"
            width="144"
            height="9"
            rx="4.5"
            fill="url(#walnutBar)"
            stroke={highlighted ? 'rgba(204,158,74,0.45)' : 'rgba(255,255,255,0.1)'}
            strokeWidth="0.9"
          />
          {/* Left & Right brushed brass clamps */}
          <rect x="28" y="32" width="14" height="22" rx="2.5" fill="url(#brassHookPants)" />
          <rect x="134" y="32" width="14" height="22" rx="2.5" fill="url(#brassHookPants)" />
          <rect x="30" y="49" width="10" height="4" rx="1" fill="#1C1917" />
          <rect x="136" y="49" width="10" height="4" rx="1" fill="#1C1917" />
        </svg>
      </div>
    );
  }

  // Default: sculpted luxury walnut & brass jacket/hoodie/jersey hanger
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none flex flex-col items-center"
    >
      <svg
        width="196"
        height="68"
        viewBox="0 0 196 68"
        fill="none"
        className="overflow-visible drop-shadow-[0_6px_12px_rgba(0,0,0,0.75)]"
      >
        <defs>
          <linearGradient id="brassHookJkt" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={highlighted ? '#F2DA9F' : '#C9AE7C'} />
            <stop offset="52%" stopColor={highlighted ? '#CC9E4A' : '#8A6F44'} />
            <stop offset="100%" stopColor="#4F3D22" />
          </linearGradient>
          <linearGradient id="walnutShoulder" x1="98" y1="28" x2="98" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6E4A2C" />
            <stop offset="48%" stopColor="#322114" />
            <stop offset="100%" stopColor="#140D08" />
          </linearGradient>
        </defs>
        {/* Brass hook clasping rail */}
        <path
          d="M90 14C90 6.5 94 2 98.5 2C103.5 2 106.5 6 106.5 11.5C106.5 18 98 21 98 29V34"
          stroke="url(#brassHookJkt)"
          strokeWidth="3.3"
          strokeLinecap="round"
        />
        {/* Brass collar cap */}
        <ellipse cx="98" cy="33" rx="6" ry="3" fill="url(#brassHookJkt)" />
        {/* Sculpted wooden shoulders */}
        <path
          d="M98 33C82 35 42 46 14 58C9 60 11 66 18 65C48 61 76 50 98 48C120 50 148 61 178 65C185 66 187 60 182 58C154 46 114 35 98 33Z"
          fill="url(#walnutShoulder)"
          stroke={highlighted ? 'rgba(204,158,74,0.48)' : 'rgba(255,255,255,0.1)'}
          strokeWidth="0.9"
        />
        {/* Subtle specular ridge */}
        <path
          d="M98 36C80 39 46 49 20 59"
          stroke="#E5C898"
          strokeOpacity={highlighted ? '0.38' : '0.18'}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
