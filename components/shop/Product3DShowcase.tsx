'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Move3d, Pause, Play, RotateCcw } from 'lucide-react';
import { formatPrice } from '@/lib/config';

export interface ShowcaseItem {
  id: string;
  name: string;
  slug: string;
  subtitle?: string;
  price: number;
  imageUrl: string;
  badge?: string;
}

function toFloatingImage(url: string): string {
  if (url.startsWith('/images/products/')) {
    return url.replace('/images/products/', '/images/tryon/');
  }
  return url;
}

export function Product3DShowcase({
  items,
  heightClass = 'h-[360px] sm:h-[430px]',
  showInfoChip = true,
}: {
  items: ShowcaseItem[];
  heightClass?: string;
  showInfoChip?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [rot, setRot] = useState({ x: 8, y: -18 });
  const [autoSpin, setAutoSpin] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const dragRef = useRef<{
    startX: number;
    startY: number;
    baseRotX: number;
    baseRotY: number;
  } | null>(null);

  useEffect(() => {
    if (!autoSpin || isDragging) return;
    let frameId: number;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setRot((prev) => ({
        x: 6 + Math.sin(now / 1400) * 5,
        y: (prev.y + dt * 26) % 360,
      }));
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [autoSpin, isDragging]);

  const currentItem = items[activeIndex] ?? items[0];
  if (!currentItem) return null;

  const displayUrl = toFloatingImage(currentItem.imageUrl);
  const normalizedAngle = ((Math.round(rot.y) % 360) + 360) % 360;

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setIsDragging(true);
    setAutoSpin(false);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      baseRotX: rot.x,
      baseRotY: rot.y,
    };
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setRot({
      x: Math.max(-24, Math.min(24, dragRef.current.baseRotX - dy * 0.25)),
      y: dragRef.current.baseRotY + dx * 0.65,
    });
  }

  function onPointerUp() {
    dragRef.current = null;
    setIsDragging(false);
  }

  return (
    <div className="glass-panel relative overflow-hidden p-4 sm:p-6">
      {/* Studio spotlight backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(217,119,54,0.25),transparent_65%)]"
      />

      {/* Top Spatial Controls */}
      <div className="relative z-20 flex items-center justify-between gap-2">
        <span className="glass-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold text-brand-tan">
          <Move3d className="h-3.5 w-3.5 text-brand-cognac" />
          Interactive Preview &middot; {normalizedAngle}&deg;
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoSpin((s) => !s)}
            className="glass-pill inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-white/[0.14]"
          >
            {autoSpin ? (
              <>
                <Pause className="h-3 w-3" /> Pause
              </>
            ) : (
              <>
                <Play className="h-3 w-3" /> Rotate
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoSpin(false);
              setRot({ x: 8, y: -18 });
            }}
            aria-label="Reset preview angle"
            className="glass-pill p-1.5 text-slate-200 hover:bg-white/[0.14]"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* 3D Interactive Stage */}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{ perspective: '1100px' }}
        className={`relative z-10 flex ${heightClass} cursor-grab touch-none select-none items-center justify-center active:cursor-grabbing`}
      >
        <div
          style={{
            transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
            transition: isDragging
              ? 'none'
              : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="preserve-3d relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72"
        >
          {/* Floating Spatial Pedestal Ring */}
          <div
            aria-hidden="true"
            style={{ transform: 'translateY(112px) rotateX(78deg) translateZ(-12px)' }}
            className="pointer-events-none absolute h-52 w-52 rounded-full border border-brand-tan/35 bg-[radial-gradient(circle,rgba(217,119,54,0.32),rgba(0,0,0,0)_70%)] shadow-[0_0_45px_rgba(217,119,54,0.28)]"
          />

          {/* Secondary Depth Halo */}
          <div
            aria-hidden="true"
            style={{ transform: 'translateZ(-28px)' }}
            className="pointer-events-none absolute h-48 w-48 rounded-full bg-brand-cognac/20 blur-2xl"
          />

          {/* Centerpiece Garment */}
          <div
            style={{ transform: 'translateZ(36px)' }}
            className="animate-float-slow relative flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={displayUrl}
              alt={currentItem.name}
              draggable={false}
              className="max-h-full max-w-full object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.65)]"
            />
          </div>

          {/* Floating Back Depth Layer (gives silhouette thickness when spun past 90deg) */}
          <div
            aria-hidden="true"
            style={{ transform: 'translateZ(-8px) scale(0.96)' }}
            className="pointer-events-none absolute flex h-56 w-56 items-center justify-center opacity-35 blur-[1px] sm:h-64 sm:w-64"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={displayUrl}
              alt=""
              draggable={false}
              className="max-h-full max-w-full object-contain brightness-50"
            />
          </div>
        </div>
      </div>

      {/* Bottom Spatial Info + Item Switcher */}
      <div className="relative z-20 space-y-3">
        {showInfoChip && (
          <div className="glass-card flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div>
              {currentItem.subtitle && (
                <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-tan">
                  {currentItem.subtitle}
                </p>
              )}
              <p className="text-sm font-semibold text-white">{currentItem.name}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-brand-amber">
                {formatPrice(currentItem.price)}
              </span>
              <Link
                href={`/product/${currentItem.slug}`}
                className="rounded-full bg-brand-cognac px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-amber"
              >
                Inspect
              </Link>
            </div>
          </div>
        )}

        {items.length > 1 && (
          <div className="flex items-center justify-center gap-2">
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  idx === activeIndex
                    ? 'bg-white text-brand-obsidian shadow'
                    : 'bg-white/[0.08] text-slate-300 hover:bg-white/[0.15]'
                }`}
              >
                {item.badge || item.name.split(' ')[0]}
              </button>
            ))}
          </div>
        )}

        <p className="text-center text-[11px] text-slate-400">
          Drag to rotate the product preview
        </p>
      </div>
    </div>
  );
}
