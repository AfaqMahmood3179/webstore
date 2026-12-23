'use client';

import { useRef, useState } from 'react';

export function Spatial3DCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === 'touch') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 14;
    const rx = (0.5 - py) * 14;
    setTilt({
      rx,
      ry,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  }

  function handlePointerLeave() {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  }

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: '1000px' }}
      className={className}
    >
      <div
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) ${
            tilt.active ? 'scale3d(1.015, 1.015, 1.015)' : 'scale3d(1, 1, 1)'
          }`,
          transition: tilt.active
            ? 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 500ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="preserve-3d relative h-full w-full"
      >
        {/* Specular light glow following pointer */}
        <div
          aria-hidden="true"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.75), rgba(219,234,254,0.28) 38%, transparent 62%)`,
          }}
          className="pointer-events-none absolute inset-0 z-10 rounded-2xl transition-opacity duration-300"
        />
        {children}
      </div>
    </div>
  );
}
