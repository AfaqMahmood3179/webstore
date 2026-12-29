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
  price?: number;
  imageUrl: string;
  badge?: string;
}

type ViewMode = 'hero-glass' | '3d-arc';

export function Product3DShowcase({
  items,
  heightClass = 'h-[360px] sm:h-[420px]',
  showInfoChip = true,
}: {
  items: ShowcaseItem[];
  heightClass?: string;
  showInfoChip?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('hero-glass');
  const [rot, setRot] = useState({ x: 3, y: -10 });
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
        x: 3 + Math.sin(now / 1600) * 3.5,
        y: (prev.y + dt * 16) % 360,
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
      x: Math.max(-18, Math.min(18, dragRef.current.baseRotX - dy * 0.22)),
      y: dragRef.current.baseRotY + dx * 0.55,
    });
  }

  function onPointerUp() {
    dragRef.current = null;
    setIsDragging(false);
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#CC9E4A]/25 bg-gradient-to-b from-[#131318] to-[#0B0B0D] p-5 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.9)] sm:p-6">
      {/* Subtle Navy & Gold Atelier Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -top-20 h-60 w-60 rounded-full bg-[#CC9E4A]/[0.06] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -right-16 h-60 w-60 rounded-full bg-[#CC9E4A]/12 blur-3xl"
      />

      {/* Top Controls */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 rounded-full border border-[#CC9E4A]/25 bg-[#18181C]/90 p-1">
          <button
            type="button"
            onClick={() => setViewMode('hero-glass')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider transition ${
              viewMode === 'hero-glass'
                ? 'bg-[#CC9E4A] text-[#0B0B0D]'
                : 'text-[#C7BCB0] hover:text-[#F7EBE0]'
            }`}
          >
            <Move3d className="h-3.5 w-3.5" />
            Atelier 3D
          </button>
          <button
            type="button"
            onClick={() => setViewMode('3d-arc')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider transition ${
              viewMode === '3d-arc'
                ? 'bg-[#CC9E4A] text-[#0B0B0D]'
                : 'text-[#C7BCB0] hover:text-[#F7EBE0]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            3D Arc
          </button>
        </div>

        {viewMode === 'hero-glass' ? (
          <div className="flex items-center gap-1.5">
            <span className="hidden rounded-full border border-white/10 bg-[#18181C] px-2.5 py-1 text-[11px] font-medium text-[#CC9E4A] sm:inline-flex">
              {normalizedAngle}&deg;
            </span>
            <button
              type="button"
              onClick={() => setAutoSpin((s) => !s)}
              className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#18181C] px-2.5 py-1 text-[11px] font-medium text-[#F7EBE0] transition hover:border-[#CC9E4A]/40"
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
                setRot({ x: 3, y: -10 });
              }}
              aria-label="Reset 3D angle"
              className="rounded-full border border-white/10 bg-[#18181C] p-1.5 text-[#F7EBE0] transition hover:border-[#CC9E4A]/40"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <span className="rounded-full border border-[#CC9E4A]/25 bg-[#18181C]/90 px-3 py-1 text-[11px] font-semibold text-[#CC9E4A]">
            {activeIndex + 1} / {items.length}
          </span>
        )}
      </div>

      {/* Interactive Stage */}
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
            {/* Gold-Rimmed Plinth */}
            <div
              aria-hidden="true"
              style={{
                transform: 'translateY(122px) rotateX(78deg) translateZ(-12px)',
              }}
              className="pointer-events-none absolute h-52 w-52 rounded-full border border-[#CC9E4A]/35 bg-[radial-gradient(circle,rgba(204,158,74,0.18),rgba(11,11,13,0)_70%)]"
            />

            {/* Framed Editorial Studio Plate */}
            <div
              style={{ transform: 'translateZ(30px)' }}
              className="animate-float-slow relative flex h-60 w-56 items-center justify-center overflow-hidden rounded-2xl border border-[#CC9E4A]/35 bg-[#ECEEF2] p-3 shadow-[0_24px_50px_rgba(0,0,0,0.75)] sm:h-72 sm:w-64"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentItem.imageUrl}
                alt={currentItem.name}
                draggable={false}
                className="max-h-full max-w-full rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      ) : (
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
                  className={`absolute flex h-64 w-52 flex-col items-center justify-between rounded-2xl border bg-[#141418] p-3 transition-all duration-500 sm:h-72 sm:w-56 ${
                    idx === activeIndex
                      ? 'border-[#CC9E4A] shadow-[0_20px_40px_rgba(0,0,0,0.8)]'
                      : 'border-white/10 hover:border-[#CC9E4A]/40'
                  }`}
                >
                  <div className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-xl bg-[#ECEEF2] p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="max-h-full max-w-full rounded-lg object-contain"
                    />
                  </div>
                  <div className="w-full text-left">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-[#CC9E4A]">
                      {item.badge || 'Outerwear'}
                    </p>
                    <p className="line-clamp-1 font-serif text-sm font-semibold text-[#F7EBE0]">
                      {item.name}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Info & Silhouette Switcher */}
      <div className="relative z-20 space-y-3">
        {showInfoChip && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#CC9E4A]/20 bg-[#18181C]/90 px-4 py-3 backdrop-blur-md">
            <div>
              {currentItem.subtitle && (
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#CC9E4A]">
                  {currentItem.subtitle}
                </p>
              )}
              <p className="font-serif text-base font-semibold text-[#F7EBE0]">
                {currentItem.name}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {typeof currentItem.price === 'number' && currentItem.price > 0 && (
                <span className="text-sm font-bold text-[#CC9E4A]">
                  {formatPrice(currentItem.price)}
                </span>
              )}
              <Link
                href={
                  currentItem.slug.startsWith('/')
                    ? currentItem.slug
                    : `/product/${currentItem.slug}`
                }
                className="rounded-full bg-[#CC9E4A] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#0B0B0D] transition hover:bg-[#DFB66A]"
              >
                View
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
                className={`rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider transition ${
                  idx === activeIndex
                    ? 'bg-[#CC9E4A] text-[#0B0B0D]'
                    : 'border border-white/10 bg-[#18181C] text-[#C7BCB0] hover:border-[#CC9E4A]/40 hover:text-[#F7EBE0]'
                }`}
              >
                {item.badge || item.name.split(' ')[0]}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
