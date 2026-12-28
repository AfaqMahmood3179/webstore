'use client';

import { useActionState } from 'react';
import {
  createProductAction,
  updateProductAction,
  type ProductActionState,
} from '@/app/atelier-console/(protected)/products/actions';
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
        <div>
          <label className="block text-xs font-medium text-neutral-600">
            Product Images (optional — you can select multiple files)
          </label>
          <input
            type="file"
            name="images"
            multiple
            accept="image/jpeg,image/png,image/webp,image/svg+xml"
            className="mt-1 block w-full text-sm text-neutral-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-sand file:px-3 file:py-2 file:text-xs file:font-semibold file:text-brand-espresso"
          />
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
