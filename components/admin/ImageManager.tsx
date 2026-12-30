'use client';

import Image from 'next/image';
import { useActionState, useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import {
  attachSampleImageAction,
  deleteProductImageAction,
  uploadImagesAction,
  type ProductActionState,
} from '@/app/atelier-console/(protected)/products/actions';
import { SAMPLE_MEDIA_LIBRARY } from '@/lib/sample-media';
import type { ProductImage } from '@/lib/supabase/types';

const initialState: ProductActionState = {};

export function ImageManager({
  productId,
  images,
}: {
  productId: string;
  images: ProductImage[];
}) {
  const [state, uploadAction, pending] = useActionState(
    uploadImagesAction,
    initialState
  );
  const [showSamples, setShowSamples] = useState(false);

  const sorted = [...images].sort((a, b) => a.sort_order - b.sort_order);
  const existingUrls = new Set(sorted.map((img) => img.url));

  return (
    <div className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-lg font-bold text-neutral-900">
          Product Images ({sorted.length})
        </h2>
        <button
          type="button"
          onClick={() => setShowSamples((s) => !s)}
          className="rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-1.5 text-xs font-semibold text-neutral-800 transition hover:bg-neutral-100"
        >
          {showSamples ? 'Hide Sample Library' : 'Pick From Sample Library'}
        </button>
      </div>

      {sorted.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {sorted.map((img) => (
            <div
              key={img.id}
              className="group relative aspect-square overflow-hidden rounded-xl border border-neutral-200 bg-neutral-900"
            >
              <Image
                src={img.url}
                alt="Product image"
                fill
                sizes="160px"
                className="object-contain p-1"
              />
              <form
                action={deleteProductImageAction}
                className="absolute right-2 top-2"
              >
                <input type="hidden" name="imageId" value={img.id} />
                <input type="hidden" name="productId" value={productId} />
                <button
                  type="submit"
                  aria-label="Delete image"
                  className="rounded-lg bg-white/95 p-1.5 text-red-600 shadow hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </form>
            </div>
          ))}
        </div>
      )}

      {/* One-Click Sample Image Library Picker */}
      {showSamples && (
        <div className="space-y-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
          <p className="text-xs font-medium text-neutral-600">
            Click any prepared studio cutout or sample image to attach it directly to this product:
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
            {SAMPLE_MEDIA_LIBRARY.map((sample) => {
              const attached = existingUrls.has(sample.url);
              return (
                <form
                  key={sample.id}
                  action={attachSampleImageAction}
                  className="flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white"
                >
                  <input type="hidden" name="productId" value={productId} />
                  <input type="hidden" name="sampleUrl" value={sample.url} />
                  <input type="hidden" name="currentCount" value={sorted.length} />
                  <div className="relative aspect-square bg-neutral-900 p-1.5">
                    <Image
                      src={sample.url}
                      alt={sample.label}
                      fill
                      sizes="140px"
                      className="object-contain p-1"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-2 p-2">
                    <p className="line-clamp-2 text-[10px] font-medium leading-tight text-neutral-700">
                      {sample.label}
                    </p>
                    <button
                      type="submit"
                      disabled={attached}
                      className="inline-flex w-full items-center justify-center gap-1 rounded bg-[#CC9E4A] px-2 py-1 text-[10px] font-bold text-[#0B0B0D] transition hover:bg-[#DFB66A] disabled:bg-neutral-200 disabled:text-neutral-500"
                    >
                      <Plus className="h-3 w-3" />
                      {attached ? 'Added' : 'Attach'}
                    </button>
                  </div>
                </form>
              );
            })}
          </div>
        </div>
      )}

      <form action={uploadAction} className="space-y-3 border-t border-neutral-100 pt-4">
        <input type="hidden" name="productId" value={productId} />
        <input type="hidden" name="currentCount" value={sorted.length} />

        {state.error && (
          <p className="rounded bg-red-50 px-3 py-2 text-xs text-red-700">
            {state.error}
          </p>
        )}
        {state.success && (
          <p className="rounded bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
            {state.success}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            name="images"
            multiple
            required
            accept="image/jpeg,image/png,image/webp,image/svg+xml"
            className="text-sm text-neutral-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#CC9E4A]/20 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-neutral-900 hover:file:bg-[#CC9E4A]/35"
          />
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B0B0D] px-4 py-2 text-xs font-semibold text-[#F7EBE0] hover:bg-[#CC9E4A] hover:text-[#0B0B0D] disabled:opacity-60"
          >
            <Upload className="h-3.5 w-3.5" />
            {pending ? 'Uploading...' : 'Upload Images'}
          </button>
        </div>
      </form>
    </div>
  );
}
