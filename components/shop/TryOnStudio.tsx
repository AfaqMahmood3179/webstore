'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  FlipHorizontal2,
  Move,
  RotateCcw,
  Trash2,
  Upload,
  UserRound,
} from 'lucide-react';
import { formatPrice } from '@/lib/config';
import type { ProductWithRelations } from '@/lib/supabase/types';
import {
  deleteTryonPhotoAction,
  uploadTryonPhotoAction,
  type SavedTryonPhotoView,
} from '@/app/(shop)/try-on/actions';

// Built-in neutral silhouette SVG data URL so users can test try-on immediately
const SAMPLE_SILHOUETTE_URL =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" fill="none">
      <rect width="600" height="800" fill="#F5F0E8"/>
      <circle cx="300" cy="145" r="56" fill="#D6C6B4"/>
      <path d="M185 265C185 225 235 205 300 205C365 205 415 225 415 265L455 470L405 480L380 345V740H315V500H285V740H220V345L195 480L145 470L185 265Z" fill="#DFD2C3"/>
      <text x="300" y="775" text-anchor="middle" fill="#8C7A68" font-family="sans-serif" font-size="18">Upload your photo or test with this model</text>
    </svg>`
  );

function resolveTryonOverlayUrl(productUrl: string | undefined): string {
  if (!productUrl) return '/images/tryon/jacket.svg';
  if (productUrl.startsWith('/images/products/')) {
    return productUrl.replace('/images/products/', '/images/tryon/');
  }
  return productUrl;
}

interface OverlayTransform {
  xPct: number; // center X % (0-100)
  yPct: number; // center Y % (0-100)
  widthPct: number; // width % of stage (20-120)
  rotation: number; // degrees (-45..45)
  opacity: number; // 0.4..1
  flipX: boolean;
}

const DEFAULT_TRANSFORM: OverlayTransform = {
  xPct: 50,
  yPct: 44,
  widthPct: 58,
  rotation: 0,
  opacity: 0.96,
  flipX: false,
};

export function TryOnStudio({
  products,
  initialSlug,
  initialSavedPhotos,
  canSaveToAccount,
}: {
  products: ProductWithRelations[];
  initialSlug?: string;
  initialSavedPhotos: SavedTryonPhotoView[];
  canSaveToAccount: boolean;
}) {
  const defaultProduct =
    products.find((p) => p.slug === initialSlug) ?? products[0] ?? null;

  const [selectedProductId, setSelectedProductId] = useState<string>(
    defaultProduct?.id ?? ''
  );
  const [savedPhotos, setSavedPhotos] =
    useState<SavedTryonPhotoView[]>(initialSavedPhotos);
  const [photoUrl, setPhotoUrl] = useState<string>(
    initialSavedPhotos[0]?.signedUrl || SAMPLE_SILHOUETTE_URL
  );
  const [localObjectUrl, setLocalObjectUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [transform, setTransform] =
    useState<OverlayTransform>(DEFAULT_TRANSFORM);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const interactionRef = useRef<{
    mode: 'drag' | 'resize';
    startX: number;
    startY: number;
    initial: OverlayTransform;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (localObjectUrl) URL.revokeObjectURL(localObjectUrl);
    };
  }, [localObjectUrl]);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) ?? null,
    [products, selectedProductId]
  );

  const garmentOverlayUrl = useMemo(() => {
    const sorted = [...(selectedProduct?.images ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order
    );
    return resolveTryonOverlayUrl(sorted[0]?.url);
  }, [selectedProduct]);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setStatusMessage(null);

    if (localObjectUrl) {
      URL.revokeObjectURL(localObjectUrl);
    }
    const previewUrl = URL.createObjectURL(file);
    setLocalObjectUrl(previewUrl);
    setPhotoUrl(previewUrl);

    if (canSaveToAccount) {
      setUploading(true);
      const fd = new FormData();
      fd.append('photo', file);
      const res = await uploadTryonPhotoAction(fd);
      setUploading(false);

      if (res.error) {
        setErrorMessage(res.error);
      } else if (res.photo) {
        setSavedPhotos((prev) => [res.photo!, ...prev]);
        if (res.photo.signedUrl) {
          setPhotoUrl(res.photo.signedUrl);
        }
        setStatusMessage('Photo saved privately to your account.');
      }
    } else {
      setStatusMessage(
        'Loaded locally for preview. Sign in (with Supabase configured) to save photos privately.'
      );
    }
  }

  async function handleDeleteSavedPhoto(photoId: string) {
    setErrorMessage(null);
    const target = savedPhotos.find((p) => p.id === photoId);
    const res = await deleteTryonPhotoAction(photoId);
    if (res.error) {
      setErrorMessage(res.error);
      return;
    }

    const nextList = savedPhotos.filter((p) => p.id !== photoId);
    setSavedPhotos(nextList);
    if (target && photoUrl === target.signedUrl) {
      setPhotoUrl(nextList[0]?.signedUrl || SAMPLE_SILHOUETTE_URL);
    }
  }

  function startPointerInteraction(
    e: React.PointerEvent,
    mode: 'drag' | 'resize'
  ) {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    interactionRef.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      initial: transform,
    };
  }

  function movePointerInteraction(e: React.PointerEvent) {
    const active = interactionRef.current;
    const stage = stageRef.current;
    if (!active || !stage) return;

    const rect = stage.getBoundingClientRect();
    const dxPct = ((e.clientX - active.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - active.startY) / rect.height) * 100;

    if (active.mode === 'drag') {
      setTransform({
        ...active.initial,
        xPct: Math.min(95, Math.max(5, active.initial.xPct + dxPct)),
        yPct: Math.min(95, Math.max(5, active.initial.yPct + dyPct)),
      });
    } else {
      const nextWidth = Math.min(
        120,
        Math.max(20, active.initial.widthPct + dxPct * 1.4)
      );
      setTransform({
        ...active.initial,
        widthPct: Math.round(nextWidth),
      });
    }
  }

  function endPointerInteraction() {
    interactionRef.current = null;
  }

  async function handleDownloadPreview() {
    const stage = stageRef.current;
    if (!stage) return;

    const canvas = document.createElement('canvas');
    const outW = 900;
    const outH = 1200;
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new window.Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });

    try {
      const [bgImg, garmentImg] = await Promise.all([
        loadImg(photoUrl),
        loadImg(garmentOverlayUrl),
      ]);

      // Cover-fit background photo
      const scale = Math.max(outW / bgImg.width, outH / bgImg.height);
      const drawW = bgImg.width * scale;
      const drawH = bgImg.height * scale;
      ctx.drawImage(bgImg, (outW - drawW) / 2, (outH - drawH) / 2, drawW, drawH);

      // Draw transformed garment overlay
      const gW = (transform.widthPct / 100) * outW;
      const aspect = garmentImg.height / (garmentImg.width || 1);
      const gH = gW * aspect;
      const cx = (transform.xPct / 100) * outW;
      const cy = (transform.yPct / 100) * outH;

      ctx.save();
      ctx.globalAlpha = transform.opacity;
      ctx.translate(cx, cy);
      ctx.rotate((transform.rotation * Math.PI) / 180);
      ctx.scale(transform.flipX ? -1 : 1, 1);
      ctx.drawImage(garmentImg, -gW / 2, -gH / 2, gW, gH);
      ctx.restore();

      const link = document.createElement('a');
      link.download = `${selectedProduct?.slug || 'try-on'}-preview.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch {
      setErrorMessage(
        'Could not export image (cross-origin restriction on this image).'
      );
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Interactive Stage */}
      <div className="lg:col-span-7">
        <div
          ref={stageRef}
          className="relative mx-auto aspect-[3/4] w-full max-w-lg overflow-hidden rounded-2xl border border-brand-sand bg-brand-sand/40 shadow-sm select-none"
        >
          {/* Base Photo */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoUrl}
            alt="Your try-on base photo"
            className="h-full w-full object-cover pointer-events-none"
          />

          {/* Draggable & Resizable Garment Overlay */}
          {selectedProduct && (
            <div
              onPointerDown={(e) => startPointerInteraction(e, 'drag')}
              onPointerMove={movePointerInteraction}
              onPointerUp={endPointerInteraction}
              onPointerCancel={endPointerInteraction}
              style={{
                left: `${transform.xPct}%`,
                top: `${transform.yPct}%`,
                width: `${transform.widthPct}%`,
                opacity: transform.opacity,
                transform: `translate(-50%, -50%) rotate(${transform.rotation}deg) scaleX(${
                  transform.flipX ? -1 : 1
                })`,
              }}
              className="group absolute cursor-grab touch-none active:cursor-grabbing"
            >
              <div className="relative rounded-xl border-2 border-dashed border-transparent transition group-hover:border-brand-cognac/75">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={garmentOverlayUrl}
                  alt={selectedProduct.name}
                  draggable={false}
                  className="w-full h-auto pointer-events-none drop-shadow-md"
                />

                {/* Corner Resize Handle */}
                <button
                  type="button"
                  onPointerDown={(e) => startPointerInteraction(e, 'resize')}
                  onPointerMove={movePointerInteraction}
                  onPointerUp={endPointerInteraction}
                  aria-label="Drag to resize garment"
                  title="Drag to resize"
                  className="absolute -bottom-2 -right-2 flex h-6 w-6 cursor-nwse-resize items-center justify-center rounded-full border-2 border-white bg-brand-cognac text-white shadow opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <span className="h-2 w-2 rounded-full bg-white" />
                </button>
              </div>
            </div>
          )}

          <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
            <span className="inline-flex items-center gap-1">
              <Move className="h-3 w-3" />
              Drag garment to position &middot; Corner dot to resize
            </span>
          </div>
        </div>
      </div>

      {/* Controls Panel */}
      <div className="space-y-6 lg:col-span-5">
        {/* Step 1: Your Photo */}
        <div className="rounded-2xl border border-brand-sand bg-white p-5">
          <h2 className="font-serif text-lg font-bold text-brand-espresso">
            1. Your Photo
          </h2>
          <p className="mt-1 text-xs text-neutral-600">
            Upload a front-facing photo (JPG, PNG, or WebP, max 5MB).
          </p>

          {errorMessage && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              {errorMessage}
            </p>
          )}
          {statusMessage && (
            <p className="mt-3 rounded-lg bg-brand-sand/60 px-3 py-2 text-xs text-brand-espresso">
              {statusMessage}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-brand-espresso px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-cognac">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? 'Uploading...' : 'Upload Photo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={() => setPhotoUrl(SAMPLE_SILHOUETTE_URL)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand-sand px-3.5 py-2.5 text-xs font-semibold text-brand-espresso hover:bg-brand-sand/40"
            >
              <UserRound className="h-3.5 w-3.5" />
              Sample Model
            </button>
          </div>

          {savedPhotos.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Your Saved Photos
              </p>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {savedPhotos.map((sp) => (
                  <div
                    key={sp.id}
                    className={`relative aspect-square overflow-hidden rounded-lg border-2 ${
                      photoUrl === sp.signedUrl
                        ? 'border-brand-cognac'
                        : 'border-brand-sand'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setPhotoUrl(sp.signedUrl)}
                      className="h-full w-full"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={sp.signedUrl}
                        alt="Saved try-on photo"
                        className="h-full w-full object-cover"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSavedPhoto(sp.id)}
                      aria-label="Delete saved photo"
                      className="absolute right-1 top-1 rounded bg-white/90 p-0.5 text-red-600 shadow hover:bg-red-50"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Step 2: Choose Garment */}
        <div className="rounded-2xl border border-brand-sand bg-white p-5">
          <h2 className="font-serif text-lg font-bold text-brand-espresso">
            2. Choose Product
          </h2>

          <select
            value={selectedProductId}
            onChange={(e) => {
              setSelectedProductId(e.target.value);
              setTransform(DEFAULT_TRANSFORM);
            }}
            className="mt-3 w-full rounded-xl border border-neutral-300 px-3 py-2.5 text-sm"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({formatPrice(p.base_price)})
              </option>
            ))}
          </select>

          {selectedProduct && (
            <div className="mt-3 flex items-center justify-between gap-2 text-xs">
              <span className="text-neutral-600">
                {selectedProduct.category?.name ?? 'Catalog item'} &middot;{' '}
                <strong className="text-brand-espresso">
                  {formatPrice(selectedProduct.base_price)}
                </strong>
              </span>
              <Link
                href={`/product/${selectedProduct.slug}`}
                className="font-semibold text-brand-cognac hover:underline"
              >
                View Product &rarr;
              </Link>
            </div>
          )}
        </div>

        {/* Step 3: Adjust Fit */}
        <div className="rounded-2xl border border-brand-sand bg-white p-5 space-y-4">
          <h2 className="font-serif text-lg font-bold text-brand-espresso">
            3. Adjust Fit
          </h2>

          <div>
            <div className="flex justify-between text-xs font-medium text-neutral-600">
              <span>Size</span>
              <span>{transform.widthPct}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={120}
              value={transform.widthPct}
              onChange={(e) =>
                setTransform((t) => ({ ...t, widthPct: Number(e.target.value) }))
              }
              className="mt-1 w-full accent-brand-cognac"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-neutral-600">
              <span>Rotation</span>
              <span>{transform.rotation}&deg;</span>
            </div>
            <input
              type="range"
              min={-45}
              max={45}
              value={transform.rotation}
              onChange={(e) =>
                setTransform((t) => ({ ...t, rotation: Number(e.target.value) }))
              }
              className="mt-1 w-full accent-brand-cognac"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-neutral-600">
              <span>Opacity</span>
              <span>{Math.round(transform.opacity * 100)}%</span>
            </div>
            <input
              type="range"
              min={40}
              max={100}
              value={Math.round(transform.opacity * 100)}
              onChange={(e) =>
                setTransform((t) => ({
                  ...t,
                  opacity: Number(e.target.value) / 100,
                }))
              }
              className="mt-1 w-full accent-brand-cognac"
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => setTransform((t) => ({ ...t, flipX: !t.flipX }))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-300 px-3 py-2 text-xs font-semibold text-brand-espresso hover:bg-neutral-50"
            >
              <FlipHorizontal2 className="h-3.5 w-3.5" />
              Flip
            </button>
            <button
              type="button"
              onClick={() => setTransform(DEFAULT_TRANSFORM)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-300 px-3 py-2 text-xs font-semibold text-brand-espresso hover:bg-neutral-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={handleDownloadPreview}
              className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-brand-cognac px-4 py-2 text-xs font-semibold text-white hover:bg-brand-espresso"
            >
              <Download className="h-3.5 w-3.5" />
              Save Snapshot
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
