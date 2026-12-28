'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Layers, Move3d, Pause, Play, RotateCcw } from 'lucide-react';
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

type ViewMode = 'hero-glass' | '3d-arc';

export function Product3DShowcase({
  items,
  heightClass = 'h-[350px] sm:h-[410px]',
  showInfoChip = true,
}: {
  items: ShowcaseItem[];
  heightClass?: string;
  showInfoChip?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('hero-glass');
  const [rot, setRot] = useState({ x: 4, y: -12 });
  const [autoSpin, setAutoSpin] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const dragRef = useRef<{
    startX: number;
    startY: number;
    baseRotX: number;
    baseRotY: number;
  } | null>(null);

  useEffect(() => {
    if (!autoSpin || isDragging || viewMode !== 'hero-glass') return;
    let frameId: number;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setRot((prev) => ({
        x: 4 + Math.sin(now / 1500) * 4,
        y: (prev.y + dt * 20) % 360,
      }));
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [autoSpin, isDragging, viewMode]);

  const currentItem = items[activeIndex] ?? items[0];
  if (!currentItem) return null;

  const normalizedAngle = ((Math.round(rot.y) % 360) + 360) % 360;

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (viewMode !== 'hero-glass') return;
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
    if (!dragRef.current || viewMode !== 'hero-glass') return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setRot({
      x: Math.max(-20, Math.min(20, dragRef.current.baseRotX - dy * 0.25)),
      y: dragRef.current.baseRotY + dx * 0.65,
    });
  }

  function onPointerUp() {
    dragRef.current = null;
    setIsDragging(false);
  }

  return (
    <div className="glass-panel relative overflow-hidden p-4 sm:p-6">
      {/* Ice Blue & Sky Blue ambient orbs behind glass */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-[#CC9E4A]/15 opacity-80 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -right-12 h-60 w-60 rounded-full bg-[#CC9E4A]/25 blur-3xl"
      />

      {/* Top Spatial Controls + View Mode Switcher */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2">
        <div className="glass-pill inline-flex items-center gap-1 p-1">
          <button
            type="button"
            onClick={() => setViewMode('hero-glass')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
              viewMode === 'hero-glass'
                ? 'bg-[#CC9E4A] text-white'
                : 'text-[#C7BCB0] hover:text-[#F7EBE0]'
            }`}
          >
            <Move3d className="h-3.5 w-3.5" />
            Hero Glass
          </button>
          <button
            type="button"
            onClick={() => setViewMode('3d-arc')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
              viewMode === '3d-arc'
                ? 'bg-[#CC9E4A] text-white'
                : 'text-[#C7BCB0] hover:text-[#F7EBE0]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            3D Arc
          </button>
        </div>

        {viewMode === 'hero-glass' ? (
          <div className="flex items-center gap-1.5">
            <span className="glass-pill hidden px-2.5 py-1 text-[11px] font-semibold text-[#CC9E4A] sm:inline-flex">
              {normalizedAngle}&deg;
            </span>
            <button
              type="button"
              onClick={() => setAutoSpin((s) => !s)}
              className="glass-pill inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#F7EBE0] hover:bg-white/[0.1]"
            >
              {autoSpin ? (
                <>
                  <Pause className="h-3 w-3 text-[#CC9E4A]" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 text-[#CC9E4A]" /> 360&deg;
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoSpin(false);
                setRot({ x: 4, y: -12 });
              }}
              aria-label="Reset 3D angle"
              className="glass-pill p-1.5 text-[#F7EBE0] hover:bg-white/[0.1]"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <span className="glass-pill px-3 py-1 text-[11px] font-semibold text-[#CC9E4A]">
            {activeIndex + 1} / {items.length} Silhouettes
          </span>
        )}
      </div>

      {/* 3D Interactive Stage */}
      {viewMode === 'hero-glass' ? (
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
            {/* Architectural Pedestal Ring */}
            <div
              aria-hidden="true"
              style={{
                transform: 'translateY(118px) rotateX(78deg) translateZ(-12px)',
              }}
              className="pointer-events-none absolute h-52 w-52 rounded-full border border-[#CC9E4A]/20 bg-[radial-gradient(circle,rgba(59,130,246,0.18),rgba(255,255,255,0)_70%)]"
            />

            {/* Soft Ice Blue Halo */}
            <div
              aria-hidden="true"
              style={{ transform: 'translateZ(-28px)' }}
              className="pointer-events-none absolute h-52 w-52 rounded-full bg-[#CC9E4A]/15/70 blur-2xl"
            />

            {/* Centerpiece Studio Jacket */}
            <div
              style={{ transform: 'translateZ(36px)' }}
              className="animate-float-slow relative flex h-60 w-60 items-center justify-center sm:h-72 sm:w-72"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentItem.imageUrl}
                alt={currentItem.name}
                draggable={false}
                className="max-h-full max-w-full rounded-2xl object-contain"
              />
            </div>
          </div>
        </div>
      ) : (
        /* 3D Arc Carousel View */
        <div
          style={{ perspective: '1200px' }}
          className={`relative z-10 flex ${heightClass} items-center justify-center overflow-hidden`}
        >
          <div className="preserve-3d relative flex h-full w-full items-center justify-center">
            {items.map((item, idx) => {
              const offset = idx - activeIndex;
              const absOffset = Math.abs(offset);
              const translateX = offset * 145;
              const translateZ = -absOffset * 90;
              const rotateY = offset * -22;
              const scale = idx === activeIndex ? 1 : 0.82;
              const opacity = absOffset > 2 ? 0 : idx === activeIndex ? 1 : 0.72;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  style={{
                    transform: `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                    opacity,
                    zIndex: 20 - absOffset,
                  }}
                  className={`glass-card absolute flex h-64 w-52 flex-col items-center justify-between p-3.5 transition-all duration-500 sm:h-72 sm:w-56 ${
                    idx === activeIndex
                      ? 'border-[#CC9E4A]/35 ring-2 ring-[#3B82F6]/20'
                      : 'hover:border-[#CC9E4A]/25'
                  }`}
                >
                  <div className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-xl bg-[#1D1D29]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="max-h-full max-w-full rounded-lg object-contain p-2"
                    />
                  </div>
                  <div className="w-full text-left">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#CC9E4A]">
                      {item.badge || 'Outerwear'}
                    </p>
                    <p className="line-clamp-1 text-xs font-semibold text-[#F7EBE0]">
                      {item.name}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Spatial Info + Pill Filters */}
      <div className="relative z-20 space-y-3">
        {showInfoChip && (
          <div className="glass-card flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div>
              {currentItem.subtitle && (
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#CC9E4A]">
                  {currentItem.subtitle}
                </p>
              )}
              <p className="text-sm font-semibold text-[#F7EBE0]">
                {currentItem.name}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-[#F7EBE0]">
                {formatPrice(currentItem.price)}
              </span>
              <Link
                href={`/product/${currentItem.slug}`}
                className="rounded-full bg-[#CC9E4A] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#CC9E4A]"
              >
                Inspect
              </Link>
            </div>
          </div>
        )}

        {items.length > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                  idx === activeIndex
                    ? 'bg-[#CC9E4A] text-white'
                    : 'glass-pill text-[#C7BCB0] hover:text-[#F7EBE0]'
                }`}
              >
                {item.badge || item.name.split(' ')[0]}
              </button>
            ))}
          </div>
        )}

        <p className="text-center text-[11px] text-[#C7BCB0]">
          {viewMode === 'hero-glass'
            ? 'Drag anywhere on the stage to rotate in 3D space'
            : 'Click any silhouette in the 3D arc to bring it forward'}
        </p>
      </div>
    </div>
  );
}
