'use client';

import Image from 'next/image';
import { useActionState, useState } from 'react';
import { Check } from 'lucide-react';
import {
  createProductAction,
  updateProductAction,
  type ProductActionState,
} from '@/app/atelier-console/(protected)/products/actions';
import { SAMPLE_MEDIA_LIBRARY } from '@/lib/sample-media';
import type { Category, Product } from '@/lib/supabase/types';

const initialState: ProductActionState = {};

export function ProductForm({
  categories,
  product,
}: {
  categories: Category[];
  product?: Product;
}) {
  const isEditing = Boolean(product);
  const [state, formAction, pending] = useActionState(
    isEditing ? updateProductAction : createProductAction,
    initialState
  );
  const [showSamples, setShowSamples] = useState(false);
  const [selectedSampleUrl, setSelectedSampleUrl] = useState('');
  const selectedSample = SAMPLE_MEDIA_LIBRARY.find(
    (s) => s.url === selectedSampleUrl
  );

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-5"
    >
      {product && <input type="hidden" name="id" value={product.id} />}

      {state.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </div>
      )}
      {state.success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {state.success}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-neutral-600">
            Product Name *
          </label>
          <input
            type="text"
            name="name"
            required
            defaultValue={product?.name ?? ''}
            placeholder="Classic Moto Leather Jacket"
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-neutral-600">
            Slug (auto-generated if blank)
          </label>
          <input
            type="text"
            name="slug"
            defaultValue={product?.slug ?? ''}
            placeholder="classic-moto-leather-jacket"
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-neutral-600">
            Category *
          </label>
          <select
            name="category_id"
            required
            defaultValue={product?.category_id ?? categories[0]?.id ?? ''}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-neutral-600">
            Base Price (PKR) *
          </label>
          <input
            type="number"
            name="base_price"
            required
            min={0}
            step="0.01"
            defaultValue={product ? Number(product.base_price) : ''}
            placeholder="12500"
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-neutral-600">
            Product Type
          </label>
          <select
            name="product_type"
            defaultValue={product?.product_type ?? 'standard'}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          >
            <option value="standard">Standard (Ready Product)</option>
            <option value="customizable">Customizable (Custom Product)</option>
          </select>
        </div>

        <div className="flex items-end pb-2">
          <label className="inline-flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              name="is_active"
              defaultChecked={product ? product.is_active : true}
            />
            Active (visible in store)
          </label>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-neutral-600">
          Description
        </label>
        <textarea
          name="description"
          rows={4}
          defaultValue={product?.description ?? ''}
          placeholder="Describe material, stitching, sizing, or customization options..."
          className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>

      {!isEditing && (
        <div className="space-y-4">
          <input
            type="hidden"
            name="sample_image_url"
            value={selectedSampleUrl}
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <label className="block text-xs font-medium text-neutral-600">
                Sample Library Image (optional)
              </label>
              <p className="text-[11px] text-neutral-500">
                {selectedSample
                  ? `Selected: ${selectedSample.label}`
                  : 'Attach a prepared studio cutout or sample photo on creation.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {selectedSample && (
                <button
                  type="button"
                  onClick={() => setSelectedSampleUrl('')}
                  className="rounded-lg border border-neutral-300 px-2.5 py-1.5 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowSamples((s) => !s)}
                className="rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-1.5 text-xs font-semibold text-neutral-800 transition hover:bg-neutral-100"
              >
                {showSamples ? 'Hide Sample Library' : 'Pick From Sample Library'}
              </button>
            </div>
          </div>

          {showSamples && (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
                {SAMPLE_MEDIA_LIBRARY.map((sample) => {
                  const selected = selectedSampleUrl === sample.url;
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() =>
                        setSelectedSampleUrl((prev) =>
                          prev === sample.url ? '' : sample.url
                        )
                      }
                      aria-pressed={selected}
                      className={`flex flex-col overflow-hidden rounded-lg border text-left transition ${
                        selected
                          ? 'border-[#CC9E4A] bg-[#CC9E4A]/10 ring-2 ring-[#CC9E4A]'
                          : 'border-neutral-200 bg-white hover:border-neutral-400'
                      }`}
                    >
                      <div className="relative aspect-square w-full bg-neutral-900 p-1.5">
                        <Image
                          src={sample.url}
                          alt={sample.label}
                          fill
                          sizes="140px"
                          className="object-contain p-1"
                        />
                        {selected && (
                          <span className="absolute right-1.5 top-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#CC9E4A] text-[#0B0B0D] shadow">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <p className="line-clamp-2 p-2 text-[10px] font-medium leading-tight text-neutral-700">
                        {sample.label}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-neutral-600">
              Upload Product Images (optional — you can select multiple files)
            </label>
            <input
              type="file"
              name="images"
              multiple
              accept="image/jpeg,image/png,image/webp,image/svg+xml"
              className="mt-1 block w-full text-sm text-neutral-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#CC9E4A]/20 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-neutral-900 hover:file:bg-[#CC9E4A]/35"
            />
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-brand-espresso px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-cognac disabled:opacity-60"
        >
          {pending
            ? 'Saving...'
            : isEditing
            ? 'Save Product Changes'
            : 'Create Product'}
        </button>
      </div>
    </form>
  );
}
