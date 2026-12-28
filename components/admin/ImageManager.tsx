'use client';

import Image from 'next/image';
import { useActionState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import {
  deleteProductImageAction,
  uploadImagesAction,
  type ProductActionState,
} from '@/app/atelier-console/(protected)/products/actions';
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

  const sorted = [...images].sort((a, b) => a.sort_order - b.sort_order);

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-5">
      <h2 className="font-serif text-lg font-bold text-brand-espresso">
        Product Images ({sorted.length})
      </h2>

      {sorted.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {sorted.map((img) => (
            <div
              key={img.id}
              className="group relative aspect-square overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50"
            >
              <Image
                src={img.url}
                alt="Product image"
                fill
                sizes="160px"
                className="object-cover"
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
                  className="rounded-lg bg-white/90 p-1.5 text-red-600 shadow hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </form>
            </div>
          ))}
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
            className="text-sm text-neutral-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#DBEAFE] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#1D4ED8] hover:file:bg-[#BFDBFE]"
          />
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B82F6] disabled:opacity-60"
          >
            <Upload className="h-3.5 w-3.5" />
            {pending ? 'Uploading...' : 'Upload Images'}
          </button>
        </div>
      </form>
    </div>
  );
}
